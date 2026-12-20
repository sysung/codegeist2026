import api, { route } from '@forge/api';
import { documentText, hasIssueLink, issueCitation, issueLinkTarget, storyQuote } from './advisor.js';
import { comparisonConflict, comparisonFields } from './comparison-fields.js';

const commonWords = new Set([
  'allow', 'allows', 'want', 'with', 'from', 'their', 'that', 'this', 'into', 'user', 'users',
  'story', 'enable', 'should', 'student', 'students', 'classmate', 'classmates', 'campus', 'commons',
  'support', 'make', 'show', 'view', 'open', 'feature', 'people', 'option', 'optional', 'add', 'let',
]);
const issueFields = 'summary,description,project,issuetype,status,updated,issuelinks';

function titleTerms(summary) {
  if (typeof summary !== 'string') return [];
  return [...new Set((summary.toLowerCase().match(/[a-z0-9]{3,}/g) ?? [])
    .filter((term) => !commonWords.has(term)))];
}

function hasTitleOverlap(terms, candidateTitle) {
  const other = new Set(titleTerms(candidateTitle));
  const shared = terms.filter((term) => other.has(term));
  return shared.length >= 2 || (terms.length === 1 && shared.length === 1);
}

// Keep the JQL query literal. Only compare inflections after Jira returns results.
const filler = new Set(['ability', 'able', 'and', 'are', 'can', 'for', 'have', 'the', 'upon', 'when', 'while', 'would']);

function stem(term) {
  return term.replace(/([^aeiou])ies$/, '$1y').replace(/(?<![siu])s$/, '')
    .replace(/^([a-z]{3,}?)(?:ing|ed|ion|e)$/, '$1');
}

function comparisonTerms(summary) {
  return new Set(titleTerms(summary).filter(term => !filler.has(term)).map(stem));
}

function titleScore(request, other, literal) {
  const shared = [...request].filter(term => other.has(term)).length;
  if (!shared) return 0;
  if (!literal && (shared < 2 || shared * 2 < request.size)) return 0;
  return shared + shared / (request.size + other.size);
}

const vagueWords = new Set([...filler, 'only', 'more', 'one', 'within', 'other', 'provide', 'jira', 'new', 'during']);

function matchKind(issue, fields, candidate) {
  const other = comparisonFields(candidate);
  if (fields && other && fields.every((value, i) => value === other[i])) return 'structured';
  return hasIssueLink(issue, candidate) ? 'linked' : 'title';
}

function matchBasis(issue, fields, candidate) {
  const kind = matchKind(issue, fields, candidate);
  if (kind !== 'title') return { kind };
  const title = storyQuote(issue.fields.summary, 180);
  const target = storyQuote(candidate.fields.summary, 180);
  if (!title || !target) return { kind: 'title', shared: [], unique: [] };
  const words = titleTerms(title).filter(word => !vagueWords.has(word) && /^[a-z]{3,20}$/.test(word));
  const present = new Set(titleTerms(target));
  const stems = comparisonTerms(target);
  return { kind: 'title', shared: words.filter(word => present.has(word)), unique: words.filter(word => !stems.has(stem(word))) };
}

async function read(response) {
  if (!response?.ok) return null;
  try { return await response.json(); } catch { return null; }
}

function links(node) {
  if (!node || typeof node !== 'object') return [];
  return [node.attrs?.url, ...(node.marks ?? []).map((mark) => mark.attrs?.href), ...(node.content ?? []).flatMap(links)].filter(Boolean);
}

function pageId(value, origin) {
  try {
    const url = new URL(value);
    if (url.origin !== origin || url.username || url.password) return null;
    const id = /^\/wiki\/(?:spaces\/[^/]+\/pages\/|pages\/)(\d+)(?:\/[^/]*)?$/.exec(url.pathname)?.[1] ?? (url.pathname === '/wiki/pages/viewpage.action' ? url.searchParams.get('pageId') : null);
    return /^[1-9][0-9]*$/.test(id ?? '') ? id : null;
  } catch { return null; }
}

