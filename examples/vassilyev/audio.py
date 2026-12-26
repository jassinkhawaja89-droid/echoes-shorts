# Synthesized stems for "69 children": music.wav (march + drone + button) and sfx.wav. Levels are set later by mix.py.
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
# ---------------- music: jaunty Russian folk dance (balalaika plucks + oom-pah), stops at the twist line ----------------
music = np.zeros(N)
BPM = 132; beat = 60 / BPM
STOP = F(778)
pluck = lambda m, d=0.18: lpv(tone(mtof(m), d, 'saw'), 3200) * env(int(d * SR), 0.001, 0.06)
bassl = lambda m, d=0.3: lpv(tone(mtof(m), d, 'tri'), 700) * env(int(d * SR), 0.003, 0.15)
prog = [57, 57, 52, 57, 50, 57, 52, 57]   # Am Am E Am Dm Am E Am
mel = [69, 71, 72, 74, 76, 74, 72, 71, 69, 72, 71, 68, 69, None, 64, None, 74, 76, 77, 76, 74, 72, 71, 72, 71, 69, 68, 71, 69, None, 76, None]
t = 0.0; i = 0
while t < STOP:
    root = prog[(i // 4) % 8]
    put(music, bassl(root - 12 if i % 2 == 0 else root - 5), t, 0.7)
    if i % 2 == 1:
        for r in range(2): put(music, pluck(root + [0, 3 if root != 52 else 4, 7][r % 3] + 12, 0.12), t + r * beat / 4, 0.18)
    if i % 2 == 0: put(music, thunk(65, 0.18), t, 0.45)
    mm = mel[i % 32]
    if mm is not None and i >= 4:
        for r in range(3): put(music, pluck(mm + 12, 0.1), t + r * beat / 3, 0.17)   # tremolo pluck
    t += beat; i += 1
music[int(STOP * SR):] = 0
fade = int(0.12 * SR); music[int(STOP * SR) - fade:int(STOP * SR)] *= np.linspace(1, 0, fade)
dr = lpv(tone(mtof(45), DUR - STOP, 'saw') * 0.4 + tone(mtof(52), DUR - STOP, 'saw') * 0.3, 260) * env(int((DUR - STOP) * SR), 0.4, 99, 1, 0.3)
put(music, dr, STOP, 0.45)
bt = sum(tone(mtof(m), 1.4, 'tri') for m in [45, 52, 57, 61, 64]) / 5 * env(int(1.4 * SR), 0.005, 0.6)
put(music, lpv(bt, 2400), F(852), 0.9)

# ---------------- sfx ----------------
def bell(f0=523): return bong(f0, 1.6) * 0.8
def swish(): return whoosh(0.25, 1200, 5000)
def scrape(d=0.35): n = int(d * SR); return hpv(noise(d), 2500) * (0.5 + 0.5 * np.abs(np.sin(np.linspace(0, 70, n)))) * env(n, 0.01, d / 2) * 0.8
def clink(f0=2900): return ting(f0, 0.35) * 0.8
def drumroll(d): return burst(int(d / 0.09)) if d < 0.6 else np.concatenate([burst(6) for _ in range(int(d / 0.54))])
put(sfx, lpv(noise(DUR), 600) * 0.4, 0, 0.04)
def coo(): n = int(0.22 * SR); return np.sin(2 * np.pi * np.cumsum(np.linspace(700, 1100, n) * (1 + 0.04 * np.sin(np.linspace(0, 30, n)))) / SR) * env(n, 0.02, 0.12) * 0.35
put(sfx, chatter(3.2), F(20), 0.1)
for f0 in [22, 26, 34, 38, 44, 48, 54, 58, 62, 66, 70, 74, 78, 82, 86, 90, 92, 95, 98]: put(sfx, pop(), F(f0), 0.28)
put(sfx, sparkle(), F(66), 0.4); put(sfx, ding(1568), F(66), 0.4)
for c in [110, 186, 319, 509, 599, 689, 769]: put(sfx, whoosh(0.4, 500, 2400), F(c), 0.3)
put(sfx, coo(), F(130), 0.5); put(sfx, coo(), F(150), 0.5)
put(sfx, ting(2600, 0.7), F(166), 0.45); put(sfx, pop(), F(166), 0.35); put(sfx, coo(), F(172), 0.6)
for k in range(9): put(sfx, step(), F(200) + k * 0.3, 0.22)
prev = 1
for fr in range(236, 307):
    n = max(1, min(27, 1 + int(26 * (lambda t: t*t*t*(t*(t*6-15)+10))(min(1, max(0, (fr - 236) / 70))) + 1e-4)))
    if n != prev: put(sfx, tick(), F(fr), 0.35); prev = n
put(sfx, pop(), F(230), 0.35); put(sfx, ding(1760), F(306), 0.45); put(sfx, sparkle(), F(306), 0.35)
for f0, n in [(330, 2), (393, 3), (454, 4)]:
    put(sfx, pop(), F(f0), 0.35)
    for sd in range(2):
        for i in range(n): put(sfx, pop(), F(f0 + 4 + sd * 8 + i * 3), 0.25)
    put(sfx, coo(), F(f0 + 20), 0.5); put(sfx, coo(), F(f0 + 34), 0.45)
put(sfx, thunk(70, 0.3), F(454), 0.4); put(sfx, coo(), F(480), 0.5); put(sfx, coo(), F(495), 0.5)
for k in range(10): put(sfx, ripp(0.18), F(526) + k * 0.24, 0.3)
put(sfx, pop(), F(522), 0.35)
put(sfx, chatter(2.8), F(605), 0.18); put(sfx, pop(), F(612), 0.4); put(sfx, bell(523), F(614), 0.35)
for k in range(6): put(sfx, step(), F(702) + k * 0.33, 0.25)
put(sfx, thunk(90, 0.25), F(735), 0.5); put(sfx, knock(700), F(737), 0.5); put(sfx, pop(), F(735), 0.35)
put(sfx, boom(), F(778), 0.35)
put(sfx, pop(), F(800), 0.4); put(sfx, pop(), F(838), 0.4); put(sfx, pop(), F(843), 0.35)
put(sfx, bell(659), F(852), 0.4); put(sfx, ting(2600, 0.6), F(852), 0.35)

def save(name, x):
    x = x[: int(DUR * SR)]
    pk = np.max(np.abs(x)) or 1
    x = x / pk * 0.9
    with wave.open(name, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
save('music.wav', music); save('sfx.wav', sfx)
print('stems written', DUR)
