# Synthesized stems for "The Pig War": music.wav (march + drone + button) and sfx.wav. Levels are set later by mix.py.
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
# ---------------- music: jaunty folk march (fiddle-ish plucks + oom-pah), stops at the twist ----------------
music = np.zeros(N)
BPM = 120; beat = 60 / BPM
STOP = F(787)
pluck = lambda m, d=0.25: lpv(tone(mtof(m), d, 'saw'), 2600) * env(int(d * SR), 0.002, 0.09)
bassl = lambda m, d=0.3: lpv(tone(mtof(m), d, 'tri'), 700) * env(int(d * SR), 0.003, 0.15)
prog = [57, 62, 64, 57]
mel = [69, 73, 76, 73, 74, 78, 76, 73, 71, 74, 73, 69, 68, 71, 69, None]
t = 0.0; i = 0
while t < STOP:
    root = prog[(i // 8) % 4]
    put(music, bassl(root - 12 if i % 2 == 0 else root - 5), t, 0.7)
    put(music, pluck(root + [0, 4, 7, 12][i % 4], 0.2), t + beat / 2, 0.28)
    if i % 2 == 0: put(music, thunk(65, 0.2), t, 0.5)
    mm = mel[i % 16]
    if mm is not None and i >= 4: put(music, pluck(mm + 12, 0.22), t, 0.22)
    t += beat; i += 1
music[int(STOP * SR):] = 0
fade = int(0.15 * SR); music[int(STOP * SR) - fade:int(STOP * SR)] *= np.linspace(1, 0, fade)
dr = lpv(tone(mtof(45), DUR - STOP, 'saw') * 0.4 + tone(mtof(52), DUR - STOP, 'saw') * 0.3, 260) * env(int((DUR - STOP) * SR), 0.4, 99, 1, 0.3)
put(music, dr, STOP, 0.45)
bt = sum(tone(mtof(m), 1.4, 'tri') for m in [45, 52, 57, 60, 64]) / 5 * env(int(1.4 * SR), 0.005, 0.6)
put(music, lpv(bt, 2400), F(826), 0.9)

# ---------------- sfx ----------------
def honk(f0=330, d=0.22): n = int(d * SR); return bpv(np.sign(np.sin(2 * np.pi * np.cumsum(f0 + 60 * np.sin(np.linspace(0, 3, n))) / SR)), 1100, 1.3) * env(n, 0.01, d / 2)
def gobble(): d = 0.5; n = int(d * SR); x = bpv(np.sign(np.sin(2 * np.pi * np.cumsum(500 + 200 * np.sign(np.sin(np.linspace(0, 70, n)))) / SR)), 1400, 1.5); return x * env(n, 0.01, 0.25)
def creak(d=0.5): n = int(d * SR); return bpv(np.sign(np.sin(2 * np.pi * np.cumsum(np.linspace(180, 260, n)) / SR)), 900, 3) * np.sin(np.pi * np.linspace(0, 1, n)) * 0.6
def splat(): n = int(0.25 * SR); return lpv(noise(0.25), 700) * env(n, 0.002, 0.08) * 2
def hoot(): d = 0.9; n = int(d * SR); x = tone(392, d, 'sin') * (np.abs(np.sin(np.linspace(0, 2 * np.pi, n))) ** 2); return lpv(x, 900)
def bell(f0=523): return bong(f0, 1.6) * 0.8
def neigh(d=0.9, f0=700):
    n = int(d * SR); tt = np.linspace(0, 1, n)
    f = f0 * (1.4 - 0.6 * tt) * (1 + 0.08 * np.sin(2 * np.pi * 22 * tt * d))
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5 + 0.3 * bpv(noise(d), 1500, 1.0)
    return bpv(x, 1300, 1.2) * env(n, 0.02, d / 2, 0.3, 0.1)
def boing(): n = int(0.5 * SR); return np.sin(2 * np.pi * np.cumsum(220 + 160 * np.sin(np.linspace(0, 18, n)) * np.linspace(1, 0.2, n)) / SR) * env(n, 0.003, 0.25)
def hoof(): n = int(0.07 * SR); return bpv(noise(0.07), 1100, 3) * env(n, 0.001, 0.02) * 2
def buzz(d): n = int(d * SR); return bpv(np.sign(np.sin(2 * np.pi * np.cumsum(220 + 30 * np.sin(np.linspace(0, d * 13, n))) / SR)), 900, 2.5) * 0.3
def snore(d=1.2): n = int(d * SR); return lpv(noise(d), 300) * (np.abs(np.sin(np.linspace(0, np.pi * 2, n))) ** 3) * 1.5
def coin(): return ting(3100, 0.5) * 0.8
def splash(): n = int(0.5 * SR); return (lpv(noise(0.5), 1400) * 1.2 + hpv(noise(0.5), 3000) * 0.4) * env(n, 0.004, 0.16)
def crunch(): n = int(0.12 * SR); return bpv(noise(0.12), 1800, 1.0) * env(n, 0.002, 0.04) * 1.6
def water(d): n = int(d * SR); return bpv(noise(d), 600, 0.7) * (0.6 + 0.4 * np.sin(np.linspace(0, d * 3, n))) * 0.4
put(sfx, chatter(4.8), 0.2, 0.06)
put(sfx, pop(), F(66), 0.45); put(sfx, ting(2600, 0.5), F(68), 0.35)
for c in (150, 210, 375, 452, 527, 580, 642, 730, 787): put(sfx, whoosh(0.3, 500, 2400), F(c - 5), 0.3)
put(sfx, thunk(70, 0.35), F(164), 0.7)
put(sfx, water(5.6), F(210), 0.25)
for k in range(10): put(sfx, rustle(0.3), F(230) + k * 0.45, 0.25)
put(sfx, pop(), F(330), 0.45)
put(sfx, ting(2400, 0.6), F(392), 0.45); put(sfx, sparkle(), F(396), 0.3)
put(sfx, water(4.4), F(452), 0.25)
for f0 in (462, 478, 494): put(sfx, splash(), F(f0), 0.6); put(sfx, boom(), F(f0), 0.25)
for k in range(9): put(sfx, crunch(), F(530) + k * 0.19, 0.4)
put(sfx, pop(), F(596), 0.45)
put(sfx, rustle(0.5), F(664), 0.45); put(sfx, pop(), F(668), 0.4)
put(sfx, thunk(60, 0.4), F(748), 0.8)
put(sfx, water(2.6), F(787), 0.25); put(sfx, sparkle(), F(795), 0.3)
put(sfx, thunk(90, 0.2), F(802), 0.4)
put(sfx, boing(), F(826), 0.55)

def save(name, x):
    x = x[: int(DUR * SR)]
    pk = np.max(np.abs(x)) or 1
    x = x / pk * 0.9
    with wave.open(name, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
save('music.wav', music); save('sfx.wav', sfx)
print('stems written', DUR)
