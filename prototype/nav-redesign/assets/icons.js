/* Normalite EDGE — navigation icon set for the nav-redesign prototypes.
 *
 * Every glyph is a hand-built 24x24 outline icon rendered with currentColor,
 * so the shell CSS can swap `stroke-width` and `fill` for the active state the
 * way Instagram does (outline → filled). `fill` is deliberately left at
 * `none` on the container so a fill-only path (the profile avatar, the dot on
 * a small badge) can opt in per-path.
 *
 * Usage:  <span data-ic="home"></span>       → outline
 *         <span data-ic="home" data-fill></span> → filled
 */
(function () {
  const S = {
    stroke: 'currentColor',
    'stroke-width': 1.7,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    fill: 'none',
  };

  const strokeIcon = (body) =>
    `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none">${body}</svg>`;

  const fillIcon = (body) =>
    `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor" stroke="none">${body}</svg>`;

  const ICONS = {
    /* ── Outline ───────────────────────────────────────────────────────── */

    /* Home — Instagram's little pentagon with a door. */
    home: `<path d="M12 3.4 3.6 10v9.3a1.1 1.1 0 0 0 1.1 1.1h14.6a1.1 1.1 0 0 0 1.1-1.1V10z"/><path d="M9.6 20.4v-5.7a1 1 0 0 1 1-1h2.8a1 1 0 0 1 1 1v5.7"/>`,

    /* Study Hub — an open book. */
    book: `<path d="M12 6.6C10.5 5.3 8.4 4.6 5.4 4.6c-.7 0-1.3.1-1.8.2v14.1c.5-.1 1.1-.2 1.8-.2 3 0 5.1.7 6.6 2 1.5-1.3 3.6-2 6.6-2 .7 0 1.3.1 1.8.2V4.8c-.5-.1-1.1-.2-1.8-.2-3 0-5.1.7-6.6 2z"/><path d="M12 6.6v14.1"/>`,

    /* Exams — an answer sheet with its OMR bubbles filled. */
    quiz: `<path d="M6.6 3.4h10.8a2.2 2.2 0 0 1 2.2 2.2v12.8a2.2 2.2 0 0 1-2.2 2.2H6.6a2.2 2.2 0 0 1-2.2-2.2V5.6a2.2 2.2 0 0 1 2.2-2.2z"/><circle cx="8.6" cy="9" r="1.15"/><circle cx="8.6" cy="13" r="1.15"/><path d="M11.4 9h4M11.4 13h4M8.6 17h6.8"/>`,

    /* Calendar. */
    calendar: `<rect x="3.4" y="5.2" width="17.2" height="15.4" rx="3.4"/><path d="M8.1 4v2.2M15.9 4v2.2M3.6 10.2h16.8"/>`,

    /* Conferences — a camcorder. */
    camcorder: `<rect x="2.8" y="6.2" width="12.4" height="11.6" rx="2.6"/><path d="m15.4 11 4.2-2.7a.9.9 0 0 1 1.4.8v5.8a.9.9 0 0 1-1.4.8L15.4 13z"/>`,

    /* Notifications — the classic Instagram heart. */
    heart: `<path d="M12 20.4c-.3 0-.6-.1-.8-.2C7.3 17.8 3.4 14.4 3.4 10.1a4.7 4.7 0 0 1 8.6-2.7 4.7 4.7 0 0 1 8.6 2.7c0 4.3-3.9 7.7-7.8 10.1-.2.1-.5.2-.8.2z"/>`,

    /* Settings — a gear. */
    gear: `<circle cx="12" cy="12" r="3.2"/><path d="M19.1 14.7a1.6 1.6 0 0 0 .3 1.8l.1.1a1.9 1.9 0 1 1-2.7 2.7l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5v.2a1.9 1.9 0 1 1-3.8 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a1.9 1.9 0 1 1-2.7-2.7l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1h-.2a1.9 1.9 0 1 1 0-3.8h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a1.9 1.9 0 1 1 2.7-2.7l.1.1a1.6 1.6 0 0 0 1.8.3h.1a1.6 1.6 0 0 0 1-1.5v-.2a1.9 1.9 0 1 1 3.8 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a1.9 1.9 0 1 1 2.7 2.7l-.1.1a1.6 1.6 0 0 0-.3 1.8v.1a1.6 1.6 0 0 0 1.5 1h.2a1.9 1.9 0 1 1 0 3.8h-.1a1.6 1.6 0 0 0-1.5 1z"/>`,

    /* Create — Instagram's plus. */
    plus: `<path d="M12 4.6v14.8M4.6 12h14.8"/>`,

    /* Students — a group. */
    group: `<circle cx="9.2" cy="8.4" r="3.4"/><path d="M2.8 20.4a6.4 6.4 0 0 1 12.8 0"/><path d="M16.4 5.4a3.4 3.4 0 0 1 0 6.6M17.6 14.4a6.4 6.4 0 0 1 3.6 5.6"/>`,

    /* Materials — a folder. */
    folder: `<path d="M3.4 7.2a2.4 2.4 0 0 1 2.4-2.4h3.3c.7 0 1.4.3 1.9.8l1 1c.5.5 1.1.8 1.8.8h3.4a2.4 2.4 0 0 1 2.4 2.4v7.6a2.4 2.4 0 0 1-2.4 2.4H5.8a2.4 2.4 0 0 1-2.4-2.4z"/>`,

    /* Programs — a graduation cap. */
    cap: `<path d="M2.8 8.6 12 4.4l9.2 4.2L12 12.8z"/><path d="M6.4 11v4.8c0 1.5 2.5 2.8 5.6 2.8s5.6-1.3 5.6-2.8V11"/><path d="M21.2 8.6v5.2"/>`,

    /* Campuses — a building. */
    building: `<path d="M4.6 20.4V6.6a1.8 1.8 0 0 1 1.8-1.8h6.2a1.8 1.8 0 0 1 1.8 1.8v13.8"/><path d="M14.4 11h3.2a1.8 1.8 0 0 1 1.8 1.8v7.6"/><path d="M3 20.4h18M8 8.6h2.6M8 12.4h2.6M8 16.2h2.6"/>`,

    /* Categories — a tag. */
    tag: `<path d="M20.6 13.2 13.2 20.6a1.9 1.9 0 0 1-2.7 0l-7.1-7.1V4.4a1 1 0 0 1 1-1h9.1l7.1 7.1a1.9 1.9 0 0 1 0 2.7z"/><circle cx="7.6" cy="7.6" r="1.3"/>`,

    /* Audit logs — a shield with a check. */
    shield: `<path d="M12 3.2 4.8 6v5.7c0 4.2 2.9 7.8 7.2 9.1 4.3-1.3 7.2-4.9 7.2-9.1V6z"/><path d="m8.9 11.9 2.2 2.2 4-4.2"/>`,

    /* Sign out. */
    logout: `<path d="M9.4 4.6H6.2A2.2 2.2 0 0 0 4 6.8v10.4a2.2 2.2 0 0 0 2.2 2.2h3.2"/><path d="m15.6 8.2 3.8 3.8-3.8 3.8M19 12H9.4"/>`,

    /* Search. */
    search: `<circle cx="10.8" cy="10.8" r="6.6"/><path d="m15.6 15.6 4.2 4.2"/>`,

    /* Messages. */
    message: `<path d="M3.4 8.4a4.4 4.4 0 0 1 4.4-4.4h8.4a4.4 4.4 0 0 1 4.4 4.4v7.2a4.4 4.4 0 0 1-4.4 4.4H7.8a4.4 4.4 0 0 1-4.4-4.4z"/><path d="m7.4 12.4 3.2 3 6-5.8"/>`,

    /* Chevrons + misc chrome. */
    chevronRight: `<path d="m9.6 5.4 6.6 6.6-6.6 6.6"/>`,
    chevronLeft: `<path d="m14.4 5.4-6.6 6.6 6.6 6.6"/>`,
    more: `<circle cx="5.4" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="18.6" cy="12" r="1.5" fill="currentColor" stroke="none"/>`,
    close: `<path d="M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4"/>`,
    clock: `<circle cx="12" cy="12" r="8.6"/><path d="M12 7.4V12l3.2 2"/>`,
    spark: `<path d="M12 3.6l1.9 4.9 4.9 1.9-4.9 1.9L12 17.2l-1.9-4.9-4.9-1.9 4.9-1.9z"/><path d="M18.4 15.6l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>`,
    trending: `<path d="M3.6 16.6 9 11.2l3.6 3.6 6.8-6.8"/><path d="M15 8h4.4v4.4"/>`,
    target: `<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>`,
    layers: `<path d="M12 3.4 3.6 8l8.4 4.6L20.4 8z"/><path d="m3.6 12.6 8.4 4.6 8.4-4.6"/><path d="m3.6 16.8 8.4 4.6 8.4-4.6"/>`,
    note: `<path d="M6.6 3.6h7.2l5 5v11.8a1.6 1.6 0 0 1-1.6 1.6H6.6A1.6 1.6 0 0 1 5 20.4V5.2a1.6 1.6 0 0 1 1.6-1.6z"/><path d="M13.6 3.8v5h5.2M8.6 13h6.8M8.6 16.6h4.8"/>`,
  };

  /* Filled counterparts — same silhouette, solid, for the active state. */
  const FILLED = {
    home: `<path d="M12 3.1 3.3 10v10.2a1.4 1.4 0 0 0 1.4 1.4h14.6a1.4 1.4 0 0 0 1.4-1.4V10z"/><path d="M9.4 21.6v-6.2a1.2 1.2 0 0 1 1.2-1.2h2.8a1.2 1.2 0 0 1 1.2 1.2v6.2z" fill="#fff" stroke="#fff"/>`,
    book: `<path d="M11.2 6.2C9.7 4.9 7.7 4.2 4.8 4.2c-.6 0-1.1.05-1.5.15v15c.4-.1.9-.15 1.5-.15 2.9 0 4.9.7 6.4 2zM12.8 6.2c1.5-1.3 3.5-2 6.4-2 .6 0 1.1.05 1.5.15v15c-.4-.1-.9-.15-1.5-.15-2.9 0-4.9.7-6.4 2z"/>`,
    quiz: `<path d="M6.6 3.4h10.8a2.2 2.2 0 0 1 2.2 2.2v12.8a2.2 2.2 0 0 1-2.2 2.2H6.6a2.2 2.2 0 0 1-2.2-2.2V5.6a2.2 2.2 0 0 1 2.2-2.2z"/><circle cx="8.6" cy="9" r="1.2" fill="#fff" stroke="none"/><circle cx="8.6" cy="13" r="1.2" fill="#fff" stroke="none"/><path d="M11.4 9h4M11.4 13h4M8.6 17h6.8" stroke="#fff"/>`,
    calendar: `<path d="M8.1 2.6a1 1 0 0 1 1 1v1h5.8v-1a1 1 0 1 1 2 0v1h.7a3.8 3.8 0 0 1 3.8 3.8v9.8a3.8 3.8 0 0 1-3.8 3.8H6.4a3.8 3.8 0 0 1-3.8-3.8V8.4a3.8 3.8 0 0 1 3.8-3.8h.7v-1a1 1 0 0 1 1-1zM4.6 10.4v8.8c0 1 .8 1.8 1.8 1.8h11.2c1 0 1.8-.8 1.8-1.8v-8.8z"/>`,
    camcorder: `<path d="M2.8 8.8A2.6 2.6 0 0 1 5.4 6.2h7.2a2.6 2.6 0 0 1 2.6 2.6v6.4a2.6 2.6 0 0 1-2.6 2.6H5.4a2.6 2.6 0 0 1-2.6-2.6zM16.4 11.3l3-2a1.1 1.1 0 0 1 1.7.9v3.6a1.1 1.1 0 0 1-1.7.9l-3-2z"/>`,
    heart: `<path d="M12 20.9c-.4 0-.8-.13-1.1-.33C6.6 17.9 2.6 14.5 2.6 10.1a5.3 5.3 0 0 1 9.4-3.2 5.3 5.3 0 0 1 9.4 3.2c0 4.4-4 7.8-8.3 10.5-.3.2-.7.3-1.1.3z"/>`,
    gear: `<path d="M12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8zm8.3 5.1-1.5.6a5.4 5.4 0 0 1-.7 1.6l.6 1.5a1.2 1.2 0 0 1-.2 1.4l-.6.6a1.2 1.2 0 0 1-1.4.2l-1.5-.6a5.4 5.4 0 0 1-1.6.7l-.6 1.5a1.2 1.2 0 0 1-1.1.8h-.9a1.2 1.2 0 0 1-1.1-.8l-.6-1.5a5.4 5.4 0 0 1-1.6-.7l-1.5.6a1.2 1.2 0 0 1-1.4-.2l-.6-.6a1.2 1.2 0 0 1-.2-1.4l.6-1.5a5.4 5.4 0 0 1-.7-1.6l-1.5-.6a1.2 1.2 0 0 1-.8-1.1v-.9a1.2 1.2 0 0 1 .8-1.1l1.5-.6a5.4 5.4 0 0 1 .7-1.6l-.6-1.5a1.2 1.2 0 0 1 .2-1.4l.6-.6a1.2 1.2 0 0 1 1.4-.2l1.5.6a5.4 5.4 0 0 1 1.6-.7l.6-1.5a1.2 1.2 0 0 1 1.1-.8h.9a1.2 1.2 0 0 1 1.1.8l.6 1.5a5.4 5.4 0 0 1 1.6.7l1.5-.6a1.2 1.2 0 0 1 1.4.2l.6.6a1.2 1.2 0 0 1 .2 1.4l-.6 1.5a5.4 5.4 0 0 1 .7 1.6l1.5.6a1.2 1.2 0 0 1 .8 1.1v.9a1.2 1.2 0 0 1-.8 1.1z"/>`,
    group: `<circle cx="9.2" cy="8.2" r="3.9"/><path d="M2.2 20.8a7 7 0 0 1 14 0z"/><path d="M16.6 4.7a3.9 3.9 0 0 1 0 7.2 4.6 4.6 0 0 0-1.1-1 3.9 3.9 0 0 0 1.1-6.2z"/><path d="M18.4 14.6a7 7 0 0 1 3.4 6.2h-3.2a8.6 8.6 0 0 0-2.6-6.1z"/>`,
    folder: `<path d="M3.4 7.2a2.4 2.4 0 0 1 2.4-2.4h3.3c.7 0 1.4.3 1.9.8l1 1c.5.5 1.1.8 1.8.8h3.4a2.4 2.4 0 0 1 2.4 2.4v7.6a2.4 2.4 0 0 1-2.4 2.4H5.8a2.4 2.4 0 0 1-2.4-2.4z"/>`,
    cap: `<path d="M2.4 8.6 12 4l9.6 4.6L12 13.2z"/><path d="M6.4 11.4v4.4c0 1.8 2.5 3.2 5.6 3.2s5.6-1.4 5.6-3.2v-4.4L12 14.2z"/><rect x="20.4" y="8.6" width="1.6" height="6.6" rx=".8"/>`,
    building: `<path d="M4.6 6.6A1.8 1.8 0 0 1 6.4 4.8h6.2A1.8 1.8 0 0 1 14.4 6.6v13.8H4.6zM14.4 11h3.2a1.8 1.8 0 0 1 1.8 1.8v7.6h-5z"/><path d="M3 20.4h18" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/>`,
    tag: `<path d="M21 13.6 13.6 21a1.9 1.9 0 0 1-2.7 0l-7.5-7.5V4.4a1 1 0 0 1 1-1h9.1l7.5 7.5a1.9 1.9 0 0 1 0 2.7z"/><circle cx="7.6" cy="7.6" r="1.5" fill="#fff"/>`,
    shield: `<path d="M12 2.5 4 5.7v6c0 4.6 3.1 8.6 8 10.1 4.9-1.5 8-5.5 8-10.1v-6z"/><path d="m8.3 11.7 2.6 2.6 4.8-5" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
    message: `<path d="M3.4 8.4a4.4 4.4 0 0 1 4.4-4.4h8.4a4.4 4.4 0 0 1 4.4 4.4v7.2a4.4 4.4 0 0 1-4.4 4.4H7.8a4.4 4.4 0 0 1-4.4-4.4z"/><path d="m7.4 12.4 3.2 3 6-5.8" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`,
  };

  /* Filled icons that have no outline twin. */
  const FILL_ONLY = {
    /* The profile avatar (not a glyph — the current-user app icon). */
    avatar: `<circle cx="12" cy="12" r="12" fill="currentColor"/><circle cx="12" cy="9.6" r="3.8" fill="#fff"/><path d="M3.9 20.6a8.6 8.6 0 0 1 16.2 0A12 12 0 0 1 12 24 12 12 0 0 1 3.9 20.6z" fill="#fff"/>`,
    dot: `<circle cx="12" cy="12" r="12" fill="currentColor"/>`,
  };

  function render(name, filled) {
    if (FILL_ONLY[name]) return fillIcon(FILL_ONLY[name]);
    if (filled && FILLED[name]) return fillIcon(FILLED[name]);
    if (ICONS[name]) return strokeIcon(ICONS[name]);
    return strokeIcon(ICONS.note);
  }

  function paint(root) {
    root = root || document;
    root.querySelectorAll('[data-ic]').forEach((el) => {
      const name = el.getAttribute('data-ic');
      /* `data-fill` on the span, or aria-current on the enclosing link, both
         mean "this destination is active" — Instagram's solid-glyph state. */
      const filled =
        el.hasAttribute('data-fill') ||
        !!(el.closest && el.closest('[aria-current="page"]'));
      const key = `${name}|${filled}`;
      if (el.dataset.icKey === key) return;
      el.dataset.icKey = key;
      el.innerHTML = render(name, filled);
    });
  }

  window.ic = paint;
  window.ICONS = ICONS;

  /* Re-paint whenever a shell flips an item's active state. */
  if (document.documentElement) {
    new MutationObserver((records) => {
      for (const r of records) {
        if (r.type === 'attributes' && r.target.matches && r.target.matches('[data-ic]')) {
          paint(r.target.parentElement || document);
          break;
        }
      }
    }).observe(document.documentElement, {
      subtree: true,
      attributes: true,
      attributeFilter: ['data-fill'],
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => paint(document));
  } else {
    paint(document);
  }
})();
