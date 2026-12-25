# Weird Sal: Parody Star

It's 1983. You have an accordion, a moustache and a dream: turn other people's hits into your hits, and make a million dollars.

**Play it: https://ryanmark1867.github.io/wa-game/** (best with sound on)

Pick a hit, get the star's permission, write the parody (or pay Bernie Tinpan to), record it, shoot the video and survive release day. The game sings whatever lyrics you type.

## Run it locally

No build step. From this folder:

```
python -m http.server 8123 -d docs
```

Then open http://localhost:8123.

## What is where

| Path | What it holds |
|---|---|
| `docs/` | The game. GitHub Pages serves this folder from `main`, so a push to `main` updates the live game. |
| `docs/js/synth.js` | Turns lyrics into sounds, sings them, and plays the band. Every song's arrangement is in `ARR`. |
| `docs/js/songs.js` | The hits, and Bernie's lyrics |
| `docs/js/game.js`, `story.js`, `minigames.js` | Rules and phases, dialogue, mini-games |
| `docs/js/art.js` | All characters and places, in three art styles |
| `docs/snd/` | Recorded voices and instrument notes |
| `tools/` | Scripts that made `docs/snd/` from the source recordings (expected in `dl/`, not included) |
| `tests/` | Career-playing bot, and checks for pitch, mix and lyric clarity |

The optional Claude features (judging and writing lyrics) only work in the claude.ai version. Here the built-in scoring and lyrics are used.

## Sound credits

Singing is built from the CMU ARCTIC speech databases (© Carnegie Mellon University), modified. Instruments are from the FluidR3 GM soundfont by Frank Wen, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), modified. Full notices are in [docs/snd/CREDITS.txt](docs/snd/CREDITS.txt).
