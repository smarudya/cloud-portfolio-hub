import './styles.css';
import { loadCatalog, loadLive, type Catalog, type LiveData, type PackId, type Project } from './catalog';
import { flip, heroParallax, prefersReducedMotion, revealOnScroll, topbarOnScroll } from './motion';
import { renderCards, renderLive, renderLoadError, renderMap, renderTagFilters } from './view';

type PackFilter = 'all' | PackId;

interface FilterState {
  pack: PackFilter;
  tags: Set<string>;
  q: string;
}

const FALLBACK_OWNER = 'smarudya';
const state: FilterState = { pack: 'all', tags: new Set(), q: '' };

const byId = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;

function readUrl(c: Catalog): void {
  const params = new URLSearchParams(location.search);
  const pack = params.get('pack');
  if (pack === 'A' || pack === 'B') state.pack = pack;
  const known = new Set(c.tags.map((t) => t.id));
  state.tags = new Set((params.get('tags') ?? '').split(',').filter((t) => known.has(t)));
  state.q = (params.get('q') ?? '').slice(0, 80);
}

function writeUrl(): void {
  const params = new URLSearchParams();
  if (state.pack !== 'all') params.set('pack', state.pack);
  if (state.tags.size) params.set('tags', [...state.tags].join(','));
  if (state.q) params.set('q', state.q);
  const qs = params.toString();
  history.replaceState(null, '', `${location.pathname}${qs ? `?${qs}` : ''}${location.hash}`);
}

function haystack(p: Project): string {
  return [p.repo, p.title, p.valueProp, p.stage, ...p.stack, ...p.tags].join(' ').toLowerCase();
}

function main(c: Catalog): void {
  const grid = byId<HTMLUListElement>('grid');
  const status = byId('status');
  const empty = byId('empty');
  const search = byId<HTMLInputElement>('q');
  const projects = new Map(c.projects.map((p) => [p.repo, { project: p, text: haystack(p) }]));
  let liveState: 'pending' | 'live' | 'static' = 'pending';

  renderMap(c);
  renderTagFilters(c.tags, c.projects);
  renderCards(c);
  const cards = [...grid.querySelectorAll<HTMLElement>('[data-repo]')];

  const matches = (repo: string): boolean => {
    const entry = projects.get(repo);
    if (!entry) return false;
    const { project, text } = entry;
    if (state.pack !== 'all' && project.pack !== state.pack) return false;
    if (state.tags.size && !project.tags.some((t) => state.tags.has(t))) return false;
    const q = state.q.trim().toLowerCase();
    return !q || q.split(/\s+/).every((word) => text.includes(word));
  };

  const syncControls = (): void => {
    document.querySelectorAll<HTMLButtonElement>('[data-pack]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.pack === state.pack));
    });
    document.querySelectorAll<HTMLButtonElement>('#tag-filters [data-tag]').forEach((b) => {
      b.setAttribute('aria-pressed', String(state.tags.has(b.dataset.tag!)));
    });
    if (search.value !== state.q) search.value = state.q;
  };

  const updateStatus = (shown: number): void => {
    const source =
      liveState === 'live'
        ? 'push dates live from GitHub'
        : liveState === 'static'
          ? 'static catalog (GitHub API unavailable)'
          : 'checking GitHub';
    status.textContent = `Showing ${shown} of ${cards.length} labs · ${source}`;
  };

  const apply = (animate: boolean): void => {
    let shown = 0;
    const mutate = (): void => {
      shown = 0;
      for (const card of cards) {
        const visible = matches(card.dataset.repo!);
        card.hidden = !visible;
        if (visible) shown++;
      }
      empty.hidden = shown > 0;
      syncControls();
    };
    if (animate) {
      grid.classList.add('is-settled');
      flip(cards, mutate);
    } else {
      mutate();
    }
    updateStatus(shown);
    writeUrl();
  };

  const resetFilters = (): void => {
    state.pack = 'all';
    state.tags.clear();
    state.q = '';
  };

  const toggleTag = (tag: string): void => {
    if (state.tags.has(tag)) state.tags.delete(tag);
    else state.tags.add(tag);
    apply(true);
  };

  const focusCard = (repo: string): void => {
    const card = document.getElementById(`lab-${repo}`);
    if (!card) return;
    if (card.hidden) {
      resetFilters();
      apply(false);
    }
    card.classList.add('is-in');
    card.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
    card.classList.remove('is-focus');
    void card.offsetWidth;
    card.classList.add('is-focus');
    card.querySelector<HTMLAnchorElement>('.card__link')?.focus({ preventScroll: true });
  };

  document.querySelectorAll<HTMLButtonElement>('[data-pack]').forEach((b) =>
    b.addEventListener('click', () => {
      state.pack = b.dataset.pack as PackFilter;
      apply(true);
    }),
  );

  byId('tag-filters').addEventListener('click', (e) => {
    const btn = (e.target as Element).closest<HTMLButtonElement>('[data-tag]');
    if (btn) toggleTag(btn.dataset.tag!);
  });

  grid.addEventListener('click', (e) => {
    const btn = (e.target as Element).closest<HTMLButtonElement>('.chip--tag');
    if (!btn) return;
    toggleTag(btn.dataset.tag!);
    byId('filters').scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  });

  let debounce = 0;
  search.addEventListener('input', () => {
    clearTimeout(debounce);
    debounce = window.setTimeout(() => {
      state.q = search.value.slice(0, 80);
      apply(true);
    }, 140);
  });

  byId('reset').addEventListener('click', () => {
    resetFilters();
    apply(true);
  });

  document.querySelectorAll<HTMLAnchorElement>('[data-pack-link]').forEach((a) =>
    a.addEventListener('click', () => {
      resetFilters();
      state.pack = a.dataset.packLink as PackId;
      apply(false);
    }),
  );

  document.addEventListener('click', (e) => {
    const link = (e.target as Element).closest<HTMLAnchorElement>('a[data-focus]');
    if (!link) return;
    e.preventDefault();
    focusCard(link.dataset.focus!);
  });

  readUrl(c);
  apply(false);
  revealOnScroll(document);

  void loadLive(c.owner).then((live: LiveData | null) => {
    liveState = live ? 'live' : 'static';
    renderLive(live);
    updateStatus(cards.filter((card) => !card.hidden).length);
  });
}

topbarOnScroll(byId('topbar'));
heroParallax(byId('hero'), byId('hero-sheet'), byId('hero-copy'));

loadCatalog()
  .then(main)
  .catch((err: unknown) => {
    console.error(err);
    renderLoadError(FALLBACK_OWNER);
  });
