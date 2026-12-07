/* FRAGRANCES NOTWANE · Scent Swipe pop-up
   Swipe left = next bottle · right = previous · up = like (Scent Wardrobe) · down = add to bag.
   Buttons and arrow keys do the same. Opens from any [data-open-swipe]. */
(function () {
  'use strict';
  const FN = window.FN = window.FN || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = () => document.documentElement.classList.contains('reduce');
  const T = 100; // drag distance that commits a swipe (px)

  let deck = [], idx = 0, filter = 'all', busy = false, built = false;
  const filters = { all: () => true, f: p => p.g === 'f', m: p => p.g === 'm', u: p => p.g === 'u', niche: p => p.ni };

  function build() {
    const seen = new Set();
    deck = FN.products.filter(p => p.k && p.i && !p.x && filters[filter](p))
      .sort((a, b) => (a.pop || 9999) - (b.pop || 9999) || (b.nt ? 1 : 0) - (a.nt ? 1 : 0))
      .filter(p => { const k = p.b + p.n; if (seen.has(k)) return false; seen.add(k); return true; })
      .slice(0, 60);
    idx = 0;
  }

  function cardHTML(p, depth) {
    const liked = FN.wish.has(p.id);
    const notes = p.nt ? p.nt[0].concat(p.nt[1]).slice(0, 4) : [];
    return `<article class="sw-card${depth ? ' behind' : ''}" data-id="${p.id}" ${depth ? 'aria-hidden="true"' : `aria-label="${FN.esc(p.b + ' ' + p.n)}, ${FN.money(p.p)}"`}>
      <div class="sw-media"><img src="${FN.img(p, 600)}" alt="" draggable="false" width="600" height="600">
        ${liked ? '<span class="sw-liked" aria-label="In your Scent Wardrobe"><svg><use href="#i-heart"/></svg></span>' : ''}
        <span class="sw-stamp s-next">Next</span><span class="sw-stamp s-prev">Back</span><span class="sw-stamp s-like sw-ico" aria-hidden="true"><svg><use href="#i-heart"/></svg></span><span class="sw-stamp s-bag">Add to bag</span>
      </div>
      <div class="sw-info">
        <div class="sw-row"><small>${FN.esc(p.b)}</small><span class="sw-n">${String(idx + (depth ? 2 : 1)).padStart(2, '0')} <i>/ ${deck.length}</i></span></div>
        <h3>${FN.esc(p.n)}</h3>
        <div class="sw-row"><span class="m">${FN.esc(FN.meta(p))}${p.g ? ' · ' + FN.gender[p.g] : ''}</span>${FN.priceHTML(p)}</div>
        ${notes.length ? `<div class="sw-notes">${notes.map(n => `<span>${FN.esc(n)}</span>`).join('')}</div>` : ''}
        <a class="sw-more" href="${FN.url(p)}">View details <span aria-hidden="true">→</span></a>
      </div>
    </article>`;
  }

  function render() {
    const d = $('#sw-deck'); if (!d) return;
    if (!deck.length) { d.innerHTML = '<p class="sw-empty">Nothing on this shelf right now. Try another filter.</p>'; return; }
    const cur = deck[idx], nxt = deck[(idx + 1) % deck.length];
    const had = d.contains(document.activeElement) || document.activeElement === document.body;
    d.innerHTML = (deck.length > 1 ? cardHTML(nxt, 1) : '') + cardHTML(cur, 0);
    if (had && $('#swipe').classList.contains('open')) d.focus({ preventScroll: true });
    $('#sw-prev').disabled = idx === 0; const sl = $('.sw-side.s-l'); if (sl) sl.disabled = idx === 0;
    const pg = $('#sw-prog'); if (pg) pg.style.width = ((idx + 1) / deck.length * 100) + '%';
    bindDrag($('.sw-card:not(.behind)', d));
  }

  const say = msg => { const l = $('#sw-live'); if (l) { l.textContent = ''; setTimeout(() => { l.textContent = msg; }, 30); } };

  /* fly the top card out, then run the action and show the next one */
  function fly(dir, after) {
    const c = $('#sw-deck .sw-card:not(.behind)'); if (!c || busy) return;
    busy = true;
    const W = innerWidth, H = innerHeight;
    const to = { left: [-W, 40, -18], right: [W, 40, 18], up: [0, -H, 0], down: [0, H, 0] }[dir];
    const done = () => { busy = false; after(); };
    if (reduce()) { done(); return; }
    c.classList.add('show-' + dir);
    const anim = c.animate([{ transform: c.style.transform || 'none', opacity: 1 }, { transform: `translate(${to[0]}px, ${to[1]}px) rotate(${to[2]}deg)`, opacity: .2 }], { duration: 420, easing: 'cubic-bezier(.3,.6,.3,1)', fill: 'forwards' });
    anim.onfinish = done;
  }

  const act = {
    next() { if (!deck.length) return; fly('left', () => { idx = (idx + 1) % deck.length; if (idx === 0) FN.toast('Back to the first bottle on this shelf'); render(); say(`${deck[idx].b} ${deck[idx].n}`); }); },
    prev() {
      if (!deck.length) return;
      if (idx === 0) { nudge(); say('This is the first bottle'); return; }
      fly('right', () => { idx--; render(); say(`${deck[idx].b} ${deck[idx].n}`); });
    },
    like() {
      const p = deck[idx]; if (!p) return;
      fly('up', () => { if (!FN.wish.has(p.id)) FN.wish.toggle(p.id); else FN.toast(`<b>${FN.esc(p.n)}</b> is already in your Scent Wardrobe`); idx = (idx + 1) % deck.length; render(); say(`Liked ${p.n}`); });
    },
    add() {
      const p = deck[idx]; if (!p) return;
      fly('down', () => { FN.cart.add(p.id, 1); idx = (idx + 1) % deck.length; render(); say(`Added ${p.n} to your bag`); });
    },
  };
  function nudge() { const c = $('#sw-deck .sw-card:not(.behind)'); if (c && !reduce()) c.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(26px) rotate(2deg)' }, { transform: 'translateX(0)' }], { duration: 380, easing: 'cubic-bezier(.3,.6,.3,1)' }); }

  function bindDrag(c) {
    if (!c) return;
    let x0 = 0, y0 = 0, dx = 0, dy = 0, t0 = 0, on = false;
    const setStamp = () => {
      c.classList.remove('show-left', 'show-right', 'show-up', 'show-down');
      const h = Math.abs(dx) > Math.abs(dy);
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      c.classList.add('show-' + (h ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down')));
    };
    c.addEventListener('pointerdown', e => {
      if (busy || e.button !== 0 || e.target.closest('a')) return;
      on = true; x0 = e.clientX; y0 = e.clientY; dx = dy = 0; t0 = performance.now();
      c.setPointerCapture(e.pointerId); c.style.transition = 'none';
    });
    c.addEventListener('pointermove', e => {
      if (!on) return;
      dx = e.clientX - x0; dy = e.clientY - y0;
      c.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx * .06}deg)`;
      setStamp();
    });
    const end = () => {
      if (!on) return; on = false;
      const dt = Math.max(1, performance.now() - t0), h = Math.abs(dx) > Math.abs(dy);
      const vx = Math.abs(dx) / dt, vy = Math.abs(dy) / dt;
      const go = h ? (Math.abs(dx) > T || (vx > .6 && Math.abs(dx) > 30)) : (Math.abs(dy) > T || (vy > .6 && Math.abs(dy) > 30));
      if (go) {
        if (h) dx < 0 ? act.next() : act.prev();
        else dy < 0 ? act.like() : act.add();
        if (h && dx > 0 && idx === 0) snap();
      } else snap();
    };
    const snap = () => { c.style.transition = 'transform .45s cubic-bezier(.3,1.4,.5,1)'; c.style.transform = ''; c.classList.remove('show-left', 'show-right', 'show-up', 'show-down'); };
    c.addEventListener('pointerup', end); c.addEventListener('pointercancel', () => { on = false; snap(); });
  }

  function open() {
    if (!FN.products) return;
    if (!built) { build(); built = true; }
    render();
    FN.openPanel('#swipe', '#sw-deck');
    if (!FN.LS.get('swipe-seen', false)) { $('#swipe').classList.add('intro'); FN.LS.set('swipe-seen', true); setTimeout(() => $('#swipe').classList.remove('intro'), 4200); }
  }
  FN.swipe = { open, act };

  /* Open Scent Swipe once after 30 seconds on the page (again only after a reload).
     Not on the bag or checkout pages, and never on top of another panel or while the shopper is typing:
     then it waits until they are free. Skipped if they already opened it themselves. */
  let opened = false;
  document.addEventListener('click', e => { if (e.target.closest('[data-open-swipe]')) opened = true; }, true);
  if (!/(^|\/)(cart|checkout|order)\.html$/.test(location.pathname)) {
    const busyNow = () => document.querySelector('.modal.open, .drawer.open, .mnav.open, #search.open, .cookie') ||
      (document.activeElement && document.activeElement.matches('input, textarea, select')) || document.hidden;
    const tryOpen = () => { if (opened) return; if (busyNow()) { setTimeout(tryOpen, 5000); return; } opened = true; open(); };
    setTimeout(tryOpen, 30000);
  }

  document.addEventListener('click', e => {
    const o = e.target.closest('[data-open-swipe]'); if (o) { e.preventDefault(); open(); return; }
    const b = e.target.closest('[data-sw]'); if (b) { e.preventDefault(); act[b.dataset.sw](); return; }
    const f = e.target.closest('[data-sw-filter]');
    if (f) { filter = f.dataset.swFilter; $$('[data-sw-filter]').forEach(x => x.setAttribute('aria-pressed', x === f)); build(); render(); say(`${f.textContent}: ${deck.length} bottles`); }
  });
  document.addEventListener('keydown', e => {
    const m = $('#swipe'); if (!m || !m.classList.contains('open') || (e.target.closest && e.target.closest('input, textarea, select'))) return;
    const k = { ArrowRight: 'next', ArrowLeft: 'prev', ArrowUp: 'like', ArrowDown: 'add' }[e.key];
    if (k) { e.preventDefault(); act[k](); }
  });
})();
