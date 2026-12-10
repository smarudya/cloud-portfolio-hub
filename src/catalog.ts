export type PackId = 'A' | 'B';

export interface Pack {
  id: PackId;
  label: string;
  name: string;
  brief: string;
  thesis: string;
}

export interface Tag {
  id: string;
  label: string;
}

export interface Project {
  repo: string;
  title: string;
  pack: PackId;
  stage: string;
  valueProp: string;
  signal: string;
  tags: string[];
  stack: string[];
}

export interface Thread {
  label: string;
  from: string;
  to: string;
  note: string;
}

export interface Catalog {
  version: number;
  owner: string;
  thesis: string;
  read60: { title: string; body: string }[];
  packs: Pack[];
  tags: Tag[];
  projects: Project[];
  threads: Thread[];
}

export interface LiveRepo {
  pushedAt: string;
  stars: number;
}

export type LiveData = Map<string, LiveRepo>;

export async function loadCatalog(): Promise<Catalog> {
  const res = await fetch(`${import.meta.env.BASE_URL}data/projects.json`, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Catalog request failed with HTTP ${res.status}`);
  return (await res.json()) as Catalog;
}

const LIVE_KEY = 'cph:live:v1';
const LIVE_TTL_MS = 30 * 60 * 1000;

// Unauthenticated GitHub API allows 60 requests/hour per IP, so results are cached per session.
export async function loadLive(owner: string, timeoutMs = 4000): Promise<LiveData | null> {
  const cached = readCache();
  if (cached) return cached;

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(owner)}/repos?per_page=100&type=owner`, {
      signal: ctrl.signal,
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!res.ok) return null;
    const repos = (await res.json()) as { name: string; pushed_at: string; stargazers_count: number }[];
    const live: LiveData = new Map(repos.map((r) => [r.name, { pushedAt: r.pushed_at, stars: r.stargazers_count }]));
    writeCache(live);
    return live;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function readCache(): LiveData | null {
  try {
    const raw = sessionStorage.getItem(LIVE_KEY);
    if (!raw) return null;
    const { at, data } = JSON.parse(raw) as { at: number; data: [string, LiveRepo][] };
    return Date.now() - at < LIVE_TTL_MS ? new Map(data) : null;
  } catch {
    return null;
  }
}

function writeCache(live: LiveData): void {
  try {
    sessionStorage.setItem(LIVE_KEY, JSON.stringify({ at: Date.now(), data: [...live] }));
  } catch {
    // Storage can be unavailable (private mode, quota); live data still renders for this page view.
  }
}
