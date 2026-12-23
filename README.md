# Dekho studio
Code-drawn short videos for several channels, posted automatically.
- `channels/<name>/`: guide, topics, episodes and post record of one channel. `formats/`: how a video is made. `platforms/`: where it goes. `reviewers/`: the four checks before posting. `engine/`: shared animation and sound.
- `schedule.json`: active channels and hours between posts. Now: one reel every 30 minutes, channels in turn. `dadi` comes up less often because the free voice allows 10 recordings a day. One hourly Claude run makes the reels of both half hours.
- `.github/workflows/reel.yml` builds and posts the next reviewed episode.

New channel: copy a folder in `channels/`, fill `handle` and `ig_user_id` in `config.json`, add the token as the GitHub secret named in `token_secret`, then add the channel to `schedule.json`.
Needs Node 22, Python 3, ffmpeg, Chrome. Voice: Kokoro (runs locally).
