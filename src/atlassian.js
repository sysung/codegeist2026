import api, { route } from '@forge/api';

async function jsonOrNull(response) {
  return response.ok ? response.json() : null;
}

export function viewerSources() {
  const viewer = api.asUser();
  return {
    async canAdminister() {
      const result = await jsonOrNull(await viewer.requestJira(route`/rest/api/3/mypermissions?permissions=ADMINISTER`));
      return result?.permissions?.ADMINISTER?.havePermission === true;
    },
    async readIssue(issueId) {
      return jsonOrNull(await viewer.requestJira(route`/rest/api/3/issue/${issueId}?fields=project,components`));
    },
    async readPage(pageId) {
      return jsonOrNull(await viewer.requestConfluence(route`/wiki/api/v2/pages/${pageId}?body-format=atlas_doc_format`));
    },
  };
}
