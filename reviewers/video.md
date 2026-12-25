# Reviewers: finished video
Video: `out/<channel>-<episode>.mp4`. Exact times: `work/<channel>-<episode>/cues.json`. Do not edit anything. Pull frames with ffmpeg, and look at the images:
`ffmpeg -loglevel error -i VIDEO -vf "fps=1,scale=360:-1,tile=5x4" /tmp/sheet%d.jpg`, and full-size frames with `-ss SECONDS -frames:v 1`.

**video-look**: overlapping, cut-off or tiny text; text outside x +-490, y -760 to 600 (from the centre); spelling; any number on screen that differs from the script or is wrong; captions that do not match the line spoken at that time in `cues.json`; an empty or broken frame.

**video-watch**: pull 6 frames from the first 2 seconds. Does frame 0 stop the thumb and work as a cover? Does the picture change on every line? Any stretch over 3 seconds where nothing new happens? Is the idea understandable with the sound off? Does the ending land without dead time? If `meta.json` has `loop: true`, play the last second into the first (frames side by side): any jump in pose, camera or speed is a fail. Check loudness with ffmpeg `ebur128` (about -14 LUFS) and `silencedetect` for unplanned gaps. If the channel folder has `mix.json`, read `sound.py` too: drums, fast tunes or a row of effects under a spoken line is a fail; they belong between the lines.

You cannot hear the voice, so do not claim to have judged pronunciation.
Reply: `PASS` or `FAIL` on the first line, then each problem with its time in seconds.
