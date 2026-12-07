/* FRAGRANCES NOTWANE — core (every page) */
(function () {
  'use strict';
  const FN = window.FN = window.FN || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  FN.$ = $; FN.$$ = $$;
  const html = document.documentElement;
  const reduce = html.classList.contains('reduce');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  FN.reduce = reduce; FN.fine = fine;
  FN.pages = FN.pages || {};

  /* ---------------- Config (client to confirm) ---------------- */
  FN.cfg = {
    wa: '26775209476', waDisplay: '75 209 476',
    freeDelivery: 2500,            // from the current T&Cs: orders over P2,500 deliver free
    delivery: { gaborone: null, courier: null, collect: 0 }, // fees in Pula — client to confirm
    promo: { DEMO10: { pct: 10, note: 'Test-mode code for the demo only' } },
  };

  /* ---------------- Catalogue ---------------- */
  const C = window.FN_CATALOGUE || { products: [], brands: [], imgBase: '' };
  FN.products = C.products;
  FN.brands = C.brands;
  FN.byId = new Map(C.products.map(p => [p.id, p]));
  FN.bySlug = new Map(C.products.map(p => [p.s, p]));
  const lineKey = p => (p.b + '|' + p.n).toLowerCase();
  FN.lines = new Map();
  C.products.forEach(p => { if (p.x) return; const k = lineKey(p); if (!FN.lines.has(k)) FN.lines.set(k, []); FN.lines.get(k).push(p); });
  FN.lines.forEach(a => a.sort((x, y) => (+x.z || 0) - (+y.z || 0)));
  FN.variants = p => (p.x ? [p] : FN.lines.get(lineKey(p)) || [p]);
  const LOCAL = window.FN_LOCAL_IMG || {};
  FN.localImg = p => p && LOCAL[p.s] ? 'assets/img/products/' + encodeURIComponent(LOCAL[p.s]) : '';
  FN.img = (p, w = 600) => FN.localImg(p) || (p && p.i ? `${C.imgBase}${p.i}?w=${w}&ssl=1` : '');
  FN.srcset = p => FN.localImg(p) ? '' : p && p.i ? `${FN.img(p, 300)} 300w, ${FN.img(p, 600)} 600w, ${FN.img(p, 900)} 900w` : '';
  FN.money = n => 'P' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  FN.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  FN.gender = { f: 'For Her', m: 'For Him', u: 'Unisex' };
  FN.concName = { EDT: 'Eau de Toilette', EDP: 'Eau de Parfum', Parfum: 'Parfum', Elixir: 'Elixir', Extrait: 'Extrait de Parfum', Cologne: 'Cologne' };
  FN.url = p => `product.html?p=${encodeURIComponent(p.s)}`;
  FN.brandUrl = b => `brand.html?b=${encodeURIComponent(b)}`;
  FN.title = p => p.n;
  FN.meta = p => [p.c && (FN.concName[p.c] || p.c), p.z && (p.z + ' ml')].filter(Boolean).join(' · ');
  FN.brandSlug = b => b.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  // brand logo files live in assets/img/brands/<name>.svg|png, e.g. lancome.svg, dolce-gabbana.svg
  FN.logoSlug = b => String(b || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  FN.brandLogo = b => { const m = window.FN_BRAND_LOGO || {}, f = m[FN.logoSlug(b)]; return f ? 'assets/img/brands/' + f : null; };

  // Fragrance families: original copy, atmosphere, typical notes
  FN.families = {
    floral:   { name: 'Floral', line: 'Petals, powder and bloom', desc: 'Rose, jasmine, tuberose and orange blossom: the classic heart of perfumery, from dewy and fresh to rich and narcotic.', notes: ['Rose', 'Jasmine', 'Tuberose', 'Orange blossom', 'Peony', 'Iris'], art: 'rose', mood: ['Garden weddings', 'Sunday mornings', 'First dates'] },
    fresh:    { name: 'Fresh & Citrus', line: 'Light, zest and green', desc: 'Bergamot, lemon, neroli and green leaves. Bright openings that feel clean, awake and effortless in Gaborone heat.', notes: ['Bergamot', 'Lemon', 'Neroli', 'Mandarin', 'Green tea', 'Grapefruit'], art: 'citrus', mood: ['Hot afternoons', 'The office', 'After the gym'] },
    aquatic:  { name: 'Aquatic', line: 'Sea glass and salt air', desc: 'Marine accords, sea salt and cool minerals. The feeling of wind off the water, translated into scent.', notes: ['Sea notes', 'Sea salt', 'Marine notes', 'Calone', 'Driftwood'], art: 'wave', mood: ['Weekends away', 'Long drives', 'Summer days'] },
    woody:    { name: 'Woody & Oud', line: 'Smoke, resin and bark', desc: 'Sandalwood, cedar, vetiver and precious oud. Warm, grounded and quietly powerful, from dry woods to golden smoke.', notes: ['Oud', 'Sandalwood', 'Cedar', 'Vetiver', 'Patchouli', 'Guaiac wood'], art: 'oud', mood: ['Evening meetings', 'Cool nights', 'Making an entrance'] },
    amber:    { name: 'Amber & Oriental', line: 'Saffron, ember and balm', desc: 'Amber, incense, saffron and resins. Sensual, glowing compositions that stay close and linger long into the night.', notes: ['Amber', 'Incense', 'Saffron', 'Benzoin', 'Labdanum', 'Tonka bean'], art: 'amber', mood: ['Dinner for two', 'Winter evenings', 'Celebrations'] },
    gourmand: { name: 'Gourmand', line: 'Vanilla haze and caramel', desc: 'Vanilla, praline, coffee and honey. Edible, comforting and addictive: the scents people lean in to ask about.', notes: ['Vanilla', 'Praline', 'Coffee', 'Caramel', 'Honey', 'Cacao'], art: 'vanilla', mood: ['Cosy nights', 'Date night', 'Compliment magnets'] },
    leather:  { name: 'Leather', line: 'Cognac, suede and smoke', desc: 'Supple suede, birch tar and saddle leather. Confident, tactile and refined, with a hint of smoke.', notes: ['Leather', 'Suede', 'Birch', 'Tobacco'], art: 'leaf', mood: ['Black tie', 'Autumn travel', 'Statement days'] },
    spicy:    { name: 'Spicy', line: 'Pepper, cardamom and fire', desc: 'Pink pepper, cardamom, cinnamon and saffron. Spices that add heat, sparkle and character to any composition.', notes: ['Pink pepper', 'Cardamom', 'Cinnamon', 'Ginger', 'Nutmeg', 'Saffron'], art: 'spice', mood: ['Nights out', 'Cold mornings', 'Feeling bold'] },
  };
  FN.famOrder = ['floral', 'fresh', 'aquatic', 'woody', 'amber', 'gourmand', 'leather', 'spicy'];

  // Botanical line art (drawn on scroll)
  const ART = {
    rose: '<path d="M50 30c-8 0-14 6-14 13 0 9 7 15 14 15s14-6 14-15c0-7-6-13-14-13Z"/><path d="M50 36c-4 0-7 3-7 7s3 7 7 7 7-3 7-7"/><path d="M50 43c2 0 3-1 3-3"/><path d="M36 43c-6-4-10 2-8 8 3 7 12 9 22 7m14-15c6-4 10 2 8 8-3 7-12 9-22 7"/><path d="M50 58v34"/><path d="M50 74c-8-2-14-8-15-14 7 0 13 5 15 14Zm0 6c7-3 12-9 12-15-7 1-11 7-12 15Z"/>',
    citrus: '<circle cx="50" cy="50" r="30"/><circle cx="50" cy="50" r="25"/><path d="M50 25v50M25 50h50M32.3 32.3l35.4 35.4M67.7 32.3 32.3 67.7"/><path d="M50 20c4-8 12-10 18-8-3 6-10 9-18 8Z"/>',
    wave: '<path d="M10 60c10-10 20-10 30 0s20 10 30 0 20-10 30 0"/><path d="M10 72c10-10 20-10 30 0s20 10 30 0 20-10 30 0"/><path d="M10 48c10-10 20-10 30 0s20 10 30 0 20-10 30 0"/><circle cx="72" cy="26" r="2.5"/><circle cx="62" cy="20" r="1.5"/><circle cx="80" cy="18" r="1.2"/>',
    oud: '<path d="M30 90c4-20 6-40 4-62"/><path d="M34 60c8-4 14-12 16-22M33 44c-6-4-10-10-10-18M35 72c10 0 18-6 22-14"/><path d="M50 38c4-2 8-2 11 0-3 3-7 3-11 0ZM23 26c-2-3-2-7 0-10 3 3 3 7 0 10ZM57 58c4-1 8 0 10 3-4 1-8 0-10-3Z"/><path d="M62 90c2-14 6-26 14-34"/><path d="M70 64c5 0 9 3 11 7"/>',
    amber: '<path d="M50 22c-10 14-18 24-18 36a18 18 0 0 0 36 0c0-12-8-22-18-36Z"/><path d="M42 58a8 8 0 0 0 8 8"/><path d="M72 30c-4 6-7 10-7 15a7 7 0 0 0 14 0c0-5-3-9-7-15Z"/><path d="M28 72c-3 4-5 7-5 10a5 5 0 0 0 10 0c0-3-2-6-5-10Z"/>',
    vanilla: '<path d="M50 20c-6 10-8 20-6 30M50 20c6 10 8 20 6 30"/><path d="M44 50c-10-2-18 2-20 10 8 2 16-2 20-10Zm12 0c10-2 18 2 20 10-8 2-16-2-20-10Z"/><path d="M50 50c-3 6-3 12 0 18 3-6 3-12 0-18Z"/><path d="M38 92c6-14 16-22 30-26"/><path d="M42 88c6-12 14-18 26-21"/>',
    leaf: '<path d="M22 80C30 40 60 22 82 20c-2 22-20 52-60 60Z"/><path d="M22 80 70 32M40 62l-2-14M52 50l-1-12M40 62l14-2M52 50l12-2"/>',
    spice: '<path d="M50 50 50 22M50 50l24-14M50 50l24 14M50 50 50 78M50 50 26 64M50 50 26 36"/><path d="M50 22c-5 4-5 10 0 14 5-4 5-10 0-14Zm24 14c-6-1-11 2-12 8 6 1 11-2 12-8Zm0 28c-1-6-6-9-12-8 1 6 6 9 12 8ZM50 78c5-4 5-10 0-14-5 4-5 10 0 14ZM26 64c6 1 11-2 12-8-6-1-11 2-12 8Zm0-28c1 6 6 9 12 8-1-6-6-9-12-8Z"/><circle cx="50" cy="50" r="4"/>',
    jasmine: '<circle cx="50" cy="46" r="3"/><path d="M50 43c-3-8-1-14 0-16 1 2 3 8 0 16Zm3 2c7-4 13-3 15-2-1 2-7 5-15 2Zm-1 4c5 6 5 12 4 14-2-1-6-6-4-14Zm-4 0c-5 6-5 12-4 14 2-1 6-6 4-14Zm-1-4c-7-4-13-3-15-2 1 2 7 5 15 2Z"/><path d="M50 52v38M50 72c8-2 12-8 12-12-6 1-10 5-12 12Z"/>',
    musk: '<path d="M26 64c-8 0-12-6-10-12s10-8 14-4c0-10 10-16 20-12 6-8 20-6 22 4 10-2 16 8 12 16-4 6-10 8-16 8H26Z"/><path d="M34 78c4 2 8 2 12 0M54 82c4 2 8 2 12 0"/>',
  };
  FN.art = (k, cls = '') => `<svg class="botanical draw ${cls}" viewBox="0 0 100 100" aria-hidden="true">${ART[k] || ART.leaf}</svg>`;
  FN.noteArt = note => {
    const n = (note || '').toLowerCase();
    if (/rose|peony|gardenia|tuberose|lily|magnolia|freesia|violet|iris|orchid(?! vanilla)/.test(n)) return /jasmin|orange blossom|neroli flower/.test(n) ? 'jasmine' : 'rose';
    if (/jasmin|blossom|ylang|osmanthus|hyacinth|heliotrope|mimosa/.test(n)) return 'jasmine';
    if (/bergamot|lemon|mandarin|orange|grapefruit|citron|lime|yuzu|neroli|tangerine|apple|pear|pineapple|melon|berr|cherry|plum|peach|apricot|fig|quince|currant|strawberr|raspberr/.test(n)) return 'citrus';
    if (/sea|marine|salt|water|calone|mineral|ambergris|driftwood/.test(n)) return 'wave';
    if (/oud|wood|cedar|sandal|vetiver|patchouli|birch|guaiac|cypress|moss|akigalawood/.test(n)) return 'oud';
    if (/amber|incense|olibanum|benzoin|labdanum|resin|balsam|myrrh|ambroxan|amberwood/.test(n)) return 'amber';
    if (/vanill|praline|caramel|honey|cacao|chocolate|coffee|tonka|almond|cream|macaron|candy|coconut|sugar|beeswax|liqu|rum/.test(n)) return 'vanilla';
    if (/pepper|cardamom|cinnamon|ginger|nutmeg|saffron|clove|spice|cumin|paprika|caraway|elemi|davana/.test(n)) return 'spice';
    if (/musk|cashmere|cashmeran|aldehyde|powder/.test(n)) return 'musk';
    return 'leaf';
  };
  FN.allNotes = p => (p.nt ? [].concat(p.nt[0], p.nt[1], p.nt[2]) : []);

  /* ---------------- Storage ---------------- */
  const LS = {
    get(k, d) { try { const v = localStorage.getItem('fn-' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('fn-' + k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } },
  };
  FN.LS = LS;
  const emit = (n, d) => document.dispatchEvent(new CustomEvent('fn:' + n, { detail: d }));
  FN.emit = emit;

  // Cart: [{key, id, qty, gift?:{...}}]
  FN.cart = {
    items() { return LS.get('cart', []).filter(i => FN.byId.has(i.id)); },
    save(a) { LS.set('cart', a); emit('cart', a); },
    add(id, qty = 1, extra) {
      const p = FN.byId.get(+id); if (!p) return;
      if (!p.k) { FN.toast(`${FN.esc(p.n)} is out of stock. <a href="#" data-notify="${p.id}">Notify me</a>`); return; }
      const a = this.items(); const key = extra ? id + '-' + Date.now() : String(id);
      const f = !extra && a.find(i => i.key === key);
      if (f) f.qty = Math.min(f.qty + qty, 10); else a.push({ key, id: +id, qty, ...(extra || {}) });
      this.save(a);
      FN.toast(`<span>Added <b>${FN.esc(p.n)}</b> to your bag</span><a href="cart.html">View bag</a>`);
      bump();
    },
    setQty(key, q) { const a = this.items(); const f = a.find(i => i.key === key); if (!f) return; f.qty = Math.max(1, Math.min(10, q)); this.save(a); },
    remove(key) { this.save(this.items().filter(i => i.key !== key)); },
    clear() { this.save([]); LS.set('promo', null); },
    lineTotal(i) { const p = FN.byId.get(i.id); return (p ? p.p : 0) * i.qty + (i.extrasTotal || 0) * i.qty; },
    subtotal() { return this.items().reduce((s, i) => s + this.lineTotal(i), 0); },
    count() { return this.items().reduce((s, i) => s + i.qty, 0); },
    promo() { const c = LS.get('promo', null); return c && FN.cfg.promo[c] ? { code: c, ...FN.cfg.promo[c] } : null; },
    discount() { const pr = this.promo(); return pr ? Math.round(this.subtotal() * pr.pct) / 100 : 0; },
  };
  FN.wish = {
    ids() { return LS.get('wish', []).filter(id => FN.byId.has(id)); },
    has(id) { return this.ids().includes(+id); },
    toggle(id) { let a = this.ids(); id = +id; const on = !a.includes(id); a = on ? [id, ...a] : a.filter(x => x !== id); LS.set('wish', a); emit('wish', a); const p = FN.byId.get(id); FN.toast(on ? `Saved <b>${FN.esc(p.n)}</b> to your Scent Wardrobe <a href="account.html#wardrobe">View</a>` : 'Removed from your Scent Wardrobe'); return on; },
  };
  FN.notify = {
    list() { return LS.get('notify', []); },
    add(id, email) { const a = this.list().filter(n => n.id !== id); a.push({ id, email, at: Date.now() }); LS.set('notify', a); },
  };

  function bump() { $$('[data-cart-count]').forEach(el => { el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 500, easing: 'cubic-bezier(.22,.8,.2,1)' }); }); }
  function syncCounts() {
    const n = FN.cart.count(), w = FN.wish.ids().length;
    $$('[data-cart-count]').forEach(el => { el.textContent = n || ''; el.dataset.n = n; });
    $$('[data-cart-count-text]').forEach(el => { el.textContent = n ? `(${n})` : ''; });
    $$('[data-cart-total]').forEach(el => { el.textContent = FN.money(FN.cart.subtotal() - FN.cart.discount()); });
    $$('[data-wish-count]').forEach(el => { el.textContent = w || ''; el.dataset.n = w; });
    $$('[data-wish]').forEach(b => b.setAttribute('aria-pressed', FN.wish.has(b.dataset.wish)));
  }
  document.addEventListener('fn:cart', () => { syncCounts(); renderCart(); });
  document.addEventListener('fn:wish', syncCounts);

  /* ---------------- Toast ---------------- */
  let toastT;
  FN.toast = (msg, ms = 3600) => {
    const sw = $('#swipe.open #sw-flash');
    if (sw) { sw.innerHTML = msg.replace(/<a [^>]*>.*?<\/a>/g, ''); sw.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => sw.classList.remove('on'), 2200); const l = $('#sw-live'); if (l) l.textContent = sw.textContent; return; }
    const t = $('#toast'); if (!t) return;
    t.innerHTML = msg; t.classList.add('on'); clearTimeout(toastT);
    t.onclick = e => { if (!e.target.closest('a')) { t.classList.remove('on'); clearTimeout(toastT); } };
    toastT = setTimeout(() => t.classList.remove('on'), ms);
  };

  /* ---------------- Product card ---------------- */
  FN.pyrMini = p => p.nt ? `<div class="pcard-pyr" aria-hidden="true"><div><b>TOP</b><span>${p.nt[0].slice(0, 2).join(', ')}</span></div><div><b>HEART</b><span>${p.nt[1].slice(0, 2).join(', ')}</span></div><div><b>BASE</b><span>${p.nt[2].slice(0, 2).join(', ')}</span></div></div>` : (p.f ? `<div class="pcard-pyr" aria-hidden="true"><div><b>FAMILY</b><span>${FN.families[p.f].name}</span></div></div>` : '');
  FN.priceHTML = p => p.r ? `<span class="price"><span class="sale">${FN.money(p.p)}</span><s>${FN.money(p.r)}</s></span>` : `<span class="price">${FN.money(p.p)}</span>`;
  FN.card = (p, opts = {}) => {
    if (!p) return '';
    const badges = [!p.k && '<span class="tag oos">Out of stock</span>', p.r && '<span class="tag sale">Sale</span>', p.x && '<span class="tag">Gift set</span>', p.ni && !p.x && '<span class="tag">Niche</span>', p.pop && p.pop <= 24 && '<span class="tag">Bestseller</span>'].filter(Boolean).slice(0, 2).join('');
    return `<article class="pcard${p.k ? '' : ' oos'}${opts.rv === false ? '' : ' rv'}" data-pid="${p.id}" data-cursor="Discover">
      <div class="pcard-media">
        <img src="${FN.img(p, 600)}" srcset="${FN.srcset(p)}" sizes="(max-width: 600px) 46vw, 300px" alt="${FN.esc(p.b + ' ' + p.n + (p.z ? ' ' + p.z + 'ml' : ''))}" loading="lazy" decoding="async" width="600" height="600">
        <div class="pcard-badges">${badges}</div>
        <button class="icon-btn pcard-wish" type="button" data-wish="${p.id}" aria-pressed="${FN.wish.has(p.id)}" aria-label="Save ${FN.esc(p.n)} to wishlist"><svg><use href="#i-heart"/></svg></button>
        <div class="pcard-hover">${FN.pyrMini(p)}
          <div class="pcard-act"><button type="button" class="ghost" data-qv="${p.id}">Quick view</button>${p.k ? `<button type="button" data-add="${p.id}">Add to bag</button>` : `<button type="button" data-notify="${p.id}">Notify me</button>`}</div>
        </div>
      </div>
      <div class="pcard-info">
        <span class="brand">${FN.esc(p.b)}</span>
        <h3><a href="${FN.url(p)}">${FN.esc(p.n)}</a></h3>
        <span class="meta">${FN.esc(FN.meta(p))}${p.g ? ' · ' + FN.gender[p.g] : ''}</span>
        ${FN.priceHTML(p)}
      </div>
    </article>`;
  };
  FN.pyramidHTML = p => {
    if (!p.nt) return '';
    const tiers = [['Top notes', '0 – 30 min', p.nt[0]], ['Heart notes', '30 min – 3 h', p.nt[1]], ['Base notes', '3 h +', p.nt[2]]];
    return `<div class="pyramid">${tiers.map(t => `<div class="pyr-tier"><span class="lv">${t[0]}<small>${t[1]}</small></span><div class="pyr-notes">${t[2].map(n => `<span>${FN.esc(n)}</span>`).join('')}</div></div>`).join('')}</div>`;
  };

  /* ---------------- Delegated actions ---------------- */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-add],[data-wish],[data-qv],[data-notify],[data-open-cart],[data-close-cart],[data-open-search],[data-close-search],[data-open-mnav],[data-close-mnav],[data-close-qv],[data-theme-toggle],[data-open-concierge],[data-promo-apply]');
    if (!t) return;
    if (t.matches('[data-add]')) { e.preventDefault(); FN.cart.add(+t.dataset.add, +(t.dataset.qty || 1)); }
    else if (t.matches('[data-wish]')) { e.preventDefault(); const on = FN.wish.toggle(+t.dataset.wish); t.setAttribute('aria-pressed', on); }
    else if (t.matches('[data-qv]')) { e.preventDefault(); openQV(+t.dataset.qv); }
    else if (t.matches('[data-notify]')) { e.preventDefault(); openNotify(+t.dataset.notify); }
    else if (t.matches('[data-open-cart]')) { e.preventDefault(); openCart(); }
    else if (t.matches('[data-close-cart]')) closeAll();
    else if (t.matches('[data-open-search]')) openSearch();
    else if (t.matches('[data-close-search]')) closeAll();
    else if (t.matches('[data-open-mnav]')) openMnav();
    else if (t.matches('[data-close-mnav]')) closeAll();
    else if (t.matches('[data-close-qv]')) closeAll();
    else if (t.matches('[data-theme-toggle]')) toggleTheme(t);
    else if (t.matches('[data-open-concierge]')) { e.preventDefault(); closeAll(); FN.concierge && FN.concierge.open(t.dataset.ask || ''); }
  });

  /* ---------------- Overlays ---------------- */
  const scrim = () => $('#scrim');
  let lastFocus = null;
  function lock(on) { document.body.classList.toggle('noscroll', on); if (FN.lenis) on ? FN.lenis.stop() : FN.lenis.start(); }
  function closeAll() {
    $$('#search.open, #mnav.open, .drawer.open, .modal.open').forEach(el => el.classList.remove('open'));
    $$('[data-open-mnav]').forEach(b => b.setAttribute('aria-expanded', 'false'));
    scrim() && scrim().classList.remove('on'); closeMega(); lock(false);
    if (FN.concierge && FN.concierge.isOpen && FN.concierge.isOpen()) return;
    lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); lastFocus = null;
  }
  FN.closeAll = closeAll;
  function openPanel(sel, focusSel) { const prev = document.activeElement; lastFocus = null; closeAll(); lastFocus = prev; const el = $(sel); el.classList.add('open'); if (sel !== '#search') scrim().classList.add('on'); lock(true); setTimeout(() => { const f = focusSel ? $(focusSel, el) : $('button, a, input', el); f && f.focus({ preventScroll: true }); }, 60); }
  FN.openPanel = openPanel;
  function openCart() { renderCart(); openPanel('#cart', '[data-close-cart]'); }
  FN.openCart = openCart;
  function openSearch() { openPanel('#search', '#q'); runSearch(''); }
  function openMnav() { if (FN.moodUrl) $$('[data-mn-mood]').forEach(el => { if (!el.style.backgroundImage) el.style.backgroundImage = `url("${FN.moodUrl(el.dataset.mnMood, 700)}")`; }); openPanel('#mnav', '[data-close-mnav]'); $$('[data-open-mnav]').forEach(b => b.setAttribute('aria-expanded', 'true')); }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); } });
  document.addEventListener('click', e => { if (e.target.id === 'scrim' || e.target.id === 'search' || e.target.id === 'qv' || e.target.id === 'notify-m') closeAll(); });
  // focus trap for open dialogs
  document.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const open = $('.drawer.open, .search.open, .mnav.open, .modal.open'); if (!open) return;
    const f = $$('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])', open).filter(x => x.offsetParent !== null);
    if (!f.length) return; const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------------- Cart drawer ---------------- */
  FN.lineHTML = (i, compact) => {
    const p = FN.byId.get(i.id); if (!p) return '';
    const gift = i.gift ? `<div class="mono" style="color:var(--accent);margin-top:4px">Gift wrap · ${FN.esc(i.gift.box)} box${i.gift.msg ? ' · card' : ''}</div>` : '';
    return `<div class="line-item"><a class="ph" href="${FN.url(p)}"><img src="${FN.img(p, 200)}" alt="" loading="lazy"></a>
      <div><span class="label">${FN.esc(p.b)}</span><h4>${FN.esc(p.n)}</h4><span class="mono muted">${FN.esc(FN.meta(p))}</span>${gift}
        <div class="row" style="margin-top:8px;gap:14px"><div class="qty" role="group" aria-label="Quantity"><button type="button" aria-label="Decrease" data-q="${i.key}" data-d="-1">−</button><span>${i.qty}</span><button type="button" aria-label="Increase" data-q="${i.key}" data-d="1">+</button></div><button class="x" type="button" data-rm="${i.key}">Remove</button></div></div>
      <div class="price">${FN.money(FN.cart.lineTotal(i))}</div></div>`;
  };
  function renderCart() {
    const body = $('#cart-body'), foot = $('#cart-foot'); if (!body) return;
    const items = FN.cart.items();
    if (!items.length) {
      body.innerHTML = `<div class="empty">${FN.art('jasmine')}<h3 class="h3">Your bag is <em>waiting</em></h3><p>Find something that feels like you.</p><a class="btn" href="store.html">Explore the collection</a><button class="link-u" type="button" data-open-concierge>Ask the Concierge</button></div>`;
      foot.innerHTML = ''; drawIn(body); return;
    }
    body.innerHTML = items.map(i => FN.lineHTML(i)).join('');
    const sub = FN.cart.subtotal(), disc = FN.cart.discount(), fd = FN.cfg.freeDelivery;
    const prog = fd ? `<div><p class="mono" style="margin-bottom:8px">${sub >= fd ? 'You have free delivery' : FN.money(fd - sub) + ' away from free delivery'}</p><div class="progress-free"><i style="width:${Math.min(100, sub / fd * 100)}%"></i></div></div>` : '';
    foot.innerHTML = `${prog}
      <label class="check"><input type="checkbox" data-giftwrap ${LS.get('giftnote', null) ? 'checked' : ''}> This is a gift: add a note at checkout</label>
      <form class="row" data-promo style="gap:8px;flex-wrap:nowrap"><label class="sr" for="promo-d">Promo code</label><input id="promo-d" class="field" style="flex:1;min-height:46px;border-radius:999px;border:1px solid var(--line);background:transparent;padding:0 16px;min-width:0" placeholder="Promo code" value="${FN.cart.promo() ? FN.cart.promo().code : ''}"><button class="btn sm" type="submit">Apply</button></form>
      ${disc ? `<div class="row" style="justify-content:space-between"><span>Discount (${FN.cart.promo().code})</span><span>−${FN.money(disc)}</span></div>` : ''}
      <div class="row" style="justify-content:space-between"><span class="label">Subtotal</span><span class="h3">${FN.money(sub - disc)}</span></div>
      <p class="muted" style="font-size:.82rem;margin:0">Delivery options and fees are shown at checkout. In-store collection at The Fields Mall is free.</p>
      <a class="btn solid block" href="checkout.html">Checkout</a><a class="btn block" href="cart.html">View bag</a>`;
  }
  FN.renderCart = renderCart;
  document.addEventListener('click', e => {
    const q = e.target.closest('[data-q]'); if (q) { const it = FN.cart.items().find(i => i.key === q.dataset.q); it && FN.cart.setQty(it.key, it.qty + +q.dataset.d); }
    const rm = e.target.closest('[data-rm]'); if (rm) FN.cart.remove(rm.dataset.rm);
  });
  document.addEventListener('change', e => { if (e.target.matches('[data-giftwrap]')) LS.set('giftnote', e.target.checked ? 1 : null); });
  document.addEventListener('submit', e => {
    const f = e.target.closest('[data-promo]'); if (!f) return; e.preventDefault();
    const code = ($('input', f).value || '').trim().toUpperCase();
    if (!code) { LS.set('promo', null); emit('cart'); return; }
    if (FN.cfg.promo[code]) { LS.set('promo', code); FN.toast(`Code <b>${code}</b> applied`); } else { FN.toast('That code isn’t valid. Check the spelling or ask us on WhatsApp.'); }
    emit('cart');
  });

  /* ---------------- Quick view ---------------- */
  function openQV(id) {
    const p = FN.byId.get(id); if (!p) return;
    const v = FN.variants(p);
    $('#qv-body').innerHTML = `<div class="qv"><div class="qv-media"><img src="${FN.img(p, 900)}" alt="${FN.esc(p.b + ' ' + p.n)}"></div>
      <div class="qv-info"><span class="label">${FN.esc(p.b)} · ${FN.gender[p.g]}</span><h2 class="h2">${FN.esc(p.n)}</h2><span class="mono muted">${FN.esc(FN.meta(p))}</span>${FN.priceHTML(p)}
      ${v.length > 1 ? `<div class="row">${v.map(x => `<button class="chip${x.id === p.id ? ' on' : ''}" type="button" data-qv="${x.id}">${x.z} ml</button>`).join('')}</div>` : ''}
      <p>${FN.esc(p.d)}</p>${FN.pyramidHTML(p)}
      <div class="row">${p.k ? `<button class="btn solid" type="button" data-add="${p.id}">Add to bag</button>` : `<button class="btn solid" type="button" data-notify="${p.id}">Notify me</button>`}<a class="btn" href="${FN.url(p)}">Full details</a></div></div></div>`;
    const prev = document.activeElement; lastFocus = null; closeAll(); lastFocus = prev; $('#qv').classList.add('open'); lock(true); setTimeout(() => $('#qv [data-close-qv]').focus(), 50);
  }
  FN.openQV = openQV;

  /* Notify me modal */
  function openNotify(id) {
    const p = FN.byId.get(id); if (!p) return;
    let m = $('#notify-m');
    if (!m) { m = document.createElement('div'); m.className = 'modal'; m.id = 'notify-m'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Back in stock alert'); document.body.appendChild(m); }
    m.innerHTML = `<div class="modal-card frost" style="max-width:520px;padding:clamp(24px,4vw,40px)"><button class="icon-btn modal-x" type="button" aria-label="Close" data-close-qv><svg><use href="#i-close"/></svg></button>
      <span class="label">Back-in-stock alert</span><h2 class="h3 mt-s">${FN.esc(p.b)} ${FN.esc(p.n)}</h2><p class="mt-s">We’ll let you know as soon as it returns to the boutique.</p>
      <form class="form-grid" data-notify-form="${p.id}" novalidate><div class="field full"><label for="nm-e">Email</label><input id="nm-e" type="email" required autocomplete="email"><span class="err">Please enter a valid email address.</span></div><button class="btn solid full" type="submit">Notify me</button></form>
      <p class="form-ok mt-s">You’re on the list. We’ll email you when it’s back.</p></div>`;
    const prev = document.activeElement; lastFocus = null; closeAll(); lastFocus = prev; m.classList.add('open'); lock(true); setTimeout(() => $('#nm-e').focus(), 50);
  }
  FN.openNotify = openNotify;
  document.addEventListener('submit', e => {
    const f = e.target.closest('[data-notify-form]'); if (!f) return; e.preventDefault();
    const inp = $('input', f); const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(inp.value.trim());
    inp.closest('.field').classList.toggle('bad', !ok); if (!ok) return;
    FN.notify.add(+f.dataset.notifyForm, inp.value.trim()); f.style.display = 'none'; f.nextElementSibling.classList.add('on');
  });

  /* ---------------- Search (name, brand, note, family) ---------------- */
  let qIndex = null;
  function buildIndex() { qIndex = FN.products.map(p => ({ p, s: (p.n + ' ' + p.b + ' ' + (p.f ? FN.families[p.f].name : '') + ' ' + FN.allNotes(p).join(' ') + ' ' + (p.c || '') + ' ' + FN.gender[p.g]).toLowerCase() })); }
  function runSearch(q) {
    const res = $('#search-res'); if (!res) return;
    q = q.trim().toLowerCase();
    if (!q) {
      const pop = FN.products.filter(p => p.pop && p.k).sort((a, b) => a.pop - b.pop).slice(0, 6);
      res.innerHTML = `<div class="search-group"><h5>Try</h5><div class="sr-chips">${['Vanilla', 'Oud', 'Rose', 'Xerjoff', 'Fresh citrus', 'Tom Ford', 'Gift set', 'Under P1,500'].map(t => `<button class="chip" type="button" data-sq="${t}">${t}</button>`).join('')}</div></div><div class="search-group"><h5>Most loved</h5>${pop.map(srItem).join('')}</div>`;
      return;
    }
    if (!qIndex) buildIndex();
    let max = Infinity; const mm = q.match(/under\s*p?\s*([\d,]+)/); if (mm) { max = +mm[1].replace(/,/g, ''); q = q.replace(mm[0], '').trim(); }
    const words = q.split(/\s+/).filter(Boolean);
    const hits = qIndex.filter(x => x.p.p <= max && words.every(w => x.s.includes(w))).map(x => x.p)
      .sort((a, b) => (b.k - a.k) || ((a.pop || 999) - (b.pop || 999)) || (b.n.toLowerCase().startsWith(q) - a.n.toLowerCase().startsWith(q)));
    const brands = FN.brands.filter(b => b.n.toLowerCase().includes(q)).slice(0, 4);
    const fams = FN.famOrder.filter(k => FN.families[k].name.toLowerCase().includes(q) || FN.families[k].notes.some(n => n.toLowerCase().includes(q)));
    const noteHits = hits.filter(p => FN.allNotes(p).some(n => n.toLowerCase().includes(q))).length;
    res.innerHTML = (brands.length ? `<div class="search-group"><h5>Houses</h5>${brands.map(b => `<a class="sr-item" href="${FN.brandUrl(b.n)}"><span class="ph" style="display:grid;place-items:center;font-family:var(--f-display);font-size:1.4rem;color:var(--rose-ink)">${FN.esc(b.n[0])}</span><span>${FN.esc(b.n)}<small>${b.c} fragrances</small></span></a>`).join('')}</div>` : '')
      + (fams.length ? `<div class="search-group"><h5>Families</h5><div class="sr-chips">${fams.map(k => `<a class="chip" href="family.html?f=${k}">${FN.families[k].name}</a>`).join('')}</div></div>` : '')
      + `<div class="search-group"><h5>${hits.length ? `${hits.length} fragrance${hits.length > 1 ? 's' : ''}${noteHits ? ` · ${noteHits} with “${FN.esc(q)}” in the notes` : ''}` : 'No exact matches'}</h5>${hits.slice(0, 12).map(srItem).join('') || `<p style="padding:0 6px">Try a house, a note such as “vanilla”, or <button class="link-u" type="button" data-open-concierge data-ask="${FN.esc(q)}">ask the Concierge</button>.</p>`}${hits.length > 12 ? `<a class="link-u" style="margin-left:6px" href="store.html?q=${encodeURIComponent(q)}">See all ${hits.length} results</a>` : ''}</div>`;
  }
  const srItem = p => `<a class="sr-item" href="${FN.url(p)}"><span class="ph"><img src="${FN.img(p, 120)}" alt="" loading="lazy"></span><span>${FN.esc(p.n)}<small>${FN.esc(p.b)} · ${FN.esc(FN.meta(p))}${p.k ? '' : ' · Out of stock'}</small></span><span class="price">${FN.money(p.p)}</span></a>`;
  FN.srItem = srItem;
  let sT;
  document.addEventListener('input', e => { if (e.target.id === 'q') { clearTimeout(sT); sT = setTimeout(() => runSearch(e.target.value), 90); } });
  document.addEventListener('click', e => { const c = e.target.closest('[data-sq]'); if (c) { $('#q').value = c.dataset.sq; runSearch(c.dataset.sq); } });
  document.addEventListener('keydown', e => { if (e.target.id === 'q' && e.key === 'Enter') { const v = e.target.value.trim(); if (v) location.href = 'store.html?q=' + encodeURIComponent(v); } });

  /* ---------------- Theme (atomiser mist) ---------------- */
  function setTheme(t) { html.setAttribute('data-theme', t); LS.set('theme', t); try { localStorage.setItem('fn-theme', t); } catch (e) { /* blocked */ } emit('theme', t); }
  function toggleTheme(btn) {
    const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    btn && btn.classList.add('press'); setTimeout(() => btn && btn.classList.remove('press'), 300);
    if (reduce) { setTheme(next); return; }
    const v = $('#veil'); v.classList.remove('sweep'); void v.offsetWidth; v.classList.add('sweep');
    FN.sound && FN.sound.spray();
    setTimeout(() => setTheme(next), 520);
  }
  FN.setTheme = setTheme;
  FN.worldColor = FN.worldColor || { floral: '#C26A7E', fresh: '#8E9E2E', aquatic: '#3F8C93', woody: '#7A5532', amber: '#A3501E', gourmand: '#9A6A3E', leather: '#4A2E22', spicy: '#9B3D25' };
  // Search button inside the mobile menu: close the menu, then open search
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-mn-search]')) return;
    const c = $('[data-close-mnav]'); if (c) c.click();
    setTimeout(() => { const s = $('.head [data-open-search]'); if (s) s.click(); }, 260);
  });
  // Noir is the default theme; visitors switch with the atomiser toggle.

  /* Sound removed at client request; no-op keeps existing calls safe */
  FN.sound = { toggle() {}, world() {}, spray() {}, on: false };

  /* ---------------- Header behaviour + mega menu ---------------- */
  function initHeader() {
    const head = $('#head'); let lastY = 0;
    const onScroll = () => { const y = window.scrollY; if (head) { head.classList.toggle('at-top', y < 60); } lastY = y; };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    const page = document.body.dataset.page, coll = document.body.dataset.collection;
    $$('[data-nav]').forEach(a => { if (a.dataset.nav === page || a.dataset.nav === coll) a.setAttribute('aria-current', 'page'); });
    const mbMap = { home: 'home', shop: 'shop', collection: 'shop', product: 'shop' };
    $$('[data-mb]').forEach(a => { if (a.dataset.mb === mbMap[page]) a.setAttribute('aria-current', 'page'); });
    // populate mega
    const famUl = $('[data-mega-families]'); if (famUl) famUl.innerHTML = FN.famOrder.map(k => `<li><a href="family.html?f=${k}" data-fam-hover="${k}"><i style="background:${FN.worldColor[k]}"></i>${FN.families[k].name}</a></li>`).join('');
    const brUl = $('[data-mega-brands]'); if (brUl) brUl.innerHTML = FN.brands.slice().sort((a, b) => b.c - a.c).slice(0, 16).sort((a, b) => a.n.localeCompare(b.n)).map(b => `<li><a href="${FN.brandUrl(b.n)}">${FN.esc(b.n)}</a></li>`).join('');
    const feat = $('[data-mega-feat]');
    const setFeat = k => {
      const pool = FN.products.filter(p => p.k && p.nt && p.f === k && !p.x).sort((a, b) => (a.pop || 999) - (b.pop || 999));
      const p = pool[0] || FN.products.find(p => p.k && p.pop); if (!p || !feat) return;
      feat.dataset.world = k; feat.setAttribute('href', FN.url(p));
      feat.innerHTML = `<span class="mf-img"><img src="${FN.img(p, 600)}" alt="" loading="lazy"></span><span class="mf-txt"><span class="mf-k">${FN.families[k].name} · Popular</span><b class="mf-n">${FN.esc(p.n)}</b><span class="mf-m">${FN.esc(p.b)} · ${FN.money(p.p)}</span><span class="mf-go">View fragrance</span></span>`;
    };
    setFeat('woody');
    document.addEventListener('mouseover', e => { const a = e.target.closest('[data-fam-hover]'); if (a) setFeat(a.dataset.famHover); });
    const btn = $('[data-mega]'), mega = $('#mega'); if (!btn || !mega) return;
    let t;
    const open = () => { clearTimeout(t); mega.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); };
    const close = () => { t = setTimeout(closeMega, 220); };
    btn.addEventListener('click', () => (mega.classList.contains('open') ? closeMega() : open()));
    if (fine) { btn.addEventListener('mouseenter', open); btn.addEventListener('mouseleave', close); mega.addEventListener('mouseenter', () => clearTimeout(t)); mega.addEventListener('mouseleave', close); }
    mega.addEventListener('focusout', e => { if (!mega.contains(e.relatedTarget) && e.relatedTarget !== btn) closeMega(); });
  }
  function closeMega() { const m = $('#mega'), b = $('[data-mega]'); m && m.classList.remove('open'); b && b.setAttribute('aria-expanded', 'false'); }

  /* ---------------- Cursor + scent trail ---------------- */
  function initCursor() {
    if (!fine || reduce) return;
    html.classList.add('has-cursor');
    const dot = document.createElement('div'); dot.className = 'cursor';
    const ring = document.createElement('div'); ring.className = 'cursor-ring'; ring.innerHTML = '<span></span>';
    const cv = document.createElement('canvas'); cv.className = 'trail-canvas'; cv.setAttribute('aria-hidden', 'true');
    document.body.append(cv, ring, dot);
    const ctx = cv.getContext('2d'); let W, H, dpr = Math.min(devicePixelRatio, 2);
    const size = () => { W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px'; };
    size(); addEventListener('resize', size);
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y; const parts = [];
    addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; if (Math.random() < .55) parts.push({ x: x * dpr, y: y * dpr, vx: (Math.random() - .5) * .5, vy: -Math.random() * .5 - .1, r: (6 + Math.random() * 12) * dpr, a: .14 }); }, { passive: true });
    const label = $('span', ring);
    document.addEventListener('pointerover', e => { const h = e.target.closest('[data-cursor]'); if (h) { ring.classList.add('big'); label.textContent = h.dataset.cursor.toUpperCase(); } });
    document.addEventListener('pointerout', e => { const h = e.target.closest('[data-cursor]'); if (h && !h.contains(e.relatedTarget)) ring.classList.remove('big'); });
    const dark = () => html.getAttribute('data-theme') === 'dark';
    (function loop() {
      rx += (x - rx) * .16; ry += (y - ry) * .16;
      dot.style.transform = `translate(${x}px,${y}px)`; ring.style.transform = `translate(${rx}px,${ry}px)`;
      ctx.clearRect(0, 0, W, H);
      const col = dark() ? '232,194,181' : '212,154,133';
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]; p.x += p.vx; p.y += p.vy; p.r *= 1.012; p.a *= .965;
        if (p.a < .004) { parts.splice(i, 1); continue; }
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); g.addColorStop(0, `rgba(${col},${p.a})`); g.addColorStop(1, `rgba(${col},0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
      if (parts.length > 120) parts.splice(0, parts.length - 120);
      requestAnimationFrame(loop);
    })();
  }

  /* ---------------- Frost sheen + magnetic ---------------- */
  function initSheen() {
    document.addEventListener('pointermove', e => { const s = e.target.closest && e.target.closest('.sheen'); if (!s) return; const r = s.getBoundingClientRect(); s.style.setProperty('--mx', (e.clientX - r.left) + 'px'); s.style.setProperty('--my', (e.clientY - r.top) + 'px'); }, { passive: true });
    if (!fine || reduce) return;
    document.addEventListener('pointermove', e => {
      const m = e.target.closest && e.target.closest('.magnetic'); if (!m) return;
      const r = m.getBoundingClientRect(); const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      m.style.transform = `translate(${dx * .25}px,${dy * .35}px)`;
    }, { passive: true });
    document.addEventListener('pointerout', e => { const m = e.target.closest && e.target.closest('.magnetic'); if (m && !m.contains(e.relatedTarget)) m.style.transform = ''; });
  }

  /* ---------------- Reveals, smooth scroll, formula gauge ---------------- */
  function drawIn(root) {
    $$('.draw', root).forEach(svg => { $$('path,line,circle,ellipse,polyline', svg).forEach(el => { try { el.style.setProperty('--len', Math.ceil(el.getTotalLength ? el.getTotalLength() : 600) + 1); } catch (e) { el.style.setProperty('--len', 600); } }); requestAnimationFrame(() => requestAnimationFrame(() => svg.classList.add('drawn'))); });
  }
  FN.drawIn = drawIn;
  function prepDraw(svg) { $$('path,line,circle,ellipse,polyline', svg).forEach(el => { try { el.style.setProperty('--len', Math.ceil(el.getTotalLength()) + 1); } catch (e) { el.style.setProperty('--len', 600); } }); }
  let io;
  FN.reveal = (root = document) => {
    if (reduce || !('IntersectionObserver' in window)) { $$('.rv', root).forEach(el => { el.style.opacity = 1; el.style.transform = 'none'; }); $$('.rv-mask > span', root).forEach(el => el.style.transform = 'none'); $$('.draw', root).forEach(s => s.classList.add('drawn')); return; }
    if (!io) io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return; const el = en.target; io.unobserve(el);
        if (el.classList.contains('draw')) { prepDraw(el); requestAnimationFrame(() => el.classList.add('drawn')); return; }
        if (el.classList.contains('rv-mask')) { const s = el.firstElementChild; s.animate([{ transform: 'translateY(105%)' }, { transform: 'translateY(0)' }], { duration: 1100, delay: (+el.dataset.d || 0), easing: 'cubic-bezier(.65,0,.1,1)', fill: 'forwards' }); return; }
        const sib = el.parentElement ? Array.from(el.parentElement.children).filter(c => c.classList.contains('rv')) : [el];
        const i = Math.max(0, sib.indexOf(el)) % 6;
        el.animate([{ opacity: 0, transform: 'translateY(36px)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: i * 80, easing: 'cubic-bezier(.22,.8,.2,1)', fill: 'forwards' });
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('.rv, .rv-mask, .draw', root).forEach(el => { if (!el.dataset.obs) { el.dataset.obs = 1; io.observe(el); } });
  };

  function initLenis() {
    if (reduce || !window.Lenis) return;
    const lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true, touchMultiplier: 1.3,
      // panels (bag, menu, search, Scent Swipe, pop-ups) scroll on their own, by wheel and by touch, even while the page is paused behind them
      prevent: node => node.matches && node.matches('.drawer, .modal, .mnav, #search, .cookie, [role=dialog], [aria-modal=true]') });
    FN.lenis = lenis;
    if (window.gsap && window.ScrollTrigger) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    else { const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
    document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const id = a.getAttribute('href'); if (id.length < 2) return; const el = document.getElementById(id.slice(1)); if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: -90 }); } });
  }

  function initFormula() {
    const f = $('#formula'); if (!f) return;
    const nm = $('[data-formula-name]'), pct = $('[data-formula-pct]'), liq = $('.formula .liq'), bar = $('.formula .fbar i');
    nm.textContent = document.body.dataset.formula || 'Formula';
    const upd = () => {
      const h = document.documentElement.scrollHeight - innerHeight; const p = h > 0 ? Math.min(1, Math.max(0, scrollY / h)) : 0;
      pct.textContent = Math.round(p * 100) + '%'; liq.setAttribute('height', (27 * p).toFixed(2)); liq.setAttribute('y', (38 - 27 * p).toFixed(2)); bar.style.width = p * 100 + '%';
      f.classList.toggle('hide', !!$('.drawer.open, .modal.open, .mnav.open'));
    };
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  }

  /* ---------------- Loader ---------------- */
  function initLoader() {
    const L = $('#loader'); if (!L) return;
    if (html.classList.contains('seen')) { L.remove(); return; }
    const pctEl = $('#loader-pct'); let p = 0, done = false; const start = performance.now();
    const finish = () => { if (done) return; done = true; clearInterval(iv); pctEl.textContent = 100; L.style.setProperty('--p', 1); setTimeout(() => L.classList.add('done'), 260); setTimeout(() => L.remove(), 1400); try { sessionStorage.setItem('fn-seen', '1'); } catch (e) { /* blocked */ } };
    const iv = setInterval(() => { const t = performance.now() - start; const target = document.readyState === 'complete' ? 100 : Math.min(92, t / 18); p += (target - p) * .18; pctEl.textContent = Math.round(p); L.style.setProperty('--p', (p / 100).toFixed(3)); if (p > 99 && t > 1300) finish(); }, 40);
    setTimeout(finish, 4500);
  }

  /* ---------------- Page transitions (mist dissolve) ---------------- */
  function initTransitions() {
    const v = $('#veil');
    addEventListener('pageshow', e => { if (e.persisted && v) { v.classList.remove('out'); v.style.opacity = 0; } });
    // replaced by the smooth page change at the end of this file
  }

  /* ---------------- Forms: newsletter + generic validation ---------------- */
  FN.validate = form => {
    let ok = true;
    $$('[required]', form).forEach(inp => {
      const f = inp.closest('.field'); let good = inp.type === 'checkbox' ? inp.checked : inp.value.trim().length > 0;
      if (good && inp.type === 'email') good = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(inp.value.trim());
      if (good && inp.type === 'tel') good = /^[+\d][\d\s-]{6,}$/.test(inp.value.trim());
      if (good && inp.minLength > 0) good = inp.value.trim().length >= inp.minLength;
      f && f.classList.toggle('bad', !good); if (!good) ok = false;
    });
    const bad = $('.field.bad input, .field.bad select, .field.bad textarea', form); bad && bad.focus();
    return ok;
  };
  document.addEventListener('submit', e => {
    const f = e.target.closest('[data-newsletter]'); if (!f) return; e.preventDefault();
    const inp = $('input[type=email]', f), msg = f.parentElement.querySelector('.form-msg');
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(inp.value.trim());
    if (!ok) { msg.textContent = 'Please enter a valid email address.'; inp.focus(); return; }
    const subs = LS.get('subs', []); subs.push({ email: inp.value.trim(), at: Date.now() }); LS.set('subs', subs);
    msg.textContent = 'Thank you. You’re on the list.'; inp.value = '';
  });
  document.addEventListener('input', e => { const f = e.target.closest('.field.bad'); if (f) f.classList.remove('bad'); });

  /* ---------------- Cookie banner (Botswana DPA) ---------------- */
  function initCookie() {
    if (LS.get('cookie', null)) return;
    const c = document.createElement('div'); c.className = 'cookie frost'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', 'Cookie preferences');
    c.innerHTML = `<strong style="color:var(--h);font-family:var(--f-display);font-size:1.3rem;font-weight:400">A note on cookies</strong><p style="margin:0">We use essential cookies to keep your bag and preferences. With your consent we’d also use analytics to improve the boutique online. See our <a href="privacy.html" style="text-decoration:underline">privacy policy</a>.</p><div class="row"><button class="btn sm solid" type="button" data-ck="all">Accept all</button><button class="btn sm" type="button" data-ck="essential">Essential only</button></div>`;
    document.body.appendChild(c);
    c.addEventListener('click', e => { const b = e.target.closest('[data-ck]'); if (!b) return; LS.set('cookie', { v: b.dataset.ck, at: Date.now() }); c.remove(); });
  }

  /* ---------------- Rails ---------------- */
  FN.rail = (wrap) => {
    const rail = $('.rail', wrap); if (!rail) return;
    $$('[data-rail]', wrap).forEach(b => b.addEventListener('click', () => rail.scrollBy({ left: (+b.dataset.rail) * rail.clientWidth * .8, behavior: reduce ? 'auto' : 'smooth' })));
  };

  /* ---------------- Init ---------------- */
  function init() {
    initLoader();
    if (window.gsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
    initLenis(); initHeader(); initCursor(); initSheen(); initFormula(); initTransitions(); initCookie();
    syncCounts(); renderCart();
    $$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
    // footer: houses we carry, an endless strip of wordmarks (names as text, no logo artwork)
    const fb = $('#fb-track');
    if (fb && FN.brands) {
      const top = FN.brands.slice().sort((a, b) => b.c - a.c).slice(0, 24);
      const grp = hide => `<div class="fb-grp"${hide ? ' aria-hidden="true"' : ''}>${top.map((b, i) => { const lg = FN.brandLogo(b.n); return lg ? `<a class="fb-w fb-logo" href="${FN.brandUrl(b.n)}"${hide ? ' tabindex="-1"' : ''}><img src="${lg}" alt="${FN.esc(b.n)}" loading="lazy"></a>` : `<a class="fb-w fb-s${i % 4}" href="${FN.brandUrl(b.n)}"${hide ? ' tabindex="-1"' : ''}>${FN.esc(b.n)}</a>`; }).join('')}</div>`;
      fb.innerHTML = grp(false) + grp(true);
    }
    const page = document.body.dataset.page;
    try { FN.pages[page] && FN.pages[page](); } catch (err) { console.error('[FN] page init failed', err); }
    FN.reveal();
    if (document.body.dataset.world) FN.sound.world(document.body.dataset.world);
    if (window.ScrollTrigger) { addEventListener('load', () => ScrollTrigger.refresh()); }
  }
  /* similarity + layering helpers (shared by shop, studio, concierge) */
  const PAIR = { floral: ['gourmand', 'woody', 'musk'], fresh: ['woody', 'aquatic', 'floral'], aquatic: ['fresh', 'woody'], woody: ['amber', 'fresh', 'spicy'], amber: ['woody', 'gourmand', 'floral'], gourmand: ['floral', 'amber', 'woody'], leather: ['woody', 'amber', 'spicy'], spicy: ['woody', 'amber', 'fresh'] };
  FN.PAIR = PAIR;
  /* scent finder (home + concierge): men/women, style, brand, day/night */
  FN.FINDER_Q = [
    { k: 'g', q: 'Who is this <em>fragrance</em> for?', a: [['m', 'Men'], ['f', 'Women']] },
    { k: 'style', q: 'What kind of scent do you <em>like?</em>', a: [['sweet', 'Sweet'], ['strong', 'Strong and bold'], ['fresh', 'Fresh and light'], ['floral', 'Floral'], ['woody', 'Woody and smoky']] },
    { k: 'brand', q: 'Any <em>brand</em> in mind?', type: 'brand' },
    { k: 'when', q: 'For the <em>day, night</em> or both?', a: [['day', 'Day'], ['night', 'Night'], ['both', 'Both']] },
  ];
  FN.findBrandName = t => {
    const nm = v => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’'&.-]/g, ' ').replace(/\s+/g, ' ').trim();
    const AL = { 'd g': 'Dolce & Gabbana', dg: 'Dolce & Gabbana', dolce: 'Dolce & Gabbana', armani: 'Giorgio Armani', jpg: 'Jean Paul Gaultier', gaultier: 'Jean Paul Gaultier', ch: 'Carolina Herrera', 'saint laurent': 'YSL', 'yves saint laurent': 'YSL', ck: 'Calvin Klein', boss: 'Hugo Boss', mfk: 'Maison Francis Kurkdjian' };
    const s = nm(t); if (s.length < 2) return null;
    if (AL[s] && FN.brands.some(x => x.n === AL[s])) return AL[s];
    const bs = FN.brands.slice().sort((x, y) => y.n.length - x.n.length).map(x => [x, nm(x.n)]);
    const hit = bs.find(x => x[1] === s) || bs.find(x => (' ' + s + ' ').includes(' ' + x[1] + ' ')) || bs.find(x => s.length > 2 && x[1].startsWith(s)) || bs.find(x => s.length > 3 && x[1].includes(s));
    const b = hit && hit[0];
    return b ? b.n : null;
  };
  FN.finderMatch = ans => {
    const STYLE = { sweet: { gourmand: 5, amber: 3, floral: 1 }, strong: { woody: 3, amber: 3, leather: 3, spicy: 3 }, fresh: { fresh: 5, aquatic: 4 }, floral: { floral: 5, gourmand: 1 }, woody: { woody: 5, leather: 2, spicy: 2, amber: 1 } };
    const WHEN = { day: { fresh: 2, aquatic: 2, floral: 1 }, night: { amber: 2, woody: 2, gourmand: 1, leather: 1, spicy: 1 }, both: {} };
    const sc = {}; FN.famOrder.forEach(k => sc[k] = 0);
    [STYLE[ans.style], WHEN[ans.when]].forEach(m => m && Object.entries(m).forEach(([f, v]) => sc[f] += v));
    const max = Math.max(...Object.values(sc)) || 0;
    const rich = ['EDP', 'Parfum', 'Extrait', 'Elixir'], light = ['EDT', 'Cologne', 'EDP'];
    let cand = FN.products.filter(p => p.k && p.i && !p.x && p.f && (!ans.g || p.g === ans.g || p.g === 'u'));
    let brandMiss = false;
    if (ans.brand) { const nb = cand.filter(p => p.b === ans.brand); if (nb.length) cand = nb; else brandMiss = true; }
    const seen = new Set();
    const list = cand.map(p => {
      let s = max ? sc[p.f] / max * 70 : 40;
      if (p.nt) s += 6; if (p.pop) s += Math.max(0, 12 - p.pop / 6);
      if ((ans.style === 'strong' || ans.when === 'night') && rich.includes(p.c)) s += 6;
      if (ans.when === 'day' && light.includes(p.c)) s += 3;
      if (ans.g && p.g === ans.g) s += 2;
      return { p, s };
    }).sort((x, y) => y.s - x.s).filter(o => { const k = o.p.b + o.p.n; if (seen.has(k)) return false; seen.add(k); return true; })
      .slice(0, 3).map(o => ({ p: o.p, pct: Math.max(60, Math.min(98, Math.round(o.s))) }));
    return { list, brandMiss };
  };
  /* quiz questions + matcher (quiz page, home scent finder, concierge) */
  const Q = FN.QUIZ_Q = [
    { k: 'who', q: 'Who is this <em>fragrance</em> for?', a: [['f', 'Me, and I love feminine scents'], ['m', 'Me, and I love masculine scents'], ['u', 'Anyone: I don’t mind'], ['gift', 'It’s a gift for someone']] },
    { k: 'mem', q: 'Choose a <em>scent memory.</em>', a: [['floral', 'A garden in full bloom'], ['fresh', 'Lemons and fresh laundry'], ['aquatic', 'Wind off the ocean'], ['woody', 'Smoke from a wood fire'], ['gourmand', 'Vanilla, warm from the oven'], ['amber', 'Incense in a spice market']] },
    { k: 'when', q: 'When will you <em>wear it?</em>', a: [['day', 'Every day, office to weekend'], ['night', 'Evenings and nights out'], ['occasion', 'Special occasions'], ['all', 'Day and night']] },
    { k: 'season', q: 'Your favourite <em>season?</em>', a: [['hot', 'Hot Botswana summers'], ['cool', 'Cool winter evenings'], ['any', 'Every season']] },
    { k: 'mood', q: 'How should it make you <em>feel?</em>', a: [['romantic', 'Romantic'], ['fresh', 'Clean and confident'], ['bold', 'Bold, impossible to ignore'], ['mystery', 'Mysterious'], ['cosy', 'Warm and cosy']] },
    { k: 'budget', q: 'And your <em>budget?</em>', a: [['1000', 'Under P1,000'], ['2000', 'P1,000 – P2,000'], ['4000', 'P2,000 – P4,000'], ['0', 'No limit']] },
  ];
  const W = { // family weights per answer
    mem: { floral: { floral: 5, gourmand: 1 }, fresh: { fresh: 5, aquatic: 1 }, aquatic: { aquatic: 5, fresh: 2 }, woody: { woody: 5, leather: 2, spicy: 1 }, gourmand: { gourmand: 5, amber: 2 }, amber: { amber: 5, spicy: 2, woody: 1 } },
    when: { day: { fresh: 2, aquatic: 2, floral: 1 }, night: { amber: 2, woody: 2, gourmand: 1, leather: 1 }, occasion: { amber: 2, floral: 1, leather: 1, woody: 1 }, all: { woody: 1, floral: 1 } },
    season: { hot: { fresh: 2, aquatic: 2, floral: 1 }, cool: { amber: 2, gourmand: 2, woody: 1, spicy: 1 }, any: {} },
    mood: { romantic: { floral: 3, gourmand: 1 }, fresh: { fresh: 3, aquatic: 2 }, bold: { spicy: 2, leather: 2, woody: 2, amber: 1 }, mystery: { amber: 3, woody: 2, leather: 1 }, cosy: { gourmand: 3, amber: 2 } },
  };
  FN.quizMatch = function (ans) {
    const sc = {}; FN.famOrder.forEach(k => sc[k] = 0);
    ['mem', 'when', 'season', 'mood'].forEach(k => { const m = W[k][ans[k]] || {}; Object.entries(m).forEach(([f, v]) => sc[f] += v); });
    const max = Math.max(...Object.values(sc)) || 1;
    const g = ans.who; const bud = +ans.budget || 0; const lo = bud === 2000 ? 1000 : bud === 4000 ? 2000 : 0;
    const conc = ans.when === 'night' || ans.when === 'occasion' ? ['EDP', 'Parfum', 'Extrait', 'Elixir'] : ans.when === 'day' ? ['EDT', 'EDP', 'Cologne'] : null;
    const cand = FN.products.filter(p => p.k && p.i && !p.x && p.f && (g === 'gift' || g === 'u' ? true : (p.g === g || p.g === 'u')) && (!bud || p.p <= bud) && p.p >= lo);
    const seen = new Set();
    return cand.map(p => {
      let s = sc[p.f] / max * 80;
      if (p.nt) s += 8; if (p.pop) s += Math.max(0, 8 - p.pop / 8); if (conc && conc.includes(p.c)) s += 4;
      return { p, s };
    }).sort((a, b) => b.s - a.s).filter(o => { const k = o.p.b + o.p.n; if (seen.has(k)) return false; seen.add(k); return true; })
      .slice(0, 3).map(o => ({ p: o.p, pct: Math.max(62, Math.min(98, Math.round(o.s))) }));
  };
  FN.similar = (p, n = 8) => {
    const notes = new Set(FN.allNotes(p).map(x => x.toLowerCase()));
    const seen = new Set([p.b + p.n]);
    return FN.products.filter(x => x.id !== p.id && x.k && x.i && !x.x && x.f && x.f === p.f)
      .map(x => ({ x, s: FN.allNotes(x).filter(t => notes.has(t.toLowerCase())).length * 3 + (x.g === p.g ? 2 : 0) + (x.g === 'u' ? 1 : 0) - Math.abs(x.p - p.p) / 2000 - (x.pop ? 0 : .5) }))
      .sort((a, b) => b.s - a.s).map(o => o.x).filter(x => { const k = x.b + x.n; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, n);
  };
  FN.layerWith = p => {
    const fams = PAIR[p.f] || ['woody'];
    for (const f of fams) { const c = FN.pick(x => x.f === f && x.nt && !x.x && x.id !== p.id && (x.g === p.g || x.g === 'u' || p.g === 'u'), 1, 'pop')[0]; if (c) return c; }
    return null;
  };

  FN.init = init;
  // pages script registers itself first (both deferred, run in order); concierge last
  document.addEventListener('DOMContentLoaded', init);

  /* Smooth page changes: fade the page out, then go */
  {
    const veil = document.createElement('div'); veil.className = 'pt-veil'; veil.setAttribute('aria-hidden', 'true'); document.body.appendChild(veil);
    window.addEventListener("click", e => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.hasAttribute('download') || a.hasAttribute('data-open-swipe')) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash) || a.getAttribute('href').startsWith('#') || document.documentElement.classList.contains('reduce')) return;
      e.preventDefault(); document.documentElement.classList.add('pt-leave');
      setTimeout(() => { location.href = u.href; }, 280);
    });
    addEventListener('pageshow', () => document.documentElement.classList.remove('pt-leave'));
  }

  /* Boutique hours (PLACEHOLDER until the client confirms): [open, close] in minutes, null = closed. 0 = Sunday. */
  FN.hours = { 0: [540, 840], 1: [540, 1080], 2: [540, 1080], 3: [540, 1080], 4: [540, 1080], 5: [540, 1080], 6: [540, 1020] };
  {
    const fmt = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], full = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const order = [1, 2, 3, 4, 5, 6, 0];
    const paint = () => $$('[data-hours]').forEach(box => {
      const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Gaborone' }));
      const day = now.getDay(), m = now.getHours() * 60 + now.getMinutes(), h = FN.hours[day];
      const days = $('[data-hours-days]', box);
      if (days) days.innerHTML = order.map(d => { const x = FN.hours[d]; return `<div class="fh-d${x ? '' : ' shut'}${d === day ? ' today' : ''}"${d === day ? ' aria-current="date"' : ''}><span>${names[d]}${d === day ? ' · Today' : ''}</span><b>${x ? fmt(x[0]) + ' – ' + fmt(x[1]) : 'Closed'}</b></div>`; }).join('');
      const open = !!h && m >= h[0] && m < h[1];
      let next = '';
      if (!open) {
        if (h && m < h[0]) next = `opens today at ${fmt(h[0])}`;
        else for (let i = 1; i <= 7; i++) { const d = (day + i) % 7, x = FN.hours[d]; if (x) { next = `opens ${i === 1 ? 'tomorrow' : full[d]} at ${fmt(x[0])}`; break; } }
      }
      const st = $('[data-hours-status]', box);
      if (st) { st.classList.toggle('open', open); $('em', st).textContent = open ? `Open now · closes at ${fmt(h[1])}` : `Closed · ${next}`; }
    });
    paint(); setInterval(paint, 60000);
  }
})();
