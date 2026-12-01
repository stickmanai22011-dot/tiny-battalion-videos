"""Word timings without Whisper (its model host is blocked here): data/lines.json (exact line times from voice.py)
+ data/narration.wav -> data/words.json. Inside each line, the speech span is trimmed by energy; words are spread by
letter weight, and each comma / full stop is snapped to the quietest gap of the audio near its estimated spot."""
import json, re, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile

P = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
L = json.loads((P / 'data/lines.json').read_text())
sr, a = wavfile.read(P / 'data/narration.wav'); a = a.astype(np.float64)
if a.ndim > 1: a = a.mean(1)
hop = int(sr * 0.01); n = len(a) // hop
e = np.sqrt(np.array([np.mean(a[i * hop:(i + 1) * hop] ** 2) for i in range(n)]) + 1e-9)
e = np.convolve(e, np.ones(5) / 5, 'same'); thr = np.percentile(e, 35)
fr = lambda t: int(t * 100)
words = []
for ln in L['lines']:
    s, en = ln['start'], ln['end']
    i0, i1 = fr(s), min(fr(en), n - 1)
    while i0 < i1 and e[i0] < thr: i0 += 1
    while i1 > i0 and e[i1] < thr: i1 -= 1
    s2, e2 = i0 / 100, i1 / 100
    toks = ln['text'].split()
    wt = [max(2, len(re.sub(r'[^A-Za-z0-9]', '', w))) + 1.5 for w in toks]
    pause = [5.0 if re.search(r'[.?!]$', w) else 3.0 if re.search(r'[,;:]$', w) else 0 for w in toks]
    tot = sum(wt) + sum(pause[:-1])
    k = (e2 - s2) / tot; t = s2; est = []
    for j, w in enumerate(toks):
        est.append([t, t + wt[j] * k]); t += wt[j] * k + (pause[j] * k if j < len(toks) - 1 else 0)
    # snap the start of each word after punctuation to the end of the nearest quiet gap
    for j in range(len(toks) - 1):
        if not pause[j]: continue
        c = fr((est[j][1] + est[j + 1][0]) / 2); lo, hi = max(i0, c - 35), min(i1, c + 35)
        if hi <= lo: continue
        q = lo + int(np.argmin(e[lo:hi]))
        g1 = q
        while g1 < hi and e[g1] < thr: g1 += 1
        g0 = q
        while g0 > lo and e[g0] < thr: g0 -= 1
        # rescale words before and after the gap within their segments
        new_end, new_start = g0 / 100, g1 / 100
        prev0 = next((m for m in range(j, -1, -1) if m == 0 or pause[m - 1]), 0)
        span_old = est[j][1] - est[prev0][0]; span_new = new_end - est[prev0][0]
        if span_old > 0 and span_new > 0.1:
            for m in range(prev0, j + 1):
                est[m] = [est[prev0][0] + (est[m][0] - est[prev0][0]) * span_new / span_old, est[prev0][0] + (est[m][1] - est[prev0][0]) * span_new / span_old]
        nxt = next((m for m in range(j + 1, len(toks)) if pause[m] or m == len(toks) - 1), len(toks) - 1)
        span_old = est[nxt][1] - est[j + 1][0]; span_new = est[nxt][1] - new_start
        if span_old > 0 and span_new > 0.1:
            base = est[j + 1][0]
            for m in range(j + 1, nxt + 1):
                est[m] = [new_start + (est[m][0] - base) * span_new / span_old, new_start + (est[m][1] - base) * span_new / span_old]
    for j, w in enumerate(toks):
        words.append({'w': re.sub(r'[^\w\'-]', '', w), 'line': ln['i'], 's': round(est[j][0], 3), 'e': round(est[j][1], 3)})
(P / 'data/words.json').write_text(json.dumps(words, indent=1))
print(len(words), 'words ->', P / 'data/words.json')
