# DSA Dekho: how to make one episode
Instagram @dsa.dekho. One DSA idea per Reel, 30-55 s, Hinglish. Each run adds ONE folder `episodes/NNN-slug/`; the GitHub workflow builds and posts it. Never edit `published.json`, the workflow or an old episode.

0. Run `python3 publish.py waiting`. If it prints 4 or more, stop: the queue is full.
1. Take the top of `topics.md`. When fewer than 5 are left, add 10 new DSA ideas that differ from everything in Done. Read `episodes/001-binary-search/` (the quality bar) and `engine/src/kit.tsx`.
2. Find the hook first: a surprising TRUE number or a dare, tied to daily Indian life. One picture must carry the whole idea and change on every line. Check every number by running code. End with a question that has one right answer, stored in `meta.json` as `answer`.
3. Files:
   - `lines.json`: id, say (Devanagari, English terms too, numbers spelled out), gap after in seconds.
   - `cues.py` (optional): extra moments from voice timing. `sound.py`: beat, plus a sound on each visual hit.
   - `scene.tsx`: Motion Canvas, 1080x1920, centre is 0,0. Time everything from `cues.json`, never fixed seconds. On-screen text is Hinglish in Latin letters, Anton font.
   - `meta.json`: title, topic, answer, cover_ms, check_at (6-10 busy moments), caption (hook, one-line idea, question, max 5 hashtags).
4. Look: colours in `COL` only. Keep text within x +-490, y -760 to 600 (Instagram covers the rest). First frame must work as a cover. New visual metaphor and layout every time: no re-skinned old episode, because repetitive templated videos lose reach and monetisation.
5. `python3 build.py episodes/NNN-slug --stills`, LOOK at every image in `engine/stills`, fix overlaps, cut-off or tiny text and wrong numbers. Then the full build must print OK.
6. Only then move the topic to Done, commit the new folder and `topics.md`, push to main. If it is not good or not correct, push nothing and say why.
