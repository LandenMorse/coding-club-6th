# Catapult Challenge

A pass-the-Chromebook catapult game for TK–6th graders, forked from the Coding Club **Siege** catapult duel.
Same aim-and-launch catapult, but instead of fighting a knight, the class takes turns shooting at **endless, procedurally generated targets**: bullseyes, crate stacks, training dummies, treasure chests and balloons, on new hills (with stone walls and day/dusk/night skies) every level.

## How a class plays

1. The teacher opens the game, picks **Grades** (TK-2 / 3-4 / 5-6), and presses **Start!** (it goes full screen).
2. A **"Shooter N — I'm ready!"** card comes up. The student taps it, drags back from anywhere to aim, and lets go (or taps **FIRE!**).
3. Each student gets **one shot**. A result card shows *Hit!* or *Miss!* with a hint ("Try MORE power"), then **Pass it on >>**.
4. The class shares one score. Clear every target and a brand-new level is generated. It never runs out.

### Built so turns don't interfere
- Every shooter starts from the same aim (45°, 50%) — nobody inherits the last kid's settings.
- Input is locked during the flight and on the hand-off cards; the card buttons stay disabled for a moment (with a fill bar) so a stray tap or a hand still on the trackpad can't skip a turn.
- The tap that presses "I'm ready" never counts as an aim.
- **HOLD FOR MENU** (bottom right) needs a one-second press, so students can't quit by accident. Teachers use it to change settings.
- Progress (level, shot number, score, settings) saves on the device, so a closed tab or a dead battery resumes where the class left off.
- A small red flag marks where the last shot landed, so the next student can learn from it.

### Grade settings
| Grades | Wind | Aim guide | Targets | Extras |
|---|---|---|---|---|
| TK-2 | none | whole flight path | big, very forgiving | |
| 3-4 | light | half the path | medium | occasional stone walls |
| 5-6 | real (watch the flag) | just the start | normal | more stone walls |

**Launch by:** *Letting go* (drag and release, like the original) or *FIRE button* (drag to aim, then tap FIRE — easier for little hands and trackpads).
Keyboard works too: arrows / WASD to aim, Space to launch.

## Chromebooks
`index.html` is one self-contained file (~150 KB, no internet needed, no WebGL). Download it to the Chromebook and open it from Files, or host it on GitHub Pages. It's drawn on a small pixel canvas, so it runs smoothly on low-end Chromebooks.

## Edit and rebuild
Edit `src/template.html`, then:

```
npm install
npm run build   # regenerates index.html
```

`DEBUG=1 npm run build` exposes `window.__cc` for testing.

## Credits
Fonts (SIL Open Font License, see `fonts/OFL-*.txt`): Pirata One, VT323.