function headingMatches(url, heading) {
  if (!url.hash) return false;
  try {
    return decodeURIComponent(url.hash.slice(1)).replace(/-/g, ' ') === heading.replace(/-/g, ' ');
  } catch { return false; }
}

// Only quote the section explicitly linked by the author of this Story.
function productContext(issue, origin, id, content) {
  const paragraphs = (issue.fields.description?.content ?? []).filter(node =>
    node.type === 'paragraph' && /^product context:/i.test(documentText(node).trim()));
  if (paragraphs.length !== 1) return null;
  const [paragraph] = paragraphs;
  const urls = links(paragraph);
  if (urls.length !== 1 || pageId(urls[0], origin) !== id) return null;
  const heading = storyQuote(documentText(paragraph).split(/context:/i)[1]);
  const blocks = content?.content ?? [];
  const matches = blocks.filter(block => block.type === 'heading' && documentText(block).trim() === heading);
  if (!heading || matches.length !== 1) return null;
  const section = new URL(urls[0]);
  section.search = section.pathname === '/wiki/pages/viewpage.action' ? '?pageId=' + id : '';
  if (!headingMatches(section, heading)) section.hash = '';
  // Preserve a copied Confluence heading link. A heading alone cannot tell us the anchor.
  // Compare individual statements. Combining the whole Story lets unrelated
  // mentions of the same roles and features swamp the actual point of concern.
  const keywords = text => new Set([...comparisonTerms(text)].filter(word => word.length >= 4 && !vagueWords.has(word)));
  const narrative = issue.fields.description.content
    .filter(node => node.type === 'paragraph' && !/^[a-z ]{1,40}:/i.test(documentText(node).trim()))
    .flatMap(node => documentText(node).split(/(?<=[.!?])\s+/))
    .map(text => storyQuote(text, 185)).filter(Boolean).slice(0, 12)
    .map(text => ({ text, terms: keywords(text) }));
  let best = 0;
  let context = null;
  const start = blocks.indexOf(matches[0]) + 1;
  for (const block of blocks.slice(start, start + 3)) {
    if (block.type !== 'paragraph') break;
    for (const sentence of documentText(block).split(/(?<=[.!?])\s+/)) {
      if (!storyQuote(sentence, 185)) continue;
      const words = [...keywords(sentence)];
      for (const { text, terms } of narrative) {
        const count = words.filter(word => terms.has(word)).length;
        if (count < 2) continue;
        const similarity = 2 * count / (words.length + terms.size);
        if (similarity > best) {
          best = similarity;
          context = { heading, sentence, text, url: section.href };
        }
      }
    }
  }
  return context;
}

// Keep each decision field with its actual heading. The panel only reads these
// locations after the viewer, page version and link path have been rechecked.
function decisionSections(content) {
  let heading;
  const sections = {};
  const counts = new Map();
  for (const block of content?.content ?? []) {
    if (block.type === 'heading') {
      heading = storyQuote(documentText(block), 90);
      if (heading) counts.set(heading, (counts.get(heading) ?? 0) + 1);
    }
    for (const line of documentText(block).split('\n')) {
      const field = /^(not before|decision|launch conditions confirmed for|confirmed by)(?:\s*:|$)/i.exec(line.trim());
      if (field && heading) sections[field[1].toLowerCase()] = heading;
    }
  }
  return Object.fromEntries(Object.entries(sections).filter(([, name]) => counts.get(name) === 1));
}

// Use only a section link present on the confirmed Jira path. Never generate
// fragments from titles, or carry tracking parameters into the reader's link.
function sectionLinks(page, urls, origin) {
  const result = Object.create(null);
  for (const value of urls) {
    if (pageId(value, origin) !== page.id) continue;
    const url = new URL(value);
    if (!url.hash) continue;
    const headings = [...new Set(Object.values(page.sections))].filter(name => headingMatches(url, name));
    if (headings.length !== 1) continue;
    url.search = url.pathname === '/wiki/pages/viewpage.action' ? '?pageId=' + page.id : '';
    result[headings[0]] = url.href;
  }
  return result;
}

