# Dekho studio: rules for every channel
Code-drawn short videos, posted automatically. One run makes ONE episode for EACH channel it was given (`python3 publish.py turns`), one after the other; the steps below are for one episode. Then read `channels/<channel>/CLAUDE.md` (tone, topics, limits) and `formats/vertical/GUIDE.md` (files, size, look).

Never edit: any `published.json`, the workflow, `schedule.json`, `config.json`, or an old episode. Never put a token in a file: this repo is public.

1. `python3 publish.py waiting <channel>`. If it prints 4 or more, stop: the queue is full.
2. Take the top of the channel's `topics.md`. When fewer than 5 are left, add 10 new ideas that differ from everything in Done.
3. Write `channels/<channel>/episodes/NNN-slug/content.json` and `vertical/lines.json` (for a silent channel, content.json only).
4. **Scene review.** Start TWO separate agents at the same time, one with `reviewers/facts.md`, one with `reviewers/hook.md`. Give each only the reviewer file, the channel guide and the episode path, not your reasoning. Record each verdict exactly as given: `python3 review.py pass|fail <channel>/<episode> scene-facts|scene-hook "reason"`.
5. Build the scene: stills first, LOOK at each image, fix, then the full build until it prints OK.
6. **Video review.** Two new agents with `reviewers/video.md`, one for `video-look`, one for `video-watch`. Record both the same way.
7. A fail: fix what the reviewer named, then ask that stage's two reviewers again, once. A second fail: throw the episode away, move the topic to the end of `topics.md` with the reason, push only `topics.md`.
   A pass is tied to the files. Any later change voids it, so a changed file means a new review. Never record a pass that no agent gave. If you cannot start agents, push no episode and say so.
8. `python3 review.py status <channel>/<episode>` must print `missing: nothing`. Move the topic to Done, commit the episode folder, `topics.md` and any new shared code in the channel folder (such as `moves.ts`), `git pull --rebase`, push to main.
