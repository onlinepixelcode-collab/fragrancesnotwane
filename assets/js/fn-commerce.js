/* FRAGRANCES NOTWANE — cart, checkout, order, account, tracking, boutique, contact, content pages */
(function () {
  'use strict';
  const FN = window.FN;
  const $ = FN.$, $$ = FN.$$, esc = FN.esc, LS = FN.LS;
  const reduce = () => document.documentElement.classList.contains('reduce');
  const qs = () => new URLSearchParams(location.search);
  const DELIV = {
    collect: { t: 'Collect from the boutique', s: 'The Fields Mall, CBD, Gaborone · ready when we confirm by WhatsApp', fee: () => 0 },
    gaborone: { t: 'Gaborone delivery', s: 'Monday to Friday, 09:00 – 17:00 · 2–5 working days', fee: sub => (FN.cfg.freeDelivery && sub >= FN.cfg.freeDelivery) ? 0 : FN.cfg.delivery.gaborone },
    courier: { t: 'Nationwide courier', s: 'Physical addresses in Botswana · about 10 working days for outlying areas', fee: sub => (FN.cfg.freeDelivery && sub >= FN.cfg.freeDelivery) ? 0 : FN.cfg.delivery.courier },
  };
  FN.DELIV = DELIV;
  const feeHTML = f => f === 0 ? 'Free' : f == null ? '<span class="todo">fee to confirm</span>' : FN.money(f);

  /* ================= CART ================= */
  FN.pages.cart = function () {
    const list = $('#cart-list'), sum = $('#cart-sum'), recs = $('#cart-recs');
    function render() {
      const items = FN.cart.items();
      if (!items.length) {
        list.innerHTML = `<div class="empty">${FN.art('jasmine')}<h2 class="h2">Your bag is <em>waiting.</em></h2><p>Nothing here yet. Find a scent that feels like you.</p><div class="row" style="justify-content:center"><a class="btn solid" href="store.html">Explore the collection</a><a class="btn" href="quiz.html">Find my signature</a></div></div>`;
        sum.hidden = true; FN.drawIn(list); recRender([]); return;
      }
      sum.hidden = false;
      list.innerHTML = items.map(i => FN.lineHTML(i) + (i.gift ? `<p class="cart-gift mono">Box: ${esc(i.gift.box)} · Ribbon: ${esc(i.gift.ribbon)} · ${i.gift.seal ? 'Wax seal' : 'No seal'}${i.gift.msg ? ` · Card: “${esc(i.gift.msg)}”` : ''}</p>` : '')).join('');
      const sub = FN.cart.subtotal(), disc = FN.cart.discount(), fd = FN.cfg.freeDelivery;
      sum.innerHTML = `<h2 class="h3">Summary</h2>
        ${fd ? `<div class="cart-free"><p class="mono">${sub - disc >= fd ? 'Your order qualifies for free delivery' : FN.money(fd - (sub - disc)) + ' away from free delivery'}</p><div class="progress-free"><i style="width:${Math.min(100, (sub - disc) / fd * 100)}%"></i></div></div>` : ''}
        <div class="sum-row"><span>Subtotal · ${FN.cart.count()} ${FN.cart.count() === 1 ? 'item' : 'items'}</span><span>${FN.money(sub)}</span></div>
        ${disc ? `<div class="sum-row"><span>Discount (${FN.cart.promo().code})</span><span>−${FN.money(disc)}</span></div>` : ''}
        <div class="sum-row muted"><span>Delivery</span><span>Chosen at checkout</span></div>
        <form class="row" data-promo style="gap:8px;flex-wrap:nowrap"><label class="sr" for="promo-c">Promo code</label><input id="promo-c" class="promo-in" placeholder="Promo code" value="${FN.cart.promo() ? FN.cart.promo().code : ''}"><button class="btn sm" type="submit">Apply</button></form>
        <p class="muted" style="font-size:.8rem;margin:0">Demo: try the code DEMO10.</p>
        <div class="sum-row total"><span>Total</span><span>${FN.money(sub - disc)}</span></div>
        <a class="btn solid block" href="checkout.html">Secure checkout</a>
        <a class="btn block" href="https://wa.me/${FN.cfg.wa}?text=${encodeURIComponent('Hello Fragrances Notwane, I would like to order: ' + items.map(i => { const p = FN.byId.get(i.id); return `${i.qty} × ${p.b} ${p.n} ${FN.meta(p)}`; }).join('; '))}" target="_blank" rel="noopener"><svg width="16" height="16" fill="currentColor" aria-hidden="true"><use href="#i-wa"/></svg>Order on WhatsApp</a>
        <ul class="cart-assure"><li>Authentic fragrances only</li><li>Visa and Mastercard via FNB secure payment</li><li>Unopened returns within 7 days</li></ul>`;
      recRender(items);
    }
    function recRender(items) {
      const ids = new Set(items.map(i => i.id)); let r = [];
      items.forEach(i => { const p = FN.byId.get(i.id); if (p && p.f) { const l = FN.layerWith(p); if (l && !ids.has(l.id)) r.push(l); } });
      if (r.length < 6) r = r.concat(FN.pick(p => !ids.has(p.id) && !p.x, 8, 'pop'));
      const seen = new Set(); r = r.filter(p => { if (seen.has(p.id)) return false; seen.add(p.id); return true; }).slice(0, 8);
      $('#rail-recs').innerHTML = r.map(p => FN.card(p, { rv: false })).join(''); FN.rail(recs);
      $('#recs-h').innerHTML = items.length ? 'Layer it, <em>complete it</em>' : 'Most <em>loved</em>';
    }
    document.addEventListener('fn:cart', render); render();
  };

  /* ================= CHECKOUT ================= */
  FN.pages.checkout = function () {
    const items = FN.cart.items();
    const form = $('#co-form');
    if (!items.length) { $('#co').innerHTML = `<div class="empty">${FN.art('jasmine')}<h1 class="h2">Your bag is empty.</h1><a class="btn solid" href="store.html">Explore the collection</a></div>`; FN.drawIn($('#co')); return; }
    const user = LS.get('user', null);
    if (user) { form.name.value = user.name || ''; form.email.value = user.email || ''; form.phone.value = user.phone || ''; }
    if (LS.get('giftnote', null)) { form.isgift.checked = true; $('#co-giftmsg').hidden = false; }
    form.isgift.addEventListener('change', () => { $('#co-giftmsg').hidden = !form.isgift.checked; });
    $('#co-deliv').innerHTML = Object.entries(DELIV).map(([k, d], i) => `<label class="opt"><input type="radio" name="deliv" value="${k}"${i === 1 ? ' checked' : ''}><span class="grow"><b>${d.t}</b><small>${d.s}</small></span><span class="price" data-fee="${k}"></span></label>`).join('');
    const pays = [['card', 'Card · Visa or Mastercard', 'You’ll be sent to FNB’s secure payment page. We never see your card details.'], ['eft', 'EFT / bank transfer', 'Bank details are sent with your order confirmation. Dispatch after payment clears.'], ['orange', 'Orange Money', 'Pay to the boutique’s Orange Money number.'], ['myzaka', 'MyZaka', 'Pay to the boutique’s MyZaka number.']];
    $('#co-pay').innerHTML = pays.map(([k, t, s], i) => `<label class="opt"><input type="radio" name="pay" value="${k}"${i === 0 ? ' checked' : ''}><span class="grow"><b>${t}</b><small>${s}${k !== 'card' ? ' <span class="todo">client to confirm</span>' : ''}</small></span></label>`).join('');
    const addr = $('#co-addr');
    function totals() {
      const sub = FN.cart.subtotal(), disc = FN.cart.discount(); const d = form.deliv.value; const fee = DELIV[d].fee(sub - disc);
      $$('[data-fee]').forEach(el => el.innerHTML = feeHTML(DELIV[el.dataset.fee].fee(sub - disc)));
      addr.hidden = d === 'collect'; $$('input,select', addr).forEach(i => i.required = d !== 'collect' && i.dataset.req === '1');
      const nItems = items.reduce((a, i) => a + i.qty, 0), cnt = $('#co-count'); if (cnt) cnt.textContent = `${nItems} ${nItems === 1 ? 'item' : 'items'}`;
      $('#co-items').innerHTML = items.map(i => { const p = FN.byId.get(i.id); return `<li><span class="co-ph"><img src="${FN.img(p, 120)}" alt=""><b aria-label="Quantity ${i.qty}">${i.qty}</b></span><span class="co-nm"><small>${esc(p.b)}</small><span class="co-t">${esc(p.n)}</span><small>${esc(FN.meta(p))}</small>${i.gift ? `<em class="co-gift">Gift wrap · ${esc(i.gift.box)} box</em>` : ''}</span><span class="co-pr">${FN.money(FN.cart.lineTotal(i))}</span></li>`; }).join('');
      $('#co-totals').innerHTML = `<div class="sum-row"><span>Subtotal</span><span>${FN.money(sub)}</span></div>${disc ? `<div class="sum-row"><span>Discount (${FN.cart.promo().code})</span><span>−${FN.money(disc)}</span></div>` : ''}<div class="sum-row"><span>Delivery</span><span>${feeHTML(fee)}</span></div><div class="sum-row total"><span>Total</span><span>${FN.money(sub - disc + (fee || 0))}${fee == null ? '<small class="muted"> + delivery</small>' : ''}</span></div><p class="muted" style="font-size:.8rem;margin:0">Prices in Botswana Pula, VAT included.</p>`;
      return { sub, disc, fee, total: sub - disc + (fee || 0) };
    }
    form.addEventListener('change', totals); totals();
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!FN.validate(form)) { FN.toast('Please check the highlighted fields.'); return; }
      const btn = $('button[type=submit]', form); btn.disabled = true; btn.querySelector('span').textContent = 'Placing order…';
      const t = totals();
      const no = 'FN-' + Date.now().toString(36).toUpperCase().slice(-6);
      const order = { no, at: Date.now(), items: items.map(i => ({ id: i.id, qty: i.qty, gift: i.gift || null, line: FN.cart.lineTotal(i) })), ...t, deliv: form.deliv.value, pay: form.pay.value,
        customer: { name: form.name.value.trim(), email: form.email.value.trim().toLowerCase(), phone: form.phone.value.trim() },
        address: form.deliv.value === 'collect' ? null : { line1: form.addr1.value.trim(), area: form.area.value.trim(), town: form.town.value.trim() },
        giftMsg: form.isgift.checked ? form.giftmsg.value.trim() : '', notes: form.notes.value.trim(), demo: true };
      const orders = LS.get('orders', []); orders.unshift(order); LS.set('orders', orders.slice(0, 30));
      if (form.marketing.checked) { const subs = LS.get('subs', []); subs.push({ email: order.customer.email, at: Date.now() }); LS.set('subs', subs); }
      FN.cart.clear(); LS.set('giftnote', null);
      setTimeout(() => { location.href = 'order.html?o=' + encodeURIComponent(no); }, reduce() ? 0 : 900);
    });
  };

  /* ================= ORDER CONFIRMATION ================= */
  FN.pages.order = function () {
    const o = LS.get('orders', []).find(x => x.no === qs().get('o'));
    const box = $('#ord');
    if (!o) { box.innerHTML = `<div class="center"><h1 class="h2">We couldn’t find that order.</h1><p class="lede" style="margin-inline:auto">Orders placed in this demo are saved in this browser only.</p><a class="btn solid mt" href="track.html">Track an order</a></div>`; return; }
    $('#ord-no').textContent = o.no; $('#ord-name').textContent = o.customer.name.split(' ')[0];
    $('#ord-items').innerHTML = o.items.map(i => { const p = FN.byId.get(i.id); return p ? `<li><img src="${FN.img(p, 120)}" alt=""><span><small>${esc(p.b)}</small>${esc(p.n)} × ${i.qty}</span><span>${FN.money(i.line)}</span></li>` : ''; }).join('');
    $('#ord-sum').innerHTML = `<div class="sum-row"><span>Delivery</span><span>${esc(DELIV[o.deliv].t)} · ${feeHTML(o.fee)}</span></div><div class="sum-row"><span>Payment</span><span>${{ card: 'Card via FNB', eft: 'EFT', orange: 'Orange Money', myzaka: 'MyZaka' }[o.pay]}</span></div><div class="sum-row total"><span>Total</span><span>${FN.money(o.total)}</span></div>`;
    $('#ord-wa').href = `https://wa.me/${FN.cfg.wa}?text=${encodeURIComponent(`Hello Fragrances Notwane, I placed order ${o.no} (${FN.money(o.total)}).`)}`;
    $('#ord-track').href = `track.html?o=${encodeURIComponent(o.no)}&e=${encodeURIComponent(o.customer.email)}`;
    // Mist
    const cv = $('#ord-mist'); if (!cv || reduce()) return;
    const ctx = cv.getContext('2d'); const d = Math.min(devicePixelRatio, 1.6); let W, H; const parts = [];
    const size = () => { W = cv.width = cv.clientWidth * d; H = cv.height = cv.clientHeight * d; }; size(); addEventListener('resize', size);
    for (let i = 0; i < 160; i++) parts.push({ x: W / 2 + (Math.random() - .5) * 60 * d, y: H * .55, vx: (Math.random() - .5) * 3 * d, vy: -(1 + Math.random() * 4) * d, r: (2 + Math.random() * 10) * d, l: 1, delay: Math.random() * 60 });
    let f = 0; (function loop() { f++; ctx.clearRect(0, 0, W, H); let alive = 0; parts.forEach(p => { if (f < p.delay) { alive++; return; } p.x += p.vx; p.y += p.vy; p.vy *= .985; p.vx *= .99; p.r *= 1.012; p.l -= .004; if (p.l > 0) { alive++; ctx.fillStyle = `rgba(232,194,181,${p.l * .22})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill(); } }); if (alive) requestAnimationFrame(loop); })();
  };

  /* ================= TRACK ================= */
  const STAGES = [['Order received', 0], ['Payment confirmed', 1], ['Prepared & wrapped', 3], ['With the courier', 6], ['Delivered', 24]];
  FN.pages.track = function () {
    const form = $('#tr-form'), out = $('#tr-out');
    const P = qs(); if (P.get('o')) form.no.value = P.get('o'); if (P.get('e')) form.email.value = P.get('e');
    function show() {
      const o = LS.get('orders', []).find(x => x.no.toUpperCase() === form.no.value.trim().toUpperCase() && x.customer.email === form.email.value.trim().toLowerCase());
      if (!o) { out.innerHTML = `<div class="card"><h2 class="h3">No order found</h2><p>Check the order number and email, or message us on WhatsApp with your order number and we’ll check for you.</p><a class="btn" href="https://wa.me/${FN.cfg.wa}" target="_blank" rel="noopener">WhatsApp the boutique</a></div>`; return; }
      const hrs = (Date.now() - o.at) / 36e5 * 6; // demo: time runs 6× faster
      const st = o.deliv === 'collect' ? [['Order received', 0], ['Payment confirmed', 1], ['Prepared & wrapped', 3], ['Ready to collect at The Fields Mall', 6]] : STAGES;
      const cur = st.filter(s => hrs >= s[1]).length - 1;
      out.innerHTML = `<div class="card tr-card"><span class="mono">Order ${esc(o.no)} · ${new Date(o.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span><h2 class="h3 mt-s">${esc(st[cur][0])}</h2>
        <ol class="tr-steps">${st.map((s, i) => `<li class="${i < cur ? 'done' : i === cur ? 'cur' : ''}"><i></i><span>${s[0]}</span></li>`).join('')}</ol>
        <p class="muted" style="font-size:.85rem">Demo tracking: progress is simulated. On the live site this updates from the courier and the boutique.</p></div>`;
    }
    form.addEventListener('submit', e => { e.preventDefault(); if (!FN.validate(form)) return; show(); });
    if (P.get('o') && P.get('e')) show();
  };

  /* ================= ACCOUNT ================= */
  FN.pages.account = function () {
    const auth = $('#acc-auth'), dash = $('#acc-dash');
    function render() {
      const u = LS.get('user', null);
      auth.hidden = !!u; dash.hidden = !u;
      if (!u) return;
      $('#acc-hello').textContent = u.name.split(' ')[0];
      const orders = LS.get('orders', []).filter(o => o.customer.email === u.email);
      const wish = FN.wish.ids().map(id => FN.byId.get(id)).filter(Boolean);
      const quiz = LS.get('quiz', null), studio = LS.get('studio', []), alerts = FN.notify.list();
      $('#acc-stats').innerHTML = [[orders.length, 'Orders'], [wish.length, 'In your wardrobe'], [alerts.length, 'Stock alerts']].map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join('');
      $('#acc-orders').innerHTML = orders.length ? orders.map(o => `<li class="acc-o"><div><b>${esc(o.no)}</b><small>${new Date(o.at).toLocaleDateString('en-GB')} · ${o.items.reduce((s, i) => s + i.qty, 0)} items</small></div><span>${FN.money(o.total)}</span><a class="link-u" href="track.html?o=${encodeURIComponent(o.no)}&e=${encodeURIComponent(o.customer.email)}">Track</a></li>`).join('') : '<p class="muted">No orders yet. Orders placed with this email appear here.</p>';
      $('#acc-wish').innerHTML = wish.length ? `<div class="grid-p">${wish.map(p => FN.card(p, { rv: false })).join('')}</div>` : '<p class="muted">Tap the heart on any fragrance to save it here.</p>';
      $('#acc-quiz').innerHTML = quiz ? `<div class="grid-p">${quiz.ids.map((id, i) => { const p = FN.byId.get(id); return p ? `<div><span class="mono" style="color:var(--accent)">${quiz.pct[i]}% match</span>${FN.card(p, { rv: false })}</div>` : ''; }).join('')}</div><a class="link-u" href="quiz.html?${new URLSearchParams(quiz.ans)}">See full results</a>` : '<p class="muted">You haven’t taken the quiz yet. <a class="link-u" href="quiz.html">Find my signature</a></p>';
      $('#acc-studio').innerHTML = studio.length ? `<ul class="acc-studio">${studio.map((s, i) => { const p = FN.byId.get(s.id); return p ? `<li><img src="${FN.img(p, 120)}" alt=""><div><b>${esc(p.n)}</b><small>${esc(s.box)} box · ${esc(s.ribbon)} ribbon${s.msg ? ' · “' + esc(s.msg) + '”' : ''}</small></div><a class="btn sm" href="studio.html?p=${encodeURIComponent(p.s)}" data-load-studio="${i}">Open</a></li>` : ''; }).join('')}</ul>` : '<p class="muted">Design a gift in the <a class="link-u" href="studio.html">Scent Studio</a> and save it here.</p>';
      $('#acc-alerts').innerHTML = alerts.length ? `<ul class="acc-studio">${alerts.map(a => { const p = FN.byId.get(a.id); return p ? `<li><img src="${FN.img(p, 120)}" alt=""><div><b>${esc(p.n)}</b><small>We’ll email ${esc(a.email)} when it’s back${p.k ? ' · now in stock!' : ''}</small></div>${p.k ? `<button class="btn sm solid" type="button" data-add="${p.id}">Add</button>` : ''}</li>` : ''; }).join('')}</ul>` : '<p class="muted">No stock alerts. Use “Notify me” on any sold-out fragrance.</p>';
      const df = $('#acc-details'); df.name.value = u.name; df.email.value = u.email; df.phone.value = u.phone || '';
    }
    // Auth tabs
    $$('[data-auth]').forEach(b => b.addEventListener('click', () => { $$('[data-auth]').forEach(x => x.setAttribute('aria-selected', x === b)); $$('.auth-f').forEach(f => f.hidden = f.id !== 'f-' + b.dataset.auth); }));
    $('#f-login').addEventListener('submit', e => { e.preventDefault(); const f = e.target; if (!FN.validate(f)) return; const known = LS.get('users', {})[f.email.value.trim().toLowerCase()]; LS.set('user', known || { name: f.email.value.split('@')[0], email: f.email.value.trim().toLowerCase() }); f.reset(); render(); FN.toast('Welcome back.'); });
    $('#f-register').addEventListener('submit', e => { e.preventDefault(); const f = e.target; if (!FN.validate(f)) return; const u = { name: f.name.value.trim(), email: f.email.value.trim().toLowerCase(), phone: f.phone.value.trim() }; const users = LS.get('users', {}); users[u.email] = u; LS.set('users', users); LS.set('user', u); if (f.marketing.checked) { const s = LS.get('subs', []); s.push({ email: u.email, at: Date.now() }); LS.set('subs', s); } f.reset(); render(); FN.toast('Your Scent Wardrobe is ready.'); });
    $('#f-reset').addEventListener('submit', e => { e.preventDefault(); const f = e.target; if (!FN.validate(f)) return; $('#reset-ok').hidden = false; f.reset(); });
    $('#acc-details').addEventListener('submit', e => { e.preventDefault(); const f = e.target; if (!FN.validate(f)) return; const u = { name: f.name.value.trim(), email: f.email.value.trim().toLowerCase(), phone: f.phone.value.trim() }; LS.set('user', u); const users = LS.get('users', {}); users[u.email] = u; LS.set('users', users); render(); FN.toast('Details saved.'); });
    $('#acc-out').addEventListener('click', () => { LS.set('user', null); render(); window.scrollTo(0, 0); });
    // Dashboard tabs
    const tabs = $$('#acc-tabs [role="tab"]');
    function tab(id) { tabs.forEach(t => { const on = t.getAttribute('aria-controls') === id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; }); $$('.acc-panel').forEach(p => p.hidden = p.id !== id); }
    tabs.forEach(t => { t.addEventListener('click', () => { tab(t.getAttribute('aria-controls')); history.replaceState(null, '', '#' + t.getAttribute('aria-controls').replace('ap-', '')); });
      t.addEventListener('keydown', e => { if (!/Arrow(Left|Right|Up|Down)/.test(e.key)) return; e.preventDefault(); const i = tabs.indexOf(t); const n = tabs[(i + (/Right|Down/.test(e.key) ? 1 : tabs.length - 1)) % tabs.length]; n.focus(); n.click(); }); });
    document.addEventListener('click', e => { const b = e.target.closest('[data-load-studio]'); if (!b) return; const s = LS.get('studio', [])[+b.dataset.loadStudio]; if (s) LS.set('studio-draft', { ...s, step: 4 }); });
    const h = location.hash.replace('#', ''); tab($('#ap-' + h) ? 'ap-' + h : 'ap-overview');
    document.addEventListener('fn:wish', render);
    render();
  };

  /* ================= BOUTIQUE ================= */
  FN.pages.boutique = function () {
    // Virtual tour: pannable panorama strip with hotspots (photos to come)
    const tour = $('#tour'), strip = $('#tour-strip');
    let x = 0, start = 0, sx = 0, drag = false;
    const max = () => Math.max(0, strip.scrollWidth - tour.clientWidth);
    const set = v => { x = Math.max(0, Math.min(max(), v)); strip.style.transform = `translateX(${-x}px)`; $('#tour-prog i').style.width = (max() ? x / max() * 100 : 0) + '%'; };
    tour.addEventListener('pointerdown', e => { drag = true; sx = e.clientX; start = x; tour.setPointerCapture(e.pointerId); tour.classList.add('drag'); });
    tour.addEventListener('pointermove', e => { if (drag) set(start - (e.clientX - sx) * 1.2); });
    const end = () => { drag = false; tour.classList.remove('drag'); };
    tour.addEventListener('pointerup', end); tour.addEventListener('pointercancel', end);
    tour.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { set(x + 160); e.preventDefault(); } if (e.key === 'ArrowLeft') { set(x - 160); e.preventDefault(); } });
    $$('[data-tour]').forEach(b => b.addEventListener('click', () => set(x + +b.dataset.tour * tour.clientWidth * .6)));
    $$('.hot').forEach(h => h.addEventListener('click', e => { e.stopPropagation(); $$('.hot').forEach(o => o !== h && o.setAttribute('aria-expanded', 'false')); h.setAttribute('aria-expanded', h.getAttribute('aria-expanded') !== 'true'); }));
    // Fill hotspot shelves with real stock
    const shelfFill = { niche: p => p.ni, her: p => p.g === 'f', him: p => p.g === 'm', gifts: p => p.x };
    $$('[data-shelf]').forEach(el => { const ps = FN.pick(shelfFill[el.dataset.shelf], 3, 'pop'); el.innerHTML = ps.map(p => `<a href="${FN.url(p)}"><img src="${FN.img(p, 120)}" alt="${esc(p.b + ' ' + p.n)}" loading="lazy"></a>`).join(''); });
    // Consultation form
    const f = $('#consult-form');
    const min = new Date(); min.setDate(min.getDate() + 1); f.date.min = min.toISOString().slice(0, 10);
    f.addEventListener('submit', e => {
      e.preventDefault(); if (!FN.validate(f)) return;
      const b = { name: f.name.value.trim(), phone: f.phone.value.trim(), email: f.email.value.trim(), date: f.date.value, time: f.time.value, kind: f.kind.value, notes: f.notes.value.trim(), at: Date.now() };
      const a = LS.get('bookings', []); a.unshift(b); LS.set('bookings', a.slice(0, 20));
      const msg = `Hello Fragrances Notwane, I'd like to book a ${b.kind.toLowerCase()} on ${new Date(b.date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} at ${b.time}. Name: ${b.name}. ${b.notes ? 'Notes: ' + b.notes : ''}`;
      $('#consult-ok').hidden = false; $('#consult-ok').innerHTML = `<h3 class="h3">Request received, ${esc(b.name.split(' ')[0])}.</h3><p>The boutique will confirm your ${esc(b.kind.toLowerCase())} by WhatsApp or phone. To confirm instantly, send it on WhatsApp now.</p><a class="btn solid" href="https://wa.me/${FN.cfg.wa}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Send on WhatsApp</a>`;
      f.hidden = true; $('#consult-ok').focus();
    });
  };

  /* ================= CONTACT ================= */
  FN.pages.contact = function () {
    const f = $('#contact-form');
    f.addEventListener('submit', e => {
      e.preventDefault(); if (!FN.validate(f)) return;
      const m = { name: f.name.value.trim(), email: f.email.value.trim(), topic: f.topic.value, msg: f.msg.value.trim(), at: Date.now() };
      const a = LS.get('messages', []); a.unshift(m); LS.set('messages', a.slice(0, 20));
      f.hidden = true; const ok = $('#contact-ok'); ok.hidden = false;
      ok.innerHTML = `<h3 class="h3">Thank you, ${esc(m.name.split(' ')[0])}.</h3><p>Your message is with the boutique. For a faster reply, send it on WhatsApp.</p><a class="btn solid" href="https://wa.me/${FN.cfg.wa}?text=${encodeURIComponent(`Hello Fragrances Notwane (${m.topic}): ${m.msg}`)}" target="_blank" rel="noopener">Send on WhatsApp</a>`;
      ok.focus();
    });
  };

  /* ================= CONTENT PAGES (TOC highlight, FAQ search) ================= */
  FN.pages.content = function () {
    const toc = $('.toc'); if (toc) {
      const links = $$('a', toc); const secs = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-30% 0px -60% 0px' });
      secs.forEach(s => io.observe(s));
    }
    const fq = $('#faq-q'); if (fq) fq.addEventListener('input', () => { const v = fq.value.toLowerCase().trim(); $$('.acc').forEach(d => { d.hidden = v && !d.textContent.toLowerCase().includes(v); if (v && !d.hidden) d.open = true; }); $$('.faq-group').forEach(g => g.hidden = !$$('.acc:not([hidden])', g).length); $('#faq-none').hidden = !!$$('.acc:not([hidden])').length; });
    // Journal: reading progress per article
    $$('[data-read]').forEach(a => a.addEventListener('click', () => { const art = $(a.getAttribute('href')); art && art.setAttribute('open', ''); }));
    if (location.hash) { const d = $(location.hash); if (d && d.tagName === 'DETAILS') d.open = true; }
    const ns = $('#nf-picks'); if (ns) ns.innerHTML = FN.pick(p => !p.x && p.nt, 4, 'pop').map(p => FN.card(p, { rv: false })).join('');
  };
  FN.pages.story = function () {
    FN.pages.content();
    const set = (sel, html) => { const el = $(sel); if (el) el.innerHTML = html; };
    if (FN.moodUrl) $$('[data-mood]').forEach(el => { el.style.backgroundImage = `url("${FN.moodUrl(el.dataset.mood, innerWidth < 760 ? 1000 : 1600)}")`; el.style.backgroundSize = 'cover'; el.style.backgroundPosition = 'center'; });
    const pick = (q, n) => FN.pick(p => !p.x && p.k && p.i && q(p), n);
    // hero: one real bottle on a white medal + its card
    const hero = FN.products.find(p => /alexandria ii/i.test(p.n) && p.k && p.i) || pick(p => p.ni && p.nt, 1)[0];
    if (hero) {
      set('#st-medal', `<img src="${FN.img(hero, 600)}" alt="">`);
      set('#st-tagcard', `<small>${FN.esc(hero.b)}</small><b>${FN.esc(hero.n)}</b><span>${FN.esc(FN.meta(hero))} · ${FN.money(hero.p)}</span>`);
    }
    // ticker
    const words = ['Authentic only', 'Designer', 'Niche', 'Gift sets', 'The Fields Mall', 'Gaborone', 'Delivery across Botswana', 'Try before you choose'];
    const tk = words.map(w => `<span>${w}</span>`).join('');
    set('#st-ticker', tk + tk);
    // live numbers around the arch
    const inStock = FN.products.filter(p => p.k).length;
    const stat = (b, s) => `<div class="st-stat"><b>${b}</b><span>${s}</span></div>`;
    set('#st-stats-l', stat(FN.brands.length, 'perfume houses') + stat(inStock.toLocaleString('en-US'), 'fragrances in stock'));
    set('#st-stats-r', stat(FN.products.filter(p => p.ni).length, 'niche and exclusive') + stat(FN.famOrder.length, 'scent families'));
    const arch = pick(p => p.pop && p.nt, 1)[0] || hero;
    if (arch) { const im = $('#st-arch-img'); if (im) im.src = FN.img(arch, 600); set('#st-arch-plate', `${FN.esc(arch.b)} · ${FN.esc(arch.n)}`); }
    // families
    set('#st-fams', FN.famOrder.map(k => {
      const f = FN.families[k], p = FN.heroFor(k), c = (FN.spotColor && FN.spotColor[k]) || ['#1A1612', '#4A3A2E'], n = FN.products.filter(q => q.f === k && q.k).length;
      return `<a class="st-fam" href="families.html" style="--fa:${c[0]};--fb:${c[1]}"><span class="st-fam-medal">${p ? `<img src="${FN.img(p, 300)}" alt="" loading="lazy">` : ''}</span><span class="st-fam-b"><b>${FN.esc(f.name)}</b><span>${FN.esc(f.line)}</span><small>${n} in stock</small></span></a>`;
    }).join(''));
    // houses
    set('#st-houses', FN.brands.slice().sort((a, b) => b.c - a.c).slice(0, 28).sort((a, b) => a.n.localeCompare(b.n)).map(b => `<a href="${FN.brandUrl(b.n)}">${FN.esc(b.n)}</a>`).join(''));
  };
  FN.pages.notfound = FN.pages.content;
})();