function pagePassages(page, issue, origin) {
  try {
    const content = JSON.parse(page.body?.atlas_doc_format?.value);
    if (!Array.isArray(content?.content)) return null;
    // A new section ends the preceding field, even when the heading is prose.
    const text = content.content.map(block => {
      const line = documentText(block);
      return block.type === 'heading' && !line.includes(':') ? '# ' + line : line;
    }).join('\n');
    return { text, sections: decisionSections(content), context: productContext(issue, origin, page.id, content) };
  } catch { return null; }
}

export function advisorSources({ background = false, siteUrl, acceptanceFieldId } = {}) {
  const authenticated = background ? api.asApp() : api.asUser();
  const safeRequest = async (operation) => {
    try {
      const response = await operation();
      if (background && !response.ok) {
        const error = new Error('Jira could not supply the story');
        error.status = response.status;
        error.retryAfter = Number(response.headers?.get('retry-after')) || undefined;
        throw error;
      }
      return response;
    }
    catch (error) {
      if (background || error?.name === 'NEEDS_AUTHENTICATION_ERR') throw error;
      return null;
    }
  };
  const actor = {
    requestJira: (...args) => safeRequest(() => authenticated.requestJira(...args)),
    requestConfluence: (...args) => safeRequest(() => authenticated.requestConfluence(...args)),
  };
  let acceptanceFields;
  let acceptanceUnavailable = false;
  let siteResolved = background || Boolean(siteUrl);
  async function readIssue(id) {
    if (!siteResolved) {
      siteResolved = true;
      const server = await read(await actor.requestJira(route`/rest/api/3/serverInfo`));
      siteUrl = server?.baseUrl;
    }
    if (!acceptanceFields) {
      if (acceptanceFieldId) acceptanceFields = [acceptanceFieldId];
      else {
        const fields = await read(await actor.requestJira(route`/rest/api/3/field`));
        acceptanceUnavailable = !Array.isArray(fields);
        acceptanceFields = (Array.isArray(fields) ? fields : []).filter((field) => /^acceptance criteria$/i.test(field.name?.trim() ?? '') && /^customfield_[0-9]+$/.test(field.id)).map((field) => field.id);
        if (acceptanceFields.length > 1) { acceptanceUnavailable = true; acceptanceFields = []; }
      }
    }
    const requested = [issueFields, ...(!background ? ['resolution'] : []), ...acceptanceFields].join(',');
    const issue = await read(await actor.requestJira(route`/rest/api/3/issue/${id}?fields=${requested}`));
    if (!issue?.fields) return null;
    return { ...issue, siteUrl, fields: { ...issue.fields,
      acceptanceUnavailable: acceptanceUnavailable || acceptanceFields.some((field) => !(field in issue.fields)),
      acceptanceCriteria: acceptanceFields.map((field) => documentText(issue.fields[field])).filter(Boolean).join('\n') } };
  }
  async function readPage(id) {
    return read(await actor.requestConfluence(route`/wiki/api/v2/pages/${id}?body-format=atlas_doc_format`));
  }
  async function pageLinks(candidate, origin) {
    const remote = await read(await actor.requestJira(route`/rest/api/3/issue/${candidate.id}/remotelink`));
    const urls = [...links(candidate.fields.description), ...(Array.isArray(remote) ? remote.map((link) => link?.object?.url) : [])];
    return { urls, ids: new Set(urls.map((url) => pageId(url, origin)).filter(Boolean)), complete: Array.isArray(remote) };
  }

  async function linkedPages(issue, candidates, { checkedPageIds = [] } = {}) {
    if (background) throw new Error('Background evidence discovery is disabled');
    const story = issueCitation(issue);
    if (!story) return { pages: [], checkedPageIds, complete: false };
    const origin = new URL(story.url).origin;

    let complete = true;
    const pageOrigins = new Map();
    const linked = await Promise.all(candidates.map((candidate) => pageLinks(candidate, origin)));
    for (const [index, { ids, complete: readable }] of linked.entries()) {
      if (!readable) complete = false;
      for (const id of ids) {
        const origins = pageOrigins.get(id) ?? [];
        origins.push(candidates[index].id);
        pageOrigins.set(id, origins);
      }
    }

    const remaining = 3 - checkedPageIds.length;
    const unseen = [...pageOrigins.keys()].filter(id => !checkedPageIds.includes(id));
    if (unseen.length > remaining) complete = false;
    const selectedIds = unseen.slice(0, remaining);
    const pageResults = await Promise.all(selectedIds.map(async (id) => {
      const page = await readPage(id);
      if (!page || page.id !== id || page.status !== 'current' || !Number.isSafeInteger(page.version?.number)) {
        return null;
      }
      const passages = pagePassages(page, issue, origin);
      if (!passages) return null;
      const fresh = await readPage(id);
      if (fresh?.id !== id || fresh.status !== 'current' || fresh.version?.number !== page.version.number) return null;
      const citation = { label: page.title, url: `${origin}/wiki/pages/viewpage.action?pageId=${id}`, revision: `Confluence ${page.version.number}` };
      return { id, ...passages, version: page.version.number, citation, origins: pageOrigins.get(id) };
    }));
    const pages = pageResults.filter(Boolean);
    if (pages.length !== selectedIds.length) complete = false;
    return { pages, pageOrigins, checkedPageIds: [...checkedPageIds, ...selectedIds], complete };
  }
  return {
    readIssue,
    readPage,
    linkedPages,
    async confirmPages(issue, pages, candidates) {
      if (background) throw new Error('Background evidence discovery is disabled');
      const originIds = new Set(pages.flatMap((page) => page.origins));
      const originIssues = new Map(candidates.filter(({ id }) => originIds.has(id)).map((candidate) => [candidate.id, candidate]));
      const story = issueCitation(issue);
      if (!story) return { pages: [], complete: !pages.length };
      const origin = new URL(story.url).origin;
      const links = new Map(await Promise.all([...originIssues].map(async ([id, candidate]) => {
        return [id, await pageLinks(candidate, origin)];
      })));
      const results = await Promise.all(pages.map(async ({ origins, ...page }) => {
        const via = links.get(issue.id)?.ids.has(page.id) && origins.includes(issue.id)
          ? issue.id : origins.find(id => links.get(id)?.ids.has(page.id));
        if (!via) return null;
        const current = await readPage(page.id);
        if (current?.id !== page.id || current.status !== 'current' || current.version?.number !== page.version ||
            current.title !== page.citation.label) return null;
        const passages = pagePassages(current, issue, origin);
        if (!passages || passages.text !== page.text) return null;
        const verified = { ...page, ...passages };
        const sectionUrls = sectionLinks(verified, links.get(via).urls, origin);
        if (via === issue.id) return { ...verified, sectionUrls };
        const { label, url, revision } = issueCitation(originIssues.get(via));
        return { ...verified, sectionUrls, via: { label, url, revision } };
      }));
      const confirmed = results.filter(Boolean);
      return { pages: confirmed, complete: confirmed.length === pages.length && [...links.values()].every(({ complete }) => complete) };
    },
    async evidence(issue, settings) {
      if (background) throw new Error('Background evidence discovery is disabled');
      let complete = true;
      const coverage = ['The standard Jira review searches up to 20 recent issues in the enrolled project. It inspects up to six candidates, four explicit issue links, and three linked Confluence pages.'];
      const title = titleTerms(issue.fields.summary);
      const terms = [...title].sort((left, right) => right.length - left.length).slice(0, 4);
      let matches = [];
      if (terms.length) {
        const jql = `project = ${settings.projectId} AND id != ${issue.id} AND (${terms.map((term) => `text ~ "${term}"`).join(' OR ')}) ORDER BY updated DESC`;
        const result = await read(await actor.requestJira(route`/rest/api/3/search/jql`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ jql, fields: issueFields.split(','), maxResults: 20 }) }));
        if (result?.issues && result.isLast !== false && !result.nextPageToken) matches = result.issues;
        else { complete = false; matches = result?.issues ?? []; }
        coverage.push(`Searched title terms: ${terms.join(', ')}. The search includes open and completed work visible to you.`);
      } else { complete = false; coverage.push('No usable search terms in the title.'); }
      const searchCount = matches.length;
      const request = comparisonTerms(issue.fields.summary);
      const fields = comparisonFields(issue);
      matches = matches.map(candidate => {
        const summary = candidate.fields?.summary;
        const other = candidate.fields && comparisonFields(candidate);
        const exact = fields && other && fields.every((value, index) => value === other[index]);
        const literal = hasTitleOverlap(title, summary);
        const known = literal && (exact || hasIssueLink(issue, candidate));
        return { candidate, score: known ? Infinity : titleScore(request, comparisonTerms(summary), literal) };
      }).filter(entry => entry.score > 0)
        .sort((left, right) => right.score - left.score).map(entry => entry.candidate);
      if (matches.length !== searchCount) {
        coverage.push(`Screened out ${searchCount - matches.length} keyword hits without a strong title match. Graph can check differently worded work.`);
      }
      const linkedIds = [...new Set((issue.fields.issuelinks ?? []).map((link) => issueLinkTarget(link)?.id).filter(Boolean))];
      if (linkedIds.length > 4) complete = false;
      const requestedLinks = linkedIds.slice(0, 4);
      const linkedResults = await Promise.all(requestedLinks.map(readIssue));
      for (const [index, linked] of linkedResults.entries()) {
        if (linked?.id === requestedLinks[index] && linked.fields.project?.id === settings.projectId && hasIssueLink(issue, linked)) {
          matches.unshift(linked);
        } else complete = false;
      }

      // Prefer a direct read over a search snapshot. Shared words alone cannot override conflicting fields.
      const isRelevant = candidate => hasIssueLink(issue, candidate) ||
        !comparisonConflict(fields, comparisonFields(candidate));
      const discovered = new Map();
      for (const candidate of matches) {
        if (candidate.id === issue.id || candidate.fields?.project?.id !== settings.projectId || discovered.has(candidate.id)) continue;
        if (isRelevant(candidate)) discovered.set(candidate.id, { ...candidate, siteUrl });
        else complete = false;
      }
      if (discovered.size > 6) complete = false;
      const candidates = [...discovered.values()].slice(0, 6);
      if (!issueCitation(issue)) coverage.push('The site URL could not be verified. Citation links and Confluence discovery are unavailable.');
      const pageSources = candidates.filter(candidate => matchKind(issue, fields, candidate) !== 'title');
      const linked = await linkedPages(issue, [issue, ...pageSources]);
      complete &&= linked.complete;
      const issues = [];
      const refreshed = await Promise.all(candidates.map((candidate) => readIssue(candidate.id)));
      for (const [index, candidate] of candidates.entries()) {
        const fresh = refreshed[index];
        if (fresh?.id === candidate.id && fresh.key === candidate.key &&
            fresh.fields.project?.id === settings.projectId && fresh.fields.updated === candidate.fields.updated &&
            isRelevant(fresh)) {
          issues.push({ ...fresh, match: matchBasis(issue, fields, fresh) });
        } else complete = false;
      }
      const readableOrigins = new Set([issue.id, ...issues.filter(candidate => candidate.match.kind !== 'title').map(candidate => candidate.id)]);
      const pages = linked.pages
        .map((page) => ({ ...page, origins: page.origins.filter((id) => readableOrigins.has(id)) }))
        .filter(({ origins }) => origins.length);
      complete &&= pages.length === linked.pages.length;
      if (!pages.length) coverage.push('The standard Jira review found no current readable linked Confluence page.');
      coverage.push('Only accessible, unchanged sources are shown. Some sources may be omitted or unavailable; no hidden titles, URLs, or excerpts are returned. Evidence beyond the quoted passage requires opening the source.');
      const pageGap = !linked.complete || pages.length !== linked.pages.length;
      return { issues, pages, checkedPageIds: linked.checkedPageIds, pageGap, complete, coverage };
    },
  };
}
