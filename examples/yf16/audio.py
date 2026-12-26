# Synthesized stems for "The jet that couldn't wait": music.wav (march + drone + button) and sfx.wav. Levels are set later by mix.py.
import numpy as np, wave, sys
SR = 48000
DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 35.24
N = int(DUR * SR) + SR // 10
rng = np.random.default_rng(7)
F = lambda f: f / 30.0  # frame -> seconds

def env(n, a, d, s=0.0, r=0.0):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * (s + (1 - s) * np.exp(-np.maximum(0, t - a) / max(d, 1e-4)))
    if r: e *= np.clip((t[-1] - t) / r, 0, 1)
    return e

def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); z = 0.0
    for i in range(len(x)): z = (1 - a) * x[i] + a * z; y[i] = z
    return y

def lpv(x, fc):  # vectorised one-pole via scipy-free recursion in chunks (fast enough with numpy cumulative trick)
    a = np.exp(-2 * np.pi * fc / SR)
    # exact IIR using lfilter-like loop is slow in python; use FFT-domain approximation
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    H = 1 / np.sqrt(1 + (f / fc) ** 2)
    return np.fft.irfft(X * H, len(x))

def hpv(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    H = (f / fc) / np.sqrt(1 + (f / fc) ** 2)
    return np.fft.irfft(X * H, len(x))

def bpv(x, fc, q=2.0):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-6
    H = 1 / np.sqrt(1 + q * q * (f / fc - fc / f) ** 2)
    return np.fft.irfft(X * H, len(x))

def put(buf, x, t, g=1.0):
    i = int(t * SR)
    if i >= len(buf): return
    x = x[: len(buf) - i]
    buf[i:i + len(x)] += g * x

def tone(freq, dur, kind='saw', vib=0.0):
    n = int(dur * SR); t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(freq * (1 + vib * np.sin(2 * np.pi * 5.5 * t))) / SR
    if kind == 'sin': return np.sin(ph)
    if kind == 'tri': return 2 / np.pi * np.arcsin(np.sin(ph))
    if kind == 'sq': return np.sign(np.sin(ph)) * 0.6
    return 2 * ((ph / (2 * np.pi)) % 1) - 1

noise = lambda d: rng.standard_normal(int(d * SR))
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------------- sfx ----------------
def tick(): n = int(0.03 * SR); return bpv(noise(0.03), 3200, 4) * env(n, 0.0005, 0.008) * 2.5
def bong(f0=196, d=2.0): n = int(d * SR); return (tone(f0, d, 'sin') + 0.6 * tone(f0 * 2.01, d, 'sin') + 0.3 * tone(f0 * 3.2, d, 'sin')) * env(n, 0.003, d / 3)
def crash(d=1.6): n = int(d * SR); return (lpv(noise(d), 1500) * 0.8 + bpv(noise(d), 3000, 1.0) * 0.4) * env(n, 0.005, d / 3) * (0.6 + 0.4 * np.abs(np.sin(np.linspace(0, 40, n))))
def rumble(d=2.0): n = int(d * SR); return lpv(noise(d), 160) * 2.5 * np.sin(np.pi * np.linspace(0, 1, n))
def chirp(): n = int(0.12 * SR); return np.sin(2 * np.pi * np.cumsum(np.linspace(3200, 4200, n)) / SR) * env(n, 0.005, 0.05) * 0.4
sfx = np.zeros(N)
def horn():
    d = 0.5; x = (tone(330, d, 'sq') + tone(415, d, 'sq')) * env(int(d * SR), 0.01, 0.3, 0.7, 0.05); return lpv(x, 1800)
def fall():
    n = int(0.6 * SR); return np.sin(2 * np.pi * np.cumsum(np.linspace(1800, 500, n)) / SR) * env(n, 0.01, 0.5, 0.6, 0.05) * 0.4
def chatter(d):
    x = bpv(noise(d), 700, 1.2) * (0.6 + 0.4 * np.abs(np.sin(np.linspace(0, d * 9, int(d * SR)))) ** 2); return x
def sparkle():
    out = np.zeros(int(0.8 * SR))
    for k, f0 in enumerate([2093, 2637, 3136, 4186]):
        x = ting(f0, 0.4); out[int(k * 0.07 * SR):int(k * 0.07 * SR) + len(x)] += x
    return out
def whoosh(d=0.5, f0=400, f1=2500):
    n = int(d * SR); x = noise(d); tt = np.linspace(0, 1, n)
    y = np.zeros(n)
    for k, (a, b) in enumerate(zip(range(0, n, n // 8), list(range(n // 8, n, n // 8)) + [n])):
        fc = f0 + (f1 - f0) * (k / 7)
        y[a:b] = bpv(x, fc, 1.5)[a:b]
    return y * np.sin(np.pi * tt) ** 1.5
def thunk(f=70, d=0.35):
    n = int(d * SR); return (np.sin(2 * np.pi * np.cumsum(np.linspace(f * 1.8, f, n)) / SR) + 0.3 * lpv(noise(d), 400)) * env(n, 0.002, d / 4)
def ting(f=2400, d=0.8):
    n = int(d * SR); return (tone(f, d, 'sin') + 0.5 * tone(f * 2.76, d, 'sin') + 0.25 * tone(f * 5.4, d, 'sin')) * env(n, 0.001, d / 3.5) * 0.5
def knock(f=900): n = int(0.08 * SR); return bpv(noise(0.08), f, 3) * env(n, 0.001, 0.02) * 2
def rustle(d=0.6): n = int(d * SR); return bpv(noise(d), 3500, 0.6) * (0.5 + 0.5 * np.abs(np.sin(np.linspace(0, 25, n)))) * np.sin(np.pi * np.linspace(0, 1, n)) * 0.5
def pop(): n = int(0.12 * SR); return np.sin(2 * np.pi * np.cumsum(np.linspace(300, 900, n)) / SR) * env(n, 0.002, 0.04)
def step(): n = int(0.06 * SR); return lpv(noise(0.06), 900) * env(n, 0.001, 0.015) * 1.5
def engine(d, rpm=1.0, start=1.0):
    n = int(d * SR); tt = np.arange(n) / SR
    f = 32 * rpm * (1 + 0.15 * np.sin(2 * np.pi * 0.7 * tt))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sign(np.sin(ph)) * 0.5 + 0.4 * np.sin(2 * ph) + 0.3 * lpv(noise(d), 300)
    return lpv(x, 500) * 0.6
def boom(): n = int(0.5 * SR); return np.sin(2 * np.pi * np.cumsum(np.linspace(90, 50, n)) / SR) * env(n, 0.01, 0.15) * (1 + 0.5 * np.sin(2 * np.pi * 18 * np.arange(n) / SR))
def burst(k=5):
    out = np.zeros(int(0.6 * SR))
    for i in range(k):
        n = int(0.07 * SR); x = lpv(noise(0.07), 1200) * env(n, 0.001, 0.02) * 1.5
        out[int(i * 0.09 * SR):int(i * 0.09 * SR) + n] += x
    return out
def sadtrom(notes, t0, d=0.42):
    for i, m in enumerate(notes):
        dd = d * (2.2 if i == len(notes) - 1 else 1)
        x = tone(mtof(m), dd, 'saw', vib=0.012 if i == len(notes) - 1 else 0.003)
        x = lpv(x, 900) * env(int(dd * SR), 0.03, 0.4, 0.6, 0.1)
        put(sfx, x, t0 + i * d, 0.35)

def flutter(d):
    x = bpv(noise(d), 2500, 0.8) * (0.4 + 0.6 * np.abs(np.sin(np.linspace(0, d * 40, int(d * SR))))); return x
def ding(f0=1760): return ting(f0, 0.9) * 0.9
def ripp(d=0.4): n = int(d * SR); return hpv(noise(d), 1200) * (0.5 + 0.5 * np.abs(np.sin(np.linspace(0, 60, n)))) * env(n, 0.005, d / 2)
# ---------------- music: brisk march (snare + plucked bass + pad), stops at "He survived the war" ----------------
music = np.zeros(N)
BPM = 112; beat = 60 / BPM
STOP = F(806)
pluck = lambda m, d=0.22: lpv(tone(mtof(m), d, 'tri') + 0.4 * tone(mtof(m), d, 'saw'), 2600) * env(int(d * SR), 0.002, 0.08)
bassl = lambda m, d=0.3: lpv(tone(mtof(m), d, 'tri'), 700) * env(int(d * SR), 0.003, 0.15)
snare = lambda: bpv(noise(0.12), 2000, 0.8) * env(int(0.12 * SR), 0.001, 0.04)
prog = [45, 45, 50, 52, 45, 48, 50, 52]
mel = [69, None, 72, 74, 76, None, 74, 72, 69, None, 67, 69, 72, None, None, None]
t = 0.0; i = 0
while t < STOP:
    root = prog[(i // 4) % 8]
    put(music, bassl(root - 12 if i % 2 == 0 else root - 5), t, 0.7)
    if i % 2 == 1:
        for m in (root + 12, root + 15, root + 19): put(music, pluck(m, 0.18), t, 0.14)
    if i % 2 == 0: put(music, thunk(65, 0.18), t, 0.4)
    else: put(music, snare(), t, 0.35)
    put(music, snare(), t + beat / 2, 0.12)
    mm = mel[i % 16]
    if mm is not None and i >= 4: put(music, pluck(mm, 0.26), t, 0.22)
    t += beat; i += 1
music[int(STOP * SR):] = 0
fade = int(0.2 * SR); music[int(STOP * SR) - fade:int(STOP * SR)] *= np.linspace(1, 0, fade)
dr = lpv(tone(mtof(33), DUR - STOP, 'saw') * 0.4 + tone(mtof(40), DUR - STOP, 'saw') * 0.3, 240) * env(int((DUR - STOP) * SR), 0.4, 99, 1, 0.4)
put(music, dr, STOP, 0.45)
bt = sum(tone(mtof(m), 1.6, 'tri') for m in [57, 64, 69, 73, 76]) / 5 * env(int(1.6 * SR), 0.005, 0.7)
put(music, lpv(bt, 2600), F(850), 0.9)

# ---------------- sfx ----------------
def plink(f0=900): n = int(0.18 * SR); return np.sin(2 * np.pi * np.cumsum(np.linspace(f0 * 1.6, f0, n)) / SR) * env(n, 0.002, 0.05)
def squeal(d=0.9): n = int(d * SR); return bpv(np.sign(np.sin(2 * np.pi * np.cumsum(np.linspace(700, 380, n)) / SR)), 1200, 1.5) * env(n, 0.02, d / 2) * 0.5
def splash(d=1.0): n = int(d * SR); return (hpv(noise(d), 600) * 0.6 + lpv(noise(d), 500) * 0.8) * env(n, 0.01, d / 3)
def hiss(d=0.5): n = int(d * SR); return hpv(noise(d), 3000) * np.sin(np.pi * np.linspace(0, 1, n)) * 0.5
def jet(d, w0=900, w1=1400, roar=1.0):
    n = int(d * SR); tt = np.linspace(0, 1, n)
    wh = np.sin(2 * np.pi * np.cumsum(np.linspace(w0, w1, n)) / SR) * 0.18 + np.sin(2 * np.pi * np.cumsum(np.linspace(w0 * 2.02, w1 * 2.02, n)) / SR) * 0.06
    r = lpv(noise(d), 700) * 1.2 * roar + bpv(noise(d), 2400, 0.7) * 0.25
    return (wh + r) * np.minimum(1, np.minimum(tt * d / 0.15, (1 - tt) * d / 0.25))
def scrape(d=0.8): n = int(d * SR); return (bpv(noise(d), 3800, 2.5) * 1.4 + bpv(np.sign(np.sin(2 * np.pi * np.cumsum(np.linspace(1900, 1300, n)) / SR)), 2000, 2) * 0.4) * env(n, 0.005, d / 2.2)
put(sfx, jet(4.2, 1000, 1500, 1.2), F(0), 0.6); put(sfx, whoosh(0.6, 300, 1500), F(50), 0.35); put(sfx, pop(), F(70), 0.45)
put(sfx, whoosh(0.7, 300, 1600), F(124), 0.3); put(sfx, jet(3.5, 500, 520, 0.25), F(128), 0.25); put(sfx, pop(), F(140), 0.4)
put(sfx, jet(3.0, 520, 560, 0.3), F(232), 0.3); put(sfx, knock(900), F(300), 0.4); put(sfx, jet(1.5, 600, 1000, 0.7), F(320), 0.45)
put(sfx, jet(3.2, 1000, 1300, 1.0), F(365), 0.55)
for k in range(6): put(sfx, thunk(90, 0.2), F(380 + k * 13), 0.35)
put(sfx, jet(2.2, 1300, 1350, 1.0), F(458), 0.55); put(sfx, scrape(0.9), F(466), 0.9); put(sfx, thunk(70, 0.35), F(466), 0.7)
put(sfx, jet(3.0, 1300, 1800, 1.4), F(524), 0.6); put(sfx, whoosh(0.8, 400, 2600), F(554), 0.45); put(sfx, rumble(1.2), F(556), 0.35)
put(sfx, jet(1.4, 1800, 1500, 0.9), F(576), 0.45); put(sfx, pop(), F(586), 0.45)
put(sfx, whoosh(0.6, 300, 1500), F(612), 0.3); put(sfx, pop(), F(622), 0.4)
for k in range(8): put(sfx, tick(), F(626 + k * 5), 0.5)
put(sfx, jet(2.4, 1200, 900, 0.9), F(630), 0.5); put(sfx, squeal(0.6), F(684), 0.35); put(sfx, thunk(80, 0.35), F(684), 0.6); put(sfx, ding(1760), F(690), 0.3)
put(sfx, whoosh(0.6, 300, 1500), F(708), 0.3); put(sfx, pop(), F(718), 0.45); put(sfx, chatter(2.4), F(722), 0.3); put(sfx, jet(2.4, 1000, 1700, 1.2), F(730), 0.5); put(sfx, whoosh(0.8, 400, 2600), F(766), 0.4)
put(sfx, jet(2.4, 560, 600, 0.3), F(806), 0.3)
for f0 in (816, 830): put(sfx, thunk(120, 0.2), F(f0 + 4), 0.45)
put(sfx, jet(0.6, 900, 1400, 0.8), F(846), 0.45); put(sfx, thunk(70, 0.35), F(860), 0.6); put(sfx, sparkle(), F(850), 0.35)

def save(name, x):
    x = x[: int(DUR * SR)]
    pk = np.max(np.abs(x)) or 1
    x = x / pk * 0.9
    with wave.open(name, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
save('music.wav', music); save('sfx.wav', sfx)
print('stems written', DUR)
