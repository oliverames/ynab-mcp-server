import { connectorOrigins } from "./connector-origin.js";

function isExactResource(value, resource) {
  return value === resource || (Array.isArray(value) && value.length === 1 && value[0] === resource);
}

export async function captureSameOriginGrantIds(env, oauthProvider, { userId, clientId }) {
  if (!userId || !clientId || typeof oauthProvider?.listUserGrants !== "function" ||
      typeof env.OAUTH_KV?.get !== "function") {
    throw new Error("Grant replacement requires configured provider storage and identity");
  }
  const resource = `${connectorOrigins(env).canonicalOrigin}/mcp`;
  const grantIds = new Set();
  const cursors = new Set();
  let cursor;
  do {
    const page = await oauthProvider.listUserGrants(userId, { cursor, limit: 100 });
    if (!Array.isArray(page?.items)) throw new Error("Could not inspect existing connector grants");
    for (const summary of page.items) {
      if (summary?.userId !== userId || summary?.clientId !== clientId || typeof summary.id !== "string") continue;
      const stored = await env.OAUTH_KV.get(`grant:${userId}:${summary.id}`, { type: "json" });
      if (stored?.id === summary.id && stored.userId === userId && stored.clientId === clientId && isExactResource(stored.resource, resource)) {
        grantIds.add(summary.id);
      }
    }
    cursor = page.cursor;
    if (cursor) {
      if (cursors.has(cursor)) throw new Error("Could not finish inspecting existing connector grants");
      cursors.add(cursor);
    }
  } while (cursor);
  return [...grantIds];
}

export async function revokeCapturedGrants(oauthProvider, userId, grantIds) {
  await Promise.allSettled(grantIds.map(async (grantId) => oauthProvider.revokeGrant(grantId, userId)));
}
