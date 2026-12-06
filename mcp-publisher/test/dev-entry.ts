// Local testing only (npx wrangler dev test/dev-entry.ts): the MCP tools without sign-in. Never deployed.
import { createMcpHandler } from "agents/mcp/server";
import { createServer } from "../src/tools.ts";

export default {
  fetch(request: Request, env: any, ctx: ExecutionContext) {
    return createMcpHandler(() => createServer(env, { login: "local-test" }), { route: "/mcp" })(request, env, ctx);
  },
};
