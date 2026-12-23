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

Look:
- Colours from `COL` in `engine/src/kit.tsx`, Anton font, on-screen text in Hinglish with Latin letters.
- Text within x +-490, y -760 to 600. Instagram covers the rest.
- The first frame works as a cover. Something moves in the first second.
- A new visual metaphor and layout every time. Re-skinned old episodes lose reach.
- Quality bar: `channels/dsa/episodes/001-binary-search/vertical/`.
