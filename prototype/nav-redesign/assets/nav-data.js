/* Normalite EDGE — nav-redesign concepts.
 *
 * One shared module builds the chrome for all four directions. Each concept
 * page picks its markup shape by calling NAV.renderSidebar(kind) /
 * NAV.renderTopbar(kind) / NAV.renderTabBar(kind), then adds its own CSS.
 *
 * Everything here mirrors the real app's navigation model (Sidebar.tsx and
 * BottomTabBar.tsx): same destinations, same role gating, same active-route
 * matching — so what you see is what the port would ship.
 */
window.NAV = (() => {
  /* Reviewee navigation — the role the app is optimised for, and the one the
     reference screenshots show. Mirrors Sidebar.tsx / BottomTabBar.tsx. */
  const groups = [
    {
      label: 'General',
      items: [{ label: 'Dashboard', ic: 'home', to: '/dashboard' }],
    },
    {
      label: 'Review',
      items: [
        { label: 'Study Hub', ic: 'book', to: '/study' },
        { label: 'Exams', ic: 'quiz', to: '/exams' },
      ],
    },
    {
      label: 'Campus',
      items: [
        { label: 'Calendar', ic: 'calendar', to: '/calendar' },
        { label: 'Conferences', ic: 'camcorder', to: '/conferences' },
      ],
    },
    {
      label: 'Account',
      items: [
        { label: 'Notifications', ic: 'heart', to: '/notifications', count: 3 },
        { label: 'Settings', ic: 'gear', to: '/settings' },
      ],
    },
  ];

  const flat = groups.flatMap((g) => g.items);

  /* Mobile tabs — Instagram's five-slot bar, with Normalite EDGE's
     destinations in Instagram's arrangement (home first, profile last). */
  const tabs = [
    { label: 'Home', ic: 'home', to: '/dashboard' },
    { label: 'Study', ic: 'book', to: '/study' },
    { label: 'Exams', ic: 'quiz', to: '/exams' },
    { label: 'Calendar', ic: 'calendar', to: '/calendar' },
    { label: 'Profile', ic: 'avatar', to: '/profile' },
  ];

  const active = '/dashboard';

  /* ── helpers ───────────────────────────────────────────────────────── */

  const ic = (name, { fill = false } = {}) =>
    `<span data-ic="${name}"${fill ? ' data-fill' : ''}></span>`;

  const isCurrent = (to) => (to === active ? ' aria-current="page"' : '');

  const count = (n) =>
    n ? `<span class="navrow__count" aria-label="${n} unread">${n}</span>` : '';

  const brand = () => `
    <a class="brand" href="#top" aria-label="Normalite EDGE — Dashboard">
      <img class="brand__mark" src="assets/NormaliteEdgeLogo.svg" alt="" width="30" height="30">
      <span class="brand__word">
        <span class="brand__name">Normalite EDGE</span>
        <span class="brand__sub">LET Review</span>
      </span>
    </a>`;

  /* ── desktop sidebar ──────────────────────────────────────────────── */

  /** Instagram's desktop sidebar: brand wordmark, then one flat list of rows. */
  function sidebarClassic({ menuItems = flat } = {}) {
    return `
      <div class="side">
        ${brand()}
        <nav aria-label="Primary">
          <ul class="side__list">
            ${menuItems
              .map(
                (it) => `
            <li>
              <a class="navrow" href="#top"${isCurrent(it.to)}>
                ${ic(it.ic)}
                <span class="navrow__label">${it.label}</span>
                ${count(it.count)}
              </a>
            </li>`,
              )
              .join('')}
          </ul>
        </nav>
        <a class="navrow side__foot" href="#top"${isCurrent('/profile')}>
          ${ic('avatar')}
          <span class="navrow__label">Profile</span>
        </a>
      </div>`;
  }

  /** Same rows, but grouped under mono labels like the current Sidebar.tsx. */
  function sidebarGrouped({ menuItems = groups } = {}) {
    return `
      <div class="side">
        ${brand()}
        <nav aria-label="Primary">
          ${menuItems
            .map(
              (g) => `
          <div class="side__group">
            <p class="side__grouplabel mono">${g.label}</p>
            <ul class="side__list">
              ${g.items
                .map(
                  (it) => `
              <li>
                <a class="navrow" href="#top"${isCurrent(it.to)}>
                  ${ic(it.ic)}
                  <span class="navrow__label">${it.label}</span>
                  ${count(it.count)}
                </a>
              </li>`,
                )
                .join('')}
            </ul>
          </div>`,
            )
            .join('')}
        </nav>
        <a class="navrow side__foot" href="#top"${isCurrent('/profile')}>
          ${ic('avatar')}
          <span class="navrow__label">Profile</span>
        </a>
      </div>`;
  }

  /** Instagram's icon rail: glyph only, labels appear on hover/focus. */
  function sidebarRail({ menuItems = flat } = {}) {
    return `
      <div class="side side--rail">
        <a class="brand brand--rail" href="#top" aria-label="Normalite EDGE — Dashboard">
          <img class="brand__mark" src="assets/NormaliteEdgeLogo.svg" alt="" width="30" height="30">
        </a>
        <nav aria-label="Primary">
          <ul class="side__list">
            ${menuItems
              .map(
                (it) => `
            <li>
              <a class="navrow navrow--rail" href="#top"${isCurrent(it.to)} aria-label="${it.label}">
                ${ic(it.ic)}
                <span class="navrow__label">${it.label}</span>
                ${count(it.count)}
              </a>
            </li>`,
              )
              .join('')}
          </ul>
        </nav>
        <a class="navrow navrow--rail side__foot" href="#top" aria-label="Profile">
          ${ic('avatar')}
          <span class="navrow__label">Profile</span>
        </a>
      </div>`;
  }

  /* ── mobile top bar ───────────────────────────────────────────────── */

  /** Instagram's mobile header: plus on the left, wordmark centre, bell right. */
  function topbarCenter({ title = 'Normalite EDGE', count: unread = 3 } = {}) {
    return `
      <header class="topbar topbar--center">
        <button class="iconbtn" aria-label="Create">${ic('plus')}</button>
        <span class="topbar__title">${title}</span>
        <button class="iconbtn" aria-label="Notifications${unread ? `, ${unread} unread` : ''}">
          ${ic('heart')}${unread ? '<span class="iconbtn__dot"></span>' : ''}
        </button>
      </header>`;
  }

  /** The compact variant: page title left, actions right. */
  function topbarTitle({ title = 'Dashboard', count: unread = 3 } = {}) {
    return `
      <header class="topbar topbar--title">
        <span class="topbar__title">${title}</span>
        <button class="iconbtn" aria-label="Search">${ic('search')}</button>
        <button class="iconbtn" aria-label="Notifications${unread ? `, ${unread} unread` : ''}">
          ${ic('heart')}${unread ? '<span class="iconbtn__dot"></span>' : ''}
        </button>
      </header>`;
  }

  /* ── mobile tab bar ───────────────────────────────────────────────── */

  /** Instagram's floating pill: five slots, glyph over a 10px label. */
  function tabbar({ items = tabs } = {}) {
    return `
      <nav class="tabbar" aria-label="Primary navigation">
        <div class="tabbar__pill">
          ${items
            .map(
              (t) => `
          <a class="tab" href="#top"${isCurrent(t.to)} aria-label="${t.label}">
            ${ic(t.ic)}
            <span class="tab__label">${t.label}</span>
            ${t.count ? `<span class="tab__dot"></span>` : ''}
          </a>`,
            )
            .join('')}
        </div>
      </nav>`;
  }

  return {
    groups,
    flat,
    tabs,
    active,
    ic,
    sidebarClassic,
    sidebarGrouped,
    sidebarRail,
    topbarCenter,
    topbarTitle,
    tabbar,
  };
})();
