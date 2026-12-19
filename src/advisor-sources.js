import api, { route } from '@forge/api';
import { documentText, issueCitation } from './advisor.js';

const commonWords = new Set([
  'allow', 'allows', 'want', 'with', 'from', 'their', 'that', 'this', 'into', 'user', 'users',
  'story', 'enable', 'should', 'student', 'students', 'classmate', 'classmates', 'campus', 'commons',
  'support', 'make', 'show', 'view', 'open', 'feature', 'people', 'option', 'optional', 'add', 'let',
]);
const issueFields = 'summary,description,project,issuetype,status,updated,issuelinks';

function titleTerms(summary = '') {
  return [...new Set((summary.toLowerCase().match(/[a-z0-9]{3,}/g) ?? [])
    .filter((term) => !commonWords.has(term)))];
}

function hasTitleOverlap(terms, candidateTitle) {
  const other = new Set(titleTerms(candidateTitle));
  const shared = terms.filter((term) => other.has(term));
  return shared.length >= 2 || (terms.length === 1 && shared.length === 1);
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
    const id = /\/wiki\/(?:spaces\/[^/]+\/pages\/|pages\/)(\d+)(?:\/|$)/.exec(url.pathname)?.[1] ?? (url.pathname === '/wiki/pages/viewpage.action' ? url.searchParams.get('pageId') : null);
    return /^[1-9][0-9]*$/.test(id ?? '') ? id : null;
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
    const requested = [issueFields, ...acceptanceFields].join(',');
    const issue = await read(await actor.requestJira(route`/rest/api/3/issue/${id}?fields=${requested}`));
    if (!issue?.fields) return null;
    return { ...issue, siteUrl, fields: { ...issue.fields,
      acceptanceUnavailable: acceptanceUnavailable || acceptanceFields.some((field) => !(field in issue.fields)),
      acceptanceCriteria: acceptanceFields.map((field) => documentText(issue.fields[field])).filter(Boolean).join('\n') } };
  }
  async function readPage(id) {
    return read(await actor.requestConfluence(route`/wiki/api/v2/pages/${id}?body-format=atlas_doc_format`));
  }
  return {
    readIssue,
    readPage,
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
      matches = matches.filter((candidate) => hasTitleOverlap(title, candidate.fields?.summary));
      if (matches.length !== searchCount) {
        coverage.push(`Screened out ${searchCount - matches.length} keyword hits without a strong title match. Graph can check differently worded work.`);
      }
      const linkedIds = (issue.fields.issuelinks ?? []).map((link) => (link.inwardIssue ?? link.outwardIssue)?.id).filter(Boolean);
      if (linkedIds.length > 4) complete = false;
      const linkedResults = await Promise.all(linkedIds.slice(0, 4).map(readIssue));
      for (const linked of linkedResults) {
        if (linked?.fields?.project?.id === settings.projectId) matches.unshift(linked);
        else complete = false;
      }
      matches = matches.map((candidate) => ({ ...candidate, siteUrl }));
      const discovered = [...new Map(matches.filter((item) => item.id !== issue.id && item.fields?.project?.id === settings.projectId).map((item) => [item.id, item])).values()];
      if (discovered.length > 6) complete = false;
      const candidates = discovered.slice(0, 6);
      const citation = issueCitation(issue);
      const origin = citation ? new URL(citation.url).origin : null;
      if (!origin) { complete = false; coverage.push('The site URL could not be verified. Citation links and Confluence discovery are unavailable.'); }
      const pageOrigins = new Map();
      const linkSources = [issue, ...candidates];
      const remoteResults = await Promise.all(linkSources.map((candidate) => actor.requestJira(route`/rest/api/3/issue/${candidate.id}/remotelink`).then(read)));
      for (const [index, candidate] of linkSources.entries()) {
        const remote = remoteResults[index];
        if (!remote) complete = false;
        const urls = [...links(candidate.fields.description), ...(remote ?? []).map((link) => link.object?.url).filter(Boolean)];
        for (const url of urls) {
          const id = pageId(url, origin);
          if (id) {
            const origins = pageOrigins.get(id) ?? new Set();
            origins.add(candidate.id);
            pageOrigins.set(id, origins);
          }
        }
      }
      if (pageOrigins.size > 3) complete = false;
      const pageResults = await Promise.all([...pageOrigins.keys()].slice(0, 3).map(async (id) => {
        const page = await readPage(id);
        if (!page || page.id !== id || page.status !== 'current' || !Number.isSafeInteger(page.version?.number)) { complete = false; return null; }
        let content;
        try { content = JSON.parse(page.body?.atlas_doc_format?.value); } catch { complete = false; return null; }
        const fresh = await readPage(id);
        if (fresh?.id !== id || fresh.status !== 'current' || fresh.version?.number !== page.version.number) { complete = false; return null; }
        return { id, text: documentText(content), version: page.version.number, citation: { label: page.title, url: `${origin}/wiki/pages/viewpage.action?pageId=${id}`, revision: `Confluence ${page.version.number}`, passage: documentText(content).slice(0, 1800) } };
      }));
      const issues = [];
      const refreshed = await Promise.all(candidates.map((candidate) => readIssue(candidate.id)));
      for (const [index, candidate] of candidates.entries()) {
        const fresh = refreshed[index];
        if (fresh?.id === candidate.id && fresh.fields.project?.id === settings.projectId && fresh.fields.updated === candidate.fields.updated) issues.push(fresh);
        else complete = false;
      }
      const readableOrigins = new Set([issue.id, ...issues.map((candidate) => candidate.id)]);
      const pages = pageResults.filter((page) =>
        page && [...pageOrigins.get(page.id)].some((id) => readableOrigins.has(id)));
      if (!pages.length) coverage.push('No current readable linked Confluence page was found.');
      coverage.push('Only accessible, unchanged sources are shown. Some sources may be omitted or unavailable; no hidden titles, URLs, or excerpts are returned. Evidence beyond the quoted passage requires opening the source.');
      return { issues, pages, complete, coverage };
    },
  };
}
