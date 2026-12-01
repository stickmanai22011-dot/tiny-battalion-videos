# Engines for the auto-posted channels

Each folder is a finished, working faceless-shorts project (the skill's style example, adapted). Copy one to start the next video:

| folder | channel | style | notes |
|---|---|---|---|
| `seethru-knuckles` | SeeThru | Inside Out (flat 2D x-ray) | captions maxW 820 (phone-safe) |
| `bte-hero` | Born Too Early | Paper Atlas (cut paper history) | caption strip moved to y 1480, maxW 820 |
| `bg-brainfreeze` | Body Glitch | Deep Dive 3D (three.js) | captions y 1440, maxW 820; render with SOFTWARE_GL=1 QS='&res=0.6&aa=0&shadow=1024' FPS=24 |

Word timing: Whisper can't download in the cloud workspace, so every project has `tools/align.py`
(`<skill>/scripts/py tools/align.py .` after voice.py) instead of words.py.
