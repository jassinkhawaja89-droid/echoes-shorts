# Synthesized stems for "The Emu War": music.wav (march + drone + button) and sfx.wav. Levels are set later by mix.py.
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

# ---------------- music: sneaky Paris caper ----------------
music = np.zeros(N)
BPM = 112; beat = 60 / BPM
STOP = F(748)
pluck = lambda m, d=0.3: lpv(tone(mtof(m), d, 'tri'), 900) * env(int(d * SR), 0.003, 0.12)
brush = lambda: hpv(noise(0.12), 4000) * env(int(0.12 * SR), 0.002, 0.04) * 0.35
# D minor walking bass + accordion-ish melody
bass = [33, 36, 40, 36, 38, 41, 40, 36, 33, 36, 40, 43, 40, 39, 38, 35]
mel = [69, None, 72, 71, 69, None, 64, None, 65, 67, 69, None, 71, 72, 71, 68]
t = 0.0; i = 0
while t < STOP:
    m = bass[i % 16]
    put(music, pluck(m - 12 + 12, 0.32), t, 0.7)
    if i % 2 == 1: put(music, brush(), t, 1.0)
    put(music, brush(), t + beat * 0.66, 0.5)
    mm = mel[i % 16]
    if mm is not None and (i // 16) % 2 == 0 or (mm is not None and i > 64):
        x = (tone(mtof(mm), beat * 0.9, 'sq', vib=0.006) * 0.5 + tone(mtof(mm) * 1.005, beat * 0.9, 'saw', vib=0.006) * 0.4)
        put(music, lpv(x, 2200) * env(len(x), 0.02, 0.4, 0.5, 0.05), t, 0.16)
    if (i // 16) % 2 == 1 and i % 4 == 0:  # chord stabs on the second half
        ch = sum(tone(mtof(n), beat * 0.4, 'saw') for n in [57, 60, 64]) / 3
        put(music, lpv(ch, 1600) * env(len(ch), 0.005, 0.1), t + beat / 2, 0.2)
    t += beat; i += 1
music[int(STOP * SR):] = 0
fade = int(0.15 * SR); music[int(STOP * SR) - fade:int(STOP * SR)] *= np.linspace(1, 0, fade)
dr = lpv(tone(mtof(26), DUR - STOP, 'saw') * 0.5 + tone(mtof(33), DUR - STOP, 'saw') * 0.3, 200) * env(int((DUR - STOP) * SR), 0.3, 99, 1, 0.3)
put(music, dr, STOP, 0.6)
# button on "again"
bt = sum(tone(mtof(m), 1.4, 'saw') for m in [45, 52, 57, 60, 64]) / 5 * env(int(1.4 * SR), 0.005, 0.5)
put(music, lpv(bt, 2800), F(808), 1.0)
put(music, hpv(noise(1.0), 5000) * env(int(1.0 * SR), 0.001, 0.4), F(808), 0.25)

# ---------------- sfx ----------------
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
def ambience(a, b, kind):
    d = F(b - a); x = lpv(noise(d), 500) * 0.5 + (chatter(d) * 0.4 if kind == 'street' else 0)
    x *= np.minimum(1, np.minimum(np.arange(len(x)) / (0.2 * SR), (len(x) - np.arange(len(x))) / (0.2 * SR)))
    put(sfx, x, F(a), 0.15)
def crackle(d):
    n = int(d * SR); x = lpv(noise(d), 600) * 0.35
    for k in range(int(d * 10)):
        i0 = int(rng.random() * (n - 800)); m = int(0.004 * SR); x[i0:i0 + m] += hpv(noise(m / SR), 2000)[:m] * env(m, 0.0005, 0.001) * (1 + rng.random() * 2)
    return x
def clang(f0=900):
    x = ting(f0, 0.7); y = ting(f0 * 1.47, 0.7); k = knock(600); x = x + 0.7 * y; x[:len(k)] += 0.8 * k; return x
def chirp():
    n = int(0.12 * SR); return np.sin(2 * np.pi * np.cumsum(np.linspace(2600, 3600, n)) / SR) * env(n, 0.005, 0.05) * 0.5
def boing():
    n = int(0.5 * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(180 + 90 * np.sin(2 * np.pi * 9 * tt) * np.exp(-tt * 4)) / SR) * env(n, 0.005, 0.25)
for a, b, k in [(125, 340, 'street'), (340, 552, 'street')]: ambience(a, b, k)
for a, b in [(0, 125), (552, 837)]: put(sfx, crackle(F(b - a)), F(a), 0.35)
for h in [30, 52, 74, 96, 118]: put(sfx, clang(900), F(h), 0.7)
put(sfx, whoosh(0.4, 500, 2500), F(123), 0.6)
for k in range(9): put(sfx, ting(1800 + 300 * (k % 3), 0.25), F(132 + k * 9), 0.45); put(sfx, knock(1200), F(132 + k * 9), 0.25)
put(sfx, whoosh(0.3, 600, 2400), F(210), 0.5)
for h in [258, 286, 314]: put(sfx, thunk(120, 0.3), F(h), 0.8); put(sfx, clang(700), F(h), 0.6)
put(sfx, boing(), F(316), 0.6)
put(sfx, whoosh(0.4, 500, 2500), F(338), 0.55)
for h in [382, 421]: put(sfx, pop(), F(h), 0.6); put(sfx, whoosh(0.25, 800, 2000), F(h - 4), 0.35)
put(sfx, rustle(0.4), F(350), 0.4)
rq = np.sin(2 * np.pi * np.cumsum(np.linspace(300, 700, int(0.35 * SR))) / SR) * env(int(0.35 * SR), 0.01, 0.2); put(sfx, rq, F(505), 0.4); put(sfx, rq, F(513), 0.35)
put(sfx, whoosh(0.4, 500, 2500), F(550), 0.55); put(sfx, fall(), F(566), 0.35)
for h in [652, 690, 709, 727]: put(sfx, clang(900), F(h), 0.75)
put(sfx, pop(), F(728), 0.7); put(sfx, boing(), F(729), 0.7); put(sfx, whoosh(0.5, 400, 2600), F(730), 0.5)
for k in range(8): put(sfx, chirp(), F(752) + k * 0.33, 0.5)
put(sfx, sparkle(), F(808), 0.6); put(sfx, ding(1760), F(810), 0.5)

def save(name, x):
    x = x[: int(DUR * SR)]
    pk = np.max(np.abs(x)) or 1
    x = x / pk * 0.9
    with wave.open(name, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
save('music.wav', music); save('sfx.wav', sfx)
print('stems written', DUR)
