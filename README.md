# Coding Club Meeting invite (Siege edition)

Medieval / pixel-art Three.js invite: **Coding Club Meeting, Mr. Derrick's classroom, Monday, December 7th.**
Gilded 3D lettering floats over a lapis mosaic sky of pixel-art gold stars, falling stars, and a sun and moon with faces. Drag or tap the lettering to spin it, or hit **Play Siege** for a 1v1 catapult duel:

- **Versus CPU** (Squire / Knight / King) or **Local Duel** (2 players, 1 device)
- Drag back from anywhere to aim (angle + power), release to loose. Only the start of the arc is previewed, and the wind isn't.
- Keyboard: arrows (or WASD) set angle and power, Space fires, Shift for fine steps, Esc leaves.
- Boulders carve craters in the terrain. After each match a card promotes the STEM RAP catapult volunteer drive, with a QR code and a link to the sign-up form.

`index.html` is a single self-contained file (Three.js, fonts, QR code and game inlined), so it works on GitHub Pages or by double-clicking it.

## Edit and rebuild

Edit `src/template.html` (the form link is `FORM_URL` in `build.mjs`), then:

```
npm install
npm run build   # regenerates index.html
```

## Deploy

Settings -> Pages -> Deploy from a branch -> `main` / `(root)`, or use the included Pages workflow.

## Credits

Fonts (SIL Open Font License, see `fonts/OFL-*.txt`): UnifrakturMaguntia, Cinzel, Pirata One, VT323.
Art direction inspired by illuminated-manuscript borders and gilded relic panels.
