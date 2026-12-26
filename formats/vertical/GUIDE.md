# Vertical video (Reel, later also YouTube Short)
1080x1920, 30 fps, 20-55 s (a perfect loop: 8-14 s). `python3 build.py <channel>/<episode> [--stills]` writes `out/<channel>-<episode>.mp4`.

Episode folder:
- `content.json`: title, topic, answer, caption (hook, one-line idea, question, max 5 hashtags), `facts`: every claim with how it was checked (code that was run, or source links).
- For a silent video, content.json also has `beats`: a list of what the viewer sees, second by second, so the scene reviewers can judge it.
- `vertical/lines.json`: id, say (Devanagari, English terms too, numbers spelled out), gap after in seconds. Leave the file out for a silent video.
- `vertical/meta.json`: cover_ms, check_at (6-10 busy moments in seconds), `length` in seconds if silent, `loop: true` for a perfect loop (the build then checks that the last frame leads into the first). The voice rotates by episode number from `config.json`; set `voice` only for a good reason. One line can have its own `voice`, or `who` to use a character from `cast` in `config.json`.
- `vertical/cues.py` (optional): `cues(T)` returns T with extra moments. A simulation runs here: it saves positions and hit times, so picture and sound match exactly.
- `vertical/sound.py`: `sound(m)`: beat, plus a sound on each visual hit.
- `vertical/scene.tsx`: Motion Canvas, centre is 0,0. Time everything from `cues.json`, never fixed seconds.

Recorded voice (channels with `"voice_engine": "gemini"` in `config.json`, now `dadi` and `stories`). The free key allows 10 recordings a day for the whole studio, so record only after BOTH scene reviews passed, once, and again only for a real fault:
1. `lines.json`: each line has `who` (a name from `cast`), `say`, `gap`, and if the mood differs a short English `style`. At most two speakers. `<laugh>`, `<sigh>`, `<gasp>`, `<short pause>` may stand inside `say`. All lines go in one request.
2. Commit the episode folder on a branch `draft/<channel>-<NNN>` (from main) and push that branch.
3. `gh api repos/gh-alpha7/dsa-dekho/actions/workflows/voice.yml/dispatches -X POST -f ref=main -f 'inputs[branch]=draft/...' -f 'inputs[episode]=<channel>/<NNN-slug>'`, wait about 3 minutes, check the run, `git pull` the branch. It adds `vertical/voice.ogg` and `voice.json`: a listener program wrote down what it heard and where each line is.
4. `match` must be at least 0.8 and every `line_match` at least 0.7. Lower means words were swallowed or wrong: change that line's wording and record again, once. For a doha, read the heard text in the run's notice too.
5. Go back to main, bring the episode folder over (`git checkout draft/... -- channels/<channel>/episodes/<NNN-slug>`), build. Changing any spoken word later needs a new recording. If the limit is used up or recording fails, post nothing: never use another voice.

Look:
- Colours from `COL` in `engine/src/kit.tsx`, Anton font, on-screen text in Hinglish with Latin letters.
- Text within x +-490, y -760 to 600. Instagram covers the rest.
- The first frame works as a cover. Something moves in the first second.
- A new visual metaphor and layout every time. Re-skinned old episodes lose reach.
- Quality bar: `channels/dsa/episodes/001-binary-search/vertical/`.
