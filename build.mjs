// Builds one standalone index.html (what GitHub Pages serves):
//  - three.js (tree-shaken) bundled with esbuild
//  - two TTFs converted to three.js typeface JSON for the 3D lettering (only the glyphs used)
//  - two UI webfonts, subset to ASCII and inlined as base64
//  - the sign-up QR code, rendered to SVG at build time
import { build } from 'esbuild';
import fs from 'node:fs';
import opentype from 'opentype.js';
import QRCode from 'qrcode';

const FORM_URL = 'https://forms.gle/cAxrvxdJFLTx9EWP8';

/* ---------- three.js ---------- */
const out = await build({
  entryPoints: ['vendor-entry.js'],
  bundle: true, minify: true, format: 'iife', globalName: 'THREE',
  target: 'es2019', legalComments: 'none', write: false,
});
const vendor = out.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');

/* ---------- TTF -> typeface JSON (same format as three's TTFLoader) ---------- */
function toTypeface(file, chars) {
  const buf = fs.readFileSync(file);
  const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  const scale = 100000 / ((font.unitsPerEm || 2048) * 72);
  const r = Math.round;
  const glyphs = {};
  for (const ch of new Set(chars)) {
    const g = font.charToGlyph(ch);
    if (!g || g.index === 0) { console.warn('missing glyph', JSON.stringify(ch), 'in', file); continue; }
    let o = '';
    for (const c of g.path.commands) {
      const t = c.type === 'C' ? 'b' : c.type.toLowerCase();
      o += t + ' ';
      if (c.x !== undefined) o += r(c.x * scale) + ' ' + r(c.y * scale) + ' ';
      if (c.x1 !== undefined) o += r(c.x1 * scale) + ' ' + r(c.y1 * scale) + ' ';
      if (c.x2 !== undefined) o += r(c.x2 * scale) + ' ' + r(c.y2 * scale) + ' ';
    }
    const bb = g.getBoundingBox();
    glyphs[ch] = { ha: r(g.advanceWidth * scale), x_min: r(bb.x1 * scale), x_max: r(bb.x2 * scale), o };
  }
  return {
    glyphs, familyName: font.getEnglishName('fullName'),
    ascender: r(font.ascender * scale), descender: r(font.descender * scale),
    underlinePosition: font.tables.post.underlinePosition,
    underlineThickness: font.tables.post.underlineThickness,
    boundingBox: { xMin: font.tables.head.xMin, xMax: font.tables.head.xMax, yMin: font.tables.head.yMin, yMax: font.tables.head.yMax },
    resolution: 1000,
  };
}
const fonts3d = {
  black: toTypeface('fonts/UnifrakturMaguntia-Book.ttf', 'Coding Club Meeting HAx'),
  roman: toTypeface('fonts/Cinzel-Variable.ttf', "MR. DERRICK'S CLASSROOM MONDAY, DECEMBER 7TH H"),
};

/* ---------- UI webfonts, subset to printable ASCII ---------- */
function subsetFont(file, family) {
  const buf = fs.readFileSync(file);
  const src = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  const keep = [src.glyphs.get(0)];
  for (let c = 32; c <= 126; c++) {
    const g = src.charToGlyph(String.fromCharCode(c));
    if (g && g.index !== 0 && !keep.includes(g)) keep.push(g);
  }
  const glyphs = keep.map((g, i) => new opentype.Glyph({
    name: i === 0 ? '.notdef' : (g.name || 'g' + i), unicode: i === 0 ? undefined : g.unicode,
    advanceWidth: g.advanceWidth, path: g.path,
  }));
  const f = new opentype.Font({
    familyName: family, styleName: 'Regular', unitsPerEm: src.unitsPerEm,
    ascender: src.ascender, descender: src.descender, glyphs,
  });
  const bytes = Buffer.from(f.toArrayBuffer());
  return 'data:font/otf;base64,' + bytes.toString('base64');
}
const uiFonts = `
@font-face { font-family: "Siege Display"; src: url(${subsetFont('fonts/PirataOne-Regular.ttf', 'Siege Display')}) format("opentype"); font-display: block; }
@font-face { font-family: "Siege Pixel"; src: url(${subsetFont('fonts/VT323-Regular.ttf', 'Siege Pixel')}) format("opentype"); font-display: block; }`;

/* ---------- QR code ---------- */
const qr = await QRCode.toString(FORM_URL, {
  type: 'svg', errorCorrectionLevel: 'M', margin: 2,
  color: { dark: '#1c1208', light: '#f6e9c4' },
});
const qrSvg = qr.replace('<svg ', '<svg role="img" aria-label="QR code for the volunteer sign-up form" shape-rendering="crispEdges" ');

/* ---------- assemble ---------- */
let html = fs.readFileSync('src/template.html', 'utf8');
html = html
  .replace('/*__UIFONTS__*/', () => uiFonts)
  .replace('<!--__QR__-->', () => qrSvg)
  .replaceAll('__FORM_URL__', FORM_URL)
  .replace('/*__FONT__*/', () => 'window.__FONTS__=' + JSON.stringify(fonts3d) + ';')
  .replace('/*__VENDOR__*/', () => vendor)
  .replace('/*__DEBUG__*/', () => process.env.DEBUG ? 'window.__siege = { S, P, startMatch, endMatch, fire, cpuPlan, simulate, openMenu };' : '');

fs.writeFileSync('index.html', html);
console.log('index.html', (html.length / 1024).toFixed(0) + ' KB');
