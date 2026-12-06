// Remote MCP server that publishes SEO-checked articles to ajdmjakiur.com.
// One Worker is both the OAuth authorization server (GitHub sign-in) and the MCP resource at /mcp.
import OAuthProvider, { insufficientScope, type OAuthResourceContext } from "@cloudflare/workers-oauth-provider";
import { createMcpHandler } from "agents/mcp/server";
import { env as moduleEnv } from "cloudflare:workers";
import { SCOPE, handleAuth, isAllowed, type AuthEnv } from "./auth.ts";
import { createServer, type ToolEnv } from "./tools.ts";

type Env = AuthEnv & ToolEnv & { OAUTH_KV: KVNamespace };
type Props = { login: string };

const BASE = (moduleEnv as unknown as Env).PUBLIC_URL;

const apiHandler = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext & OAuthResourceContext<Props>) {
    if (!ctx.auth.scope.includes(SCOPE)) return insufficientScope(ctx.auth, [SCOPE]);
    // Re-check on every call, so removing an account from the list cuts off its existing tokens.
    if (!isAllowed(env, ctx.props.login)) return new Response("Forbidden", { status: 403 });
    const handler = createMcpHandler(() => createServer(env, ctx.props), { route: "/mcp" });
    return handler(request, env, ctx);
  },
};

export default new OAuthProvider<Env>({
  apiRoute: "/mcp",
  apiHandler: apiHandler as any,
  defaultHandler: { fetch: (req, env) => handleAuth(req, env as Env) },
  authorizeEndpoint: "/authorize",
  tokenEndpoint: "/token",
  clientRegistrationEndpoint: "/register",
  scopesSupported: [SCOPE, "offline_access"],
  requiredScopes: [SCOPE],
  resourceMetadata: {
    resource: `${BASE}/mcp`,
    authorization_servers: [BASE],
    resource_name: "ajdmjakiur.com blog publisher",
  },
  clientIdMetadataDocumentEnabled: true,
  accessTokenTTL: 60 * 60,
  refreshTokenTTL: 60 * 60 * 24 * 30,
  refreshTokenIdleTTL: 60 * 60 * 24 * 30,
});
