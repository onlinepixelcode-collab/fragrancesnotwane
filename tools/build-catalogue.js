// Builds assets/js/catalogue.js from the WooCommerce Store API export of notwanepharmacy.store
// Usage: node tools/build-catalogue.js <folder with p1.json..pN.json and pop.json>
const fs = require('fs');
const path = require('path');
const src = process.argv[2];
if (!src) { console.error('Pass the export folder'); process.exit(1); }

let all = [];
for (let i = 1; fs.existsSync(path.join(src, `p${i}.json`)); i++) all = all.concat(JSON.parse(fs.readFileSync(path.join(src, `p${i}.json`))));
const pop = JSON.parse(fs.readFileSync(path.join(src, 'pop.json'))).map(p => p.id);

const dec = s => s.replace(/&amp;/g, '&').replace(/&#8217;/g, '’').replace(/&#8216;/g, '‘').replace(/&#8211;/g, '–').replace(/&#038;/g, '&').replace(/&#8220;|&#8221;/g, '"').replace(/&nbsp;/g, ' ');
const strip = s => dec(s.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
const norm = s => s.toLowerCase().replace(/[’'`]/g, '').replace(/[^a-z0-9&]+/g, ' ').trim();

const BRAND_FIX = { 'Memo': 'Memo Paris', 'Mont Blanc': 'Montblanc', 'Lancome': 'Lancôme', 'Hermes': 'Hermès', 'Chloe': 'Chloé', 'Estee Lauder': 'Estée Lauder', 'Club de Nuit': 'Armaf Club de Nuit' };
const NICHE = ['Xerjoff', 'Memo Paris', 'Amouage', 'Creed', 'Tom Ford', 'Mancera', 'Montale', 'Tiziana Terenzi', 'Graff', 'Thameen', 'Holy Oud', 'Faiz Niche', 'Fragrance Du Bois', 'Heart of Grasse', 'Mark Des Vince', 'Le Digrio', 'Louis Breton', 'Acqua di Parma'];

// Published notes for well-known lines. Keyed "brand|line". Shown on site as notes published by the house,
// flagged in the handover for Fragrances Notwane to confirm before launch.
// f = family: floral fresh aquatic woody amber gourmand leather spicy
const N = (f, t, h, b) => ({ f, t, h, b });
const NOTES = {
  'christian dior|sauvage': N('spicy', ['Calabrian bergamot', 'Pepper'], ['Sichuan pepper', 'Lavender', 'Geranium'], ['Ambroxan', 'Cedar', 'Labdanum']),
  'christian dior|jadore': N('floral', ['Pear', 'Melon', 'Bergamot'], ['Jasmine', 'Tuberose', 'Rose'], ['Musk', 'Vanilla', 'Cedar']),
  'christian dior|dior homme intense': N('woody', ['Lavender'], ['Iris', 'Ambrette', 'Pear'], ['Virginia cedar', 'Vetiver']),
  'christian dior|fahrenheit': N('leather', ['Hawthorn', 'Nutmeg flower', 'Bergamot'], ['Violet leaf', 'Honeysuckle', 'Cedar'], ['Leather', 'Vetiver', 'Musk']),
  'chanel|bleu de chanel': N('woody', ['Grapefruit', 'Lemon', 'Mint', 'Pink pepper'], ['Ginger', 'Nutmeg', 'Jasmine'], ['Incense', 'Cedar', 'Sandalwood', 'Patchouli']),
  'chanel|coco mademoiselle': N('amber', ['Orange', 'Bergamot', 'Mandarin'], ['Rose', 'Jasmine', 'Mimosa'], ['Patchouli', 'White musk', 'Vanilla', 'Vetiver']),
  'chanel|allure homme sport': N('fresh', ['Orange', 'Sea notes', 'Aldehydes'], ['Pepper', 'Neroli', 'Cedar'], ['Tonka bean', 'Vanilla', 'White musk', 'Vetiver']),
  'chanel|chance eau tendre': N('floral', ['Grapefruit', 'Quince'], ['Hyacinth', 'Jasmine'], ['White musk', 'Iris', 'Amber']),
  'chanel|no 5': N('floral', ['Aldehydes', 'Ylang-ylang', 'Neroli'], ['Rose', 'Jasmine', 'Iris'], ['Sandalwood', 'Vanilla', 'Vetiver']),
  'creed|aventus': N('woody', ['Pineapple', 'Bergamot', 'Blackcurrant', 'Apple'], ['Birch', 'Patchouli', 'Jasmine', 'Rose'], ['Musk', 'Oakmoss', 'Ambergris', 'Vanilla']),
  'creed|silver mountain water': N('fresh', ['Bergamot', 'Mandarin'], ['Green tea', 'Blackcurrant'], ['Musk', 'Sandalwood', 'Galbanum']),
  'creed|green irish tweed': N('fresh', ['Lemon verbena', 'Iris'], ['Violet leaf'], ['Ambergris', 'Sandalwood']),
  'ysl|black opium': N('gourmand', ['Pear', 'Pink pepper', 'Orange blossom'], ['Coffee', 'Jasmine', 'Bitter almond'], ['Vanilla', 'Patchouli', 'Cedar', 'Cashmere wood']),
  'ysl|libre': N('floral', ['Lavender', 'Mandarin', 'Blackcurrant'], ['Lavender', 'Orange blossom', 'Jasmine'], ['Madagascar vanilla', 'Musk', 'Cedar', 'Ambergris']),
  'ysl|y': N('woody', ['Apple', 'Ginger', 'Bergamot'], ['Sage', 'Juniper', 'Geranium'], ['Amberwood', 'Tonka bean', 'Cedar', 'Vetiver']),
  'ysl|mon paris': N('floral', ['Strawberry', 'Raspberry', 'Pear'], ['Datura', 'Jasmine', 'Peony'], ['Patchouli', 'White musk', 'Vanilla']),
  'ysl|la nuit de lhomme': N('spicy', ['Cardamom', 'Bergamot'], ['Lavender', 'Cedar'], ['Vetiver', 'Caraway']),
  'lancome|la vie est belle': N('gourmand', ['Blackcurrant', 'Pear'], ['Iris', 'Jasmine', 'Orange blossom'], ['Praline', 'Vanilla', 'Patchouli', 'Tonka bean']),
  'lancome|tresor': N('floral', ['Peach', 'Apricot blossom', 'Bergamot'], ['Rose', 'Iris', 'Heliotrope'], ['Sandalwood', 'Vanilla', 'Amber']),
  'lancome|tresor la nuit': N('gourmand', ['Pear', 'Bergamot'], ['Rose', 'Orchid', 'Coffee'], ['Vanilla', 'Praline', 'Patchouli', 'Incense']),
  'lancome|idole': N('floral', ['Bergamot', 'Pear', 'Pink pepper'], ['Rose', 'Jasmine'], ['White musk', 'Vanilla', 'Patchouli']),
  'carolina herrera|good girl': N('amber', ['Almond', 'Coffee', 'Bergamot'], ['Tuberose', 'Jasmine sambac', 'Orange blossom'], ['Tonka bean', 'Cacao', 'Vanilla', 'Sandalwood']),
  'giorgio armani|acqua di gio': N('aquatic', ['Bergamot', 'Neroli', 'Green tangerine'], ['Marine notes', 'Jasmine', 'Rosemary'], ['White musk', 'Cedar', 'Patchouli']),
  'giorgio armani|si': N('floral', ['Blackcurrant nectar'], ['May rose', 'Freesia'], ['Vanilla', 'Patchouli', 'Ambroxan']),
  'giorgio armani|my way': N('floral', ['Orange blossom', 'Bergamot'], ['Tuberose', 'Jasmine'], ['Vanilla', 'White musk', 'Cedar']),
  'dolce & gabbana|light blue': N('fresh', ['Sicilian lemon', 'Apple', 'Bellflower'], ['Bamboo', 'Jasmine', 'White rose'], ['Cedar', 'Musk', 'Amber']),
  'dolce & gabbana|the one': N('amber', ['Grapefruit', 'Coriander', 'Basil'], ['Ginger', 'Cardamom', 'Orange blossom'], ['Tobacco', 'Amber', 'Cedar']),
  'dolce & gabbana|devotion': N('gourmand', ['Candied lemon'], ['Orange blossom'], ['Vanilla']),
  'paco rabanne|1 million': N('spicy', ['Grapefruit', 'Mint', 'Blood mandarin'], ['Rose', 'Cinnamon', 'Spices'], ['Leather', 'Amber', 'Patchouli']),
  'paco rabanne|invictus': N('aquatic', ['Sea notes', 'Grapefruit', 'Mandarin'], ['Bay leaf', 'Jasmine'], ['Guaiac wood', 'Oakmoss', 'Patchouli', 'Ambergris']),
  'paco rabanne|lady million': N('floral', ['Raspberry', 'Neroli', 'Lemon'], ['Orange blossom', 'Jasmine', 'Gardenia'], ['Honey', 'Patchouli', 'Amber']),
  'paco rabanne|olympea': N('amber', ['Green mandarin', 'Water jasmine', 'Ginger flower'], ['Salted vanilla'], ['Cashmere wood', 'Ambergris', 'Sandalwood']),
  'tom ford|oud wood': N('woody', ['Rosewood', 'Cardamom', 'Chinese pepper'], ['Oud', 'Sandalwood', 'Vetiver'], ['Tonka bean', 'Vanilla', 'Amber']),
  'tom ford|tobacco vanille': N('amber', ['Tobacco leaf', 'Spices'], ['Vanilla', 'Cacao', 'Tonka bean'], ['Dried fruits', 'Woody notes']),
  'tom ford|lost cherry': N('gourmand', ['Black cherry', 'Cherry liqueur', 'Bitter almond'], ['Turkish rose', 'Jasmine sambac'], ['Peru balsam', 'Roasted tonka', 'Sandalwood']),
  'tom ford|black orchid': N('amber', ['Black truffle', 'Blackcurrant', 'Bergamot'], ['Black orchid', 'Spices', 'Lotus'], ['Dark chocolate', 'Patchouli', 'Vanilla', 'Incense']),
  'tom ford|tuscan leather': N('leather', ['Raspberry', 'Saffron', 'Thyme'], ['Olibanum', 'Jasmine'], ['Leather', 'Suede', 'Amber', 'Woody notes']),
  'tom ford|neroli portofino': N('fresh', ['Bergamot', 'Mandarin', 'Lemon'], ['Neroli', 'Orange blossom', 'Lavender'], ['Amber', 'Angelica', 'Ambrette']),
  'tom ford|ombre leather': N('leather', ['Cardamom'], ['Leather', 'Jasmine sambac'], ['Amber', 'Moss', 'Patchouli']),
  'tom ford|soleil blanc': N('floral', ['Bergamot', 'Cardamom', 'Pistachio'], ['Tuberose', 'Ylang-ylang', 'Jasmine'], ['Coconut', 'Amber', 'Benzoin']),
  'viktor & rolf|flowerbomb': N('floral', ['Tea', 'Bergamot', 'Osmanthus'], ['Orchid', 'Jasmine', 'Freesia', 'Rose'], ['Patchouli', 'Musk']),
  'viktor & rolf|spicebomb': N('spicy', ['Pink pepper', 'Elemi', 'Grapefruit'], ['Cinnamon', 'Saffron', 'Paprika'], ['Leather', 'Tobacco', 'Vetiver']),
  'jean paul gaultier|le male': N('amber', ['Lavender', 'Mint', 'Cardamom'], ['Cinnamon', 'Orange blossom', 'Cumin'], ['Vanilla', 'Tonka bean', 'Sandalwood']),
  'jean paul gaultier|le male le parfum': N('amber', ['Cardamom'], ['Lavender', 'Iris'], ['Vanilla', 'Woody notes']),
  'jean paul gaultier|scandal': N('gourmand', ['Blood orange', 'Mandarin'], ['Honey', 'Gardenia', 'Orange blossom'], ['Beeswax', 'Caramel', 'Patchouli']),
  'versace|eros': N('amber', ['Mint', 'Green apple', 'Lemon'], ['Tonka bean', 'Ambroxan', 'Geranium'], ['Vanilla', 'Vetiver', 'Oakmoss', 'Cedar']),
  'versace|dylan blue': N('aquatic', ['Calabrian bergamot', 'Grapefruit', 'Fig leaf'], ['Violet leaf', 'Black pepper', 'Ambroxan'], ['Mineral musk', 'Tonka bean', 'Incense']),
  'versace|crystal noir': N('amber', ['Pepper', 'Ginger', 'Cardamom'], ['Coconut', 'Gardenia', 'Orange blossom'], ['Sandalwood', 'Amber', 'Musk']),
  'hugo boss|bottled': N('woody', ['Apple', 'Plum', 'Bergamot'], ['Cinnamon', 'Mahogany', 'Carnation'], ['Vanilla', 'Sandalwood', 'Cedar', 'Vetiver']),
  'hugo boss|the scent': N('spicy', ['Ginger', 'Mandarin', 'Bergamot'], ['Maninka fruit', 'Lavender'], ['Leather', 'Woody notes']),
  'givenchy|linterdit': N('floral', ['Pear', 'Bergamot'], ['Tuberose', 'Orange blossom', 'Jasmine'], ['Patchouli', 'Vetiver', 'Ambroxan', 'Vanilla']),
  'mugler|alien': N('amber', ['Jasmine sambac'], ['Cashmeran wood'], ['White amber']),
  'mugler|angel': N('gourmand', ['Bergamot', 'Melon', 'Cotton candy'], ['Honey', 'Red berries', 'Jasmine'], ['Patchouli', 'Chocolate', 'Vanilla']),
  'valentino|donna born in roma': N('floral', ['Blackcurrant', 'Pink pepper', 'Bergamot'], ['Jasmine'], ['Bourbon vanilla', 'Cashmeran', 'Woody notes']),
  'club de nuit|club de nuit intense': N('woody', ['Lemon', 'Pineapple', 'Blackcurrant', 'Apple'], ['Birch', 'Jasmine', 'Rose'], ['Musk', 'Ambergris', 'Patchouli', 'Vanilla']),
  'xerjoff|alexandria ii parfum': N('woody', ['Rosewood', 'Lavender', 'Cinnamon', 'Apple'], ['Rose', 'Cedar', 'Lily of the valley'], ['Oud', 'Amber', 'Vanilla', 'Musk']),
  'xerjoff|naxos': N('amber', ['Lavender', 'Bergamot', 'Lemon'], ['Honey', 'Cinnamon', 'Jasmine'], ['Tobacco leaf', 'Tonka bean', 'Vanilla']),
  'xerjoff|erba pura': N('fresh', ['Sicilian orange', 'Lemon', 'Bergamot'], ['Fruity notes'], ['White musk', 'Madagascar vanilla', 'Amber']),
  'bvlgari|man in black': N('leather', ['Spices', 'Rum'], ['Tuberose', 'Iris', 'Leather'], ['Tonka bean', 'Benzoin', 'Guaiac wood']),
  'bvlgari|man wood essence': N('woody', ['Bergamot', 'Citron'], ['Cypress', 'Vetiver'], ['Cedar', 'Benzoin']),
  'hermes|terre dhermes': N('woody', ['Orange', 'Grapefruit'], ['Pepper', 'Pelargonium'], ['Vetiver', 'Cedar', 'Patchouli', 'Benzoin']),
  'burberry|burberry her': N('gourmand', ['Red berries', 'Mandarin'], ['Violet', 'Jasmine'], ['Musk', 'Vanilla', 'Cashmeran']),
  'mont blanc|explorer': N('woody', ['Bergamot', 'Pink pepper', 'Clary sage'], ['Vetiver', 'Leather'], ['Akigalawood', 'Ambroxan', 'Patchouli']),
  'davidoff|cool water': N('aquatic', ['Sea water', 'Lavender', 'Mint'], ['Sandalwood', 'Jasmine', 'Neroli'], ['Musk', 'Oakmoss', 'Cedar', 'Amber']),
  'issey miyake|leau dissey': N('aquatic', ['Lotus', 'Melon', 'Freesia'], ['Peony', 'Lily', 'Carnation'], ['Musk', 'Cedar', 'Amber']),
  'gucci|bloom': N('floral', ['Jasmine'], ['Tuberose'], ['Rangoon creeper']),
  'lacoste|l 12 12 blanc': N('fresh', ['Grapefruit', 'Cardamom', 'Rosemary'], ['Tuberose', 'Ylang-ylang'], ['Cedar', 'Suede', 'Vetiver']),
  'ariana grande|cloud': N('gourmand', ['Lavender blossom', 'Pear', 'Bergamot'], ['Whipped cream', 'Praline', 'Coconut', 'Vanilla orchid'], ['Musk', 'Blonde woods']),
  'ariana grande|thank you next': N('gourmand', ['Pear', 'Wild strawberry'], ['Coconut', 'Pink macaron', 'Rose'], ['White musk']),
  'azzaro|wanted': N('spicy', ['Lemon', 'Ginger', 'Mint'], ['Cardamom', 'Juniper', 'Apple'], ['Tonka bean', 'Vetiver', 'Amberwood']),
};

// Indicative family from the line name, used only for browsing filters when no published notes are set.
const FAMILY_RULES = [
  ['leather', /leather|cuir/i], ['woody', /\boud\b|wood|vetiver|bois|cedre|santal|oud\b/i],
  ['aquatic', /aqua|aqva|acqua|cool water|marine|\bsea\b|ocean|eau fraiche|vaadhoo|40 knots|bleu|blue/i],
  ['gourmand', /vanill|cherry|honey|caramel|berry|peach|cafe|coffee|cacao|praline|candy|sweet|cloud|angel/i],
  ['floral', /rose|bloom|flora|floral|blossom|peony|jasmin|tub[ée]?reuse|tuberose|magnolia|iris|gardenia|orchid|lilac|mimosa|pivoine|violet|fleur|flower/i],
  ['spicy', /spice|pepper|saffron|cinnamon/i], ['fresh', /neroli|citrus|bergamot|lemon|tonic|fraiche|sport|eau|cologne|splash|essentielle/i],
  ['amber', /amber|ambre|ambree|oriental|elixir|noir|night|nuit|intense|absolu|incense/i],
];

const CONC = [[/extrait/i, 'Extrait'], [/elixir|elixer/i, 'Elixir'], [/parfum\b(?!.*edp)|le parfum|\bparf\b/i, 'Parfum'], [/\bedp\b|eau de parfum/i, 'EDP'], [/\bedt\b|eau de toilette/i, 'EDT'], [/\bedc\b|cologne/i, 'Cologne']];

const out = [];
const seen = new Set();
all.forEach((p, idx) => {
  const catNames = p.categories.map(c => dec(c.name));
  let brand = catNames.find(n => !/Fine Fragrances|Christmas Sale/.test(n)) || '';
  const rawBrand = brand;
  brand = BRAND_FIX[brand] || brand;
  const sd = strip(p.short_description || p.description || '');
  const name = dec(p.name).trim();
  const gift = /gift set|discovery set/i.test(name);
  let gender = 'u';
  const g = sd.match(/for (ladies|women|her|men|him|unisex)|,\s*unisex|unisex/i);
  const L = catNames.includes('Ladies Fine Fragrances'), M = catNames.includes('Mens Fine Fragrances');
  if (g) { const w = g[0].toLowerCase(); gender = /unisex/.test(w) ? 'u' : /ladies|women|her/.test(w) ? 'f' : 'm'; }
  else gender = L && M ? 'u' : L ? 'f' : M ? 'm' : 'u';

  // size + concentration from the description line, e.g. "Libre for Women by YSL, 90ml EDP"
  const firstPart = sd.split(/,\s*\d/)[0];
  const sz = (sd.match(/(\d+(?:[.,]\d+)?)\s?ml/i) || [])[1];
  const afterSize = (sd.match(/\d+(?:[.,]\d+)?\s?ml\s*([A-Za-z' ]+)/i) || [])[1] || '';
  let conc = '';
  for (const [re, c] of CONC) if (re.test(afterSize)) { conc = c; break; }
  if (!conc) for (const [re, c] of CONC) if (re.test(name)) { conc = c; break; }

  let line = gift ? name.replace(/^gift\s*set,?\s*/i, '').replace(new RegExp('^' + rawBrand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ',?\\s*', 'i'), '').trim() : name.replace(/\s*\d+(?:[.,]\d+)?\s?ml\s*(refill)?\s*$/i, '').trim();
  if (gift) line = line.replace(/^,\s*/, '') + ' Gift Set';
  const key = norm(rawBrand) + '|' + norm(line.replace(/ Gift Set$/, ''));
  let notes = NOTES[key] || null;
  let fam = notes ? notes.f : '';
  if (!fam) for (const [f, re] of FAMILY_RULES) if (re.test(line)) { fam = f; break; }

  const img = (p.images[0] && p.images[0].src || '').replace(/^https:\/\/i0\.wp\.com\/notwanepharmacy\.store\/wp-content\/uploads\//, '').replace(/\?.*$/, '');
  const price = Math.round(+p.prices.price / 100), reg = Math.round(+p.prices.regular_price / 100);
  if (seen.has(p.slug)) return; seen.add(p.slug);
  out.push({
    id: p.id, s: p.slug, n: line, b: brand, g: gender, p: price, r: reg > price ? reg : 0,
    k: p.is_in_stock ? 1 : 0, i: img, z: sz ? sz.replace(',', '.') : '', c: conc, x: gift ? 1 : 0,
    d: sd, f: fam, fs: notes ? 1 : 0, nt: notes ? [notes.t, notes.h, notes.b] : 0,
    pop: pop.indexOf(p.id) + 1 || 0, nw: idx + 1, xm: catNames.includes('Christmas Sale') ? 1 : 0,
    ni: NICHE.includes(brand) ? 1 : 0,
  });
});

const brands = {};
out.forEach(p => { brands[p.b] = brands[p.b] || { n: p.b, c: 0, f: 0, m: 0, u: 0 }; brands[p.b].c++; brands[p.b][p.g]++; });
const payload = { generated: new Date().toISOString().slice(0, 10), source: 'notwanepharmacy.store', imgBase: 'https://i0.wp.com/notwanepharmacy.store/wp-content/uploads/', products: out, brands: Object.values(brands).sort((a, b) => a.n.localeCompare(b.n)) };
const dest = path.join(__dirname, '..', 'assets', 'js', 'catalogue.js');
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, 'window.FN_CATALOGUE=' + JSON.stringify(payload) + ';\n');
const st = { total: out.length, inStock: out.filter(p => p.k).length, withNotes: out.filter(p => p.nt).length, withFamily: out.filter(p => p.f).length, gifts: out.filter(p => p.x).length, sale: out.filter(p => p.r).length, noConc: out.filter(p => !p.c && !p.x).length, noSize: out.filter(p => !p.z).length, brands: payload.brands.length, kb: Math.round(fs.statSync(dest).size / 1024) };
console.log(st);
console.log('sample', out.slice(0, 3));
console.log('noConc samples', out.filter(p => !p.c && !p.x).slice(0, 8).map(p => p.d));
