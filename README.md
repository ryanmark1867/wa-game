# Weird Sal: Parody Star

<img src="docs/weird-sal.svg" width="280" alt="Weird Sal, with long curly hair, big glasses, a moustache and a red flowered shirt">

It's 1983. You have an accordion, a moustache and a dream: turn other people's hits into your hits, and make a million dollars.

**Play it: https://ryanmark1867.github.io/wa-game/** (best with sound on)

**Watch the highlight reel** (45 seconds, with sound):

[<img src="docs/weird-sal-highlights.jpg" width="640" alt="Play the Weird Sal highlight reel">](https://ryanmark1867.github.io/wa-game/weird-sal-highlights.mp4)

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
| `docs/snd/` | Singing voices and instrument notes. `say/` holds one recording per line of dialogue, `song/` the recorded songs, timed by `songs.json`. |
| `tools/` | Scripts that made `docs/snd/` from the source recordings (expected in `dl/`, not included) |
| `tests/` | Career-playing bot, and checks for pitch, tunes, smoothness, balance and lyric clarity |

## Changing dialogue

Each line of dialogue has its own recording, found by the speaker and the words. If you change a line, record it again:

```
node tools/lines.js
python tools/record_lines.py read 0 1
python tools/record_lines.py finish
```

That needs `kokoro-onnx`, `lameenc` and the two Kokoro v1.0 model files in `dl/kokoro/`. A line with no recording is read by the device's own voice.

The tunes are in `TUNES` in `docs/js/synth.js`. Run `node tests/tunes.js` after changing one.

## Changing what people say

`docs/js/script-stars.js`, `script-crew.js` and `script-extra.js` hold the alternatives for each recurring line, one per row. The game plays every row in a group before repeating any, and remembers its place between careers. Run `node tests/repeats.js` after editing, then record the new lines as below.

## Player feedback

The Feedback button sends to a small Cloudflare Worker, `tools/feedback-worker.js`, which opens an issue here labelled `player-feedback`. Players need no account, and the worker stores nothing. It needs a secret called `GITHUB_TOKEN`: a fine-grained token for this repository only, with "Issues: read and write". Put the worker's address in `FEEDBACK_URL` in `docs/js/feedback.js`; while that is empty, the button is hidden. `node tests/feedback.mjs` checks the worker.

## Re-recording songs

The songs are made with ACE-Step 1.5 through [acestep.cpp](https://github.com/ServeurpersoCom/acestep.cpp). Each song's sound is described in `tools/briefs.js`. `tools/session.py orig`, then `tools/session.py over`, records takes until a speech recogniser can follow the words, and `tools/finish_songs.py` puts the chosen takes in the game. Lyrics the player types are sung live by the browser.

The optional Claude features (judging and writing lyrics) only work in the claude.ai version. Here the built-in scoring and lyrics are used.

## Sound credits

Recorded songs were generated with [ACE-Step 1.5](https://github.com/ace-step/ACE-Step-1.5) (MIT). Live singing is built from the CMU ARCTIC speech databases (© Carnegie Mellon University), modified. Instruments are from the FluidR3 GM soundfont by Frank Wen, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), modified. Character speech was generated with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0). Full notices are in [docs/snd/CREDITS.txt](docs/snd/CREDITS.txt).
