/* FRAGRANCES NOTWANE — Scent Worlds, Quiz, Scent Studio (Gift · Layering Lab · Wardrobe) */
(function () {
  'use strict';
  const FN = window.FN;
  const $ = FN.$, $$ = FN.$$, esc = FN.esc;
  const reduce = () => document.documentElement.classList.contains('reduce');
  const qs = () => new URLSearchParams(location.search);

  /* ================= SCENT WORLDS ================= */
  FN.pages.worlds = function () {
    const wrap = $('#worlds'), nav = $('#w-nav');
    const atmo = FN.atmo($('#w-canvas'), 'floral');
    const sc = k => (FN.spotColor && FN.spotColor[k]) || ['#1A1512', '#4A3A2E'];
    const inStock = k => FN.products.filter(p => p.f === k && p.k).length;
    wrap.innerHTML = FN.famOrder.map((k, i) => {
      const f = FN.families[k], c = sc(k);
      const prods = FN.pick(p => p.f === k && !p.x && p.k && p.i, 3, 'pop');
      const word = f.name.split(/\s|&/)[0].toUpperCase();
      return `<section class="world wx" id="${k}" data-world="${k}" aria-labelledby="w-h-${k}" style="--wa:${c[0]};--wb:${c[1]}">
        <span class="wx-word" aria-hidden="true">${esc(word)}</span>
        <div class="wrap wx-in">
          <div class="wx-txt">
            <span class="wx-n" aria-hidden="true">0${i + 1}</span>
            <span class="wx-kicker">World ${i + 1} of 8 · ${inStock(k)} in stock</span>
            <h2 class="wx-h" id="w-h-${k}">${f.name.replace('&', '&amp;').replace(/^(\S+)/, '<em>$1</em>')}</h2>
            <p class="wx-line">${f.line}</p>
            <p class="wx-desc">${f.desc}</p>
            <p class="wx-notes"><span>Key notes</span>${f.notes.slice(0, 5).map(n => esc(typeof n === 'string' ? n : n.n || n.name || '')).filter(Boolean).join(' · ')}</p>
            <div class="wx-cta"><a class="pill wx-shop" href="family.html?f=${k}">Shop ${esc(f.name)}<svg aria-hidden="true"><use href="#i-arrow"/></svg></a><button class="wx-ask" type="button" data-open-concierge data-ask="I love ${esc(f.name.toLowerCase())} scents">Ask the Concierge</button></div>
          </div>
          <div class="wx-art">${prods.map((p, j) => `<a class="wx-b wx-b${j}" href="${FN.url(p)}" aria-label="${esc(p.b + ' ' + p.n)}, ${FN.money(p.p)}"><span class="wx-medal"><img src="${FN.img(p, j ? 400 : 600)}" alt="" loading="lazy"></span><span class="wx-cap"><b>${esc(p.b)}</b><span>${esc(p.n)}</span><em>${FN.money(p.p)}</em></span></a>`).join('')}</div>
        </div>
      </section>`;
    }).join('');
    const intro = $('.w-intro .wrap');
    if (intro) intro.insertAdjacentHTML('beforeend', `<ol class="wx-index">${FN.famOrder.map((k, i) => { const c = sc(k); return `<li><a href="#${k}" style="--wa:${c[0]};--wb:${c[1]}"><span class="wx-sw" aria-hidden="true"></span><span class="wx-ix-n">0${i + 1}</span><b>${esc(FN.families[k].name)}</b><span class="wx-ix-l">${FN.families[k].line}</span><span class="wx-ix-c">${inStock(k)} in stock</span></a></li>`; }).join('')}</ol>`);
    nav.innerHTML = FN.famOrder.map((k, i) => `<a href="#${k}" data-w="${k}" aria-label="${FN.families[k].name}"><i style="background:${FN.worldColor[k]}"></i><span>${FN.families[k].name}</span></a>`).join('');
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; const k = e.target.dataset.world;
      document.body.dataset.world = k; atmo.set(k); FN.sound.world(k);
      $$('a', nav).forEach(a => a.classList.toggle('on', a.dataset.w === k));
      FN.drawIn(e.target);
      const fn = $('[data-formula-name]'); if (fn) fn.textContent = `Formula · ${FN.families[k].name}`;
    }), { threshold: .45 });
    $$('.world', wrap).forEach(s => io.observe(s));
    const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } }), { threshold: .15 });
    $$('.world', wrap).forEach(s => rv.observe(s));
    if (location.hash && $(location.hash)) setTimeout(() => $(location.hash).scrollIntoView(), 300);
  };

  /* ================= QUIZ ================= */
  const Q = [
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
  FN.pages.quiz = function () {
    const box = $('#quiz'), organ = $('#q-organ'), prog = $('#q-prog');
    const P = qs(); let ans = {}; let step = 0;
    Q.forEach(q => { if (P.get(q.k)) ans[q.k] = P.get(q.k); });
    const vcols = ['#C26A7E', '#8E9E2E', '#3F8C93', '#7A5532', '#9A6A3E', '#A3501E'];
    organ.innerHTML = Q.map((q, i) => `<div class="q-vial" data-i="${i}" style="--vc:${vcols[i]}"><span class="q-liq"></span><span class="q-lab mono">Nº 0${i + 1}</span></div>`).join('');
    function fill() { $$('.q-vial', organ).forEach((v, i) => { v.classList.toggle('full', !!ans[Q[i].k]); v.classList.toggle('cur', i === step); }); prog.textContent = `Question ${Math.min(step + 1, 6)} of 6`; }
    function show(i) {
      step = i; fill();
      if (i >= Q.length) return result();
      const q = Q[i];
      box.innerHTML = `<div class="q-step"><span class="mono q-k">Nº 0${i + 1} · ${['The wearer', 'The memory', 'The moment', 'The season', 'The feeling', 'The budget'][i]}</span><h2 class="h1 q-h" tabindex="-1">${q.q}</h2>
        <div class="q-opts" role="radiogroup" aria-label="${q.q.replace(/<[^>]+>/g, '')}">${q.a.map(([v, l]) => `<button type="button" class="q-opt" role="radio" aria-checked="${ans[q.k] === v}" data-v="${v}">${q.k === 'mem' ? `<span class="q-art">${FN.art(FN.families[v].art).replace('draw', '')}</span>` : ''}<span>${l}</span></button>`).join('')}</div>
        <div class="row q-nav">${i ? '<button class="btn sm" type="button" data-back>Back</button>' : ''}</div></div>`;
      if (!reduce()) $('.q-step', box).animate([{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.22,.8,.2,1)' });
      $('.q-h', box).focus({ preventScroll: true });
    }
    box.addEventListener('click', e => {
      const o = e.target.closest('.q-opt'); if (o) { ans[Q[step].k] = o.dataset.v; FN.sound.spray && FN.sound.spray(); const v = $$('.q-vial', organ)[step]; v && v.classList.add('full'); setTimeout(() => show(step + 1), reduce() ? 0 : 380); return; }
      if (e.target.closest('[data-back]')) show(Math.max(0, step - 1));
      if (e.target.closest('[data-restart]')) { ans = {}; history.replaceState(null, '', location.pathname); show(0); }
    });
    box.addEventListener('keydown', e => { const o = e.target.closest('.q-opt'); if (!o || !/Arrow/.test(e.key)) return; e.preventDefault(); const all = $$('.q-opt', box); const i = all.indexOf(o); all[(i + (/Right|Down/.test(e.key) ? 1 : all.length - 1)) % all.length].focus(); });
    function result() {
      const res = FN.quizMatch(ans);
      const u = new URLSearchParams(ans); history.replaceState(null, '', location.pathname + '?' + u);
      const saved = { ans, ids: res.map(r => r.p.id), pct: res.map(r => r.pct), at: Date.now() }; FN.LS.set('quiz', saved);
      const fam = res[0] ? FN.families[res[0].p.f] : null;
      if (res[0]) { document.body.dataset.world = res[0].p.f; }
      box.innerHTML = `<div class="q-res"><span class="mono q-k">Your formula is ready</span><h2 class="h1 q-h" tabindex="-1">${fam ? `You are <em>${esc(fam.name.toLowerCase())}.</em>` : 'Your <em>signature.</em>'}</h2>${fam ? `<p class="lede">${esc(fam.desc)}</p>` : ''}
        ${res.length ? `<div class="q-matches">${res.map((r, i) => `<article class="q-m rv"><div class="q-pct"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><circle class="arc" cx="22" cy="22" r="19" style="--p:${r.pct}"/></svg><b>${r.pct}%</b><span class="sr">match</span></div><span class="mono">Match Nº 0${i + 1}</span>${FN.card(r.p, { rv: false })}</article>`).join('')}</div>
        <p class="muted" style="font-size:.85rem">Match is calculated from your answers, the fragrance family and what’s in stock today.</p>` : `<p class="lede">Nothing in stock matches every answer right now. Try a wider budget, or let the Concierge help.</p>`}
        <div class="row mt"><button class="btn solid" type="button" data-share>Share my results</button><a class="btn" href="account.html#quiz">Saved to your account</a><button class="btn" type="button" data-open-concierge data-ask="Find my signature scent">Refine with the Concierge</button><button class="link-u" type="button" data-restart>Start again</button></div></div>`;
      FN.reveal(box); $('.q-h', box).focus({ preventScroll: true });
      $('[data-share]', box).addEventListener('click', async () => {
        const url = location.href; const text = `My Fragrances Notwane signature: ${res.map(r => r.p.b + ' ' + r.p.n).join(', ')}`;
        try { if (navigator.share) await navigator.share({ title: 'My signature scent', text, url }); else { await navigator.clipboard.writeText(text + ' ' + url); FN.toast('Link copied. Share it anywhere.'); } } catch (err) { /* share cancelled */ }
      });
    }
    if (Object.keys(ans).length === Q.length) { step = Q.length; fill(); result(); } else show(0);
  };

  /* ================= SCENT STUDIO ================= */
  const BOX = [['ivory', 'Ivory', '#F3ECE3'], ['onyx', 'Onyx', '#1B1716'], ['rose', 'Rose gold', '#C98B85']];
  const RIB = [['rose', 'Rose', '#D49A85'], ['champagne', 'Champagne', '#E9D3BF'], ['black', 'Black satin', '#141111'], ['ivory', 'Ivory', '#F7F1EA']];
  FN.pages.studio = function () {
    // Tabs
    const tabs = $$('[role="tab"]', $('#st-tabs'));
    function tab(id, push) {
      tabs.forEach(t => { const on = t.getAttribute('aria-controls') === id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
      $$('.st-panel').forEach(p => p.hidden = p.id !== id);
      if (push) history.replaceState(null, '', location.pathname + location.search + '#' + id.replace('st-', ''));
      if (id === 'st-gift') gift.wake(); if (id === 'st-wardrobe') wardrobe();
    }
    tabs.forEach(t => {
      t.addEventListener('click', () => tab(t.getAttribute('aria-controls'), true));
      t.addEventListener('keydown', e => { if (!/Arrow(Left|Right)/.test(e.key)) return; const i = tabs.indexOf(t); const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; n.focus(); n.click(); });
    });
    const gift = giftStudio();
    layering();
    const h = location.hash.replace('#', '');
    tab(h === 'layering' ? 'st-layering' : h === 'wardrobe' ? 'st-wardrobe' : 'st-gift');
  };

  function picker(input, list, onPick, filter = () => true) {
    function run() {
      const q = input.value.toLowerCase().trim();
      const a = FN.products.filter(p => p.k && p.i && !p.x && filter(p) && (!q || (p.b + ' ' + p.n + ' ' + FN.allNotes(p).join(' ')).toLowerCase().includes(q)));
      a.sort((x, y) => (x.pop || 9999) - (y.pop || 9999));
      list.innerHTML = a.slice(0, 30).map(p => `<button type="button" class="pk" data-id="${p.id}"><img src="${FN.img(p, 120)}" alt="" loading="lazy"><span><small>${esc(p.b)}</small>${esc(p.n)}<small>${esc(FN.meta(p))} · ${FN.money(p.p)}</small></span></button>`).join('') || '<p class="muted">No in-stock match. Try another name or note.</p>';
    }
    input.addEventListener('input', () => { clearTimeout(input._t); input._t = setTimeout(run, 160); });
    list.addEventListener('click', e => { const b = e.target.closest('.pk'); if (!b) return; $$('.pk', list).forEach(x => x.setAttribute('aria-pressed', x === b)); onPick(FN.byId.get(+b.dataset.id)); });
    run();
    return { run };
  }

  function giftStudio() {
    const S = Object.assign({ id: null, box: 'ivory', ribbon: 'rose', seal: true, msg: '', from: '', step: 0 }, FN.LS.get('studio-draft', {}));
    const pre = FN.bySlug.get(qs().get('p')); if (pre && pre.k) S.id = pre.id;
    if (S.id && !FN.byId.get(S.id)) S.id = null;
    let st3 = null, woke = false;
    const cv = $('#st-canvas'), fallback = $('#st-fallback');
    const steps = $$('.gs-step'), dots = $$('.gs-dots button');
    // Step 1 picker
    picker($('#gs-q'), $('#gs-list'), p => { S.id = p.id; sync(); });
    // Box, ribbon swatches
    $('#gs-box').innerHTML = BOX.map(([k, l, c]) => `<button type="button" class="sw" role="radio" aria-checked="${S.box === k}" data-box="${k}"><i style="background:${c}"></i>${l}</button>`).join('');
    $('#gs-rib').innerHTML = RIB.map(([k, l, c]) => `<button type="button" class="sw" role="radio" aria-checked="${S.ribbon === k}" data-rib="${k}"><i style="background:${c}"></i>${l}</button>`).join('');
    $('#gs-msg').value = S.msg; $('#gs-from').value = S.from; $('#gs-seal').checked = S.seal;
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-box]'); if (b) { S.box = b.dataset.box; sync(); }
      const r = e.target.closest('[data-rib]'); if (r) { S.ribbon = r.dataset.rib; sync(); }
    });
    $('#gs-msg').addEventListener('input', e => { S.msg = e.target.value.slice(0, 160); $('#gs-cnt').textContent = `${S.msg.length}/160`; sync(true); });
    $('#gs-from').addEventListener('input', e => { S.from = e.target.value.slice(0, 40); sync(true); });
    $('#gs-seal').addEventListener('change', e => { S.seal = e.target.checked; sync(); });
    function go(i) {
      if (i > 0 && !S.id) { FN.toast('Choose a fragrance first.'); i = 0; }
      S.step = Math.max(0, Math.min(4, i));
      steps.forEach((s, j) => s.hidden = j !== S.step); dots.forEach((d, j) => { d.setAttribute('aria-current', j === S.step ? 'step' : 'false'); d.classList.toggle('done', j < S.step); });
      $('#gs-prev').disabled = S.step === 0; $('#gs-next').hidden = S.step === 4;
      if (st3) { st3.open(S.step < 2); if (S.step === 4) st3.assemble(); }
      const h = $('.gs-step:not([hidden]) h3'); h && h.focus({ preventScroll: true });
      save();
    }
    $('#gs-prev').addEventListener('click', () => go(S.step - 1));
    $('#gs-next').addEventListener('click', () => go(S.step + 1));
    dots.forEach((d, j) => d.addEventListener('click', () => go(j)));
    function save() { FN.LS.set('studio-draft', S); }
    function sync(light) {
      const p = S.id && FN.byId.get(S.id);
      $$('[data-box]').forEach(b => b.setAttribute('aria-checked', b.dataset.box === S.box));
      $$('[data-rib]').forEach(b => b.setAttribute('aria-checked', b.dataset.rib === S.ribbon));
      $('#gs-sel').innerHTML = p ? `<img src="${FN.img(p, 120)}" alt=""><div><small>${esc(p.b)}</small><b>${esc(p.n)}</b><small>${esc(FN.meta(p))}</small></div>` : '<span class="muted">No fragrance chosen yet</span>';
      const wrap = FN.cfg.giftWrap || 0;
      $('#gs-price').innerHTML = p ? `${FN.money(p.p + wrap)}<small>${esc(p.n)} ${FN.money(p.p)} · gift dressing ${wrap ? FN.money(wrap) : '<span class="todo">fee to confirm</span>'}</small>` : '<span class="muted">Choose a fragrance</span>';
      $('#gs-sum').innerHTML = p ? `<li><span>Fragrance</span><b>${esc(p.b)} ${esc(p.n)}</b></li><li><span>Box</span><b>${BOX.find(x => x[0] === S.box)[1]}</b></li><li><span>Ribbon</span><b>${RIB.find(x => x[0] === S.ribbon)[1]}</b></li><li><span>Wax seal</span><b>${S.seal ? 'FN monogram' : 'None'}</b></li><li><span>Card</span><b>${S.msg ? '“' + esc(S.msg) + '”' + (S.from ? ' — ' + esc(S.from) : '') : 'No message'}</b></li>` : '';
      $('#gs-add').disabled = !p;
      $('#gs-wa').href = `https://wa.me/${FN.cfg.wa}?text=${encodeURIComponent(p ? `Hello Fragrances Notwane, I designed a gift in the Scent Studio: ${p.b} ${p.n} (${FN.meta(p)}), ${BOX.find(x => x[0] === S.box)[1]} box, ${RIB.find(x => x[0] === S.ribbon)[1]} ribbon${S.seal ? ', FN wax seal' : ''}${S.msg ? `, card: "${S.msg}"${S.from ? ' from ' + S.from : ''}` : ''}.` : 'Hello Fragrances Notwane, I would like help with a gift.')}`;
      // 2D fallback preview
      fallback.style.setProperty('--box', BOX.find(x => x[0] === S.box)[2]); fallback.style.setProperty('--rib', RIB.find(x => x[0] === S.ribbon)[2]);
      fallback.querySelector('img').src = p ? FN.img(p, 600) : ''; fallback.querySelector('img').alt = p ? `${p.b} ${p.n}` : '';
      fallback.querySelector('.fb-seal').hidden = !S.seal; fallback.querySelector('.fb-card').textContent = S.msg ? `${S.msg}${S.from ? ' — ' + S.from : ''}` : '';
      if (st3) {
        st3.setBox(S.box); st3.setRibbon(S.ribbon); st3.setSeal(S.seal);
        if (S.msg) st3.setMessage(S.msg, S.from); else st3.setCard(false);
        if (p && !light) st3.setBottle({ brand: p.b, name: p.n, meta: FN.meta(p), level: .82, liquid: p.f ? FN.worldLiquid[p.f] : 0xD9A56B });
      }
      save();
    }
    function start3d() {
      if (st3 || !FN.three || !FN.three.ok || reduce()) return;
      try { cv.hidden = false; fallback.hidden = true; st3 = FN.three.studio(cv); $('#st-3d-note').hidden = false; sync(); st3.open(S.step < 2); } catch (err) { console.warn('[FN] studio 3D unavailable', err); st3 = null; cv.hidden = true; fallback.hidden = false; }
    }
    // Actions
    $('#gs-add').addEventListener('click', () => {
      const p = FN.byId.get(S.id); if (!p) return;
      FN.cart.add(p.id, 1, { gift: { box: S.box, ribbon: S.ribbon, seal: S.seal, msg: S.msg, from: S.from }, extrasTotal: FN.cfg.giftWrap || 0 });
      if (st3) st3.assemble();
    });
    $('#gs-save').addEventListener('click', () => {
      const p = FN.byId.get(S.id); if (!p) return FN.toast('Choose a fragrance first.');
      const a = FN.LS.get('studio', []); a.unshift({ id: S.id, box: S.box, ribbon: S.ribbon, seal: S.seal, msg: S.msg, from: S.from, at: Date.now() }); FN.LS.set('studio', a.slice(0, 12));
      FN.toast('Gift design saved to <a href="account.html#studio">your account</a>');
    });
    $('#gs-share').addEventListener('click', async () => {
      const p = FN.byId.get(S.id); if (!p) return FN.toast('Choose a fragrance first.');
      let url = '';
      if (st3) url = st3.snapshot();
      else { url = await card2d(p); }
      try {
        const blob = await (await fetch(url)).blob(); const file = new File([blob], 'fragrances-notwane-gift.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'My Fragrances Notwane gift' }); return; }
      } catch (err) { /* fall through to download */ }
      const a = document.createElement('a'); a.href = url; a.download = 'fragrances-notwane-gift.png'; document.body.appendChild(a); a.click(); a.remove();
    });
    $('#gs-ar').addEventListener('click', async () => {
      if (!st3) return FN.toast('AR needs 3D, which isn’t available on this device.');
      const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      try {
        const blob = ios ? await st3.exportUSDZ() : await st3.exportGLB();
        const url = URL.createObjectURL(blob); const a = document.createElement('a');
        if (ios) { a.rel = 'ar'; a.href = url; a.appendChild(document.createElement('img')); }
        else { a.href = url; a.download = 'fragrances-notwane-gift.glb'; FN.toast('3D model downloaded. Open it in your phone’s 3D or AR viewer to place it on your table.'); }
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
      } catch (err) { FN.toast('Couldn’t prepare the AR model on this device.'); }
    });
    function card2d(p) {
      return new Promise(res => {
        const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const x = c.getContext('2d');
        x.fillStyle = '#F4EFE6'; x.fillRect(0, 0, 1080, 1350);
        const img = new Image(); img.crossOrigin = 'anonymous';
        const done = () => { x.fillStyle = '#12100D'; x.font = 'italic 64px "Cormorant Garamond", serif'; x.textAlign = 'center'; x.fillText(p.n, 540, 1090); x.font = '28px "IBM Plex Mono", monospace'; x.fillText(p.b.toUpperCase(), 540, 1140); x.font = 'italic 40px "Cormorant Garamond", serif'; x.fillStyle = '#84683A'; x.fillText(S.msg ? `“${S.msg.slice(0, 60)}”` : 'A gift from Fragrances Notwane', 540, 1220); res(c.toDataURL('image/png')); };
        img.onload = () => { try { x.drawImage(img, 190, 140, 700, 700); } catch (e) { /* tainted */ } done(); }; img.onerror = done; img.src = FN.img(p, 900);
      });
    }
    sync(); go(S.step || 0);
    return { wake() { if (woke) return; woke = true; if (FN.three) start3d(); else document.addEventListener('fn:three', start3d, { once: true }); } };
  }

  function layering() {
    const A = { a: FN.bySlug.get(qs().get('a')), b: FN.bySlug.get(qs().get('b')) };
    ['a', 'b'].forEach(k => { if (A[k] && !A[k].nt) A[k] = null; });
    if (!A.a) A.a = FN.pick(p => p.nt && p.f === 'floral', 1)[0];
    if (!A.b) A.b = FN.pick(p => p.nt && p.f === 'woody', 1)[0];
    const pk = { a: picker($('#ll-qa'), $('#ll-la'), p => { A.a = p; render(); }, p => !!p.nt), b: picker($('#ll-qb'), $('#ll-lb'), p => { A.b = p; render(); }, p => !!p.nt) };
    let first = true;
    function render() {
      const a = A.a, b = A.b; if (!a || !b) return;
      $('#ll-sa').innerHTML = slot(a, 'A'); $('#ll-sb').innerHTML = slot(b, 'B');
      const ca = FN.worldColor[a.f] || '#D49A85', cb = FN.worldColor[b.f] || '#7A5532';
      $('#ll-vial').style.setProperty('--ca', ca); $('#ll-vial').style.setProperty('--cb', cb);
      const shared = new Set(FN.allNotes(a).map(n => n.toLowerCase()).filter(n => FN.allNotes(b).some(m => m.toLowerCase() === n)));
      const tiers = ['Top', 'Heart', 'Base'];
      $('#ll-pyr').innerHTML = tiers.map((t, i) => {
        const na = a.nt[i], nb = b.nt[i].filter(n => !na.some(m => m.toLowerCase() === n.toLowerCase()));
        return `<div class="ll-tier"><span class="mono">${t}</span><div>${na.map(n => `<span class="ll-n a${shared.has(n.toLowerCase()) ? ' s' : ''}">${esc(n)}</span>`).join('')}${nb.map(n => `<span class="ll-n b">${esc(n)}</span>`).join('')}</div></div>`;
      }).join('');
      const pair = (FN.PAIR[a.f] || []).includes(b.f) || (FN.PAIR[b.f] || []).includes(a.f) || a.f === b.f;
      $('#ll-verdict').innerHTML = `<b>${pair ? 'A classic pairing.' : 'An adventurous pairing.'}</b> ${esc(FN.families[a.f].name)} ${a.f === b.f ? 'layered on itself deepens the character.' : `with ${esc(FN.families[b.f].name.toLowerCase())}: ${pair ? 'the two families are known to complement each other.' : 'contrasting families. Try one spray of each and see how they settle.'}`}${shared.size ? ` They share ${[...shared].map(esc).join(', ')}, which ties them together.` : ''}<br><span class="muted" style="font-size:.85rem">Tip: apply the richer scent first, then the lighter one over it. A suggestion only: always test on skin.</span>`;
      $('#ll-add').onclick = () => { FN.cart.add(a.id); FN.cart.add(b.id); };
      $('#ll-total').textContent = FN.money(a.p + b.p);
      if (!first) history.replaceState(null, '', location.pathname + `?a=${encodeURIComponent(a.s)}&b=${encodeURIComponent(b.s)}` + location.hash); first = false;
      if (!reduce()) $('#ll-vial').animate([{ filter: 'saturate(.4)' }, { filter: 'saturate(1)' }], { duration: 900 });
    }
    const slot = (p, l) => `<span class="mono">Scent ${l}</span><img src="${FN.img(p, 300)}" alt=""><small>${esc(p.b)}</small><b>${esc(p.n)}</b><small>${FN.money(p.p)}</small>`;
    render();
  }

  function wardrobe() {
    const el = $('#wr-shelf');
    const ids = FN.wish.ids(); const items = ids.map(id => FN.byId.get(id)).filter(Boolean);
    const quiz = FN.LS.get('quiz', null);
    const quizItems = quiz ? quiz.ids.map(id => FN.byId.get(id)).filter(Boolean).filter(p => !ids.includes(p.id)) : [];
    if (!items.length && !quizItems.length) {
      el.innerHTML = `<div class="empty">${FN.art('musk')}<h3 class="h3">Your vanity is empty.</h3><p>Tap the heart on any fragrance to place it on your shelf, or take the quiz to find your signature.</p><div class="row" style="justify-content:center"><a class="btn solid" href="store.html">Browse the collection</a><a class="btn" href="quiz.html">Take the quiz</a></div></div>`;
      FN.drawIn(el); return;
    }
    const shelf = (arr, title, saved) => `<div class="wr-row"><span class="mono">${title}</span><div class="wr-bottles">${arr.map(p => `<div class="wr-b"><a href="${FN.url(p)}" data-cursor="Discover"><img src="${FN.img(p, 300)}" alt="${esc(p.b + ' ' + p.n)}"></a><span class="wr-tag"><b>${esc(p.n)}</b><small>${esc(p.b)} · ${FN.money(p.p)}</small><span class="row" style="gap:4px">${p.k ? `<button class="btn sm" type="button" data-add="${p.id}">Add</button>` : `<button class="btn sm" type="button" data-notify="${p.id}">Notify</button>`}<button class="icon-btn" type="button" data-wish="${p.id}" aria-pressed="${!!saved}" aria-label="${saved ? 'Remove' : 'Save'} ${esc(p.n)} ${saved ? 'from' : 'to'} wardrobe"><svg><use href="#i-heart"/></svg></button></span></span></div>`).join('')}</div><div class="wr-plank"></div></div>`;
    el.innerHTML = (items.length ? shelf(items, `Saved · ${items.length}`, true) : '') + (quizItems.length ? shelf(quizItems, 'From your quiz') : '');
  }
  document.addEventListener('fn:wish', () => { if (document.body.dataset.page === 'studio' && !$('#st-wardrobe').hidden) wardrobe(); });
})();
