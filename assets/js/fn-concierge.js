/* FRAGRANCES NOTWANE — Notwane Concierge (demo mode: rule-based over the real catalogue, WhatsApp hand-off)
   Never invents stock, prices, notes or longevity: every answer is read from FN_CATALOGUE. */
(function () {
  'use strict';
  const FN = window.FN; if (!FN || !FN.products) return;
  const $ = FN.$, $$ = FN.$$, esc = FN.esc;
  const reduce = () => document.documentElement.classList.contains('reduce');
  const SS = { get(k, d) { try { return JSON.parse(sessionStorage.getItem('fn-' + k)) || d; } catch (e) { return d; } }, set(k, v) { try { sessionStorage.setItem('fn-' + k, JSON.stringify(v)); } catch (e) { /* blocked */ } } };
  const WELCOME = 'Welcome to Fragrances Notwane. Tell me what you love — a scent, a mood or a memory — and I’ll find your signature.';
  const CHIPS = ['Find my signature scent', 'A gift for someone', 'Similar to a perfume I love', 'Long-lasting picks', 'Layering ideas', 'Track my order', 'Visit the boutique'];

  let el, log, input, open = false, lastFocus = null;
  let ctx = SS.get('cg-ctx', { flow: null, g: null, fam: null, budget: null, recos: [], asked: [] });
  const saveCtx = () => SS.set('cg-ctx', ctx);

  /* ---------- UI ---------- */
  function build() {
    el = document.createElement('div');
    el.className = 'cg'; el.id = 'concierge'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'false'); el.setAttribute('aria-labelledby', 'cg-t'); el.hidden = true;
    el.innerHTML = `<div class="cg-in frost">
      <div class="cg-h"><span class="cg-av" aria-hidden="true"><img src="https://fragrancesnotwane.com/wp-content/uploads/2026/10/FN-Logo-Circle.webp" alt=""></span><div><b id="cg-t">Notwane Concierge</b><small><i class="cg-dot"></i>Here to help you choose</small></div>
        <button class="icon-btn" type="button" data-cg-reset aria-label="Start a new conversation" title="New conversation"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4"/></svg></button>
        <button class="icon-btn" type="button" data-cg-close aria-label="Close the concierge"><svg><use href="#i-close"/></svg></button></div>
      <div class="cg-log" id="cg-log" role="log" aria-live="polite" aria-relevant="additions"></div>
      <form class="cg-f" id="cg-f"><label class="sr" for="cg-in">Message the concierge</label><input id="cg-in" autocomplete="off" placeholder="A scent, a mood, a memory…" maxlength="300"><button type="button" class="cg-mic" data-cg-mic aria-label="Speak your message" aria-pressed="false" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg></button><button type="submit" class="cg-send" aria-label="Send"><svg><use href="#i-arrow"/></svg></button></form>
      <div class="cg-foot"><a class="cg-wa" href="https://wa.me/${FN.cfg.wa}" target="_blank" rel="noopener" data-cg-wa><svg aria-hidden="true"><use href="#i-wa"/></svg>Chat with a person on WhatsApp</a></div>
    </div>`;
    document.body.appendChild(el);
    log = $('#cg-log', el); input = $('#cg-in', el);
    $('#cg-f', el).addEventListener('submit', e => { e.preventDefault(); const v = input.value.trim(); if (!v) return; input.value = ''; user(v); });
    el.addEventListener('click', e => {
      const c = e.target.closest('[data-chip]'); if (c) { user(c.dataset.chip); return; }
      if (e.target.closest('[data-cg-close]')) close();
      if (e.target.closest('[data-cg-reset]')) { SS.set('cg-log', []); ctx = { flow: null, g: null, fam: null, budget: null, recos: [], asked: [] }; saveCtx(); log.innerHTML = ''; greet(); }
      const wa = e.target.closest('[data-cg-wa]'); if (wa) wa.href = waLink();
    });
    el.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
    // Voice input (speech to text, where the browser supports it)
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition, mic = $('[data-cg-mic]', el);
    if (SR && mic) {
      mic.hidden = false;
      let rec = null;
      const stop = () => { mic.classList.remove('on'); mic.setAttribute('aria-pressed', 'false'); mic.setAttribute('aria-label', 'Speak your message'); };
      mic.addEventListener('click', () => {
        if (rec) { rec.stop(); return; }
        rec = new SR(); rec.lang = 'en-GB'; rec.interimResults = true; rec.maxAlternatives = 1;
        mic.classList.add('on'); mic.setAttribute('aria-pressed', 'true'); mic.setAttribute('aria-label', 'Stop listening');
        input.placeholder = 'Listening…';
        rec.onresult = ev => { const r = ev.results[ev.results.length - 1]; input.value = Array.from(ev.results).map(x => x[0].transcript).join(''); if (r.isFinal) { const v = input.value.trim(); if (v) { input.value = ''; user(v); } } };
        rec.onerror = ev => { if (ev.error === 'not-allowed') FN.toast('Allow microphone access to speak to the Concierge'); };
        rec.onend = () => { rec = null; stop(); input.placeholder = 'A scent, a mood, a memory…'; };
        try { rec.start(); } catch (err) { rec = null; stop(); }
      });
    }
    // restore history
    const hist = SS.get('cg-log', []);
    if (hist.length) hist.forEach(m => paint(m.who, m.html, true)); else greet();
  }
  function greet() { bot(esc(WELCOME), CHIPS); }
  function paint(who, html, restoring) {
    const d = document.createElement('div'); d.className = 'cg-m ' + who; d.innerHTML = html; log.appendChild(d);
    if (!restoring && !reduce()) d.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.22,.8,.2,1)' });
    log.scrollTop = log.scrollHeight;
  }
  function store(who, html) { const h = SS.get('cg-log', []); h.push({ who, html }); SS.set('cg-log', h.slice(-40)); }
  function bot(text, chips, extra = '') {
    const html = `<p>${text}</p>${extra}${chips && chips.length ? `<div class="cg-chips">${chips.map(c => `<button type="button" class="chip" data-chip="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}`;
    // typing indicator
    const t = document.createElement('div'); t.className = 'cg-m bot typing'; t.innerHTML = '<span></span><span></span><span></span>'; t.setAttribute('aria-hidden', 'true'); log.appendChild(t); log.scrollTop = log.scrollHeight;
    setTimeout(() => { t.remove(); paint('bot', html); store('bot', html); }, reduce() ? 0 : 420 + Math.min(600, text.length * 4));
  }
  function user(text) { const html = `<p>${esc(text)}</p>`; paint('me', html); store('me', html); ctx.asked.push(text); ctx.asked = ctx.asked.slice(-8); saveCtx(); setTimeout(() => respond(text), 60); }
  const card = p => `<a class="cg-p" href="${FN.url(p)}"><img src="${FN.img(p, 120)}" alt="" loading="lazy"><span><small>${esc(p.b)}</small><b>${esc(p.n)}</b><small>${esc(FN.meta(p))}${p.f ? ' · ' + FN.families[p.f].name : ''}</small><em>${FN.money(p.p)}${p.k ? '' : ' · out of stock'}</em></span></a>`;
  const cards = (ps, note) => `<div class="cg-ps">${ps.map(p => `<div class="cg-pw">${card(p)}<div class="cg-pa">${p.k ? `<button type="button" class="btn sm" data-add="${p.id}">Add to bag</button>` : `<button type="button" class="btn sm" data-notify="${p.id}">Notify me</button>`}${p.nt ? `<span class="cg-notes">${esc(p.nt[0].concat(p.nt[1]).slice(0, 4).join(' · '))}</span>` : ''}</div></div>`).join('')}</div>${note ? `<p class="cg-note">${note}</p>` : ''}`;

  /* ---------- Understanding ---------- */
  const FAM_WORDS = {
    floral: /\b(flor\w*|flowers?|rose|roses|jasmine|tuberose|peony|iris|lily|orange blossom|neroli|gardenia|violet|powdery)\b/,
    fresh: /\b(fresh|citrus|clean|lemon|bergamot|green|zesty|light|crisp|mandarin|grapefruit|laundry|soapy|tea)\b/,
    aquatic: /\b(aquatic|ocean|sea|marine|beach|water|salty|salt|breeze)\b/,
    woody: /\b(wood\w*|oud|sandalwood|cedar|vetiver|smoky|smoke|earthy|patchouli|forest)\b/,
    amber: /\b(amber|oriental|incense|saffron|warm|resin\w*|balsam|mysterious|sensual|exotic)\b/,
    gourmand: /\b(vanilla|sweet|caramel|chocolate|coffee|gourmand|honey|praline|sugar|edible|tonka|dessert|cosy|cozy)\b/,
    leather: /\b(leather|suede|tobacco)\b/,
    spicy: /\b(spic\w*|pepper|cardamom|cinnamon|ginger|clove)\b/,
  };
  const MOOD = [[/\b(romantic|date|love|wedding|valentine)\b/, ['floral', 'gourmand', 'amber']], [/\b(office|work|everyday|daily|day ?time|meeting)\b/, ['fresh', 'woody', 'aquatic']], [/\b(night|evening|party|club|going out)\b/, ['amber', 'gourmand', 'woody', 'leather']], [/\b(summer|hot|heat|gym|sport\w*)\b/, ['fresh', 'aquatic']], [/\b(winter|cold|cool)\b/, ['amber', 'woody', 'gourmand', 'spicy']], [/\b(bold|confident|powerful|strong|beast)\b/, ['woody', 'amber', 'leather', 'spicy']], [/\b(elegant|classy|sophisticated|luxur\w*)\b/, ['floral', 'woody', 'amber']]];
  function gender(t) {
    if (/\b(unisex|either|both|anyone|shared)\b/.test(t)) return 'u';
    if (/\b(her|she|women|woman|womens|ladies|lady|wife|girlfriend|mum|mom|mother|sister|daughter|female|feminine|girl|fiancee)\b/.test(t)) return 'f';
    if (/\b(him|he|men|man|mens|gentleman|gentlemen|husband|boyfriend|dad|father|brother|son|male|masculine|guy|boy|fiance)\b/.test(t)) return 'm';
    return null;
  }
  function budget(t) {
    let m = t.match(/(?:under|below|less than|max(?:imum)?|up to|within|budget(?: of| is)?|around|about)\s*(?:p|bwp|pula)?\s*([\d][\d,\s]*k?)/);
    if (!m) m = t.match(/\b(?:p|bwp)\s?([\d][\d,]*k?)\b/) || t.match(/\b([\d][\d,]*)\s*(?:pula|bwp)\b/);
    if (m) { let v = m[1].replace(/[\s,]/g, ''); v = /k$/.test(v) ? parseFloat(v) * 1000 : +v; if (v >= 100) return v; }
    if (/\b(cheap|affordable|budget|inexpensive)\b/.test(t)) return 1000;
    return null;
  }
  function families(t) {
    const out = new Set(); Object.entries(FAM_WORDS).forEach(([k, re]) => { if (re.test(t)) out.add(k); });
    if (!out.size) MOOD.forEach(([re, fs]) => { if (re.test(t)) fs.forEach(f => out.add(f)); });
    return [...out];
  }
  const NOTE_SET = (() => { const s = new Set(); FN.products.forEach(p => FN.allNotes(p).forEach(n => s.add(n.toLowerCase()))); return [...s].filter(n => n.length > 3); })();
  const notesIn = t => NOTE_SET.filter(n => new RegExp('\\b' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(t));
  const STOP = new Set(['the', 'and', 'for', 'eau', 'de', 'parfum', 'toilette', 'edp', 'edt', 'gift', 'set', 'ml', 'pour', 'homme', 'femme', 'intense', 'elixir', 'extrait']);
  const FAMW = /^(vanilla|rose|oud|amber|musk|citrus|floral|woody|fresh|aqua|ocean|leather|spice|spicy|sweet|wood|flower|flowers)$/;
  function findProduct(t) {
    let best = null, bs = 0;
    const lines = new Map(); FN.products.forEach(p => { const k = (p.b + '|' + p.n).toLowerCase(); if (!lines.has(k) || (p.k && !lines.get(k).k)) lines.set(k, p); });
    lines.forEach(p => {
      if (p.x) return;
      const nameT = p.n.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 1 && !STOP.has(w));
      if (!nameT.length) return;
      const bw = new Set(p.b.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/));
      const own = nameT.filter(w => !bw.has(w));
      if (own.length) nameT.splice(0, nameT.length, ...own);
      const hitW = nameT.filter(w => new RegExp('\\b' + w + '\\b').test(t));
      const hit = hitW.length;
      if (!hit) return;
      if (hitW.every(w => NOTE_SET.includes(w) || FAMW.test(w)) && !t.includes(p.b.toLowerCase())) return;
      const brandHit = t.includes(p.b.toLowerCase()) || p.b.toLowerCase().split(' ').some(w => w.length > 3 && t.includes(w));
      let s = hit / nameT.length * 10 + (brandHit ? 4 : 0) + (hit === nameT.length ? 3 : 0) + (p.k ? .5 : 0) + (p.pop ? .3 : 0);
      if (hit === nameT.length && nameT.join(' ').length >= 4) s += 2;
      if (!own.length) s -= 6;
      if (s > bs) { bs = s; best = p; }
    });
    return bs >= 10 ? best : null;
  }
  function findBrand(t) { return FN.brands.slice().sort((a, b) => b.n.length - a.n.length).find(b => t.includes(b.n.toLowerCase()) || (b.n.length > 4 && t.includes(b.n.toLowerCase().split(' ')[0]) && b.n.split(' ')[0].length > 4)); }

  function recommend({ g, fams = [], notes = [], bud, conc, gift, n = 3, exclude = [] }) {
    const ex = new Set(exclude);
    let a = FN.products.filter(p => p.k && p.i && !ex.has(p.id) && (gift ? true : !p.x) && (!g || g === 'u' ? (g === 'u' ? p.g === 'u' : true) : (p.g === g || p.g === 'u')) && (!bud || p.p <= bud) && (!conc || conc.includes(p.c)));
    a = a.map(p => {
      const pn = FN.allNotes(p).map(x => x.toLowerCase());
      const nh = notes.filter(x => pn.includes(x)).length;
      let s = nh * 4 + (fams.includes(p.f) ? 5 - fams.indexOf(p.f) * .5 : 0) + (p.nt ? 1.2 : 0) + (p.pop ? Math.max(0, 3 - p.pop / 20) : 0) + (p.g === g ? .5 : 0);
      if ((fams.length || notes.length) && !nh && !fams.includes(p.f)) s -= 10;
      return { p, s };
    }).filter(o => o.s > -5).sort((x, y) => y.s - x.s);
    const seen = new Set(); return a.filter(o => { const k = o.p.b + o.p.n; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, n).map(o => o.p);
  }

  /* ---------- Responses ---------- */
  function respond(raw) {
    const t = ' ' + raw.toLowerCase().replace(/[’']/g, "'") + ' ';
    const g = gender(t), bud = budget(t), fams = families(t), notes = notesIn(t);
    if (g) ctx.g = g; if (bud) ctx.budget = bud; if (fams.length) ctx.fam = fams;
    saveCtx();

    // Flows waiting for an answer
    if (ctx.flow === 'gift-who' && (g || /\b(friend|colleague|boss|someone)\b/.test(t))) { ctx.g = g || 'u'; ctx.flow = 'gift-budget'; saveCtx(); return bot('Lovely. What would you like to spend?', ['Under P1,000', 'Under P2,000', 'Under P4,000', 'No limit']); }
    if (ctx.flow === 'gift-budget' && (bud || /no limit|any|doesn't matter/.test(t))) { ctx.budget = bud || null; ctx.flow = 'gift-style'; saveCtx(); return bot('And what do they usually wear, or what are they like?', ['Fresh and clean', 'Florals', 'Sweet and cosy', 'Woody and bold', 'I’m not sure']); }
    if (ctx.flow === 'gift-style') { ctx.flow = null; const f = /not sure|no idea|don't know/.test(t) ? [] : (fams.length ? fams : ctx.fam || []); saveCtx(); return giftRecos(f); }
    if (ctx.flow === 'sig-who' && (g || /either|both|anyone|any/.test(t))) { ctx.g = g || 'u'; ctx.flow = 'sig-fam'; saveCtx(); return bot('Which of these feels most like you?', ['Fresh and citrus', 'Floral', 'Sweet vanilla', 'Woody and oud', 'Warm amber', 'Ocean breeze']); }
    if (ctx.flow === 'sig-fam' && (fams.length || notes.length)) { ctx.flow = 'sig-bud'; ctx.fam = fams; ctx.notes = notes; saveCtx(); return bot('Good choice. Any budget in mind?', ['Under P1,000', 'Under P2,000', 'Under P4,000', 'No limit']); }
    if (ctx.flow === 'sig-bud' && (bud || /no limit|any|doesn't matter/.test(t))) { ctx.flow = null; ctx.budget = bud || null; saveCtx(); return showRecos({ g: ctx.g, fams: ctx.fam || [], notes: ctx.notes || [], bud: ctx.budget }, 'your signature'); }
    if (ctx.flow === 'similar' && !/^(track|visit|gift)/.test(t.trim())) { ctx.flow = null; saveCtx(); const p = findProduct(t); return p ? similarTo(p) : bot('I couldn’t find that one in our catalogue. Could you give me the brand and name, for example “Dior Sauvage” or “Chanel Coco Mademoiselle”?', ['Show bestsellers']) || (ctx.flow = 'similar', saveCtx()); }

    // Intents
    if (/\b(hi|hello|hey|dumela|good (morning|afternoon|evening))\b/.test(t) && t.trim().split(/\s+/).length <= 3) return bot('Dumela! How can I help today?', CHIPS);
    if (/\b(thank|thanks|ke a leboga)\b/.test(t) && t.length < 30) return bot('My pleasure. Is there anything else I can find for you?', ['Find my signature scent', 'Visit the boutique']);
    if (/\b(whats?app|human|person|staff|call|speak|talk to)\b/.test(t)) return handoff();
    if (/\b(track|where is my|order status|my order|delivery status|parcel)\b/.test(t)) return track(t);
    if (/\b(visit|boutique|store|shop location|where are you|address|hours|open(ing)?|fields mall|directions|consult\w*|appointment|book)\b/.test(t) && !/\b(shop all|store\.html)\b/.test(t)) return boutique(t);
    if (/\b(deliver\w*|shipping|courier|collect\w*)\b/.test(t)) return bot('We deliver to physical addresses across Botswana, Monday to Friday. Major towns usually take 2–5 working days and outlying areas about 10. Orders over P2,500 deliver free, and collection from the boutique at The Fields Mall is always free.', ['Track my order', 'Visit the boutique'], `<p class="cg-note">Exact delivery fees are being confirmed by the boutique.</p>`);
    if (/\b(return|refund|exchange)\b/.test(t)) return bot('Unopened, sealed products can be returned within 7 days with proof of purchase. For hygiene reasons opened fragrances can’t be returned, so do try in the boutique first.', [], '<p class="cg-note"><a href="returns.html">Read the returns policy</a></p>');
    if (/\b(pay|payment|card|eft|orange money|myzaka)\b/.test(t)) return bot('Online card payments (Visa and Mastercard) go through FNB’s secure page. EFT, Orange Money and MyZaka are shown in this demo and are being confirmed by the boutique.', []);
    if (/\b(authentic\w*|fakes?|original|genuine|dupes?|replicas?|clones?|copies|copy|inspired)\b/.test(t)) return bot('We sell authentic fragrances only, never copies, clones or “inspired by” dupes. If you love a scent, I can find authentic alternatives in a similar style.', ['Similar to a perfume I love']);
    if (/\b(edt|edp|eau de|concentration|parfum vs|difference between|extrait|elixir)\b/.test(t) && !findProduct(t)) return bot('It’s about the strength. <b>Eau de Toilette</b> is lighter and brighter. <b>Eau de Parfum</b> has more perfume oil and is richer. <b>Parfum</b>, <b>Extrait</b> and <b>Elixir</b> are the most concentrated. How long any perfume lasts also depends on your skin and the weather.', ['Long-lasting picks', 'Find my signature scent']);
    if (/\b(quiz|questions)\b/.test(t)) return bot('The quiz takes six questions and matches you with three bottles in stock.', [], '<p><a class="btn sm solid" href="quiz.html">Take the quiz</a></p>');
    if (/\b(wrap|wrapping|gift box)\b/.test(t)) return bot('Tick “This is a gift” at checkout and we’ll wrap it for you. Ask us on WhatsApp if you have a special request.');
    if (/\b(layer\w*|combine|mix|pair\w*)\b/.test(t)) return layering(t);
    if (/\b(long[- ]?lasting|last(s)? long|longevity|all day|beast mode|projection|strong)\b/.test(t)) return longLasting(g || ctx.g, bud || ctx.budget);
    if (/\b(similar|like|alternative|dupe for|reminds|smells like)\b/.test(t)) { const p = findProduct(t); if (p) return similarTo(p); ctx.flow = 'similar'; saveCtx(); return bot('Which perfume do you love? Tell me the brand and name and I’ll find authentic scents in the same style.', []); }
    if (/\b(gift|present|birthday|anniversary|christmas|for my)\b/.test(t)) {
      if (g && (bud || fams.length)) return giftRecos(fams);
      ctx.flow = g ? 'gift-budget' : 'gift-who'; if (g) ctx.g = g; saveCtx();
      return g ? bot('Lovely. What would you like to spend?', ['Under P1,000', 'Under P2,000', 'Under P4,000', 'No limit']) : bot('A gift, wonderful. Who is it for?', ['For her', 'For him', 'For anyone']);
    }
    if (/\b(signature|find me|recommend|suggest|what should|help me choose|new perfume)\b/.test(t) && !fams.length && !notes.length) { ctx.flow = 'sig-who'; saveCtx(); return bot('Let’s find it. Is this for you, and do you lean feminine, masculine or either?', ['Feminine', 'Masculine', 'Either']); }
    if (/\b(bestsell\w*|popular|best|top)\b/.test(t)) return showRecos({ g: g || ctx.g, bud }, 'our bestsellers', true);
    if (/\b(new|latest|arrivals?)\b/.test(t)) { const ps = FN.pick(p => !p.x && (!g || p.g === g || p.g === 'u'), 3, 'new'); return bot('Here are some of our newest arrivals.', ['Find my signature scent'], cards(ps) + '<p><a class="link-u" href="new.html">All new arrivals</a></p>'); }
    if (/\b(sale|discount|deal|offer|special)\b/.test(t)) { const ps = FN.products.filter(p => p.r && p.k && (!g || p.g === g || p.g === 'u')).sort((a, b) => (b.r - b.p) - (a.r - a.p)).slice(0, 3); return ps.length ? bot('These are on sale right now.', [], cards(ps) + '<p><a class="link-u" href="sale.html">See the full sale</a></p>') : bot('There’s no sale running right now.', []); }

    // Product / brand questions
    const p = findProduct(t);
    if (p) return productInfo(p, t);
    const b = findBrand(t);
    if (b) { const ps = recommend({ g: g || null, fams, notes, bud }).filter(x => x.b === b.n); const list = ps.length ? ps : FN.pick(x => x.b === b.n, 3, 'pop'); return bot(`We carry ${b.c} ${b.c === 1 ? 'fragrance' : 'fragrances'} from ${esc(b.n)}. A few favourites:`, [], cards(list) + `<p><a class="link-u" href="${FN.brandUrl(b.n)}">All ${esc(b.n)}</a></p>`); }

    // Descriptive request: notes, families, moods
    if (fams.length || notes.length || g || bud) return showRecos({ g: g || ctx.g, fams: fams.length ? fams : (ctx.fam || []), notes, bud: bud || ctx.budget }, 'you');

    return bot('I want to get this right. Tell me a note you love (vanilla, oud, rose, citrus…), a mood, a perfume you already wear, or your budget. Or choose below.', CHIPS);
  }

  function showRecos(q, who, pop) {
    const ps = pop ? FN.pick(p => !p.x && (!q.g || q.g === 'u' || p.g === q.g || p.g === 'u') && (!q.bud || p.p <= q.bud), 3, 'pop') : recommend(q);
    if (!ps.length) return bot('Nothing in stock matches all of that right now. Shall I widen the search?', ['Show bestsellers', 'Continue on WhatsApp']);
    ctx.recos = ps.map(p => p.id); saveCtx();
    const bits = [q.fams && q.fams.length ? q.fams.slice(0, 2).map(f => FN.families[f].name.toLowerCase()).join(' and ') : '', q.notes && q.notes.length ? 'with ' + q.notes.slice(0, 3).join(', ') : '', q.bud ? 'under ' + FN.money(q.bud) : '', q.g === 'f' ? 'for her' : q.g === 'm' ? 'for him' : q.g === 'u' ? 'unisex' : ''].filter(Boolean).join(' · ');
    return bot(`For ${who}${bits ? ` (${esc(bits)})` : ''}, I’d start with these, all in stock:`, ['Show me more', 'Layering ideas', 'Continue on WhatsApp'], cards(ps, 'Chosen from our live catalogue by family, notes and popularity.'));
  }
  function giftRecos(fams) {
    const ps = recommend({ g: ctx.g === 'u' ? null : ctx.g, fams, bud: ctx.budget, gift: true, n: 3 });
    const sets = FN.products.filter(p => p.x && p.k && (!ctx.g || ctx.g === 'u' || p.g === ctx.g) && (!ctx.budget || p.p <= ctx.budget)).sort((a, b) => (a.pop || 999) - (b.pop || 999)).slice(0, 1);
    const all = ps.concat(sets.filter(s => !ps.includes(s))).slice(0, 4);
    if (!all.length) return bot('I couldn’t find an in-stock match for that budget. Shall I widen it?', ['No limit', 'Continue on WhatsApp']);
    ctx.recos = all.map(p => p.id); saveCtx();
    return bot('Here are gift ideas from our shelves:', ['Show me more', 'Continue on WhatsApp'], cards(all));
  }
  function similarTo(p) {
    const sim = FN.similar(p, 3);
    if (!p.f || !sim.length) return bot(`We have <a href="${FN.url(p)}">${esc(p.b)} ${esc(p.n)}</a>${p.k ? ' in stock at ' + FN.money(p.p) : ', currently out of stock'}. I don’t have enough note information to match it reliably yet. The boutique can suggest alternatives on WhatsApp.`, ['Continue on WhatsApp'], cards([p]));
    ctx.recos = sim.map(x => x.id); saveCtx();
    const shared = p.nt ? '' : ' (matched by fragrance family)';
    return bot(`If you love <b>${esc(p.b)} ${esc(p.n)}</b>, a ${esc(FN.families[p.f].name.toLowerCase())} scent, you may also like${shared}:`, ['Layering ideas', 'Continue on WhatsApp'], cards(sim, 'Authentic alternatives in a similar style. Always try on skin.'));
  }
  function productInfo(p, t) {
    const vs = FN.variants(p).filter(v => v.k);
    const sizes = vs.length > 1 ? ` Available sizes: ${vs.map(v => (v.z ? v.z + ' ml' : 'one size') + ' ' + FN.money(v.p)).join(', ')}.` : '';
    const notes = p.nt ? ` Top: ${p.nt[0].join(', ')}. Heart: ${p.nt[1].join(', ')}. Base: ${p.nt[2].join(', ')}.` : p.f ? ` It belongs to the ${FN.families[p.f].name.toLowerCase()} family; the boutique is adding its full notes.` : '';
    if (/\b(last|longevity|long)\b/.test(t)) return bot(`I don’t quote longevity hours, because they depend on skin and climate. ${esc(p.n)} is ${p.c ? 'an ' + esc(FN.concName[p.c] || p.c) : 'listed without a concentration'}${/EDP|Parfum|Extrait|Elixir/.test(p.c) ? ', one of the richer concentrations' : ''}.`, ['Long-lasting picks'], cards([p]));
    ctx.recos = [p.id]; saveCtx();
    return bot(`${p.k ? 'Yes, we have' : 'We list'} <b>${esc(p.b)} ${esc(p.n)}</b>${p.z ? ' ' + esc(p.z) + ' ml' : ''}${p.k ? ' in stock at ' + FN.money(p.p) : ', but it’s out of stock right now'}.${esc(sizes)}${esc(notes)}`, p.k ? ['Similar to this', 'Layering ideas'] : ['Similar to this', 'Notify me'], cards([p]) + (p.k ? '' : '<p class="cg-note">Tap “Notify me” and we’ll email you when it’s back.</p>'));
  }
  function longLasting(g, bud) {
    const ps = recommend({ g, bud, conc: ['Parfum', 'Extrait', 'Elixir'], fams: ['amber', 'woody', 'gourmand', 'leather'] });
    const list = ps.length ? ps : recommend({ g, bud, conc: ['EDP'], fams: ['amber', 'woody', 'gourmand'] });
    ctx.recos = list.map(p => p.id); saveCtx();
    return bot('An honest note: no shop can promise hours, because wear depends on skin and climate. Richer concentrations (Parfum, Extrait, Elixir) in warm amber, woody and gourmand families generally stay closest for longest. From our shelves:', ['Concentrations explained', 'Continue on WhatsApp'], cards(list, 'Tip: moisturise first and spray pulse points and clothing.'));
  }
  function layering(t) {
    const named = findProduct(t);
    const rest = t.replace(/\b(layer\w*|ideas?|combine|mix|pair\w*|with|for|the|a|an|what|can|i|my|me|some|give|please|how|to|do|you|it|of|on|and)\b/g, ' ').replace(/[^a-z ]/g, ' ').trim();
    if (!named && rest.length > 2) return bot(`I couldn’t find “${esc(rest)}” in our catalogue, so I can’t suggest a partner for it. Tell me another perfume you own.`, ['Find my signature scent']);
    const p = named || (ctx.recos[0] && FN.byId.get(ctx.recos[0]));
    if (p && p.f) { const l = FN.layerWith(p); if (l) return bot(`Try <b>${esc(p.n)}</b> with <b>${esc(l.b)} ${esc(l.n)}</b>: ${esc(FN.families[p.f].name.toLowerCase())} and ${esc(FN.families[l.f].name.toLowerCase())} are a classic pairing. Apply the richer one first, then the lighter on top.`, [], cards([p, l]) + `<p><a class="btn sm solid" href="studio.html?a=${encodeURIComponent(p.s)}&b=${encodeURIComponent(l.s)}#layering">Open in the Layering Lab</a></p>`); }
    return bot('Layering works best with two scents that share a family or a note: florals with vanilla, citrus with woods, amber with spice. Start with the richer one. Tell me a perfume you own and I’ll suggest a partner.', [], '<p><a class="btn sm solid" href="tips.html#layer">Layering tips</a></p>');
  }
  function track(t) {
    const m = t.match(/fn-?[a-z0-9]{4,8}/i);
    const orders = FN.LS.get('orders', []);
    const o = m ? orders.find(x => x.no.toLowerCase() === m[0].toLowerCase().replace(/^fn(?!-)/, 'fn-')) : orders[0];
    if (o) return bot(`I found order <b>${esc(o.no)}</b> from ${new Date(o.at).toLocaleDateString('en-GB')}, ${FN.money(o.total)}.`, [], `<p><a class="btn sm solid" href="track.html?o=${encodeURIComponent(o.no)}&e=${encodeURIComponent(o.customer.email)}">See its progress</a></p>`);
    return bot('You can track any order with its number and email.', ['Continue on WhatsApp'], '<p><a class="btn sm solid" href="track.html">Track an order</a></p>');
  }
  function boutique(t) {
    if (/\b(consult\w*|appointment|book)\b/.test(t)) return bot('You can book a fragrance consultation at the boutique: we’ll learn what you love and guide you to a shortlist to try on skin.', [], '<p><a class="btn sm solid" href="boutique.html#consult">Book a consultation</a></p>');
    return bot('Visit us at <b>The Fields Mall, CBD, Gaborone</b>. Try anything on the shelves. WhatsApp: +267 75 209 476.', ['Book a consultation', 'Continue on WhatsApp'], `<p class="cg-note">Opening hours are being confirmed by the boutique. <a href="boutique.html">Map and virtual tour</a></p>`);
  }
  function waLink() {
    const recos = (ctx.recos || []).map(id => FN.byId.get(id)).filter(Boolean);
    const lines = ['Hello Fragrances Notwane, I was chatting with the Concierge on your website.'];
    if (ctx.asked.length) lines.push('I asked about: ' + ctx.asked.slice(-3).join(' / '));
    if (recos.length) lines.push('Suggestions: ' + recos.map(p => `${p.b} ${p.n} ${FN.meta(p)} (${FN.money(p.p)})`).join('; '));
    if (ctx.budget) lines.push('Budget: ' + FN.money(ctx.budget));
    return `https://wa.me/${FN.cfg.wa}?text=${encodeURIComponent(lines.join('\n'))}`;
  }
  function handoff() { return bot('Of course. I’ll pass a summary of our chat to the boutique team on WhatsApp so you don’t have to repeat yourself.', [], `<p><a class="btn sm solid" href="${waLink()}" target="_blank" rel="noopener"><svg width="14" height="14" fill="currentColor" aria-hidden="true"><use href="#i-wa"/></svg>Open WhatsApp</a></p>`); }

  // Chip aliases
  const ALIAS = { 'For her': 'gift for her', 'For him': 'gift for him', 'For anyone': 'gift for anyone', 'Feminine': 'for her', 'Masculine': 'for him', 'Either': 'unisex either', 'Show me more': '__more', 'Show bestsellers': 'bestsellers', 'Similar to this': '__similar', 'Notify me': '__notify', 'Book a consultation': 'book consultation', 'Concentrations explained': 'difference between edt edp', 'Continue on WhatsApp': 'whatsapp', 'Sweet vanilla': 'vanilla sweet', 'Woody and oud': 'woody oud', 'Warm amber': 'amber warm', 'Ocean breeze': 'ocean aquatic', 'Fresh and citrus': 'fresh citrus', 'Fresh and clean': 'fresh clean', 'Sweet and cosy': 'sweet cosy', 'Woody and bold': 'woody bold', 'Florals': 'floral', 'Floral': 'floral', 'Find my signature scent': 'find my signature', 'A gift for someone': 'gift', 'Similar to a perfume I love': 'similar', 'Long-lasting picks': 'long-lasting', 'Layering ideas': 'layering', 'Track my order': 'track my order', 'Visit the boutique': 'visit the boutique' };
  const _respond = respond;
  const plain = h => h.replace(/<[^>]+>/g, '');
  const topBrands = () => FN.brands.slice().sort((x, y) => y.c - x.c).slice(0, 4).map(b => b.n);
  const qfAsk = pre => {
    const q = FN.FINDER_Q[ctx.qs], N = FN.FINDER_Q.length, lead = `${pre ? pre + '<br>' : ''}<span class="cg-qn">Question ${ctx.qs + 1} of ${N}</span>${plain(q.q)}`;
    return q.type === 'brand' ? bot(lead + ' Type the brand below, or tap one.', ['No preference', ...topBrands()]) : bot(lead, q.a.map(x => x[1]));
  };
  respond = function (text) {
    if (FN.FINDER_Q && (text === 'Find my signature scent' || /\b(scent finder|find my signature|signature scent|help me choose)\b/i.test(text)) && ctx.flow !== 'qf') { ctx.flow = 'qf'; ctx.qs = 0; ctx.qa = {}; saveCtx(); return qfAsk('Let’s find it together. Four quick questions.'); }
    if (ctx.flow === 'qf' && FN.FINDER_Q) {
      const q = FN.FINDER_Q[ctx.qs], low = text.toLowerCase().trim();
      let ok = false;
      if (q.type === 'brand') {
        if (/^(no preference|none|no|any|anything|not really|doesn'?t matter|skip)$/.test(low)) { delete ctx.qa.brand; ok = true; }
        else { const b = FN.findBrandName(text); if (b) { ctx.qa.brand = b; ok = true; } else return bot(`I couldn’t find “${esc(text)}” on our shelves. Type another brand, or tap No preference.`, ['No preference', ...topBrands()]); }
      } else {
        const hit = q.a.find(x => x[1].toLowerCase() === low) || q.a.find(x => low.length > 2 && x[1].toLowerCase().includes(low)) || (q.k === 'g' && (/\b(men|man|male|him|masculine)\b/.test(low) ? ['m'] : /\b(women|woman|female|her|feminine|ladies)\b/.test(low) ? ['f'] : null));
        if (hit) { ctx.qa[q.k] = hit[0]; ok = true; }
      }
      if (ok) {
        ctx.qs++; saveCtx();
        if (ctx.qs < FN.FINDER_Q.length) return qfAsk();
        ctx.flow = null; const { list, brandMiss } = FN.finderMatch(ctx.qa); ctx.recos = list.map(o => o.p.id); saveCtx();
        if (!list.length) return bot('Nothing in stock matches all of that right now. Shall I widen the search?', ['Show bestsellers', 'Continue on WhatsApp']);
        const lead = brandMiss ? `We don’t have ${esc(ctx.qa.brand)} in that style in stock right now. These are the closest matches:` : 'Here are your three matches, all in stock:';
        return bot(lead, ['Show me more', 'Start the finder again', 'Continue on WhatsApp'], cards(list.map(o => o.p), list.map(o => `${esc(o.p.n)}: ${o.pct}% match`).join(' · ')));
      }
      ctx.flow = null; saveCtx();
    }
    if (text === 'Start the finder again') return respond('Find my signature scent');
    const a = ALIAS[text];
    if (a === '__more') { const ps = recommend({ g: ctx.g, fams: ctx.fam || [], bud: ctx.budget, exclude: ctx.recos, n: 3 }); if (!ps.length) return bot('That’s everything that matches in stock right now.', ['Continue on WhatsApp']); ctx.recos = ctx.recos.concat(ps.map(p => p.id)); saveCtx(); return bot('A few more:', ['Show me more', 'Continue on WhatsApp'], cards(ps)); }
    const last = ctx.recos && ctx.recos.length && FN.byId.get(ctx.recos[ctx.recos.length - 1]);
    if (a === '__similar' && last) return similarTo(FN.byId.get(ctx.recos[0]));
    if (a === '__notify' && last) { FN.openNotify && FN.openNotify(ctx.recos[0]); return; }
    if (a && a.startsWith('gift for')) { ctx.flow = ctx.flow || 'gift-who'; }
    if (a && ['for her', 'for him', 'unisex either'].includes(a) && !ctx.flow) ctx.flow = 'sig-who';
    return _respond(a || text);
  };

  /* ---------- Open / close ---------- */
  function openC(ask) {
    if (!el) build();
    lastFocus = document.activeElement;
    el.hidden = false; requestAnimationFrame(() => el.classList.add('open')); open = true;
    document.body.classList.add('cg-on');
    setTimeout(() => input.focus({ preventScroll: true }), 120);
    if (ask) setTimeout(() => user(ask), 300);
  }
  function close() {
    if (!el) return; el.classList.remove('open'); open = false; document.body.classList.remove('cg-on');
    setTimeout(() => { if (!open) el.hidden = true; }, 500);
    lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
  }
  FN.concierge = { open: openC, close, isOpen: () => open, _test: { respond: t => respond(t), findProduct, recommend, budget, gender, families } };
  // Cmd/Ctrl + J toggles
  document.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j') { e.preventDefault(); open ? close() : openC(); } });
})();
