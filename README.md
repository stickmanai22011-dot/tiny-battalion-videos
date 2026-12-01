# Daily videos

Each scheduled task pushes its finished video here on the `videos` branch, in `<channel>/<YYYY-MM-DD>/`:

- `video.mp4` — the final 1080x1920 Short
- `cover.jpg` — the thumbnail / cover
- `meta.json` — `{"channel": "<exact YouTube channel name>", "title", "description", "tags": [], "category_id": "27", "made_for_kids": false}`

The 6:30 PM posting task uploads every folder that has no `posted.json` yet to the matching YouTube channel through Zapier,
then writes `posted.json` (`{"video_id", "url", "posted_at"}`) so nothing is posted twice.

Channels: `survive-in-3-steps` (Survive3Steps), `born-too-early` (Born Too Early), `seethru` (SeeThru), `body-glitch` (Body Glitch).
`2026-12-01-part1-india/` is Tiny Battalion, which the owner posts by hand: the posting task never touches it.
