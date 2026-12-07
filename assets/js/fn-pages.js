/* FRAGRANCES NOTWANE — shared page engines + HOME */
(function () {
  'use strict';
  const FN = window.FN = window.FN || {};
  FN.pages = FN.pages || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = () => document.documentElement.classList.contains('reduce');
  const isMobile = () => matchMedia('(max-width: 760px)').matches;

  FN.worldColor = { floral: '#C26A7E', fresh: '#8E9E2E', aquatic: '#3F8C93', woody: '#7A5532', amber: '#A3501E', gourmand: '#9A6A3E', leather: '#4A2E22', spicy: '#9B3D25' };
  FN.worldLiquid = { floral: 0xE7A9B4, fresh: 0xD8DC7A, aquatic: 0x8CC7CC, woody: 0xB07A45, amber: 0xD58A3E, gourmand: 0xD9A56B, leather: 0x7A4A32, spicy: 0xC25B3A };

  /* Pick showcase products */
  FN.pick = (fn, n = 12, sort = 'pop') => {
    let a = FN.products.filter(p => p.k && p.i && fn(p));
    if (sort === 'pop') a.sort((x, y) => (x.pop || 9999) - (y.pop || 9999) || (y.nt ? 1 : 0) - (x.nt ? 1 : 0));
    else if (sort === 'new') a.sort((x, y) => x.nw - y.nw);
    const seen = new Set(); a = a.filter(p => { const k = p.b + p.n; if (seen.has(k)) return false; seen.add(k); return true; });
    return a.slice(0, n);
  };
  FN.heroFor = fam => FN.pick(p => p.f === fam && p.nt && !p.x, 1)[0] || FN.pick(p => p.f === fam && !p.x, 1)[0];

  /* ---------------- Atmosphere engine (Scent Worlds) ---------------- */
  FN.atmo = function (canvas, world) {
    const ctx = canvas.getContext('2d'); let W = 0, H = 0, dpr = Math.min(devicePixelRatio, 1.6), parts = [], w = world, running = true, t = 0, raf = 0;
    const N = () => isMobile() ? 34 : 70;
    function size() { const r = canvas.getBoundingClientRect(); W = canvas.width = Math.max(1, r.width * dpr); H = canvas.height = Math.max(1, r.height * dpr); }
    function spawn(init) {
      const p = { x: Math.random() * W, y: init ? Math.random() * H : (w === 'floral' || w === 'fresh' ? -40 * dpr : H + 40 * dpr), s: (0.5 + Math.random()) * dpr, r: Math.random() * 6.28, vr: (Math.random() - .5) * .02, vx: (Math.random() - .5) * .4, vy: 0, a: 0.2 + Math.random() * .5, k: Math.random() };
      if (w === 'floral') { p.vy = (0.3 + Math.random() * .6) * dpr; p.size = (8 + Math.random() * 14) * dpr; }
      else if (w === 'fresh') { p.vy = (0.2 + Math.random() * .4) * dpr; p.size = (12 + Math.random() * 26) * dpr; }
      else if (w === 'aquatic') { p.vy = -(0.2 + Math.random() * .6) * dpr; p.size = (2 + Math.random() * 6) * dpr; }
      else if (w === 'woody' || w === 'leather') { p.vy = -(0.15 + Math.random() * .35) * dpr; p.size = (60 + Math.random() * 140) * dpr; p.a = .05 + Math.random() * .08; }
      else if (w === 'amber' || w === 'spicy') { p.vy = -(0.3 + Math.random() * .9) * dpr; p.size = (1.2 + Math.random() * 2.6) * dpr; }
      else { p.vy = -(0.1 + Math.random() * .25) * dpr; p.size = (40 + Math.random() * 120) * dpr; p.a = .05 + Math.random() * .08; }
      return p;
    }
    function reset() { parts = Array.from({ length: N() }, () => spawn(true)); }
    const col = () => FN.worldColor[w] || '#D9928F';
    function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }
    function draw() {
      t += 0.016; ctx.clearRect(0, 0, W, H); const c = col();
      if (w === 'aquatic') { // caustic light lines
        ctx.lineWidth = 1.2 * dpr;
        for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.strokeStyle = rgba('#FFFFFF', .14 + .05 * Math.sin(t + i)); for (let x = 0; x <= W; x += 18 * dpr) { const y = H * (i / 9) + Math.sin(x / (120 * dpr) + t * 1.2 + i) * 22 * dpr + Math.sin(x / (47 * dpr) - t * 1.7 + i * 2) * 9 * dpr; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
      }
      if (w === 'fresh') { // sun flare
        const g = ctx.createRadialGradient(W * .82, H * .15, 0, W * .82, H * .15, W * .5); g.addColorStop(0, 'rgba(255,250,215,.55)'); g.addColorStop(1, 'rgba(255,250,215,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      }
      for (const p of parts) {
        p.x += p.vx + Math.sin(t + p.k * 10) * .3 * dpr; p.y += p.vy; p.r += p.vr;
        if (p.y > H + 80 * dpr || p.y < -200 * dpr || p.x < -200 * dpr || p.x > W + 200 * dpr) Object.assign(p, spawn(false));
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
        if (w === 'floral') { ctx.fillStyle = rgba(c, p.a * .7); ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * .55, 0, 0, 6.28); ctx.fill(); ctx.strokeStyle = rgba('#FFFFFF', p.a * .5); ctx.lineWidth = dpr; ctx.beginPath(); ctx.moveTo(-p.size * .8, 0); ctx.quadraticCurveTo(0, -p.size * .2, p.size * .8, 0); ctx.stroke(); }
        else if (w === 'fresh') { ctx.strokeStyle = rgba(c, p.a); ctx.lineWidth = 1.2 * dpr; ctx.beginPath(); ctx.arc(0, 0, p.size, 0, Math.PI * .9); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, p.size * .8, 0, Math.PI * .9); ctx.stroke(); }
        else if (w === 'aquatic') { ctx.strokeStyle = rgba('#FFFFFF', p.a); ctx.lineWidth = dpr; ctx.beginPath(); ctx.arc(0, 0, p.size, 0, 6.28); ctx.stroke(); }
        else if (w === 'amber' || w === 'spicy') { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size * 5); g.addColorStop(0, rgba('#FFD9A0', p.a)); g.addColorStop(.3, rgba(c, p.a * .5)); g.addColorStop(1, rgba(c, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, p.size * 5, 0, 6.28); ctx.fill(); }
        else { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size); const cc = w === 'woody' ? '#D9A55A' : w === 'leather' ? '#6E4A3A' : '#F2D2A6'; g.addColorStop(0, rgba(cc, p.a)); g.addColorStop(1, rgba(cc, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, p.size, 0, 6.28); ctx.fill(); }
        ctx.restore();
      }
    }
    function loop() { cancelAnimationFrame(raf); if (!running) return; draw(); raf = requestAnimationFrame(loop); }
    size(); reset(); addEventListener('resize', () => { size(); });
    const io = new IntersectionObserver(([e]) => { running = e.isIntersecting && !reduce(); if (running) loop(); }); io.observe(canvas);
    if (reduce()) draw();
    return { set(nw) { if (nw === w) return; w = nw; reset(); if (reduce()) draw(); } };
  };

  /* ---------------- Botanical helpers ---------------- */
  FN.noteChip = n => `<span class="chip" style="min-height:34px"><span style="width:18px;height:18px;display:inline-block">${FN.art(FN.noteArt(n)).replace('draw', '')}</span>${FN.esc(n)}</span>`;

  /* ================= HOME · Night Gallery ================= */
  // Licensed stand-in mood photography (Unsplash). Replace with the client's own shoot.
  const U = (id, w) => `https://images.unsplash.com/photo-${id}?ixlib=rb-4.1.0&auto=format&fit=crop&w=${w}&q=70`;
  FN.mood = {
    stone: '1635789146064-ffa7966c32e3', rock: '1701105040869-40cb9a5bbe6c',
    velvetRed: '1626123675132-f8a75dad8454', velvetGreen: '1624585131222-dd65366b41bd', velvetBrown: '1599568723850-14196ee0f991', satinTeal: '1546951400-ec2a2b43f58c',
    jasmine: '1718255148573-ea8f2a4c425a', smoke: '1777361988778-6e918aaa2e26',
  };
  FN.moodUrl = (k, w = 1600) => FN.mood[k] ? U(FN.mood[k], w) : '';
  FN.spotColor = { floral: ['#3E1320', '#9A4258'], fresh: ['#222B0C', '#6A7A22'], aquatic: ['#0B2A2E', '#2C6F77'], woody: ['#22160E', '#6B4A2E'], amber: ['#341405', '#9A4A1A'], gourmand: ['#2E1C10', '#8A5E35'], leather: ['#180F0B', '#4E3124'], spicy: ['#330F07', '#8F3A22'] };

  FN.pages.home = function () {
    const moodBg = () => {
      $$('[data-mood]').forEach(el => { el.style.backgroundImage = `url("${FN.moodUrl(el.dataset.mood, isMobile() ? 1000 : 1800)}")`; el.style.backgroundSize = 'cover'; el.style.backgroundPosition = 'center'; });
      $$('[data-mood-pill]').forEach(el => el.style.setProperty('--img', `url("${FN.moodUrl(el.dataset.moodPill, 400)}")`));
    };
    moodBg();
    const uniq = (list, n) => { const seen = new Set(); return list.filter(p => !seen.has(p.b) && seen.add(p.b)).slice(0, n); };

    /* Showcase hero: one bottle floats in a dark panel, its name set huge behind it.
       Store photos are on white, so each one is cut out in a canvas (flood fill from the edges). */
    const alex = FN.products.find(p => /alexandria ii/i.test(p.n) && p.k && p.i);
    const pool = uniq(FN.pick(p => !p.x && p.k && p.i && p.nt && (p.ni || p.pop) && (!alex || p.b !== alex.b), 60), 12);
    const cut = p => new Promise(res => {
      const im = new Image(); im.crossOrigin = 'anonymous'; im.src = FN.img(p, 800);
      const t = setTimeout(() => res(null), 6000);
      im.onerror = () => { clearTimeout(t); res(null); };
      im.onload = () => {
        clearTimeout(t);
        try {
          const W = im.naturalWidth, H = im.naturalHeight, c = document.createElement('canvas'); c.width = W; c.height = H;
          const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
          const img = x.getImageData(0, 0, W, H), d = img.data, seen = new Uint8Array(W * H), st = [];
          // only near-pure white counts as backdrop; clear glass is often almost as white
          const lim = FN.localImg(p) ? 234 : 244, bg = i => { const o = i * 4, mn = Math.min(d[o], d[o + 1], d[o + 2]); return mn > lim && Math.max(d[o], d[o + 1], d[o + 2]) - mn < 12; };
          for (let i = 0; i < W; i++) st.push(i, (H - 1) * W + i);
          for (let j = 0; j < H; j++) st.push(j * W, j * W + W - 1);
          let bgN = 0;
          while (st.length) { const i = st.pop(); if (seen[i] || !bg(i)) continue; seen[i] = 1; bgN++; const xx = i % W, yy = (i / W) | 0; if (xx > 0) st.push(i - 1); if (xx < W - 1) st.push(i + 1); if (yy > 0) st.push(i - W); if (yy < H - 1) st.push(i + W); }
          const ink = 1 - bgN / (W * H);
          if (ink < .12 || ink > .8) { res(null); return; } // pale photo, or a backdrop that isn't white: skip it
          // keep white glass inside the bottle: a removed pixel comes back when the bottle lies left, right
          // and above it (so the white gap between a bottle and its box stays removed)
          if (!FN.localImg(p)) { const L = new Int32Array(H).fill(W), R = new Int32Array(H).fill(-1), top = new Int32Array(W).fill(H);
          for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) if (!seen[yy * W + xx]) { if (xx < L[yy]) L[yy] = xx; R[yy] = xx; if (yy < top[xx]) top[xx] = yy; }
          for (let yy = 0; yy < H; yy++) for (let xx = L[yy] + 1; xx < R[yy]; xx++) if (top[xx] < yy) seen[yy * W + xx] = 0; } // studio photos supplied by the boutique are clean: skip
          let x0 = W, y0 = H, x1 = 0, y1 = 0;
          for (let i = 0; i < W * H; i++) {
            const o = i * 4;
            if (seen[i]) { d[o + 3] = 0; continue; }
            const xx = i % W, yy = (i / W) | 0;
            // soften the edge: pixels next to removed background fade with their whiteness
            const nb = (xx > 0 && seen[i - 1]) || (xx < W - 1 && seen[i + 1]) || (yy > 0 && seen[i - W]) || (yy < H - 1 && seen[i + W]);
            if (nb) { const w = (d[o] + d[o + 1] + d[o + 2]) / 765; d[o + 3] = Math.round(255 * Math.min(1, (1 - w) * 4 + .35)); }
            if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy;
          }
          x.putImageData(img, 0, 0);
          const bw = x1 - x0 + 1, bh = y1 - y0 + 1, o = document.createElement('canvas'); o.width = bw; o.height = bh;
          o.getContext('2d').drawImage(c, x0, y0, bw, bh, 0, 0, bw, bh);
          o.toBlob(b => res(b ? URL.createObjectURL(b) : null), 'image/png');
        } catch (e) { res(null); }
      };
    });
    const frame = $('#sc-frame');
    let show = null, list = [], cur = 0, timer = 0, busyX = false;
    // every bottle in the banner, whole and visible, as a row of glass tiles
    const strip = () => { const n = $('#sc-next'); if (!n) return; n.innerHTML = `<div class="sc-strip" role="group" aria-label="All featured fragrances">${list.map((o, k) => `<button type="button" class="sc-tile${k === cur ? ' on' : ''}" data-go="${k}" aria-pressed="${k === cur}" aria-label="${FN.esc(o.p.b + ' ' + o.p.n)}"><img src="${FN.img(o.p, 200)}" alt=""></button>`).join('')}</div>`; };
    if (frame) {
      const word = $('#sc-word'), img = $('#sc-img'), link = $('#sc-bottle'), info = $('#sc-info'), next = $('#sc-next'), count = $('#sc-count');
      const short = p => { let n = p.n.replace(/\b(eau de (parfum|toilette|cologne)|parfum|edp|edt|extrait|intense|elixir|absolu|pour (homme|femme)|for (men|women))\b/gi, '').replace(/[^\p{L}\p{N}' ]+/gu, ' ').trim(); const w = n.split(/\s+/).filter(Boolean); n = w.length ? (w.join(' ').length <= 16 ? w.join(' ') : w.slice().sort((a, b) => b.length - a.length)[0]) : ''; return (n || p.b).toUpperCase(); };
      const fit = () => { word.style.fontSize = '100px'; const w = word.scrollWidth || 1, fw = frame.clientWidth, fh = frame.clientHeight; word.style.fontSize = Math.min(100 * fw * .9 / w, fh * .34) + 'px'; };
      addEventListener('resize', () => list.length && fit());
      const tint = p => { const c = FN.spotColor[p.f] || ['#0C181C', '#1F3940']; frame.style.setProperty('--sc-a', c[0]); frame.style.setProperty('--sc-b', c[1]); };
      show = (i, dir = 1) => {
        if (!list.length) return;
        cur = (i + list.length) % list.length; const o = list[cur], p = o.p;
        dir = dir || 1;
        const paint = () => {
          img.src = o.src; img.classList.toggle('raw', !o.cut);
          // same visual size for every bottle: slim bottles a little taller, wide ones shorter
          const fitH = () => { const ar = img.naturalWidth / img.naturalHeight || .7; img.style.setProperty('--bh', (Math.min(78, 60 / Math.pow(ar, .3)) * ({ 'si-100ml-2': .86 }[p.s] || 1)).toFixed(1) + '%'); };
          if (img.complete && img.naturalWidth) fitH(); else img.onload = fitH; link.href = FN.url(p); link.setAttribute('aria-label', `${p.b} ${p.n}: view details`);
          word.textContent = short(p); fit(); tint(p);
          const notes = p.nt ? p.nt[0].concat(p.nt[1]).slice(0, 3) : [];
          info.innerHTML = `<p><b>${FN.esc(p.b)} ${FN.esc(p.n)}</b> <span>– ${FN.esc(FN.meta(p))}${p.f ? ', ' + FN.esc(FN.families[p.f].name.toLowerCase()) : ''}${notes.length ? `, with ${FN.esc(notes.join(', ').toLowerCase())}` : ''}.</span></p>
            <div class="sc-buy">${FN.priceHTML(p)}<button type="button" class="pill sm" data-add="${p.id}">Add to bag</button><a class="pill sm sc-det" href="${FN.url(p)}">Details</a></div>`;
          strip();
          count.textContent = `${String(cur + 1).padStart(2, '0')} / ${String(list.length).padStart(2, '0')}`;
        };
        if (reduce() || !img.src) { paint(); return; }
        if (busyX) return; busyX = true;
        const out = [img, word].map(el => el.animate([{ opacity: 1, transform: getComputedStyle(el).transform }, { opacity: 0, transform: el === img ? `translate(${-40 * dir}px, 10px) rotate(-14deg) scale(.96)` : `translateX(${-60 * dir}px)` }], { duration: 220, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' }));
        out[0].onfinish = () => { paint(); out.forEach(a => a.cancel()); [img, word].forEach(el => el.animate([{ opacity: 0, transform: el === img ? `translate(${40 * dir}px, 20px) rotate(-6deg) scale(.96)` : `translateX(${60 * dir}px)` }, { opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.22,.8,.2,1)' })); busyX = false; };
      };
      const restart = () => { clearInterval(timer); if (!reduce() && list.length > 1) timer = setInterval(() => show(cur + 1), 4000); };
      frame.addEventListener('click', e => { const b = e.target.closest('[data-sc]'); if (b) { show(cur + +b.dataset.sc, +b.dataset.sc); restart(); } const g = e.target.closest('[data-go]'); if (g && +g.dataset.go !== cur) { const k = +g.dataset.go; show(k, k > cur ? 1 : -1); restart(); } });
      frame.addEventListener('pointerenter', () => clearInterval(timer)); frame.addEventListener('pointerleave', restart);
      frame.addEventListener('focusin', () => clearInterval(timer));
      frame.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const d = e.key === 'ArrowRight' ? 1 : -1; show(cur + d, d); } });
      if (!reduce() && FN.fine) frame.addEventListener('pointermove', e => { const r = frame.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5; frame.style.setProperty('--px', dx.toFixed(3)); frame.style.setProperty('--py', dy.toFixed(3)); });
      // first bottle straight away, the rest as their cut-outs finish
      // the banner shows the bottles chosen by the boutique, in this order (clear photos supplied)
      const HERO = ['la-vie-belle-100ml', 'wood-essence-100ml', 'libre-90ml', 'si-100ml-2', 'alexandria-ii-parfum-100ml'];
      const picked = HERO.map(sl => FN.products.find(p => p.s === sl)).filter(p => p && p.k);
      const order = picked.length ? picked : (alex ? [alex] : []).concat(pool);
      const must = new Set(picked);
      (async () => {
        for (const p of order) {
          if (list.length >= 6) break;
          const src = await cut(p);
          if (!src && p !== alex && !must.has(p)) continue;
          list.push({ p, src: src || FN.img(p, 800), cut: !!src });
          if (list.length === 1) { show(0); frame.classList.add('ready'); }
          else { count.textContent = `${String(cur + 1).padStart(2, '0')} / ${String(list.length).padStart(2, '0')}`; strip(); }
          if (list.length === 2) { show(cur); restart(); }
        }
      })();
    }

    /* Live numbers from the catalogue */
    const st = $('#g-stats');
    if (st) {
      const inStock = FN.products.filter(p => p.k).length, niche = FN.products.filter(p => p.k && p.ni).length;
      st.innerHTML = [[FN.brands.length, 'perfume houses'], [inStock, 'fragrances in stock'], [niche, 'niche and exclusive scents']].map(s => `<div class="g-stat"><b data-n="${s[0]}">${reduce() ? s[0].toLocaleString('en-US') : '0'}</b><span>${s[1]}</span></div>`).join('');
      // count up once when the numbers come into view
      if (!reduce() && 'IntersectionObserver' in window) {
        const io = new IntersectionObserver(es => {
          if (!es[0].isIntersecting) return; io.disconnect();
          $$('[data-n]', st).forEach((el, k) => {
            const n = +el.dataset.n, dur = 1600 + k * 250, t0 = performance.now();
            const step = now => { const x = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - x, 4); el.textContent = Math.round(n * e).toLocaleString('en-US'); if (x < 1) requestAnimationFrame(step); };
            requestAnimationFrame(step);
          });
        }, { threshold: .4 });
        io.observe(st);
      } else $$('[data-n]', st).forEach(el => el.textContent = (+el.dataset.n).toLocaleString('en-US'));
    }
    /* Statement: words light up one by one as it scrolls through the screen */
    const stm = $('.g-statement');
    if (stm && !reduce()) {
      const walk = node => [...node.childNodes].forEach(c => {
        if (c.nodeType === 3) { const frag = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) frag.append(w); else { const s = document.createElement('span'); s.className = 'sw-w'; s.textContent = w; frag.append(s); } }); c.replaceWith(frag); }
        else if (c.nodeType === 1 && !c.classList.contains('g-ipill')) walk(c);
      });
      walk(stm);
      const parts = $$('.sw-w, .g-ipill', stm);
      stm.classList.add('sw-on');
      let ticking = false;
      const paint = () => {
        ticking = false;
        const r = stm.getBoundingClientRect(), vh = innerHeight;
        // 0 when the top of the text reaches 85% of the screen, 1 when its bottom passes 45%
        const p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (vh * .3 + r.height)));
        const lit = p * parts.length;
        parts.forEach((el, k) => el.style.setProperty('--lit', Math.min(1, Math.max(0, lit - k)).toFixed(2)));
      };
      addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }, { passive: true });
      addEventListener('resize', paint); paint();
    }

    /* Collection tiles */
    const tiles = [
      { href: 'her.html', t: 'For <em>Her</em>', d: 'Florals, gourmands and luminous ambers.', mood: 'velvetRed', q: p => p.g === 'f' },
      { href: 'him.html', t: 'For <em>Him</em>', d: 'Woods, spice, leather and the sea.', mood: 'velvetBrown', q: p => p.g === 'm' },
      { href: 'unisex.html', t: '<em>Unisex</em>', d: 'Made to be shared.', mood: 'satinTeal', q: p => p.g === 'u' },
      { href: 'niche.html', t: '<em>Niche</em>', d: 'Rare houses, small batches.', mood: 'stone', q: p => p.ni },
      { href: 'store.html?gift=1', t: 'Gift <em>sets</em>', d: 'Ready to give.', mood: 'smoke', q: p => p.x },
    ];
    const tl = $('#g-tiles');
    if (tl) {
      const used = new Set();
      const famLine = q => { const c = {}; FN.products.forEach(p => { if (p.k && p.f && q(p)) c[p.f] = (c[p.f] || 0) + 1; }); return Object.keys(c).sort((a, b) => c[b] - c[a]).slice(0, 3).map(k => FN.families[k].name); };
      const trio = q => { const out = FN.pick(p => q(p) && p.k && !p.x && p.pop && !used.has(p.id), 3); if (out.length < 3) out.push(...FN.pick(p => q(p) && p.k && !p.x && !used.has(p.id) && !out.includes(p), 3 - out.length)); out.forEach(p => used.add(p.id)); return out; };
      const wear = tiles.slice(0, 3), extra = tiles.slice(3);
      tl.innerHTML = `<div class="g-wear">${wear.map(t => {
        const n = FN.products.filter(p => p.k && t.q(p)).length, bottles = trio(t.q), fams = famLine(t.q), label = t.t.replace(/<[^>]+>/g, '');
        return `<a class="g-wcard" href="${t.href}"><span class="g-tile-bg" style="--img:url('${FN.moodUrl(t.mood, 1000)}')" aria-hidden="true"></span>
          <span class="g-wtop"><span class="pill glass g-count">${n.toLocaleString('en-US')} in stock</span></span>
          <span class="g-fan" aria-hidden="true">${bottles.map((p, i) => `<span class="g-fan-b b${i}"><img src="${FN.img(p, 400)}" alt="" loading="lazy"></span>`).join('')}</span>
          <span class="g-wtxt"><h3>${t.t}</h3><p>${t.d}</p>${fams.length ? `<span class="g-fams">${fams.map(f => `<span>${FN.esc(f)}</span>`).join('')}</span>` : ''}
          <span class="g-wgo">Shop ${FN.esc(label)} <svg aria-hidden="true"><use href="#i-arrow"/></svg></span></span></a>`;
      }).join('')}</div>
      <div class="g-wextra">${extra.map(t => {
        const n = FN.products.filter(p => p.k && t.q(p)).length, hero = FN.pick(p => t.q(p) && p.k && !used.has(p.id), 1)[0];
        if (hero) used.add(hero.id);
        return `<a class="g-wstrip" href="${t.href}"><span class="g-tile-bg" style="--img:url('${FN.moodUrl(t.mood, 1000)}')" aria-hidden="true"></span>
          ${hero ? `<span class="g-wthumb" aria-hidden="true"><img src="${FN.img(hero, 200)}" alt="" loading="lazy"></span>` : ''}
          <span class="g-wstxt"><h3>${t.t}</h3><p>${t.d} · ${n.toLocaleString('en-US')} in stock</p></span>
          <span class="pill glass g-tile-arrow" aria-hidden="true"><svg><use href="#i-arrow"/></svg></span></a>`;
      }).join('')}</div>`;
    }

    /* Home shelves: ranked bestsellers, new-in rail, promotions panel */
    const shSeen = new Set();
    const shUniq = list => list.filter(p => { const k = p.b + '|' + p.n; if (shSeen.has(k)) return false; shSeen.add(k); return true; });
    const rankEl = $('#g-rank');
    if (rankEl) {
      const top = shUniq(FN.products.filter(p => p.k && p.pop && !p.x && p.i).sort((x, y) => x.pop - y.pop)).slice(0, 5);
      const e = FN.esc, alt = p => e(p.b + ' ' + p.n);
      const [one, ...rest] = top;
      if (one) rankEl.innerHTML = `<article class="rk-one" data-pid="${one.id}">
          <a class="rk-one-img" href="${FN.url(one)}" data-cursor="Discover"><img src="${FN.img(one, 800)}" alt="${alt(one)}" loading="lazy" width="800" height="800"></a>
          <div class="rk-one-txt"><span class="rk-n" aria-hidden="true">01</span><span class="rk-lab">Our number one</span><span class="brand">${e(one.b)}</span><h3><a href="${FN.url(one)}">${e(one.n)}</a></h3><span class="meta">${e(FN.meta(one))}</span>${FN.priceHTML(one)}<button type="button" class="pill solid sm" data-add="${one.id}">Add to bag</button></div>
        </article>
        <ol class="rk-list" start="2">${rest.map((p, k) => `<li><a href="${FN.url(p)}" data-cursor="Discover"><span class="rk-n sm" aria-hidden="true">${String(k + 2).padStart(2, '0')}</span><span class="rk-th"><img src="${FN.img(p, 300)}" alt="" loading="lazy" width="300" height="300"></span><span class="rk-t"><span class="brand">${e(p.b)}</span><b>${e(p.n)}</b>${FN.priceHTML(p)}</span></a></li>`).join('')}</ol>`;
    }
    const newEl = $('#rail-new');
    if (newEl) { newEl.innerHTML = shUniq(FN.products.filter(p => p.k && p.nw && !p.x).sort((x, y) => x.nw - y.nw)).slice(0, 12).map(p => FN.card(p, { rv: false })).join(''); FN.rail && FN.rail(newEl.closest('[data-rail-wrap]')); }
    const promoEl = $('#g-promo');
    if (promoEl) {
      const all = FN.products.filter(p => p.r && p.k);
      const off = p => Math.round((1 - p.p / p.r) * 100);
      const mx = $('#g-promo-max'); if (mx && all.length) mx.textContent = Math.max(...all.map(off));
      const pick = shUniq(all.filter(p => p.i).sort((x, y) => off(y) - off(x) || (x.pop || 9999) - (y.pop || 9999))).slice(0, 4);
      promoEl.innerHTML = pick.map(p => `<a class="pm-card" href="${FN.url(p)}" data-cursor="Discover"><span class="pm-off">−${off(p)}%</span><span class="pm-img"><img src="${FN.img(p, 400)}" alt="${FN.esc(p.b + ' ' + p.n)}" loading="lazy" width="400" height="400"></span><span class="brand">${FN.esc(p.b)}</span><b>${FN.esc(p.n)}</b>${FN.priceHTML(p)}</a>`).join('');
    }

    /* Scent finder: pick an answer, matches update straight away */
    const gfQ = $('#gf-q');
    if (gfQ && FN.FINDER_Q) {
      const QS = FN.FINDER_Q, N = QS.length;
      const res = $('#gf-res'), prog = $('#gf-prog'), stepEl = $('#gf-step');
      let ans = {}, step = 0;
      const drawRes = done => {
        const { list, brandMiss } = FN.finderMatch(ans), any = Object.keys(ans).length;
        const head = `<span class="gf-k">${done ? 'Your matches' : any ? 'Matching as you choose' : 'Popular right now'}</span>`;
        const miss = brandMiss ? `<p class="gf-note">We don’t have ${FN.esc(ans.brand)} in stock in that style right now, so here are the closest matches from other houses.</p>` : '';
        res.innerHTML = head + miss + `<div class="gf-cards">${list.map((o, k) => `<a class="gf-card" href="${FN.url(o.p)}" style="--d:${k}"><span class="gf-img"><img src="${FN.img(o.p, 400)}" alt="${FN.esc(o.p.b + ' ' + o.p.n)}" loading="lazy" width="400" height="400"></span><span class="gf-t"><span class="brand">${FN.esc(o.p.b)}</span><b>${FN.esc(o.p.n)}</b>${any ? `<span class="gf-pct">${o.pct}% match</span>` : ''}${FN.priceHTML(o.p)}</span></a>`).join('')}</div>` +
          (done ? `<div class="gf-end"><a class="pill sm" href="${ans.brand ? FN.brandUrl(ans.brand) : 'store.html'}">${ans.brand ? 'All ' + FN.esc(ans.brand) : 'Browse the store'}</a><button type="button" class="gf-again" data-gf-reset>Start again</button></div>` : '');
      };
      const drawQ = () => {
        prog.innerHTML = QS.map((q, k) => `<i class="${k < step ? 'on' : k === step ? 'cur' : ''}"></i>`).join('');
        if (step >= N) { stepEl.textContent = 'Done'; gfQ.innerHTML = `<p class="gf-done">Here are your three. Each one is in stock at The Fields Mall.</p>`; drawRes(true); return; }
        const q = QS[step];
        stepEl.textContent = `Question ${step + 1} of ${N}`;
        const body = q.type === 'brand'
          ? `<form class="gf-brand" data-gf-brand><label class="sr-only" for="gf-bi">Brand name</label><input id="gf-bi" list="gf-bl" autocomplete="off" placeholder="Type a brand, e.g. Dior" value="${FN.esc(ans.brand || '')}"><datalist id="gf-bl">${FN.brands.map(b => `<option value="${FN.esc(b.n)}">`).join('')}</datalist><button type="submit" class="pill solid sm">Next</button></form><p class="gf-err" id="gf-err" role="alert"></p><div class="gf-opts"><button type="button" class="gf-opt" data-v="">No preference</button></div>`
          : `<div class="gf-opts" role="radiogroup" aria-label="${q.q.replace(/<[^>]+>/g, '')}">${q.a.map(([v, l]) => `<button type="button" role="radio" aria-checked="${ans[q.k] === v}" class="gf-opt" data-v="${v}">${l}</button>`).join('')}</div>`;
        gfQ.innerHTML = `<p class="gf-qt">${q.q}</p>${body}${step ? '<button type="button" class="gf-back" data-gf-back>Back</button>' : ''}`;
        if (!reduce()) gfQ.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.22,.8,.2,1)' });
        drawRes(false);
      };
      const next = (k, v) => { if (v) ans[k] = v; else delete ans[k]; step++; drawQ(); };
      const box = $('.gf');
      box.addEventListener('click', e => {
        const o = e.target.closest('.gf-opt');
        if (o) { next(QS[step].k, o.dataset.v); return; }
        if (e.target.closest('[data-gf-back]')) { step = Math.max(0, step - 1); delete ans[QS[step].k]; drawQ(); return; }
        if (e.target.closest('[data-gf-reset]')) { ans = {}; step = 0; drawQ(); }
      });
      box.addEventListener('submit', e => {
        if (!e.target.matches('[data-gf-brand]')) return; e.preventDefault();
        const v = $('#gf-bi').value.trim(); if (!v) { next('brand', ''); return; }
        const b = FN.findBrandName(v);
        if (b) next('brand', b); else $('#gf-err').textContent = `We don’t carry “${v}” yet. Try another brand or choose No preference.`;
      });
      drawQ();
    }

    /* Atelier: three bottles for the quiz card */
    const stage = $('#at-stage');
    if (stage) stage.innerHTML = FN.products.filter(p => p.k && p.pop && !p.x && p.i).sort((x, y) => x.pop - y.pop).slice(7, 10).map((p, k) => `<span class="at-b at-b${k + 1}"><img src="${FN.img(p, 400)}" alt="" loading="lazy" width="400" height="400"></span>`).join('');

    /* Tabbed shelves */
    const shelves = {
      best: { q: () => FN.pick(p => p.pop && !p.x, 8), href: 'bestsellers.html', l: 'View all bestsellers' },
      new: { q: () => FN.pick(p => !p.x, 8, 'new'), href: 'new.html', l: 'View all new arrivals' },
      niche: { q: () => FN.pick(p => p.ni && !p.x, 8), href: 'niche.html', l: 'View all niche' },
      sale: { q: () => FN.pick(p => p.r, 8), href: 'sale.html', l: 'View all promotions' },
    };
    const seg = $('#g-seg'), grid = $('#g-grid'), more = $('#g-more'), ind = seg && $('.g-seg-ind', seg);
    const place = b => { if (!ind || !b) return; ind.style.width = b.offsetWidth + 'px'; ind.style.transform = `translateX(${b.offsetLeft}px)`; };
    const tab = (k, focus) => {
      const s = shelves[k]; if (!s) return;
      $$('[role=tab]', seg).forEach(b => { const on = b.dataset.tab === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on) { place(b); grid.setAttribute('aria-labelledby', b.id); if (focus) b.focus(); } });
      let list = s.q(); if (!list.length) list = shelves.best.q();
      grid.innerHTML = list.map(p => FN.card(p, { rv: false })).join('');
      more.href = s.href; more.firstChild.textContent = s.l;
      if (!reduce()) $$('.pcard', grid).forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: i * 45, easing: 'cubic-bezier(.22,.8,.2,1)', fill: 'backwards' }));
    };
    if (seg) {
      seg.addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if (b) tab(b.dataset.tab); });
      seg.addEventListener('keydown', e => {
        const tabs = $$('[role=tab]', seg), i = tabs.indexOf(document.activeElement); if (i < 0) return;
        const j = e.key === 'ArrowRight' ? (i + 1) % tabs.length : e.key === 'ArrowLeft' ? (i - 1 + tabs.length) % tabs.length : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -1;
        if (j > -1) { e.preventDefault(); tab(tabs[j].dataset.tab, true); }
      });
      tab('best');
      addEventListener('resize', () => place($('[aria-selected="true"]', seg)));
      document.fonts && document.fonts.ready.then(() => place($('[aria-selected="true"]', seg)));
    }

    /* Scent spotlight: colour per family, rotating seal */
    const fams = $('#g-fams'), spot = $('#g-spot');
    if (fams && spot) {
      fams.innerHTML = FN.famOrder.map(k => `<button type="button" role="tab" data-fam="${k}" aria-selected="false" tabindex="-1">${FN.families[k].name}</button>`).join('');
      const disc = $('#g-disc'), img = $('#g-spot-img'), card = $('#g-spot-card');
      const setFam = (k, focus) => {
        const fam = FN.families[k], p = FN.heroFor(k), c = FN.spotColor[k];
        spot.style.setProperty('--spot-a', c[0]); spot.style.setProperty('--spot-b', c[1]);
        $$('[data-fam]', fams).forEach(b => { const on = b.dataset.fam === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
        const words = fam.name.split(' '); $('#g-spot-name').innerHTML = words.length > 1 ? `${FN.esc(words.slice(0, -1).join(' '))} <em>${FN.esc(words[words.length - 1])}</em>` : `<em>${FN.esc(fam.name)}</em>`;
        $('#g-spot-line').textContent = fam.desc;
        ['#g-bot1', '#g-bot2', '#g-bot3'].forEach((s, i) => { const el = $(s); if (el) el.innerHTML = FN.art(FN.noteArt(fam.notes[i] || fam.notes[0])); });
        if (!p) { card.innerHTML = ''; return; }
        disc.classList.add('swap');
        setTimeout(() => { img.src = FN.img(p, 900); img.alt = ''; disc.classList.remove('swap'); }, reduce() ? 0 : 260);
        const tiers = p.nt ? `<div class="g-tiers">${['Top', 'Heart', 'Base'].map((t, i) => `<div><b>${t}</b><span>${FN.esc(p.nt[i].slice(0, 4).join(', '))}</span></div>`).join('')}</div>` : '';
        card.innerHTML = `<div class="t"><div><small>${FN.esc(p.b)}</small><h3><a href="${FN.url(p)}">${FN.esc(p.n)}</a></h3></div>${FN.priceHTML(p)}</div>${tiers}
          <div class="row">${p.k ? `<button type="button" class="pill solid sm" data-add="${p.id}">Add to bag</button>` : ''}<a class="pill glass sm" href="family.html?f=${k}">All ${FN.esc(fam.name)}</a></div>`;
        FN.drawIn && FN.drawIn(spot);
      };
      fams.addEventListener('click', e => { const b = e.target.closest('[data-fam]'); if (b) setFam(b.dataset.fam); });
      fams.addEventListener('keydown', e => {
        const bs = $$('[data-fam]', fams), i = bs.indexOf(document.activeElement); if (i < 0) return;
        const j = e.key === 'ArrowRight' ? (i + 1) % bs.length : e.key === 'ArrowLeft' ? (i - 1 + bs.length) % bs.length : -1;
        if (j > -1) { e.preventDefault(); setFam(bs[j].dataset.fam, true); }
      });
      // start on Floral, then move through the families on a loop
      let famCur = 'floral', famTimer = 0, famHold = false, famSeen = false;
      const famNext = () => { const o = FN.famOrder, k = o[(o.indexOf(famCur) + 1) % o.length]; famCur = k; setFam(k); };
      const famRun = () => { clearInterval(famTimer); if (!reduce() && !famHold && famSeen) famTimer = setInterval(famNext, 4500); };
      fams.addEventListener('click', e => { const bt = e.target.closest('[data-fam]'); if (bt) { famCur = bt.dataset.fam; famRun(); } });
      fams.addEventListener('keydown', () => { const on = $('[aria-selected="true"]', fams); if (on) famCur = on.dataset.fam; });
      spot.addEventListener('pointerenter', () => { famHold = true; famRun(); });
      spot.addEventListener('pointerleave', () => { famHold = false; famRun(); });
      spot.addEventListener('focusin', () => { famHold = true; famRun(); });
      spot.addEventListener('focusout', e => { if (!spot.contains(e.relatedTarget)) { famHold = false; famRun(); } });
      if ('IntersectionObserver' in window) new IntersectionObserver(es => { famSeen = es[0].isIntersecting; famRun(); }, { threshold: .25 }).observe(spot);
      else { famSeen = true; famRun(); }
      setFam('floral');
    }

    /* Houses ticker */
    const hs = $('#g-houses');
    if (hs) { const list = FN.brands.slice().sort((a, b) => b.c - a.c).slice(0, 18).map(b => `<a href="${FN.brandUrl(b.n)}">${FN.esc(b.n)}</a>`).join(''); hs.innerHTML = list + list.replace(/<a /g, '<a tabindex="-1" aria-hidden="true" '); }
  };

  function initSpray(alex) {
    const stage = $('#spray'), canvas = $('#spray-canvas'); if (!stage) return;
    const head = $('#head');
    const solid = () => head && head.classList.toggle('solid', scrollY > stage.offsetHeight - innerHeight * 0.6);
    addEventListener('scroll', solid, { passive: true }); solid();
    // notes + product
    const notes = alex && alex.nt ? alex.nt : [['Bergamot'], ['Rose'], ['Oud']];
    $$('#spray-notes .sn').forEach((el, i) => { $('i', el).textContent = notes[i].slice(0, 3).join(' · '); $('.sn-art', el).innerHTML = FN.art(FN.noteArt(notes[i][0])); });
    const link = $('#spray-prod-link'), feat = $('#spray-feature'), fb = $('#spray-fallback');
    if (alex) {
      link.href = FN.url(alex); link.textContent = `${alex.b} ${alex.n}`;
      feat.href = FN.url(alex); feat.innerHTML = `<img src="${FN.img(alex, 200)}" alt=""><span><b>${FN.esc(alex.n)}</b><small>${FN.esc(alex.b)} · ${FN.esc(FN.meta(alex))} · ${FN.money(alex.p)}</small></span>`;
      fb.src = FN.img(alex, 900);
    }
    const copies = { s1: $('.spray-copy.s1'), s2: $('.spray-copy.s2'), s3: $('.spray-copy.s3'), s4: $('.spray-copy.s4') };
    const notesEl = $('#spray-notes');
    const fade = (el, p, a, b, c, d) => { const v = p < a || p > d ? 0 : p < b ? (p - a) / (b - a) : p > c ? 1 - (p - c) / (d - c) : 1; el.style.opacity = v.toFixed(3); el.style.transform = `translateY(${((1 - v) * 24).toFixed(1)}px)`; el.style.visibility = v < .01 ? 'hidden' : 'visible'; };
    const showStatic = () => { document.documentElement.classList.add('no-webgl'); Object.values(copies).forEach(c => { c.style.opacity = 0; c.style.visibility = 'hidden'; }); copies.s4.style.opacity = 1; copies.s4.style.visibility = 'visible'; copies.s4.style.transform = 'none'; };
    if (reduce()) { showStatic(); return; }
    let hero = null;
    const start = () => {
      if (hero || !FN.three) return;
      if (!FN.three.ok) { showStatic(); return; }
      try { hero = FN.three.hero(canvas, { label: { brand: 'Fragrances Notwane', name: 'A World of Luxury', meta: 'Nº 01 · Gaborone' } }); } catch (e) { console.warn('[FN] 3D unavailable', e); showStatic(); return; }
      if (alex && alex.f) hero.setColor('#EFE0BF');
    };
    if (FN.three) start(); else document.addEventListener('fn:three', start, { once: true });
    setTimeout(() => { if (!hero) showStatic(); }, 9000);
    const update = p => {
      if (hero) hero.progress = p;
      fade(copies.s1, p, -1, -1, 0.1, 0.17); fade(copies.s2, p, 0.16, 0.22, 0.3, 0.36); fade(copies.s3, p, 0.38, 0.44, 0.52, 0.58);
      fade(notesEl, p, 0.62, 0.7, 0.8, 0.86); fade(copies.s4, p, 0.86, 0.94, 2, 3);
      if (hero && p > 0.58 && p < 0.9) {
        const pts = hero.tierScreen(); const w = innerWidth; const mob = w < 760;
        $$('#spray-notes .sn').forEach((el, i) => { const side = i === 1 ? -1 : 1; const x = mob ? w / 2 : pts[i].x + side * Math.min(w * .24, 360); const y = mob ? 150 + i * 70 : pts[i].y; el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.flexDirection = !mob && side < 0 ? 'row-reverse' : 'row'; el.style.textAlign = !mob && side < 0 ? 'right' : 'left'; });
        if (!notesEl.dataset.drawn) { notesEl.dataset.drawn = 1; FN.drawIn(notesEl); }
      }
    };
    if (window.ScrollTrigger) ScrollTrigger.create({ trigger: stage, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => update(s.progress) });
    else addEventListener('scroll', () => { const r = stage.getBoundingClientRect(); update(Math.min(1, Math.max(0, -r.top / (stage.offsetHeight - innerHeight)))); }, { passive: true });
    update(0);
  }

  function worldsTeaser() {
    const sec = $('#worlds-teaser'); if (!sec) return;
    const worlds = ['floral', 'fresh', 'aquatic', 'woody', 'gourmand'];
    const tabs = $('#wt-tabs'), stage = $('#wt-stage');
    const atmo = FN.atmo($('#wt-canvas'), 'floral');
    tabs.innerHTML = worlds.map((w, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-w="${w}" id="wt-${w}"><span>${FN.families[w].name.replace('&', '&amp;').replace(/^(\S+)/, '<em>$1</em>')}</span><span class="mono">Nº 0${i + 1}</span></button>`).join('');
    let cur = 'floral', timer;
    function show(w) {
      cur = w; sec.dataset.world = w; atmo.set(w); FN.sound.world(w);
      $$('button', tabs).forEach(b => b.setAttribute('aria-selected', b.dataset.w === w));
      const p = FN.heroFor(w); const fam = FN.families[w];
      if (!p) return;
      stage.innerHTML = `<a class="wt-bottle" href="${FN.url(p)}" data-cursor="Discover"><img src="${FN.img(p, 900)}" alt="${FN.esc(p.b + ' ' + p.n)}"></a>
        <div class="wt-info"><span class="mono" style="color:var(--world-c)">${fam.line}</span><h3 class="h2">${FN.esc(p.n)}</h3><span class="label">${FN.esc(p.b)} · ${FN.esc(FN.meta(p))}</span>
        <div class="note-row">${FN.allNotes(p).slice(0, 6).map(FN.noteChip).join('')}</div>${FN.priceHTML(p)}
        <div class="row"><button class="btn solid" type="button" data-add="${p.id}">Add to bag</button><a class="btn" href="worlds.html#${w}">Enter this world</a></div></div>`;
      if (!reduce()) stage.animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.22,.8,.2,1)' });
    }
    tabs.addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (!b) return; clearInterval(timer); show(b.dataset.w); });
    tabs.addEventListener('keydown', e => { if (!/Arrow(Up|Down|Left|Right)/.test(e.key)) return; e.preventDefault(); const i = worlds.indexOf(cur); const n = worlds[(i + (/Down|Right/.test(e.key) ? 1 : worlds.length - 1)) % worlds.length]; clearInterval(timer); show(n); $('#wt-' + n).focus(); });
    show('floral');
    if (!reduce()) timer = setInterval(() => { const r = sec.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) show(worlds[(worlds.indexOf(cur) + 1) % worlds.length]); }, 7000);
  }

  FN.wheel = wheel;
  function wheel(svgSel = '#wheel', infoSel = '#wheel-info', orbitSel = '#wheel-orbit') {
    const svg = $(svgSel); if (!svg) return;
    const fams = FN.famOrder, n = fams.length, R = 200, r0 = 92;
    const pt = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
    svg.innerHTML = fams.map((k, i) => {
      const a0 = (i / n) * Math.PI * 2 - Math.PI / 2 + 0.012, a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2 - 0.012;
      const [x0, y0] = pt(a0, R), [x1, y1] = pt(a1, R), [x2, y2] = pt(a1, r0), [x3, y3] = pt(a0, r0);
      const am = (a0 + a1) / 2, [tx, ty] = pt(am, (R + r0) / 2); const deg = am * 180 / Math.PI + 90; const flip = deg > 90 && deg < 270;
      return `<g class="seg" data-f="${k}" tabindex="0" role="button" aria-label="${FN.families[k].name}" style="--c:${FN.worldColor[k]}"><path class="arc" d="M${x0},${y0} A${R},${R} 0 0 1 ${x1},${y1} L${x2},${y2} A${r0},${r0} 0 0 0 ${x3},${y3} Z"/><text x="${tx}" y="${ty}" text-anchor="middle" dominant-baseline="middle" transform="rotate(${flip ? deg + 180 : deg} ${tx} ${ty})">${FN.families[k].name}</text></g>`;
    }).join('') + `<circle class="hub" r="${r0 - 8}"/><text class="hub-t" text-anchor="middle" y="-2" id="hub-t">Choose</text><text class="hub-s" text-anchor="middle" y="22">A FAMILY</text>`;
    const info = $(infoSel), orbit = $(orbitSel);
    function pick(k) {
      $$('.seg', svg).forEach(s => { const on = s.dataset.f === k; s.classList.toggle('on', on); $('path', s).style.fill = on ? FN.worldColor[s.dataset.f] + '33' : ''; s.setAttribute('aria-pressed', on); });
      const fam = FN.families[k]; $('#hub-t', svg).textContent = fam.name.split(' ')[0];
      const prods = FN.pick(p => p.f === k && !p.x, 6);
      if (info) info.innerHTML = `<span class="mono" style="color:${FN.worldColor[k]}">${fam.line}</span><h3 class="h3 mt-s">${fam.name}</h3><p class="mt-s">${fam.desc}</p><div class="notes">${fam.notes.map(x => `<span>${x}</span>`).join('')}</div><div class="row"><a class="btn" href="family.html?f=${k}">Explore ${fam.name}</a><span class="mono muted">${FN.products.filter(p => p.f === k && p.k).length} in stock</span></div>`;
      if (orbit) orbit.innerHTML = prods.map((p, i) => { const a = (i / prods.length) * Math.PI * 2 - Math.PI / 2; return `<a href="${FN.url(p)}" style="left:${50 + Math.cos(a) * 48}%;top:${50 + Math.sin(a) * 48}%" aria-label="${FN.esc(p.b + ' ' + p.n)}" data-cursor="Discover"><img src="${FN.img(p, 300)}" alt="" loading="lazy"></a>`; }).join('');
      requestAnimationFrame(() => $$('a', orbit || document.createElement('i')).forEach((a, i) => setTimeout(() => a.classList.add('in'), i * 90)));
    }
    svg.addEventListener('click', e => { const g = e.target.closest('.seg'); g && pick(g.dataset.f); });
    svg.addEventListener('keydown', e => { const g = e.target.closest('.seg'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(g.dataset.f); } });
    if (matchMedia('(hover: hover)').matches) svg.addEventListener('mouseover', e => { const g = e.target.closest('.seg'); if (g && !g.classList.contains('on')) pick(g.dataset.f); });
    pick(FN.wheelStart || 'woody');
  }

  function houses() {
    const track = $('#houses-track'); if (!track) return;
    const list = [['Xerjoff', '#9A6A3E'], ['Creed', '#3F6E5E'], ['Tom Ford', '#84683A'], ['Amouage', '#6B4A7A'], ['Memo Paris', '#3F8C93'], ['Chanel', '#555'], ['Christian Dior', '#7A6A5A'], ['YSL', '#A3501E'], ['Carolina Herrera', '#D9928F'], ['Giorgio Armani', '#4A5A6A']];
    track.innerHTML = list.filter(([b]) => FN.brands.some(x => x.n === b)).map(([b, c]) => {
      const ps = FN.pick(p => p.b === b && !p.x, 3); const all = FN.products.filter(p => p.b === b);
      const nc = {}; all.forEach(p => FN.allNotes(p).forEach(n => nc[n] = (nc[n] || 0) + 1));
      const sig = Object.entries(nc).sort((x, y) => y[1] - x[1]).slice(0, 4).map(x => x[0]);
      return `<article class="house" style="--hc:${c}"><div><span class="mono">${all.length} fragrances</span><h3 class="house-name">${FN.esc(b)}</h3></div>
        <div><div class="house-bottles">${ps.map(p => `<a href="${FN.url(p)}" aria-label="${FN.esc(p.n)}" data-cursor="Discover"><img src="${FN.img(p, 400)}" alt="" loading="lazy"></a>`).join('')}</div>
        <div class="house-foot"><div>${sig.length ? `<span class="mono">Signature notes</span><p class="house-notes">${sig.join(' · ')}</p>` : `<p class="house-notes">${ps.map(p => FN.esc(p.n)).join(' · ')}</p>`}</div><a class="btn sm" href="${FN.brandUrl(b)}">Discover</a></div></div></article>`;
    }).join('');
    if (reduce() || isMobile() || !window.gsap || !window.ScrollTrigger) return;
    const pin = $('.houses-pin');
    const dist = () => Math.max(0, track.scrollWidth - innerWidth + 40);
    gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '#houses', start: 'top top', end: () => '+=' + dist(), pin: pin, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 } });
  }

  /* Touch the fragrance: stirred mist that settles into a bottle */
  function touch() {
    const cv = $('#touch-canvas'); if (!cv) return;
    const ctx = cv.getContext('2d'); const fams = ['floral', 'aquatic', 'woody', 'gourmand', 'fresh'];
    let fam = 'floral', W, H, dpr = Math.min(devicePixelRatio, 1.5), parts = [], targets = [], down = false, settle = 1, px = 0, py = 0, vx = 0, vy = 0, running = false, raf = 0, t = 0;
    const N = isMobile() ? 700 : 1600;
    const ui = $('#touch-fams'); ui.innerHTML = fams.map((f, i) => `<button class="chip" type="button" role="radio" aria-checked="${i === 0}" data-tf="${f}">${FN.families[f].name}</button>`).join('');
    ui.addEventListener('click', e => { const b = e.target.closest('[data-tf]'); if (!b) return; fam = b.dataset.tf; $$('[data-tf]', ui).forEach(x => x.setAttribute('aria-checked', x === b)); settle = 0; setTimeout(() => settle = 1, 300); });
    function bottleTargets() {
      const o = document.createElement('canvas'); o.width = W; o.height = H; const c = o.getContext('2d'); const s = Math.min(W, H) * .0026;
      c.translate(W / 2, H / 2 + 20 * s); c.fillStyle = '#000';
      c.beginPath(); c.roundRect ? c.roundRect(-70 * s, -60 * s, 140 * s, 150 * s, 18 * s) : c.rect(-70 * s, -60 * s, 140 * s, 150 * s); c.fill();
      c.fillRect(-16 * s, -84 * s, 32 * s, 26 * s); c.fillRect(-26 * s, -112 * s, 52 * s, 30 * s);
      const d = c.getImageData(0, 0, W, H).data; const pts = []; const step = Math.max(3, Math.round(Math.sqrt(W * H / N / 1.6)));
      for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (d[(y * W + x) * 4 + 3] > 128) pts.push([x, y]);
      return pts;
    }
    function size() { const r = cv.getBoundingClientRect(); W = cv.width = Math.round(r.width * dpr); H = cv.height = Math.round(r.height * dpr); targets = bottleTargets(); parts = Array.from({ length: N }, (_, i) => { const tg = targets[i % targets.length] || [W / 2, H / 2]; return { x: tg[0], y: tg[1], vx: 0, vy: 0, tx: tg[0], ty: tg[1], s: Math.random() }; }); }
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * dpr, (e.clientY - r.top) * dpr]; };
    cv.addEventListener('pointerdown', e => { down = true; settle = 0; [px, py] = pos(e); cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { const [x, y] = pos(e); vx = x - px; vy = y - py; px = x; py = y; if (!down && e.pointerType === 'mouse') { settle = Math.min(settle, .6); } });
    const up = () => { down = false; settle = 1; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', () => { if (!down) settle = 1; });
    // keyboard alternative
    cv.tabIndex = 0; cv.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); settle = settle ? 0 : 1; parts.forEach(p => { p.vx += (Math.random() - .5) * 30; p.vy += (Math.random() - .5) * 30; }); } });
    function frame() {
      t += .016; const c = FN.worldColor[fam]; const n = parseInt(c.slice(1), 16); const rgb = `${n >> 16 & 255},${n >> 8 & 255},${n & 255}`;
      ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(14,12,12,0.16)'; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (const p of parts) {
        const dx = p.x - px, dy = p.y - py, d2 = dx * dx + dy * dy, R = 120 * dpr;
        if (d2 < R * R && (down || Math.abs(vx) + Math.abs(vy) > 1)) { const f = (1 - Math.sqrt(d2) / R); p.vx += vx * f * .35 + (-dy) * f * .02; p.vy += vy * f * .35 + dx * f * .02; }
        const nx = Math.sin(p.y * .006 + t + p.s * 6) * .25, ny = Math.cos(p.x * .006 - t + p.s * 6) * .25; p.vx += nx; p.vy += ny;
        if (settle) { p.vx += (p.tx - p.x) * .012 * settle; p.vy += (p.ty - p.y) * .012 * settle; }
        p.vx *= .92; p.vy *= .92; p.x += p.vx; p.y += p.vy;
        const sz = (1.2 + p.s * 2.6) * dpr; ctx.fillStyle = `rgba(${rgb},${.25 + p.s * .35})`; ctx.beginPath(); ctx.arc(p.x, p.y, sz, 0, 6.28); ctx.fill();
        if (p.s > .85) { ctx.fillStyle = 'rgba(255,240,230,.25)'; ctx.beginPath(); ctx.arc(p.x, p.y, sz * .6, 0, 6.28); ctx.fill(); }
      }
      vx *= .8; vy *= .8;
    }
    function loop() { cancelAnimationFrame(raf); if (!running) return; frame(); raf = requestAnimationFrame(loop); }
    size(); addEventListener('resize', () => { clearTimeout(cv._t); cv._t = setTimeout(size, 200); });
    if (reduce()) { for (let i = 0; i < 80; i++) frame(); return; }
    new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running) loop(); }).observe(cv);
  }

  FN.organ = organ;
  function organ(sel = '#organ') {
    const el = $(sel); if (!el) return;
    const cols = ['#E8C47A', '#C98A4B', '#D9928F', '#8E9E2E', '#3F8C93', '#7A5532', '#E3A867', '#F2D9B8', '#C26A7E', '#9B3D25'];
    el.innerHTML = [13, 15, 17].map((n, r) => `<div class="organ-row">${Array.from({ length: n }, (_, i) => `<span class="vial" style="--vc:${cols[(i * 3 + r) % cols.length]};--lv:${40 + ((i * 37 + r * 11) % 45)}%"></span>`).join('')}</div>`).join('');
  }
})();
