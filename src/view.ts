import type { Catalog, LiveData, Pack, Project, Tag } from './catalog';

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (s: string): string => s.replace(/[&<>"']/g, (c) => ESCAPES[c]);

const repoUrl = (owner: string, repo: string): string =>
  `https://github.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;

const pad = (n: number): string => String(n).padStart(2, '0');

const focusLink = (repo: string): string =>
  `<a class="repo-link mono" href="#lab-${esc(repo)}" data-focus="${esc(repo)}">${esc(repo)}</a>`;

/** Escapes text, then turns any known repo name into a link that focuses its card. */
function linkRepos(text: string, repos: string[]): string {
  let html = esc(text);
  for (const repo of repos) html = html.split(repo).join(focusLink(repo));
  return html;
}

function byPack(c: Catalog): Map<Pack, Project[]> {
  return new Map(c.packs.map((p) => [p, c.projects.filter((x) => x.pack === p.id)]));
}

export function renderMap(c: Catalog): void {
  const repos = c.projects.map((p) => p.repo);
  document.getElementById('map-thesis')!.textContent = c.thesis;

  document.getElementById('read60')!.innerHTML = c.read60
    .map(
      (r, i) => `
      <li data-reveal>
        <span class="read60__n">${pad(i + 1)}</span>
        <h3>${esc(r.title)}</h3>
        <p>${linkRepos(r.body, repos)}</p>
      </li>`,
    )
    .join('');

  document.getElementById('lanes')!.innerHTML = [...byPack(c)]
    .map(
      ([pack, projects]) => `
      <article class="lane lane--${pack.id}" data-reveal>
        <header class="lane__head">
          <span class="lane__badge mono" aria-hidden="true">${esc(pack.id)}</span>
          <div>
            <h3>${esc(pack.label)} · ${esc(pack.name)}</h3>
            <p class="lane__brief mono">${esc(pack.brief)}</p>
          </div>
        </header>
        <p class="lane__thesis">${esc(pack.thesis)}</p>
        <ol class="lane__track">
          ${projects
            .map(
              (p, i) => `
            <li class="node">
              <a href="#lab-${esc(p.repo)}" data-focus="${esc(p.repo)}">
                <span class="node__step mono">${esc(pack.id)}·${pad(i + 1)} ${esc(p.stage)}</span>
                <span class="node__title">${esc(p.title)}</span>
              </a>
            </li>`,
            )
            .join('')}
        </ol>
      </article>`,
    )
    .join('');

  document.getElementById('threads')!.innerHTML = `
    <h3 class="threads__title" data-reveal>Threads across the packs</h3>
    <ul class="threads__list">
      ${c.threads
        .map(
          (t) => `
        <li data-reveal>
          <p class="threads__label mono">${esc(t.label)}</p>
          <p class="threads__path">${focusLink(t.from)} <span class="arrow" aria-label="leads to">→</span> ${focusLink(t.to)}</p>
          <p class="threads__note">${esc(t.note)}</p>
        </li>`,
        )
        .join('')}
    </ul>`;
}

export function renderTagFilters(tags: Tag[], projects: Project[]): void {
  document.getElementById('tag-filters')!.innerHTML = tags
    .map((t) => {
      const count = projects.filter((p) => p.tags.includes(t.id)).length;
      return `<button type="button" class="chip chip--filter" data-tag="${esc(t.id)}" aria-pressed="false">${esc(
        t.label,
      )}<span class="chip__count">${count}</span></button>`;
    })
    .join('');
}

export function renderCards(c: Catalog): void {
  const tagLabel = new Map(c.tags.map((t) => [t.id, t.label]));
  const grid = document.getElementById('grid')!;
  grid.innerHTML = [...byPack(c)]
    .flatMap(([pack, projects]) =>
      projects.map(
        (p, i) => `
      <li class="card card--${pack.id}" id="lab-${esc(p.repo)}" data-repo="${esc(p.repo)}" data-reveal>
        <article>
          <header class="card__head mono">
            <span class="card__idx">${esc(pack.id)}·${pad(i + 1)}</span>
            <span>${esc(pack.name)} · ${esc(p.stage)}</span>
          </header>
          <h3 class="card__title">${esc(p.title)}</h3>
          <p class="card__repo mono">${esc(c.owner)}/${esc(p.repo)}</p>
          <p class="card__value">${esc(p.valueProp)}</p>
          <div class="card__signal">
            <p class="card__label mono">Architecture signal</p>
            <p>${esc(p.signal)}</p>
          </div>
          <ul class="chips" aria-label="Concerns">
            ${p.tags
              .map(
                (t) =>
                  `<li><button type="button" class="chip chip--tag" data-tag="${esc(t)}" title="Filter by ${esc(
                    tagLabel.get(t) ?? t,
                  )}">#${esc(tagLabel.get(t) ?? t)}</button></li>`,
              )
              .join('')}
          </ul>
          <ul class="chips chips--stack" aria-label="Tech stack">
            ${p.stack.map((s) => `<li class="chip chip--stack">${esc(s)}</li>`).join('')}
          </ul>
          <footer class="card__foot">
            <a class="card__link" href="${repoUrl(c.owner, p.repo)}" target="_blank" rel="noopener">
              Open on GitHub <span aria-hidden="true">↗</span>
            </a>
            <span class="card__live mono" data-live></span>
          </footer>
        </article>
      </li>`,
      ),
    )
    .join('');
}

const monthYear = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric' });

export function renderLive(live: LiveData | null): void {
  if (!live) return;
  document.querySelectorAll<HTMLElement>('#grid [data-repo]').forEach((card) => {
    const info = live.get(card.dataset.repo!);
    const slot = card.querySelector<HTMLElement>('[data-live]');
    if (!info || !slot) return;
    const parts = [`Updated ${monthYear.format(new Date(info.pushedAt))}`];
    if (info.stars > 0) parts.push(`★ ${info.stars}`);
    slot.textContent = parts.join(' · ');
  });
}

export function renderLoadError(owner: string): void {
  document.getElementById('status')!.textContent = 'The lab catalog could not be loaded.';
  document.getElementById('grid')!.innerHTML = `
    <li class="load-error">
      <p>The catalog did not load. All labs are public on GitHub:</p>
      <a class="btn btn--ink" href="https://github.com/${encodeURIComponent(owner)}?tab=repositories" target="_blank" rel="noopener">
        Browse repositories <span aria-hidden="true">↗</span>
      </a>
    </li>`;
}
