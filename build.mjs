// Builds one standalone index.html (what GitHub Pages serves, and what a Chromebook can open offline):
//  - two UI webfonts, subset to ASCII and inlined as base64
//  - the game script, inlined
import fs from 'node:fs';
import opentype from 'opentype.js';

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

/* ---------- assemble ---------- */
let html = fs.readFileSync('src/template.html', 'utf8');
html = html
  .replace('/*__UIFONTS__*/', () => uiFonts)
  .replace('/*__DEBUG__*/', () => process.env.DEBUG ? 'window.__cc = { S, P, T: () => S.targets, fire, genLevel, startGame, setAim: (a, p) => { P.angle = a; P.power = p; } };' : '');

fs.writeFileSync('index.html', html);
console.log('index.html', (html.length / 1024).toFixed(0) + ' KB');
