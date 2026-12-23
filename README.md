# Dekho studio
Code-drawn short videos for several channels, posted automatically.
- `channels/<name>/`: guide, topics, episodes and post record of one channel. `formats/`: how a video is made. `platforms/`: where it goes. `reviewers/`: the four checks before posting. `engine/`: shared animation and sound.
- `schedule.json`: active channels and hours between posts. Now: one reel an hour from 06:34 to 00:34 Indian time, four channels in turn, so 4-5 a day each. Nothing at night. Few and good beats many: each run spends its whole hour on one episode.
- `.github/workflows/reel.yml` builds and posts the next reviewed episode.

New channel: follow `NEW_CHANNEL.md`. `new_channel.py` makes the folder; once its token is saved as a secret, `connect.yml` checks it and adds the channel to `schedule.json` by itself.
Needs Node 22, Python 3, ffmpeg, Chrome. Voice: Kokoro (runs locally).
