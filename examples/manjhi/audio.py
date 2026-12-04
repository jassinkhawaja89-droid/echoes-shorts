# Synthesized stems for "The Mountain Man": music.wav + sfx.wav. Levels are set later by mix.py.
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

# ---------------- music: light Indian village groove (tanpura drone, tabla, plucked melody) ----------------
music = np.zeros(N)
BPM = 96; beat = 60 / BPM
STOP = F(728)
def tabla(lo=True):
    if lo:
        n = int(0.35 * SR); return np.sin(2 * np.pi * np.cumsum(np.linspace(150, 95, n)) / SR) * env(n, 0.002, 0.12)
    n = int(0.12 * SR); return (bpv(noise(0.12), 2600, 4) * 0.6 + np.sin(2 * np.pi * 520 * np.arange(n) / SR) * 0.6) * env(n, 0.001, 0.035)
def sitar(m, d=0.5):
    n = int(d * SR); tt = np.arange(n) / SR
    f = mtof(m) * (1 + 0.012 * np.exp(-tt * 20))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = (2 * ((ph / (2 * np.pi)) % 1) - 1) * 0.6 + 0.4 * np.sin(2 * ph)
    return lpv(x, 2600) * env(n, 0.002, 0.22)
# drone D + A
dd = F(728)
dr = (tone(mtof(50), dd, 'saw') * 0.4 + tone(mtof(57), dd, 'saw') * 0.3 + tone(mtof(62), dd, 'saw') * 0.2)
dr = lpv(dr, 700) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.6 * np.arange(len(dr)) / SR))
put(music, dr * env(len(dr), 0.4, 99, 1, 0.1), 0, 0.35)
patt = [1, 0, 2, 2, 1, 2, 0, 2]   # 1 = low, 2 = high, 0 = rest (eighths)
scale = [62, 63, 66, 67, 69, 70, 73, 74]   # D Bhairav-ish
mel = [0, 2, 3, 4, 3, 2, 1, 0, 4, 5, 4, 3, 2, 3, 2, 0]
t = 0.0; i = 0
while t < STOP:
    p = patt[i % 8]
    if p == 1: put(music, tabla(True), t, 0.8)
    if p == 2: put(music, tabla(False), t, 0.45)
    if i % 2 == 0 and t > 0.5:
        m = scale[mel[(i // 2) % 16]]
        put(music, sitar(m, 0.55), t, 0.28)
    t += beat / 2; i += 1
music[int(STOP * SR):] = 0
fade = int(0.12 * SR); music[int(STOP * SR) - fade:int(STOP * SR)] *= np.linspace(1, 0, fade)
d2 = DUR - STOP
dr2 = lpv(tone(mtof(38), d2, 'saw') * 0.5 + tone(mtof(45), d2, 'saw') * 0.3, 220) * env(int(d2 * SR), 0.3, 99, 1, 0.4)
put(music, dr2, STOP, 0.55)
# button on "fifteen"
bt = sum(tone(mtof(m), 1.6, 'saw') for m in [50, 57, 62, 66, 69]) / 5 * env(int(1.6 * SR), 0.005, 0.6)
put(music, lpv(bt, 3000), F(846), 1.0)
put(music, hpv(noise(1.0), 5000) * env(int(1.0 * SR), 0.001, 0.4), F(846), 0.2)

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
def clink():
    out = np.zeros(int(0.3 * SR)); a = knock(2200) * 0.8; b = ting(3200, 0.25) * 0.6; c = thunk(160, 0.12) * 0.5
    out[:len(a)] += a; out[:len(b)] += b; out[:len(c)] += c; return out
def rumble(d):
    n = int(d * SR); return lpv(noise(d), 160) * 2.0 * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.5
def laugh(d):
    n = int(d * SR); tt = np.arange(n) / SR
    f = 230 * (1 + 0.15 * np.sin(2 * np.pi * 1.3 * tt))
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.4
    return bpv(x, 900, 1.5) * (np.abs(np.sin(2 * np.pi * 4.5 * tt)) ** 3)
def scratch(d=0.35):
    n = int(d * SR); return bpv(noise(d), 3000, 2) * (0.5 + 0.5 * np.abs(np.sin(np.linspace(0, 18, n)))) * env(n, 0.01, d / 2)
# ambience: birds + light breeze
amb = lpv(noise(DUR), 400) * 0.5
put(sfx, amb, 0, 0.12)
for k in range(10):
    tb = 0.8 + k * 2.7
    if tb < F(728): put(sfx, tone(3200 + 400 * (k % 3), 0.09, 'sin', vib=0.05) * env(int(0.09 * SR), 0.005, 0.03), tb, 0.08); put(sfx, tone(3600, 0.07, 'sin') * env(int(0.07 * SR), 0.005, 0.02), tb + 0.13, 0.06)
HITS = [10, 30, 50, 70, 90, 446, 478, 496, 514, 532, 548] + list(range(562, 660, 11))
for h in HITS: put(sfx, clink(), F(h), 0.7 if h < 562 else 0.45)
put(sfx, whoosh(0.6, 400, 2200), F(104), 0.5)
put(sfx, pop(), F(112), 0.5); put(sfx, ding(1760), F(114), 0.35)
for k in range(9): put(sfx, step(), F(130) + k * 0.36, 0.35)
put(sfx, thunk(90, 0.3), F(268), 0.3)
put(sfx, whoosh(0.35, 700, 2200), F(318), 0.35)
put(sfx, whoosh(0.3, 500, 1500), F(392), 0.35)
put(sfx, laugh(1.6), F(470), 0.55); put(sfx, laugh(0.9), F(520), 0.5)
put(sfx, pop(), F(470), 0.35); put(sfx, pop(), F(522), 0.35)
for k in range(7): put(sfx, ripp(0.15), F(562 + 14 * k), 0.4)
put(sfx, whoosh(0.5, 300, 2000), F(661), 0.5)
put(sfx, rumble(1.2), F(662), 0.9); put(sfx, thunk(60, 0.5), F(664), 0.8)
put(sfx, sparkle(), F(698), 0.5)
for k in range(6): put(sfx, step(), F(668) + k * 0.33, 0.35)
put(sfx, scratch(0.18), F(796), 0.6); put(sfx, scratch(0.18), F(801), 0.6)
put(sfx, thunk(70, 0.4), F(846), 0.8); put(sfx, pop(), F(846), 0.6); put(sfx, sparkle(), F(848), 0.5)

def save(name, x):
    x = x[: int(DUR * SR)]
    pk = np.max(np.abs(x)) or 1
    x = x / pk * 0.9
    with wave.open(name, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
save('music.wav', music); save('sfx.wav', sfx)
print('stems written', DUR)
