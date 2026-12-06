// Minimal GitHub REST client: read files and write several files in one commit.

export type RepoEnv = { GITHUB_REPO: string; GITHUB_BRANCH: string; GITHUB_REPO_TOKEN: string };

export type NewFile = { path: string; text?: string; bytes?: Uint8Array };

export class GitHub {
  constructor(private env: RepoEnv) {}

  private async api<T = any>(path: string, init: RequestInit = {}): Promise<T> {
    const res = await fetch(`https://api.github.com/repos/${this.env.GITHUB_REPO}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${this.env.GITHUB_REPO_TOKEN}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "ajdmjakiur-mcp-publisher",
        ...(init.body ? { "Content-Type": "application/json" } : {}),
      },
    });
    if (!res.ok) {
      const text = await res.text();
      const e = new Error(`GitHub ${init.method ?? "GET"} ${path} -> ${res.status}: ${text.slice(0, 300)}`);
      (e as any).status = res.status;
      throw e;
    }
    return res.status === 204 ? (undefined as T) : res.json();
  }

  /** File text at the branch head, or null if it does not exist. */
  async readText(path: string): Promise<string | null> {
    try {
      const f = await this.api<{ content: string; encoding: string }>(`/contents/${encodePath(path)}?ref=${this.env.GITHUB_BRANCH}`);
      return new TextDecoder().decode(base64ToBytes(f.content));
    } catch (e: any) {
      if (e.status === 404) return null;
      throw e;
    }
  }

  async exists(path: string): Promise<boolean> {
    try {
      await this.api(`/contents/${encodePath(path)}?ref=${this.env.GITHUB_BRANCH}`, { method: "GET" });
      return true;
    } catch (e: any) {
      if (e.status === 404) return false;
      throw e;
    }
  }

  /** Paths under a folder at the branch head. */
  async list(dir: string): Promise<{ name: string; type: string }[]> {
    try {
      return await this.api(`/contents/${encodePath(dir)}?ref=${this.env.GITHUB_BRANCH}`);
    } catch (e: any) {
      if (e.status === 404) return [];
      throw e;
    }
  }

  /** Write files in a single commit on top of the branch head (fast-forward only, never forced). */
  async commit(message: string, files: NewFile[]): Promise<{ sha: string; url: string }> {
    const branch = this.env.GITHUB_BRANCH;
    const ref = await this.api<{ object: { sha: string } }>(`/git/ref/heads/${branch}`);
    const head = await this.api<{ tree: { sha: string } }>(`/git/commits/${ref.object.sha}`);
    const tree = [];
    for (const f of files) {
      if (f.bytes) {
        const blob = await this.api<{ sha: string }>(`/git/blobs`, {
          method: "POST",
          body: JSON.stringify({ content: bytesToBase64(f.bytes), encoding: "base64" }),
        });
        tree.push({ path: f.path, mode: "100644", type: "blob", sha: blob.sha });
      } else {
        tree.push({ path: f.path, mode: "100644", type: "blob", content: f.text ?? "" });
      }
    }
    const newTree = await this.api<{ sha: string }>(`/git/trees`, {
      method: "POST",
      body: JSON.stringify({ base_tree: head.tree.sha, tree }),
    });
    const c = await this.api<{ sha: string; html_url: string }>(`/git/commits`, {
      method: "POST",
      body: JSON.stringify({ message, tree: newTree.sha, parents: [ref.object.sha] }),
    });
    await this.api(`/git/refs/heads/${branch}`, { method: "PATCH", body: JSON.stringify({ sha: c.sha, force: false }) });
    return { sha: c.sha, url: c.html_url };
  }

  /** Latest deploy workflow runs on the branch. */
  async runs(limit = 5): Promise<{ sha: string; status: string; conclusion: string | null; url: string; created: string; title: string }[]> {
    const r = await this.api<{ workflow_runs: any[] }>(`/actions/runs?branch=${this.env.GITHUB_BRANCH}&per_page=${limit}`);
    return r.workflow_runs.map((w) => ({
      sha: w.head_sha,
      status: w.status,
      conclusion: w.conclusion,
      url: w.html_url,
      created: w.created_at,
      title: w.display_title,
    }));
  }
}

const encodePath = (p: string) => p.split("/").map(encodeURIComponent).join("/");

export function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64.replace(/\s+/g, ""));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function bytesToBase64(b: Uint8Array): string {
  let s = "";
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
}
