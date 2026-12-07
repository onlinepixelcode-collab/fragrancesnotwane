// Wraps every src/pages/*.html with the shared head, loader, header, footer and scripts.
// Each page starts with a JSON front-matter comment: <!--{ "title": "...", "desc": "...", ... }-->
// Usage: node tools/build-pages.js
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const header = read('src/partials/header.html');
const footer = read('src/partials/footer.html');
const SITE = 'https://demo.pixelcode.co.za/fragrancesnotwane/';
const OG = 'https://fragrancesnotwane.com/wp-content/uploads/2026/10/FN-Logo-Circle.jpg';
const V = Date.now().toString(36);
// Sharper product photos: drop files in assets/img/products named by the product slug
// (e.g. libre-90ml.png). Transparent PNG/WebP works best. They replace the shop's small photos.
const imgDir = path.join(root, 'assets/img/products');
const localImg = {};
if (fs.existsSync(imgDir)) for (const f of fs.readdirSync(imgDir)) { const m = f.match(/^(.+)\.(png|webp|avif|jpe?g)$/i); if (m) localImg[m[1]] = f; }
const logoDir = path.join(root, 'assets/img/brands');
const brandLogo = {};
if (fs.existsSync(logoDir)) for (const f of fs.readdirSync(logoDir)) { const m = f.match(/^(.+)\.(svg|png|webp)$/i); if (m) brandLogo[m[1].toLowerCase()] = f; }
const localImgTag = `<script>window.FN_LOCAL_IMG=${JSON.stringify(localImg)};window.FN_BRAND_LOGO=${JSON.stringify(brandLogo)};</script>`;

const business = {
  '@context': 'https://schema.org', '@type': 'Store', name: 'Fragrances Notwane',
  description: 'Authentic designer and niche fine fragrances from international luxury houses, in Gaborone, Botswana.',
  url: SITE, image: OG, telephone: '+267 75 209 476', priceRange: 'P450 – P14,000', currenciesAccepted: 'BWP',
  address: { '@type': 'PostalAddress', streetAddress: 'The Fields Mall, CBD', addressLocality: 'Gaborone', addressCountry: 'BW' },
  sameAs: ['https://www.instagram.com/fragrancesnotwane/', 'https://www.facebook.com/p/Fragrances-Notwane-61574805230348/'],
};

const pagesDir = path.join(root, 'src/pages');
const files = fs.readdirSync(pagesDir).filter(f => f.endsWith('.html'));
for (const f of files) {
  let src = fs.readFileSync(path.join(pagesDir, f), 'utf8');
  const m = src.match(/^<!--\s*(\{[\s\S]*?\})\s*-->/);
  if (!m) throw new Error('No front matter in ' + f);
  const fm = JSON.parse(m[1]);
  src = src.slice(m[0].length).trim();
  const title = fm.title === 'Fragrances Notwane' ? fm.title + ' · Authentic Fine Fragrances, Gaborone' : fm.title + ' · Fragrances Notwane';
  const out = f.replace(/^_/, '');
  const url = SITE + (out === 'index.html' ? '' : out);
  const three = fm.three ? `\n<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"}}</script>\n<script type="module" async src="assets/js/fn-three.js?v=${V}"></script>` : '';
  const extra = (fm.scripts || []).map(s => `\n<script src="assets/js/${s}?v=${V}" defer></script>`).join('');
  const ld = fm.ld === false ? '' : `\n<script type="application/ld+json">${JSON.stringify(business)}</script>`;
  const html = `<!DOCTYPE html>
<html lang="en-GB" data-theme="light" class="no-js">
<head>
<meta charset="utf-8">${fm.base ? `\n<base href="${fm.base}">` : ''}
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${fm.desc}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#0B0A09">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Fragrances Notwane">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${fm.desc}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${OG}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="https://i0.wp.com/fragrancesnotwane.com/wp-content/uploads/2026/10/cropped-FN-Logo-Circle.jpg?fit=32%2C32&ssl=1" sizes="32x32">
<link rel="icon" href="https://i0.wp.com/fragrancesnotwane.com/wp-content/uploads/2026/10/cropped-FN-Logo-Circle.jpg?fit=192%2C192&ssl=1" sizes="192x192">
<link rel="apple-touch-icon" href="https://i0.wp.com/fragrancesnotwane.com/wp-content/uploads/2026/10/cropped-FN-Logo-Circle.jpg?fit=180%2C180&ssl=1">
<script>(function(){var d=document.documentElement;d.classList.remove('no-js');try{var t=localStorage.getItem('fn-theme');if(!t)t='dark';d.setAttribute('data-theme',t);if(sessionStorage.getItem('fn-seen'))d.classList.add('seen');}catch(e){}if(matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('reduce');var u=navigator.userAgentData;if(u&&u.brands&&u.brands.some(function(b){return /Chromium/.test(b.brand)}))d.classList.add('lg-chromium');})();</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://i0.wp.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Cormorant+Garamond:ital,wght@0,400;1,400&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/css/fn.css?v=${V}">
<link rel="stylesheet" href="assets/css/fn-pages.css?v=${V}">
<link rel="stylesheet" href="assets/css/fn-glass.css?v=${V}">
<style>.seen .loader{display:none}</style>${ld}
</head>
<body data-page="${fm.page}"${fm.world ? ` data-world="${fm.world}"` : ''} data-formula="${fm.formula}"${fm.collection ? ` data-collection="${fm.collection}"` : ''}>
<div class="loader" id="loader" aria-hidden="true"><div class="ld-in"><svg class="ld-flacon" viewBox="0 0 120 170"><defs><linearGradient id="ldMetal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F9D6D1"/><stop offset=".5" stop-color="#C98587"/><stop offset="1" stop-color="#8E4A50"/></linearGradient><linearGradient id="ldLiq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2C6B4"/><stop offset="1" stop-color="#B9705C"/></linearGradient><clipPath id="ldClip"><path d="M30 54Q30 46 38 46H82Q90 46 90 54V148Q90 160 78 160H42Q30 160 30 148Z"/></clipPath></defs><rect class="ld-cap" x="45" y="6" width="30" height="27" rx="3"/><rect class="ld-collar" x="41" y="33" width="38" height="9" rx="2"/><g clip-path="url(#ldClip)"><g class="ld-liq"><path class="ld-wave" d="M-120 10Q-90 2-60 10T0 10T60 10T120 10T180 10T240 10V200H-120Z"/></g></g><path class="ld-glass" d="M30 54Q30 46 38 46H82Q90 46 90 54V148Q90 160 78 160H42Q30 160 30 148Z"/><path class="ld-shine" d="M38 62V138"/></svg><img class="ld-logo wm" src="https://fragrancesnotwane.com/wp-content/uploads/2026/10/FN-landscape-wht.webp" width="1644" height="216" alt=""><div class="ld-bar"><i></i></div><div class="ld-meta"><span>Preparing the boutique</span><span><b id="loader-pct">0</b>%</span></div></div></div>
${header}
<main id="main">
${src}
</main>
${footer}
${localImgTag}
<script src="assets/js/catalogue.js?v=${V}" defer></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js" defer></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js" defer></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js" defer></script>
<script src="assets/js/fn-core.js?v=${V}" defer></script>
<script src="assets/js/fn-pages.js?v=${V}" defer></script>${extra}
<script src="assets/js/fn-concierge.js?v=${V}" defer></script>
<script src="assets/js/fn-swipe.js?v=${V}" defer></script>${three}
</body>
</html>
`;
  fs.writeFileSync(path.join(root, out), html);
}
console.log('Built', files.length, 'pages');
