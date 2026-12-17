# Daily videos

Each scheduled task pushes its finished video here on the `videos` branch, in `<channel>/<YYYY-MM-DD>/`:

- `video.mp4` — the final 1080x1920 Short
- `cover.jpg` — the thumbnail / cover
- `meta.json` — `{"channel": "<exact YouTube channel name>", "title", "description", "tags": [], "category_id": "27", "made_for_kids": false}`

The 6:30 PM posting task uploads every folder that has no `posted.json` yet to the matching YouTube channel through Zapier,
then writes `posted.json` (`{"video_id", "url", "posted_at"}`) so nothing is posted twice.

Channels: `survive-in-3-steps` (Survive3Steps), `mindset-survivors` (MindsetSurvivors), `mindset-after-hours` (MindsetAfterHours), `mindset-mixups` (MindsetMixups). The three mindset folders also hold `log.json` (what the video was about, so nothing repeats) and `episode.js` (its drawing code).
Stopped: `born-too-early/`, `seethru/` and `body-glitch/` are old videos from before those channels were renamed: never post them.
`tiny-battalion/` is Tiny Battalion (YouTube channel BraveStoriez): posted by the 6:30 PM task like the others. Its video.mp4 is the YouTube version with the song mixed in (`tiny-battalion/song.mp3`, never a folder of its own). `2026-12-01-part1-india/` is the old original render, kept for reference: never post it.
