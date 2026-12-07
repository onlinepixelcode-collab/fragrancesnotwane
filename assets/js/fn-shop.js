/* FRAGRANCES NOTWANE — shop engine, collections, brands, families, product "Scent Portrait" */
(function () {
  'use strict';
  const FN = window.FN;
  const $ = FN.$, $$ = FN.$$, esc = FN.esc;
  const reduce = () => document.documentElement.classList.contains('reduce');
  const qs = () => new URLSearchParams(location.search);
  const inStockFirst = (a, b) => b.k - a.k;
  const PAGE = 24;

  /* ---------------- Collections ---------------- */
  const COLL = {
    store:       { t: 'The <em>Collection</em>', mono: 'Shop all', lede: 'Every bottle on our shelves: designer favourites, rare niche houses and gift sets, all authentic and priced in Pula.', world: 'amber', base: () => true },
    her:         { t: 'For <em>Her</em>', mono: 'Collection · Ladies', lede: 'Luminous florals, soft musks and addictive gourmands, from everyday signatures to evening statements.', world: 'floral', base: p => p.g === 'f' },
    him:         { t: 'For <em>Him</em>', mono: 'Collection · Gentlemen', lede: 'Woods, spice, leather and the sea. Fragrances that walk into a room with you and stay after you leave.', world: 'woody', base: p => p.g === 'm' },
    unisex:      { t: 'Shared <em>scents</em>', mono: 'Collection · Unisex', lede: 'Perfume has no gender. Ouds, ambers, citrus and musks to wear, borrow and share.', world: 'amber', base: p => p.g === 'u' },
    new:         { t: 'New <em>arrivals</em>', mono: 'Just unboxed', lede: 'The latest bottles to reach the boutique, newest first.', world: 'fresh', base: () => true, sort: 'new' },
    bestsellers: { t: 'Most <em>loved</em>', mono: 'Bestsellers', lede: 'The fragrances our customers return for, ranked by what sells most in the boutique online.', world: 'gourmand', base: p => p.pop > 0, sort: 'pop' },
    niche:       { t: 'The <em>niche</em> houses', mono: 'Rare & artisanal', lede: 'Independent perfumers and haute parfumerie: Xerjoff, Amouage, Creed, Memo Paris, Initio, Maison Francis Kurkdjian and more.', world: 'leather', base: p => p.ni },
    sale:        { t: 'Current <em>promotions</em>', mono: 'While stock lasts', lede: 'Selected fragrances and gift sets at reduced prices while stock lasts.', world: 'spicy', base: p => p.r > 0 },
    gifts:       { t: 'The art of <em>giving</em>', mono: 'Gifts', lede: 'Gift sets ready to wrap, and every fragrance in the boutique can be dressed in the Scent Studio.', world: 'floral', base: p => p.x },
  };
  FN.COLL = COLL;

  /* ---------------- Shop engine ---------------- */
  const SORTS = { featured: 'Featured', new: 'Newest', 'price-asc': 'Price: low to high', 'price-desc': 'Price: high to low', az: 'A – Z' };
  function sortList(a, s) {
    const by = {
      featured: (x, y) => inStockFirst(x, y) || (x.pop || 9999) - (y.pop || 9999) || (y.nt ? 1 : 0) - (x.nt ? 1 : 0) || x.nw - y.nw,
      pop: (x, y) => inStockFirst(x, y) || (x.pop || 9999) - (y.pop || 9999),
      new: (x, y) => x.nw - y.nw,
      'price-asc': (x, y) => inStockFirst(x, y) || x.p - y.p,
      'price-desc': (x, y) => inStockFirst(x, y) || y.p - x.p,
      az: (x, y) => (x.b + x.n).localeCompare(y.b + y.n),
    }[s] || ((x, y) => 0);
    return a.slice().sort(by);
  }

  // root: element containing .shop markup; opts: { base(p), lock: ['b'|'f'|'g'], sort }
  FN.shop = function (root, opts = {}) {
    const P = qs();
    const st = {
      q: P.get('q') || '', g: P.getAll('g'), f: P.getAll('f'), b: P.getAll('b'), c: P.getAll('c'),
      min: +P.get('min') || 0, max: +P.get('max') || 0, stock: P.get('stock') === '1', gift: P.get('gift') === '1', sale: P.get('sale') === '1',
      sort: P.get('sort') || opts.sort || 'featured', shown: PAGE,
    };
    if (opts.sort === 'pop') SORTS.pop = 'Bestselling';
    const base = FN.products.filter(opts.base || (() => true));
    const grid = $('.grid-p', root), more = $('[data-more]', root), cnt = $('[data-count]', root), act = $('.active-f', root), sortSel = $('[data-sort]', root);
    sortSel.innerHTML = Object.entries(SORTS).map(([k, v]) => `<option value="${k}"${k === st.sort ? ' selected' : ''}>${v}</option>`).join('');
    if (opts.sort === 'pop' && st.sort === 'featured') { st.sort = 'pop'; sortSel.value = 'pop'; }
    if (opts.sort === 'new' && st.sort === 'featured') { st.sort = 'new'; sortSel.value = 'new'; }

    // Filter panel
    const filt = $('[data-filters]', root);
    const count = (key, fn) => base.filter(fn).length;
    const famKeys = FN.famOrder.filter(k => base.some(p => p.f === k));
    const brandList = [...new Set(base.map(p => p.b))].sort((a, b) => a.localeCompare(b));
    const concs = ['EDT', 'EDP', 'Parfum', 'Extrait', 'Elixir', 'Cologne'].filter(c => base.some(p => p.c === c));
    const lock = opts.lock || [];
    const groups = [];
    if (!lock.includes('g')) groups.push(`<div class="fgroup" data-open><button type="button" aria-expanded="true">Wearer</button><div class="fbody">${['f', 'm', 'u'].filter(g => base.some(p => p.g === g)).map(g => `<button type="button" class="chip" data-fk="g" data-fv="${g}" aria-pressed="${st.g.includes(g)}">${FN.gender[g]}</button>`).join('')}</div></div>`);
    if (!lock.includes('f') && famKeys.length) groups.push(`<div class="fgroup" data-open><button type="button" aria-expanded="true">Family</button><div class="fbody">${famKeys.map(k => `<button type="button" class="chip" data-fk="f" data-fv="${k}" aria-pressed="${st.f.includes(k)}"><i class="dot" style="background:${FN.worldColor[k]}"></i>${FN.families[k].name}</button>`).join('')}</div></div>`);
    if (!lock.includes('b') && brandList.length > 1) groups.push(`<div class="fgroup"${st.b.length ? ' data-open' : ''}><button type="button" aria-expanded="${!!st.b.length}">Brand</button><div class="fbody col"><label class="sr" for="bf-${root.id}">Find a brand</label><input type="search" id="bf-${root.id}" placeholder="Find a brand" data-bfind>${brandList.map(b => `<label class="check" data-bname="${esc(b.toLowerCase())}"><input type="checkbox" data-fk="b" data-fv="${esc(b)}"${st.b.includes(b) ? ' checked' : ''}><span>${esc(b)} <small class="muted">${count('b', p => p.b === b)}</small></span></label>`).join('')}</div></div>`);
    if (concs.length > 1) groups.push(`<div class="fgroup"${st.c.length ? ' data-open' : ''}><button type="button" aria-expanded="${!!st.c.length}">Concentration</button><div class="fbody">${concs.map(c => `<button type="button" class="chip" data-fk="c" data-fv="${c}" aria-pressed="${st.c.includes(c)}">${FN.concName[c]}</button>`).join('')}</div></div>`);
    groups.push(`<div class="fgroup" data-open><button type="button" aria-expanded="true">Price (P)</button><div class="fbody"><div class="range-row"><label class="sr" for="mn-${root.id}">Minimum price</label><input id="mn-${root.id}" type="number" inputmode="numeric" min="0" step="50" placeholder="Min" data-min value="${st.min || ''}"><label class="sr" for="mx-${root.id}">Maximum price</label><input id="mx-${root.id}" type="number" inputmode="numeric" min="0" step="50" placeholder="Max" data-max value="${st.max || ''}"></div><div class="row" style="gap:6px;margin-top:8px">${[[0, 1000], [1000, 2000], [2000, 4000], [4000, 0]].map(([a, b]) => `<button type="button" class="chip" data-range="${a}-${b}" style="min-height:34px;font-size:.8rem">${b ? (a ? 'P' + a.toLocaleString() + '–' : 'Under P') + b.toLocaleString() : 'P' + a.toLocaleString() + '+'}</button>`).join('')}</div></div></div>`);
    groups.push(`<div class="fgroup" data-open><button type="button" aria-expanded="true">Show</button><div class="fbody col" style="max-height:none"><label class="check"><input type="checkbox" data-tog="stock"${st.stock ? ' checked' : ''}> In stock only</label>${base.some(p => p.x) && !opts.giftsOnly ? `<label class="check"><input type="checkbox" data-tog="gift"${st.gift ? ' checked' : ''}> Gift sets only</label>` : ''}${base.some(p => p.r) && opts.coll !== 'sale' ? `<label class="check"><input type="checkbox" data-tog="sale"${st.sale ? ' checked' : ''}> On sale</label>` : ''}</div></div>`);
    filt.innerHTML = groups.join('');

    function apply() {
      const q = st.q.toLowerCase().trim();
      const under = q.match(/under\s*p?\s*([\d,]+)/); const qq = q.replace(/under\s*p?\s*[\d,]+/, '').trim();
      let a = base.filter(p =>
        (!st.g.length || st.g.includes(p.g)) && (!st.f.length || st.f.includes(p.f)) && (!st.b.length || st.b.includes(p.b)) && (!st.c.length || st.c.includes(p.c)) &&
        (!st.min || p.p >= st.min) && (!st.max || p.p <= st.max) && (!st.stock || p.k) && (!st.gift || p.x) && (!st.sale || p.r) &&
        (!under || p.p <= +under[1].replace(/,/g, '')) &&
        (!qq || qq.split(/\s+/).every(w => (p.n + ' ' + p.b + ' ' + (p.f ? FN.families[p.f].name : '') + ' ' + FN.allNotes(p).join(' ') + ' ' + (p.c || '') + ' ' + FN.gender[p.g]).toLowerCase().includes(w))));
      return sortList(a, st.sort);
    }
    function syncURL() {
      const u = new URLSearchParams();
      if (st.q) u.set('q', st.q);
      ['g', 'f', 'b', 'c'].forEach(k => { if (!lock.includes(k)) st[k].forEach(v => u.append(k, v)); });
      if (st.min) u.set('min', st.min); if (st.max) u.set('max', st.max);
      if (st.stock) u.set('stock', 1); if (st.gift) u.set('gift', 1); if (st.sale) u.set('sale', 1);
      if (st.sort !== (opts.sort || 'featured')) u.set('sort', st.sort);
      (opts.keep || []).forEach(k => { const v = qs().get(k); if (v) u.set(k, v); });
      history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : '') + location.hash);
    }
    function chips() {
      const c = [];
      if (st.q) c.push(['q', st.q, `“${esc(st.q)}”`]);
      st.g.forEach(v => c.push(['g', v, FN.gender[v]])); st.f.forEach(v => c.push(['f', v, FN.families[v].name])); st.b.forEach(v => c.push(['b', v, esc(v)])); st.c.forEach(v => c.push(['c', v, FN.concName[v]]));
      if (st.min || st.max) c.push(['price', '', `${st.min ? FN.money(st.min) : 'P0'} – ${st.max ? FN.money(st.max) : 'any'}`]);
      if (st.stock) c.push(['stock', '', 'In stock']); if (st.gift) c.push(['gift', '', 'Gift sets']); if (st.sale) c.push(['sale', '', 'On sale']);
      act.innerHTML = c.map(([k, v, l]) => `<button type="button" class="chip" data-rm="${k}" data-rv="${esc(v)}">${l} <span aria-hidden="true">×</span><span class="sr">Remove filter</span></button>`).join('') + (c.length ? '<button type="button" class="link-u" data-clear style="padding:8px 0">Clear all</button>' : '');
      const n = c.length; $$('[data-fcount]').forEach(el => el.textContent = n ? `(${n})` : '');
    }
    let list = [];
    function render(reset) {
      list = apply(); if (reset) st.shown = PAGE;
      cnt.textContent = `${list.length} ${list.length === 1 ? 'fragrance' : 'fragrances'}`;
      if (!list.length) {
        grid.innerHTML = `<div class="empty" style="grid-column:1/-1">${FN.art('musk')}<h3 class="h3">This scent has drifted away.</h3><p>No fragrances match those filters. Try fewer filters, or ask the Concierge to find something similar.</p><div class="row" style="justify-content:center"><button class="btn" type="button" data-clear>Clear filters</button><button class="btn solid" type="button" data-open-concierge data-ask="${esc(st.q)}">Ask the Concierge</button></div></div>`;
        FN.drawIn(grid);
      } else grid.innerHTML = list.slice(0, st.shown).map(p => FN.card(p)).join('');
      more.hidden = st.shown >= list.length;
      more.querySelector('span').textContent = `Show more · ${Math.min(PAGE, list.length - st.shown)} of ${list.length - st.shown} remaining`;
      chips(); syncURL(); FN.reveal(grid);
    }
    more.addEventListener('click', () => { const from = st.shown; st.shown += PAGE; grid.insertAdjacentHTML('beforeend', list.slice(from, st.shown).map(p => FN.card(p)).join('')); more.hidden = st.shown >= list.length; more.querySelector('span').textContent = `Show more · ${Math.min(PAGE, list.length - st.shown)} of ${list.length - st.shown} remaining`; FN.reveal(grid); const first = grid.children[from]; first && first.querySelector('a') && first.querySelector('a').focus({ preventScroll: true }); });
    sortSel.addEventListener('change', () => { st.sort = sortSel.value; render(true); });
    root.addEventListener('click', e => {
      const t = e.target.closest('[data-fk],[data-rm],[data-clear],[data-range],.fgroup > button');
      if (!t) return;
      if (t.matches('.fgroup > button')) { const g = t.parentElement; const o = g.hasAttribute('data-open'); g.toggleAttribute('data-open', !o); t.setAttribute('aria-expanded', !o); return; }
      if (t.matches('button[data-fk]')) { const k = t.dataset.fk, v = t.dataset.fv; const on = !st[k].includes(v); st[k] = on ? [...st[k], v] : st[k].filter(x => x !== v); t.setAttribute('aria-pressed', on); render(true); }
      else if (t.matches('[data-range]')) { const [a, b] = t.dataset.range.split('-').map(Number); st.min = a; st.max = b; $('[data-min]', root).value = a || ''; $('[data-max]', root).value = b || ''; render(true); }
      else if (t.matches('[data-rm]')) { const k = t.dataset.rm, v = t.dataset.rv; if (k === 'q') { st.q = ''; const qi = $('[data-shop-q]', root); if (qi) qi.value = ''; } else if (k === 'price') { st.min = st.max = 0; $('[data-min]', root).value = $('[data-max]', root).value = ''; } else if (['stock', 'gift', 'sale'].includes(k)) { st[k] = false; const cb = $(`[data-tog="${k}"]`, root); if (cb) cb.checked = false; } else { st[k] = st[k].filter(x => x !== v); syncControls(); } render(true); }
      else if (t.matches('[data-clear]')) { st.q = ''; st.g = []; st.f = []; st.b = []; st.c = []; st.min = st.max = 0; st.stock = st.gift = st.sale = false; syncControls(); render(true); }
    });
    root.addEventListener('change', e => {
      const t = e.target;
      if (t.matches('input[data-fk]')) { const k = t.dataset.fk, v = t.dataset.fv; st[k] = t.checked ? [...st[k], v] : st[k].filter(x => x !== v); render(true); }
      else if (t.matches('[data-tog]')) { st[t.dataset.tog] = t.checked; render(true); }
      else if (t.matches('[data-min],[data-max]')) { st.min = +$('[data-min]', root).value || 0; st.max = +$('[data-max]', root).value || 0; render(true); }
    });
    root.addEventListener('input', e => {
      if (e.target.matches('[data-bfind]')) { const v = e.target.value.toLowerCase(); $$('[data-bname]', root).forEach(l => l.hidden = !l.dataset.bname.includes(v)); }
      if (e.target.matches('[data-shop-q]')) { clearTimeout(root._qt); root._qt = setTimeout(() => { st.q = e.target.value; render(true); }, 220); }
    });
    function syncControls() {
      $$('button[data-fk]', root).forEach(b => b.setAttribute('aria-pressed', st[b.dataset.fk].includes(b.dataset.fv)));
      $$('input[data-fk]', root).forEach(b => b.checked = st[b.dataset.fk].includes(b.dataset.fv));
      $$('[data-tog]', root).forEach(b => b.checked = st[b.dataset.tog]);
      const mn = $('[data-min]', root), mx = $('[data-max]', root); if (mn) mn.value = st.min || ''; if (mx) mx.value = st.max || '';
    }
    const qi = $('[data-shop-q]', root); if (qi) qi.value = st.q;
    // Mobile filter drawer
    const fbtn = $('[data-open-filters]', root), aside = $('.shop-aside', root);
    if (fbtn) {
      fbtn.addEventListener('click', () => { FN.openPanel('#' + aside.id, 'button'); });
      $$('[data-close-filters]', root).forEach(b => b.addEventListener('click', () => FN.closeAll()));
    }
    render(true);
    return { state: st, list: () => list };
  };

  // Shop markup used by collection, brand and family pages
  FN.shopHTML = (id) => `<div class="shop" id="${id}">
    <div class="shop-bar frost"><span class="count-l" data-count aria-live="polite"></span>
      <div class="row" style="gap:8px"><label class="shop-q hide-m"><span class="sr">Search within this collection</span><svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><use href="#i-search"/></svg><input type="search" placeholder="Search notes, brands…" data-shop-q></label>
      <button type="button" class="btn sm show-filters" data-open-filters aria-controls="${id}-aside"><svg aria-hidden="true"><use href="#i-filter"/></svg>Filters <span data-fcount></span></button>
      <label><span class="sr">Sort by</span><select data-sort></select></label></div></div>
    <div class="active-f"></div>
    <div class="shop-layout">
      <aside class="shop-aside drawer left frost" id="${id}-aside" aria-label="Filters"><div class="drawer-h"><span class="label">Refine</span><button class="icon-btn" type="button" data-close-filters aria-label="Close filters"><svg><use href="#i-close"/></svg></button></div><div class="drawer-b" data-filters></div><div class="drawer-f show-m-grid"><button class="btn solid block" type="button" data-close-filters>Show results</button></div></aside>
      <div><div class="grid-p"></div><div class="center mt"><button class="btn" type="button" data-more hidden><span>Show more</span></button></div></div>
    </div></div>`;

  /* ---------------- Collection pages ---------------- */
  FN.pages.collection = function () {
    const key = document.body.dataset.collection || 'store';
    const C = COLL[key];
    const hero = $('#c-hero');
    const all = FN.products.filter(C.base);
    const brands = new Set(all.map(p => p.b)).size;
    $('#c-title').innerHTML = C.t; $('#c-mono').textContent = C.mono; $('#c-lede').textContent = C.lede;
    $('#c-stats').innerHTML = `<div><b>${all.length}</b><span>fragrances</span></div><div><b>${brands}</b><span>${brands === 1 ? 'house' : 'houses'}</span></div><div><b>${all.filter(p => p.k).length}</b><span>in stock</span></div>`;
    const cv = $('#c-canvas'); if (cv) FN.atmo(cv, C.world);
    banner(key, C, all);
    feature(key, all);
    const root = $('#shop-root'); root.innerHTML = FN.shopHTML('shop');
    FN.shop($('#shop'), { base: C.base, sort: C.sort, coll: key, giftsOnly: key === 'gifts', lock: key === 'her' || key === 'him' || key === 'unisex' ? ['g'] : [], keep: [] });
    if (key === 'gifts') giftsExtra();
  };


  /* Collection banner: mood photo, a shelf of real bottles from the collection, quick links between collections */
  const MOOD = { store: 'stone', her: 'velvetRed', him: 'velvetBrown', unisex: 'satinTeal', new: 'jasmine', bestsellers: 'velvetBrown', niche: 'rock', sale: 'velvetRed', gifts: 'smoke' };
  const JUMP = [['store', 'store.html', 'All'], ['her', 'her.html', 'For Her'], ['him', 'him.html', 'For Him'], ['unisex', 'unisex.html', 'Unisex'], ['niche', 'niche.html', 'Niche'], ['new', 'new.html', 'New'], ['sale', 'sale.html', 'Promotions']];
  function banner(key, C, all) {
    const hero = $('#c-hero'); if (!hero || !FN.moodUrl) return;
    hero.classList.add('c-hero2');
    // Store, For Her, For Him and Promotions have no photo behind the banner, just the rose gold glow
    if (key === 'store' || key === 'her' || key === 'him' || key === 'sale') hero.classList.add('c-nophoto');
    else hero.insertAdjacentHTML('afterbegin', `<span class="c-photo" style="--img:url('${FN.moodUrl(MOOD[key] || 'stone', 1800)}')" aria-hidden="true"></span>`);
    const wrap = $('.wrap', hero), grid = $('.phero-grid', hero);
    if (key !== 'bestsellers' && key !== 'new') {
      const seen = new Set();
      const picks = FN.pick(p => C.base(p) && p.k && p.i && !p.x && p.pop, 12).concat(FN.pick(p => C.base(p) && p.k && p.i, 12))
        .filter(p => { const k = p.b + p.n; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 5);
      if (picks.length >= 3) grid.insertAdjacentHTML('afterend', `<div class="c-shelf" role="list" aria-label="From this collection">${picks.map((p, i) => `<a class="c-bottle" role="listitem" href="${FN.url(p)}" style="--i:${i}"><span class="c-medal"><img src="${FN.img(p, 400)}" alt="" loading="lazy"></span><span class="c-cap"><b>${esc(p.b)}</b><span>${esc(p.n)}</span></span></a>`).join('')}</div>`);
    }
    wrap.insertAdjacentHTML('beforeend', `<nav class="c-jump" aria-label="Collections">${JUMP.map(([k, h, l]) => `<a href="${h}"${k === key ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav>`);
  }

  function feature(key, all) {
    const el = $('#c-feature'); if (!el) return;
    if (key === 'bestsellers') {
      const top = FN.pick(p => p.pop > 0 && !p.x, 3, 'pop');
      el.innerHTML = `<div class="podium">${top.map((p, i) => `<a class="pod pod-${i + 1}" href="${FN.url(p)}" data-cursor="Discover"><span class="pod-n">Nº ${i + 1}</span><div class="pod-plinth"><img src="${FN.img(p, 600)}" alt="${esc(p.b + ' ' + p.n)}" loading="lazy"></div><span class="brand">${esc(p.b)}</span><span class="pod-name">${esc(p.n)}</span>${FN.priceHTML(p)}</a>`).join('')}</div>`;
    } else if (key === 'new') {
      const top = FN.pick(p => !p.x, 4, 'new');
      el.innerHTML = `<div class="unbox">${top.map((p, i) => `<a class="unbox-i" href="${FN.url(p)}" style="--i:${i}" data-cursor="Discover"><img src="${FN.img(p, 600)}" alt="${esc(p.b + ' ' + p.n)}" loading="lazy"><span class="mono">Arrival ${String(i + 1).padStart(2, '0')}</span><b>${esc(p.n)}</b><small>${esc(p.b)}</small></a>`).join('')}</div>`;
    } else if (key === 'niche') {
      const houses = FN.brands.filter(b => FN.products.some(p => p.b === b.n && p.ni)).sort((a, b) => b.c - a.c);
      el.innerHTML = `<ul class="niche-houses">${houses.map(b => `<li><a href="${FN.brandUrl(b.n)}">${esc(b.n)}<sup>${b.c}</sup></a></li>`).join('')}</ul>`;
    } else if (key === 'sale') {
      const best = Math.max(...all.map(p => Math.round((1 - p.p / p.r) * 100)));
      el.innerHTML = `<div class="sale-badge"><span class="mono">Savings of up to</span><b>${best}<small>%</small></b><span class="mono">on ${all.length} selected bottles &amp; sets</span></div>`;
    } else if (key === 'her' || key === 'him' || key === 'unisex') {
      const g = key === 'her' ? 'f' : key === 'him' ? 'm' : 'u';
      const fams = FN.famOrder.map(k => [k, all.filter(p => p.f === k).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 5);
      el.innerHTML = `<div class="fam-jump"><span class="label">Explore by family</span><div class="row">${fams.map(([k, n]) => `<a class="chip" href="family.html?f=${k}&g=${g}"><i class="dot" style="background:${FN.worldColor[k]}"></i>${FN.families[k].name} <small class="muted">${n}</small></a>`).join('')}</div></div>`;
    } else el.remove();
  }

  function giftsExtra() {
    const g = $('#gift-guide'); if (!g) return;
    const tiers = [['Under P1,000', 0, 1000], ['P1,000 – P2,000', 1000, 2000], ['P2,000 – P4,000', 2000, 4000], ['A grand gesture', 4000, 0]];
    g.innerHTML = tiers.map(([t, a, b], i) => {
      const p = FN.pick(x => !x.x && x.nt && x.p >= a && (!b || x.p <= b), 1, 'pop')[0] || FN.pick(x => !x.x && x.p >= a && (!b || x.p <= b), 1, 'pop')[0];
      return p ? `<a class="gift-tier rv" href="store.html?min=${a}${b ? '&max=' + b : ''}&stock=1" data-cursor="Gift"><span class="mono">Nº 0${i + 1}</span><h3 class="h3">${t}</h3><img src="${FN.img(p, 600)}" alt="${esc(p.b + ' ' + p.n)}" loading="lazy"><span class="muted">For example: ${esc(p.b)} ${esc(p.n)}, ${FN.money(p.p)}</span><span class="link-u">Browse</span></a>` : '';
    }).join('');
  }

  /* ---------------- Brands A–Z ---------------- */
  FN.pages.brands = function () {
    const list = FN.brands.slice().sort((a, b) => a.n.localeCompare(b.n));
    const letters = [...new Set(list.map(b => /[A-Z]/i.test(b.n[0]) ? b.n[0].toUpperCase() : '#'))];
    const idx = $('#az-index'), wrap = $('#az-list'), find = $('#az-find');
    const nicheSet = new Set(FN.products.filter(p => p.ni).map(p => p.b));
    idx.innerHTML = letters.map(l => `<a href="#az-${l === '#' ? 'num' : l}">${l}</a>`).join('');
    wrap.innerHTML = letters.map(l => `<section class="az-group" id="az-${l === '#' ? 'num' : l}" aria-label="${l}"><h2 class="az-l">${l}</h2><ul>${list.filter(b => (/[A-Z]/i.test(b.n[0]) ? b.n[0].toUpperCase() : '#') === l).map(b => {
      const hero = FN.pick(p => p.b === b.n, 1)[0];
      return `<li data-n="${esc(b.n.toLowerCase())}"><a href="${FN.brandUrl(b.n)}" class="az-b" data-cursor="Discover">${hero ? `<img src="${FN.img(hero, 300)}" alt="" loading="lazy" aria-hidden="true">` : ''}<span class="az-name">${esc(b.n)}</span><span class="az-meta">${b.c} ${b.c === 1 ? 'fragrance' : 'fragrances'}${nicheSet.has(b.n) ? ' · Niche' : ''}</span></a></li>`;
    }).join('')}</ul></section>`).join('');
    $('#az-count').textContent = `${list.length} houses · ${FN.products.length} fragrances`;
    find.addEventListener('input', () => { const v = find.value.toLowerCase().trim(); $$('li[data-n]', wrap).forEach(li => li.hidden = v && !li.dataset.n.includes(v)); $$('.az-group', wrap).forEach(g => g.hidden = !$$('li[data-n]:not([hidden])', g).length); $('#az-none').hidden = !!$$('li[data-n]:not([hidden])', wrap).length; });
    // Featured houses
    const top = FN.brands.slice().sort((a, b) => b.c - a.c).slice(0, 8);
    $('#az-feat').innerHTML = top.map(b => `<a class="az-feat-i" href="${FN.brandUrl(b.n)}">${esc(b.n)}</a>`).join('<span aria-hidden="true">·</span>');
  };

  /* ---------------- Single brand ---------------- */
  FN.pages.brand = function () {
    const name = qs().get('b');
    const b = FN.brands.find(x => x.n === name) || FN.brands.find(x => FN.brandSlug(x.n) === FN.brandSlug(name || ''));
    if (!b) return notFound('This house has evaporated.', 'We couldn’t find that brand. Browse every house we carry instead.', 'brands.html', 'All brands');
    document.title = `${b.n} · Fragrances Notwane`;
    const prods = FN.products.filter(p => p.b === b.n);
    const fams = FN.famOrder.map(k => [k, prods.filter(p => p.f === k).length]).filter(x => x[1]).sort((x, y) => y[1] - x[1]);
    const dom = fams[0] ? fams[0][0] : 'amber';
    document.body.dataset.world = dom;
    $('#b-name').textContent = b.n; $('#b-crumb').textContent = b.n;
    $('#b-big').textContent = b.n;
    const niche = prods.some(p => p.ni);
    $('#b-mono').textContent = niche ? 'Niche house' : 'Designer house';
    $('#b-stats').innerHTML = `<div><b>${prods.length}</b><span>fragrances</span></div><div><b>${prods.filter(p => p.k).length}</b><span>in stock</span></div><div><b>${FN.money(Math.min(...prods.map(p => p.p)))}</b><span>from</span></div>`;
    $('#b-fams').innerHTML = fams.length ? `<span class="label">Signature families</span><div class="fam-bars">${fams.slice(0, 5).map(([k, n]) => `<a href="family.html?f=${k}" class="fam-bar"><span>${FN.families[k].name}</span><i style="--w:${Math.round(n / prods.length * 100)}%;--c:${FN.worldColor[k]}"></i><small>${n}</small></a>`).join('')}</div><p class="muted" style="font-size:.8rem;margin-top:10px">Family groupings are indicative.</p>` : '';
    // premium banner: the house's logo (or its name as a wordmark) and three of its best bottles
    const lg = FN.brandLogo(b.n);
    $('#b-name').innerHTML = lg ? `<span class="sr-only">${esc(b.n)}</span><img class="b-logo" src="${lg}" alt="" aria-hidden="true">` : `<span class="b-word">${esc(b.n)}</span>`;
    document.querySelector('.b-hero-sec').classList.add('b-prem');
    const seen = new Set();
    const tops = FN.pick(p => p.b === b.n && !p.x && p.k && p.i, 12, 'pop').concat(FN.pick(p => p.b === b.n && !p.x && p.i, 12))
      .filter(p => { const k = p.n; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 3);
    if (tops.length) $('#b-hero').innerHTML = `<div class="b-trio" role="list" aria-label="Best of ${esc(b.n)}">${tops.map((p, i) => `<a role="listitem" class="b-trio-it" style="--i:${i}" href="${FN.url(p)}"><span class="b-trio-img"><img src="${FN.img(p, 500)}" alt="" loading="lazy"></span><span class="b-trio-cap"><b>${esc(p.n)}</b><span>${FN.money(p.p)}</span></span></a>`).join('')}</div>`;
    FN.atmo($('#b-canvas'), dom);
    $('#shop-root').innerHTML = FN.shopHTML('shop');
    FN.shop($('#shop'), { base: p => p.b === b.n, lock: ['b'], keep: ['b'] });
    // Related houses: share the dominant family
    const rel = FN.brands.filter(x => x.n !== b.n && FN.products.some(p => p.b === x.n && p.f === dom)).sort((x, y) => y.c - x.c).slice(0, 10);
    $('#b-rel').innerHTML = rel.map(x => `<a class="chip" href="${FN.brandUrl(x.n)}">${esc(x.n)}</a>`).join('');
  };

  /* ---------------- Families ---------------- */
  FN.pages.families = function () {
    FN.wheel('#wheel', '#wheel-info', '#wheel-orbit');
    $('#fam-grid').innerHTML = FN.famOrder.map((k, i) => {
      const f = FN.families[k]; const n = FN.products.filter(p => p.f === k).length; const hero = FN.heroFor(k);
      return `<a class="fam-card rv" href="family.html?f=${k}" data-world="${k}" data-cursor="Enter"><div class="fam-card-bg"></div>${FN.art(f.art, 'fam-art')}<span class="mono">Nº 0${i + 1}</span><h2 class="h3">${f.name}</h2><p class="note-it">${f.line}</p><p>${f.desc}</p>${hero ? `<img src="${FN.img(hero, 300)}" alt="" aria-hidden="true" loading="lazy">` : ''}<span class="link-u">${n} fragrances</span></a>`;
    }).join('');
  };

  FN.pages.family = function () {
    const k = qs().get('f');
    const f = FN.families[k];
    if (!f) return notFound('This family has evaporated.', 'We couldn’t find that fragrance family.', 'families.html', 'All families');
    document.title = `${f.name} fragrances · Fragrances Notwane`;
    document.body.dataset.world = k;
    const i = FN.famOrder.indexOf(k);
    $('#f-crumb').textContent = f.name;
    $('#f-mono').textContent = `Family Nº 0${i + 1}`;
    $('#f-name').innerHTML = f.name.replace(/^(\S+)/, '<em>$1</em>');
    $('#f-line').textContent = f.line; $('#f-desc').textContent = f.desc;
    $('#f-art').innerHTML = FN.art(f.art, 'f-big-art');
    $('#f-notes').innerHTML = f.notes.map(FN.noteChip).join('');
    $('#f-moods').innerHTML = f.mood.map(m => `<span class="tag">${m}</span>`).join('');
    FN.atmo($('#f-canvas'), k);
    FN.sound.world(k);
    const g = qs().get('g');
    $('#shop-root').innerHTML = FN.shopHTML('shop');
    FN.shop($('#shop'), { base: p => p.f === k, lock: ['f'], keep: ['f'] });
    const prev = FN.famOrder[(i + 7) % 8], next = FN.famOrder[(i + 1) % 8];
    $('#f-nav').innerHTML = `<a href="family.html?f=${prev}" class="f-nav-i"><span class="mono">← Previous family</span><span class="h3">${FN.families[prev].name}</span></a><a href="family.html?f=${next}" class="f-nav-i r"><span class="mono">Next family →</span><span class="h3">${FN.families[next].name}</span></a>`;
    if (g) setTimeout(() => { const b = $(`#shop button[data-fk="g"][data-fv="${g}"]`); b && b.click(); }, 0);
    FN.drawIn($('#f-art'));
  };

  function notFound(t, d, href, label) {
    const m = $('#main');
    m.innerHTML = `<section class="pad nf"><div class="wrap center"><span class="mono">404</span><h1 class="h1 mt-s">${t}</h1><p class="lede" style="margin-inline:auto">${d}</p><a class="btn solid mt" href="${href}">${label}</a></div></section>`;
  }
  FN.notFound = notFound;

  /* ---------------- Product: Scent Portrait ---------------- */
  const PAIR = FN.PAIR;

  FN.pages.product = function () {
    // size buttons swap the bottle in place instead of reloading the page
    const swap = FN._pSwap; FN._pSwap = false;
    if (!FN._pSwapBound) {
      FN._pSwapBound = true;
      const go = (href, push) => {
        const u = new URL(href, location.href); if (!FN.bySlug.get(u.searchParams.get('p'))) { location.href = href; return; }
        if (push) history.pushState({ p: u.searchParams.get('p') }, '', u.pathname.split('/').pop() + u.search);
        FN._pSwap = true; FN.pages.product();
      };
      document.addEventListener('click', e => {
        const a = e.target.closest('a.pd-size'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault(); if (a.classList.contains('on')) return; go(a.href, true);
      });
      addEventListener('popstate', () => { if (document.body.dataset.page === 'product' || $('#p-info')) go(location.href, false); });
    }
    const p = FN.bySlug.get(qs().get('p'));
    if (!p) return notFound('This scent has evaporated.', 'We couldn’t find that fragrance. It may have sold out or moved. Let us find you something close.', 'store.html', 'Shop the collection');
    const fam = p.f ? FN.families[p.f] : null;
    if (p.f) document.body.dataset.world = p.f;
    document.title = `${p.b} ${p.n}${p.z ? ' ' + p.z + 'ml' : ''} · Fragrances Notwane`;
    const md = $('meta[name="description"]'); if (md) md.content = `${p.b} ${p.n} ${FN.meta(p)}. ${FN.money(p.p)}. Authentic, from Fragrances Notwane, The Fields Mall, Gaborone.`;
    document.body.dataset.formula = `Formula · ${p.n}`;
    const fn = $('[data-formula-name]'); if (fn) fn.textContent = `Formula · ${p.n}`;
    // recently viewed
    const rv = FN.LS.get('recent', []).filter(id => id !== p.id); rv.unshift(p.id); FN.LS.set('recent', rv.slice(0, 12));

    $('#p-crumbs').innerHTML = `<a href="index.html">Home</a><span aria-hidden="true">/</span><a href="${p.g === 'f' ? 'her.html' : p.g === 'm' ? 'him.html' : 'unisex.html'}">${FN.gender[p.g]}</a><span aria-hidden="true">/</span><a href="${FN.brandUrl(p.b)}">${esc(p.b)}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(p.n)}</span>`;
    const variants = FN.variants(p);
    const label = `${p.b} ${p.n}${p.z ? ' ' + p.z + 'ml' : ''}`;
    const waText = encodeURIComponent(`Hello Fragrances Notwane, I'm interested in ${label} (${FN.money(p.p)}). Is it available?`);
    $('#p-media').innerHTML = `<div class="pd-frame" id="p-plinth">
        <img id="p-img" src="${FN.img(p, 900)}" srcset="${FN.img(p, 600)} 600w, ${FN.img(p, 900)} 900w, ${FN.img(p, 1400)} 1400w" sizes="(max-width: 860px) 92vw, 52vw" alt="${esc(label)}" width="900" height="900">
        ${p.r ? `<span class="pd-flag sale">Sale</span>` : p.nw ? `<span class="pd-flag">New</span>` : ''}
        <button class="pd-zoom" type="button" id="p-zoom" aria-haspopup="dialog" aria-label="Zoom image"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2M11 8v6M8 11h6"/></svg></button>
      </div>`;
    const tierRows = p.nt ? [['Top', 0], ['Heart', 1], ['Base', 2]].map(([t, i]) => `<div><dt>${t}</dt><dd>${p.nt[i].map(esc).join(', ')}</dd></div>`).join('') : '';
    // Shop photos often have wide white margins: crop to the bottle so it fills the frame
    {
      const pimg = $('#p-img'), src = FN.img(p, 900);
      const t = new Image(); t.crossOrigin = 'anonymous';
      t.onload = () => {
        try {
          const W = t.naturalWidth, H = t.naturalHeight, c = document.createElement('canvas'); c.width = W; c.height = H;
          const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(t, 0, 0);
          const d = x.getImageData(0, 0, W, H).data; let l = W, r = 0, tp = H, bt = 0;
          for (let yy = 0; yy < H; yy += 2) for (let xx = 0; xx < W; xx += 2) { const k = (yy * W + xx) * 4; if (d[k + 3] > 20 && (d[k] < 236 || d[k + 1] < 236 || d[k + 2] < 236)) { if (xx < l) l = xx; if (xx > r) r = xx; if (yy < tp) tp = yy; if (yy > bt) bt = yy; } }
          if (r <= l || bt <= tp) return;
          const bw = r - l, bh = bt - tp; if (bw * bh > W * H * .72) return; // already fills the photo
          const pad = Math.round(Math.max(bw, bh) * .05), sx = Math.max(0, l - pad), sy = Math.max(0, tp - pad), sw = Math.min(W, r + pad) - sx, sh = Math.min(H, bt + pad) - sy;
          const o = document.createElement('canvas'); o.width = sw; o.height = sh; const ox = o.getContext('2d'); ox.fillStyle = '#fff'; ox.fillRect(0, 0, sw, sh); ox.drawImage(c, sx, sy, sw, sh, 0, 0, sw, sh);
          pimg.removeAttribute('srcset'); pimg.src = o.toDataURL('image/jpeg', .92); pimg.classList.add('trimmed');
        } catch (e) { /* image not readable: keep the original */ }
      };
      if (pimg && src && !/^data:/.test(src)) t.src = src;
    }
    $('#p-info').innerHTML = `<div class="pd-head">
        <a class="pd-brand" href="${FN.brandUrl(p.b)}">${esc(p.b)}</a>
        <h1 class="pd-name">${esc(p.n)}</h1>
        <p class="pd-meta">${esc(FN.meta(p))}${p.g ? ' · ' + FN.gender[p.g] : ''}</p>
        ${fam ? `<a class="pd-fam" href="family.html?f=${p.f}"><i style="background:${FN.worldColor[p.f]}"></i>${fam.name}</a>` : ''}
      </div>
      <div class="pd-price">${FN.priceHTML(p)}${p.r ? `<span class="pd-save">Save ${FN.money(p.r - p.p)}</span>` : ''}</div>
      ${variants.length > 1 ? `<div class="pd-var"><span class="pd-l">Size</span><div class="pd-sizes" role="radiogroup" aria-label="Size">${variants.map(v => `<a class="pd-size${v.id === p.id ? ' on' : ''}" role="radio" aria-checked="${v.id === p.id}" href="${FN.url(v)}"><b>${v.z ? v.z + ' ml' : 'One size'}</b><span>${v.c && v.c !== p.c ? esc(v.c) + ' · ' : ''}${FN.money(v.p)}</span></a>`).join('')}</div></div>` : ''}
      <div class="p-buy pd-buy">${p.k ? `<div class="qty" role="group" aria-label="Quantity"><button type="button" data-q="-1" aria-label="Decrease quantity">−</button><input id="p-qty" type="number" min="1" max="10" value="1" inputmode="numeric" aria-label="Quantity"><button type="button" data-q="1" aria-label="Increase quantity">+</button></div><button class="pd-add" type="button" id="p-add">Add to bag</button>` : `<button class="pd-add" type="button" data-notify="${p.id}">Notify me when it’s back</button>`}<button class="pd-wish" type="button" data-wish="${p.id}" aria-pressed="${FN.wish.has(p.id)}" aria-label="Save to wishlist"><svg><use href="#i-heart"/></svg></button></div>
      <a class="pd-wa" href="https://wa.me/26775209476?text=${waText}" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-wa"/></svg>Ask about this fragrance on WhatsApp</a>
      <ul class="pd-assure">
        <li><svg aria-hidden="true"><use href="#i-check"/></svg><span>100% authentic, sourced from authorised suppliers <span class="todo">client to confirm wording</span></span></li>
        <li><svg aria-hidden="true"><use href="#i-pin"/></svg><span>${p.k ? 'In stock online. Ask us on WhatsApp to try it or reserve it at The Fields Mall.' : 'Currently out of stock online. Ask us on WhatsApp about boutique availability.'}</span></li>
      </ul>
      <div class="pd-acc">
        ${p.d ? `<details open><summary>About this fragrance</summary><p>${esc(p.d)}</p></details>` : ''}
        ${p.nt ? `<details><summary>Notes</summary><dl class="pd-notes">${tierRows}</dl></details>` : fam ? `<details><summary>Notes</summary><p>A ${esc(fam.name.toLowerCase())} fragrance. Typical notes of the family: ${fam.notes.map(esc).join(', ')}. The boutique is adding the full notes for this bottle.</p></details>` : ''}
        <details><summary>How to wear it</summary><ul class="pd-tips"><li>Spray on pulse points (neck, wrists, inner elbows) from about 10–15 cm away.</li><li>Let it dry on its own. Rubbing your wrists together fades the top notes faster.</li><li>Moisturised skin holds scent longer, so apply after a shower or a light unscented lotion.</li><li>Store the bottle somewhere cool and dark, never in a hot car.</li></ul><p><a href="tips.html">More fragrance tips</a></p></details>
        <details><summary>Collection &amp; returns</summary><p>Collect from the boutique at The Fields Mall, Gaborone, or ask us on WhatsApp about delivery. See our <a href="returns.html">returns policy</a>.</p></details>
      </div>
      <div class="pd-links"><button type="button" data-open-concierge data-ask="Similar to ${esc(p.b + ' ' + p.n)}">Find similar with the Concierge</button></div>`;
    // Qty + add
    const qIn = $('#p-qty');
    $$('[data-q]').forEach(b => b.addEventListener('click', () => { qIn.value = Math.max(1, Math.min(10, (+qIn.value || 1) + +b.dataset.q)); }));
    const add = $('#p-add'); if (add) add.addEventListener('click', () => FN.cart.add(p.id, +qIn.value || 1));
    // Sticky mobile buy bar
    const sb = $('#p-sticky');
    if (sb) {
      sb.innerHTML = `<img src="${FN.img(p, 120)}" alt="" aria-hidden="true"><div><b>${esc(p.n)}</b><span>${FN.money(p.p)}</span></div>${p.k ? `<button class="btn solid sm" type="button" data-add="${p.id}">Add to bag</button>` : `<button class="btn sm" type="button" data-notify="${p.id}">Notify me</button>`}`;
      const target = $('.p-buy');
      if (FN._pObs) FN._pObs.disconnect();
      FN._pObs = new IntersectionObserver(([e]) => sb.classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top < 0)); FN._pObs.observe(target);
    }
    // Some store photos are tiny: never upscale past ~2.2x so they stay crisp
    // Zoom
    $('#p-zoom').addEventListener('click', () => {
      $('#p-zoom-img').src = FN.img(p, 1600); $('#p-zoom-img').alt = label; FN.openPanel('#p-zoom-m', '[data-close-qv]');
    });
    const zw = $('#p-zoom-wrap');
    if (swap) { const sz = $('.pd-size.on'); if (sz) sz.focus({ preventScroll: true }); return; }
    zw.addEventListener('pointermove', e => { const r = zw.getBoundingClientRect(); $('#p-zoom-img').style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`; });
    zw.addEventListener('click', () => zw.classList.toggle('z'));

    // Portrait sections
    const port = $('#p-portrait');
    const pyramid = p.nt ? `<div class="p-pyr">${[['Top', 'The first impression', 0], ['Heart', 'The character', 1], ['Base', 'The memory', 2]].map(([t, s, i]) => `<div class="p-tier rv" data-tier="${i}"><div class="p-tier-h"><span class="mono">${t} notes</span><span class="note-it">${s}</span></div><div class="p-tier-n">${p.nt[i].map(n => `<span class="p-note">${FN.art(FN.noteArt(n), 'note-art')}<span>${esc(n)}</span></span>`).join('')}</div></div>`).join('')}</div>` : '';
    port.innerHTML = p.nt ? `
      <div class="sec-head split"><div><span class="vial-label mono"><b>Nº 01</b> The composition</span><h2 class="h2 mt-s rv-mask"><span>The note <em>pyramid</em></span></h2></div><p class="lede">How ${esc(p.n)} is built, from the first bright seconds to the base that stays on skin.</p></div>
      ${pyramid}
      <div class="timeline rv" id="p-tl"><div class="sec-head"><span class="vial-label mono"><b>Nº 02</b> The scent timeline</span><h3 class="h3">How a perfume <em>unfolds</em></h3></div>
        <div class="tl-track"><input type="range" min="0" max="100" value="0" id="tl-r" aria-label="Time on skin" aria-valuetext="0 minutes"><div class="tl-marks"><span>0 min</span><span>30 min</span><span>4 h +</span></div></div>
        <div class="tl-now" aria-live="polite"></div>
        <p class="muted tl-note">Typical evolution of a fragrance on skin. Actual wear varies with skin, climate and concentration.</p></div>`
      : `<div class="p-nonotes card rv"><span class="vial-label mono"><b>Nº 01</b> The composition</span>${fam ? `<h2 class="h3 mt-s">A ${esc(fam.name.toLowerCase())} fragrance</h2><p>${esc(fam.desc)}</p><div class="row">${fam.notes.map(FN.noteChip).join('')}</div><p class="muted" style="font-size:.85rem;margin-top:14px">Typical notes of the ${esc(fam.name)} family, shown as a guide. The full note breakdown for this bottle will be added by the boutique. <span class="todo">client to supply notes</span></p>` : `<h2 class="h3 mt-s">Notes coming soon</h2><p>The boutique is adding the full note breakdown for this fragrance. Ask the Concierge or message us on WhatsApp and we’ll describe it for you.</p><span class="todo">client to supply notes</span>`}</div>`;
    if (p.nt) {
      const r = $('#tl-r'), now = $('.tl-now');
      const upd = () => {
        const v = +r.value; const t = v < 33 ? 0 : v < 72 ? 1 : 2;
        const lbl = v < 33 ? `${Math.round(v / 33 * 30)} min` : v < 72 ? `${(0.5 + (v - 33) / 39 * 3.5).toFixed(1)} h` : '4 h +';
        r.setAttribute('aria-valuetext', lbl);
        const tier = ['Top notes lead', 'The heart opens', 'The base remains'][t];
        now.innerHTML = `<span class="mono">${lbl}</span><b>${tier}:</b> ${p.nt[t].map(esc).join(', ')}`;
        $$('.p-tier', port).forEach((el, i) => el.classList.toggle('on', i === t));
        $('#p-tl').style.setProperty('--v', v + '%');
      };
      r.addEventListener('input', upd); upd();
      if (!reduce() && 'IntersectionObserver' in window) { let played = false; new IntersectionObserver(([e]) => { if (e.isIntersecting && !played) { played = true; let v = 0; const iv = setInterval(() => { v += 1.2; r.value = v; upd(); if (v >= 100) { clearInterval(iv); r.value = 0; upd(); } }, 30); } }, { threshold: .6 }).observe($('#p-tl')); }
    }
    // Moods + layering
    const lay = p.f ? FN.layerWith(p) : null;
    $('#p-more').innerHTML = `${fam ? `<div class="card rv p-moods"><span class="vial-label mono"><b>Nº 03</b> Wear it for</span><div class="row mt-s">${fam.mood.map(m => `<span class="tag">${m}</span>`).join('')}</div><p class="muted" style="margin-top:12px;font-size:.88rem">Moods of the ${esc(fam.name)} family.</p></div>` : ''}
      ${lay ? `<div class="card rv p-layer"><span class="vial-label mono"><b>Nº 04</b> Layer it with</span><a class="p-layer-pair" href="${FN.url(lay)}"><img src="${FN.img(p, 300)}" alt="" aria-hidden="true"><span class="plus" aria-hidden="true">+</span><img src="${FN.img(lay, 300)}" alt="" aria-hidden="true"></a><p><b>${esc(lay.b)} ${esc(lay.n)}</b>, a ${esc(FN.families[lay.f].name.toLowerCase())} scent that pairs with ${esc(fam.name.toLowerCase())}. <a class="link-u" href="${FN.url(lay)}">Try it in the Layering Lab</a></p><p class="muted" style="font-size:.82rem">A suggestion based on fragrance families. Test on skin before committing.</p></div>` : ''}
      <div class="card rv p-help"><span class="vial-label mono"><b>Nº 05</b> Good to know</span>
        <details class="acc"><summary>Delivery</summary><div class="acc-b"><p>Gaborone delivery, nationwide courier across Botswana, or free collection from The Fields Mall. <span class="todo">Fees and times: client to confirm</span></p></div></details>
        <details class="acc"><summary>Returns</summary><div class="acc-b"><p>For hygiene reasons fragrances can only be returned unopened and sealed. <a href="returns.html">Returns policy</a></p></div></details>
        <details class="acc"><summary>Concentrations explained</summary><div class="acc-b"><p><b>Eau de Toilette</b> is lighter and brighter. <b>Eau de Parfum</b> carries more perfume oil and usually wears longer. <b>Parfum</b>, <b>Extrait</b> and <b>Elixir</b> are the richest versions. How long any perfume lasts depends on the formula, your skin and the climate.</p></div></details>
      </div>`;
    // Similar
    const sim = FN.similar(p, 10);
    const simEl = $('#p-similar');
    if (sim.length) { $('#rail-sim').innerHTML = sim.map(x => FN.card(x, { rv: false })).join(''); FN.rail(simEl); } else simEl.remove();
    // Recently viewed
    const rec = FN.LS.get('recent', []).filter(id => id !== p.id).map(id => FN.byId.get(id)).filter(Boolean).slice(0, 10);
    const recEl = $('#p-recent');
    if (rec.length) { $('#rail-rec').innerHTML = rec.map(x => FN.card(x, { rv: false })).join(''); FN.rail(recEl); } else recEl.remove();
    // Product structured data
    const ld = document.createElement('script'); ld.type = 'application/ld+json';
    ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: `${p.b} ${p.n}`, brand: { '@type': 'Brand', name: p.b }, image: FN.img(p, 900), description: p.d || `${p.b} ${p.n} ${FN.meta(p)}`, sku: String(p.id), offers: { '@type': 'Offer', priceCurrency: 'BWP', price: p.p, availability: p.k ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' } });
    document.head.appendChild(ld);
    FN.drawIn(port);
  };
})();
