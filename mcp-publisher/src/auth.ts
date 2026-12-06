// /authorize and /callback: ask for consent, sign in with GitHub, allow only listed accounts.
import { AuthorizationError, CimdFetchError, authorizationErrorRedirect, type ConsentDescription, type OAuthHelpers } from "@cloudflare/workers-oauth-provider";

export type AuthEnv = {
  OAUTH_PROVIDER: OAuthHelpers;
  PUBLIC_URL: string;
  GITHUB_CLIENT_ID: string;
  GITHUB_CLIENT_SECRET: string;
  ALLOWED_GITHUB_LOGINS: string;
  CONSENT_SECRET: string;
};

export const SCOPE = "blog";

const esc = (v: string) => v.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function isAllowed(env: AuthEnv, login: string): boolean {
  const allowed = env.ALLOWED_GITHUB_LOGINS.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  return allowed.includes(login.toLowerCase());
}

function page(title: string, body: string, headers = new Headers(), status = 200): Response {
  headers.set("Content-Type", "text/html; charset=utf-8");
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)}</title>
<style>body{font:16px/1.5 system-ui,sans-serif;max-width:34rem;margin:4rem auto;padding:0 1.25rem;color:#18181b}h1{font-size:1.4rem}.box{border:1px solid #e4e4e7;border-radius:12px;padding:1.25rem}.warn{background:#fef3c7;padding:.75rem;border-radius:8px}button{font:inherit;padding:.6rem 1.2rem;border-radius:8px;border:1px solid #18181b;cursor:pointer}.go{background:#18181b;color:#fff}code{background:#f4f4f5;padding:.1rem .3rem;border-radius:4px}</style></head><body>${body}</body></html>`,
    { status, headers },
  );
}

function consentPage(d: ConsentDescription, handle: string, headers: Headers): Response {
  const who = d.clientDomain ? `published by <strong>${esc(d.clientDomain)}</strong>` : "an app that registered itself (its name is not verified)";
  return page(
    "Allow access to the ajdmjakiur.com blog",
    `<h1>Allow <strong>${esc(d.clientName)}</strong> to publish to ajdmjakiur.com?</h1>
<div class="box"><p>This is ${who}. Access will be sent to <strong>${esc(d.redirectHost)}</strong>.</p>
${d.redirectIsLoopback ? '<p class="warn"><strong>This sends access to an app on your computer.</strong> Continue only if you just started connecting from it.</p>' : ""}
<p>It will be able to read the site's articles and publish or update articles on the blog. You will sign in with GitHub next; only approved GitHub accounts are accepted.</p>
<form method="post"><input type="hidden" name="handle" value="${esc(handle)}">
<button class="go" name="decision" value="approve">Allow and sign in with GitHub</button> <button name="decision" value="deny">Deny</button></form></div>`,
    headers,
  );
}

