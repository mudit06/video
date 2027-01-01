"""Softens harsh "s" and "sh" sounds in a finished voice track, in place: <venv>/python -I deess.py <voice.wav>
Only the 4.6-11 kHz band is turned down, only while it is louder than THR, by at most MAXCUT dB. The rest is untouched."""
import sys, numpy as np, soundfile as sf
THR, RATIO, MAXCUT = -27.0, 3.5, 9.0
p = sys.argv[1]; info = sf.info(p); x, sr = sf.read(p, always_2d=True); N, H = 1024, 256; win = np.hanning(N + 1)[:-1]; fr = np.fft.rfftfreq(N, 1 / sr)
ramp = np.clip(np.minimum((fr - 4000) / 900, (12500 - fr) / 1500), 0, 1); band = (fr >= 4600) & (fr <= 11000); cuts = []
def chan(c):
    pad = np.concatenate([np.zeros(N), c, np.zeros(2 * N)]); out = np.zeros_like(pad); n = (len(pad) - N) // H; prev = 0.0
    for a in range(0, n, 20000):
        k = np.arange(a, min(n, a + 20000)); F = np.fft.rfft(np.lib.stride_tricks.sliding_window_view(pad, N)[k * H] * win, axis=1)
        lvl = 10 * np.log10((np.abs(F[:, band]) ** 2).sum(1) * 2 / N / (win ** 2).sum() + 1e-12)
        cut = np.clip((lvl - THR) * (1 - 1 / RATIO), 0, MAXCUT); cut = np.maximum(cut, np.maximum(np.roll(cut, 1), np.roll(cut, -1)) * .7); cuts.append(cut)
        F *= 10 ** (-cut[:, None] * ramp[None] / 20); y = np.fft.irfft(F, N, axis=1) * win
        for j in range(4):   # overlap-add, four interleaved passes
            q = k[(k - a) % 4 == j]; y4 = y[(k - a) % 4 == j].ravel(); s = q[0] * H; out[s:s + len(y4)] += y4
    return out[N:N + len(c)] / (win ** 2).reshape(4, H).sum(0).mean()
y = np.stack([chan(x[:, i]) for i in range(x.shape[1])], 1); sf.write(p, y.astype(np.float32), sr, subtype=info.subtype); c = np.concatenate(cuts)
print(f'deess: {p}: cut up to {c.max():.1f} dB, active {(c > 1).mean() * 100:.1f}% of the time, peak {np.abs(y).max():.2f}')