async function s256(verifier: string): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  return btoa(String.fromCharCode(...new Uint8Array(hash))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function randomVerifier(): string {
  const b = crypto.getRandomValues(new Uint8Array(48));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function toGitHub(env: AuthEnv, approved: { request: any; headers: Headers }): Promise<Response> {
  const verifier = randomVerifier();
  const { state, headers } = await env.OAUTH_PROVIDER.beginUpstream(approved.request, { data: { verifier }, headers: approved.headers });
  const u = new URL("https://github.com/login/oauth/authorize");
  u.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
  u.searchParams.set("redirect_uri", `${env.PUBLIC_URL}/callback`);
  u.searchParams.set("scope", "read:user");
  u.searchParams.set("state", state);
  u.searchParams.set("code_challenge", await s256(verifier));
  u.searchParams.set("code_challenge_method", "S256");
  u.searchParams.set("allow_signup", "false");
  headers.set("Location", u.toString());
  return new Response(null, { status: 302, headers });
}

export async function handleAuth(req: Request, env: AuthEnv): Promise<Response> {
  const url = new URL(req.url);
  const oauth = env.OAUTH_PROVIDER;
  const remember = { secret: env.CONSENT_SECRET, maxAgeSeconds: 60 * 60 * 24 * 30 };
  try {
    if (url.pathname === "/authorize" && req.method === "GET") {
      const request = await oauth.parseAuthRequest(req);
      const details = await oauth.describeConsent(request);
      if (await oauth.isConsentRemembered(req, request, remember)) {
        return toGitHub(env, { request: { ...request, scope: [SCOPE] }, headers: new Headers() });
      }
      const consent = await oauth.beginConsent(request);
      return consentPage(details, consent.handle, consent.headers);
    }

    if (url.pathname === "/authorize" && req.method === "POST") {
      const form = await req.formData();
      const handle = String(form.get("handle") ?? "");
      if (form.get("decision") !== "approve") {
        const denied = await oauth.denyConsent(req, handle);
        return new Response(null, { status: 302, headers: denied.headers });
      }
      const approved = await oauth.approveConsent(req, handle, { scope: [SCOPE], remember });
      return toGitHub(env, approved);
    }

    if (url.pathname === "/callback") {
      const { request: original, data, headers } = await oauth.finishUpstream<{ verifier: string }>(req);
      const code = url.searchParams.get("code");
      if (url.searchParams.get("error") || !code) {
        headers.set("Location", authorizationErrorRedirect(original, "access_denied", "GitHub sign-in was cancelled"));
        return new Response(null, { status: 302, headers });
      }
      const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json", "User-Agent": "ajdmjakiur-mcp-publisher" },
        body: JSON.stringify({
          client_id: env.GITHUB_CLIENT_ID,
          client_secret: env.GITHUB_CLIENT_SECRET,
          code,
          redirect_uri: `${env.PUBLIC_URL}/callback`,
          code_verifier: data.verifier,
        }),
      });
      const token = (await tokenRes.json()) as { access_token?: string; error?: string };
      if (!token.access_token) return page("Sign-in failed", `<h1>GitHub sign-in failed</h1><p>${esc(token.error ?? "No token returned")}. Close this tab and try connecting again.</p>`, headers, 400);
      const userRes = await fetch("https://api.github.com/user", {
        headers: { Authorization: `Bearer ${token.access_token}`, "User-Agent": "ajdmjakiur-mcp-publisher", Accept: "application/vnd.github+json" },
      });
      const user = (await userRes.json()) as { id: number; login: string };
      // The GitHub token was only needed to learn who signed in; it is not stored.
      if (!user?.login || !isAllowed(env, user.login)) {
        headers.set("Location", authorizationErrorRedirect(original, "access_denied", "This GitHub account may not publish to this site"));
        return new Response(null, { status: 302, headers });
      }
      const { redirectTo } = await oauth.completeAuthorization({
        request: original,
        userId: String(user.id),
        metadata: { login: user.login },
        scope: original.scope,
        props: { login: user.login },
      });
      headers.set("Location", redirectTo);
      return new Response(null, { status: 302, headers });
    }

    if (url.pathname === "/") {
      return page(
        "ajdmjakiur.com blog publisher",
        `<h1>ajdmjakiur.com blog publisher</h1><p>This is a private MCP server. Add <code>${esc(env.PUBLIC_URL)}/mcp</code> as a connector in ChatGPT or Claude, then sign in with an approved GitHub account.</p>`,
      );
    }
    return new Response("Not found", { status: 404 });
  } catch (error) {
    if (error instanceof AuthorizationError && error.redirectTo) return Response.redirect(error.redirectTo, 302);
    if (error instanceof AuthorizationError || error instanceof CimdFetchError) {
      const message = error instanceof AuthorizationError ? error.description : "This app could not be verified.";
      return page("Authorization error", `<h1>Could not connect</h1><p>${esc(message)}</p><p>Close this tab and start connecting again from your AI app.</p>`, new Headers(), 400);
    }
    throw error;
  }
}
