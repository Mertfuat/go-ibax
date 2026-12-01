"""Basit efekt seslerini sıfırdan sentezler (harici kütüphane gerekmez).
Çıktı: remotion/public/sfx/*.wav
Gerçek kayıtlar gelince aynı isimle üzerine yazılabilir.
"""
import math
import os
import random
import struct
import wave

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), '..', 'remotion', 'public', 'sfx')
os.makedirs(OUT, exist_ok=True)
random.seed(7)


def save(name, samples):
    peak = max(1e-9, max(abs(s) for s in samples))
    samples = [s / peak * 0.9 for s in samples]
    with wave.open(os.path.join(OUT, name + '.wav'), 'w') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(b''.join(struct.pack('<h', int(s * 32767)) for s in samples))


def n(sec):
    return int(sec * SR)


def pop():
    out, ph = [], 0.0
    for i in range(n(0.09)):
        t = i / SR
        f = 300 + 900 * math.exp(-t * 60)
        ph += 2 * math.pi * f / SR
        env = min(1, t * 2000) * math.exp(-t * 45)
        out.append(math.sin(ph) * env)
    return out


def click():
    return [math.sin(2 * math.pi * 3200 * i / SR) * math.exp(-i / SR * 900) + random.uniform(-0.3, 0.3) * math.exp(-i / SR * 1500)
            for i in range(n(0.03))]


def whoosh():
    out, lp, dur = [], 0.0, 0.45
    for i in range(n(dur)):
        t = i / SR
        x = t / dur
        cutoff = 0.02 + 0.25 * math.sin(math.pi * x)  # süpürülen alçak geçiren filtre
        lp += cutoff * (random.uniform(-1, 1) - lp)
        env = math.sin(math.pi * x) ** 2
        out.append(lp * env)
    return out


def bell(freqs, dur, decay):
    out = []
    for i in range(n(dur)):
        t = i / SR
        s = sum(a * math.sin(2 * math.pi * f * t) * math.exp(-t * decay * (1 + k * 0.6)) for k, (f, a) in enumerate(freqs))
        out.append(s * min(1, t * 800))
    return out


def ding():
    return bell([(1320, 1.0), (2640, 0.35), (3960, 0.15), (1980 * 1.5, 0.08)], 0.9, 4.5)


def coin():
    # iki hızlı metalik vuruş + kısa parlama (kasa "çing" taklidi)
    a = bell([(1850, 1.0), (2790, 0.6), (4150, 0.35), (5600, 0.2)], 0.12, 22)
    b = bell([(2470, 1.0), (3720, 0.6), (5500, 0.35), (7400, 0.15)], 0.55, 7)
    gap = [0.0] * n(0.07)
    return a + gap + b


def chaching():
    # kasa: mekanik "ka" (gürültü patlaması) + iki zil
    ka = [random.uniform(-1, 1) * math.exp(-i / SR * 60) * 0.8 for i in range(n(0.08))]
    z1 = bell([(2100, 1.0), (3150, 0.6), (4700, 0.3)], 0.15, 15)
    z2 = bell([(2800, 1.0), (4200, 0.7), (6300, 0.35), (8400, 0.12)], 0.9, 4)
    return ka + [0.0] * n(0.03) + z1 + z2


def boom():
    out, ph = [], 0.0
    for i in range(n(0.7)):
        t = i / SR
        f = 40 + 70 * math.exp(-t * 12)
        ph += 2 * math.pi * f / SR
        env = min(1, t * 1500) * math.exp(-t * 5.5)
        out.append(math.sin(ph) * env + random.uniform(-1, 1) * math.exp(-t * 80) * 0.3)
    return out


def tick():
    return [math.sin(2 * math.pi * 1800 * i / SR) * math.exp(-i / SR * 400) for i in range(n(0.04))]


def shock():
    # dramatik "dun... DUN": iki alçalan bas vuruşu + metalik çınlama
    def hit(f0, f1, dur, amp):
        out, ph = [], 0.0
        for i in range(n(dur)):
            t = i / SR
            f = f1 + (f0 - f1) * math.exp(-t * 6)
            ph += 2 * math.pi * f / SR
            env = min(1, t * 900) * math.exp(-t * 3.2)
            s = math.sin(ph) + 0.35 * math.sin(2 * ph) + 0.15 * math.sin(3.01 * ph)
            out.append(s * env * amp + random.uniform(-1, 1) * math.exp(-t * 60) * 0.25 * amp)
        return out
    a = hit(140, 70, 0.32, 0.7)
    b = hit(110, 45, 1.3, 1.0)
    ring = bell([(880, 0.25), (1310, 0.12)], 1.3, 3.0)
    b = [x + (ring[i] if i < len(ring) else 0) for i, x in enumerate(b)]
    return a + b


def tring(f0):
    # parlak "trink": hızlı atak, iki parlak üst ton, kısa ışıltı
    def make():
        out = []
        for i in range(n(0.7)):
            t = i / SR
            env = min(1, t * 3000) * math.exp(-t * 6)
            s = (math.sin(2 * math.pi * f0 * t) + 0.5 * math.sin(2 * math.pi * f0 * 2 * t) * math.exp(-t * 10)
                 + 0.3 * math.sin(2 * math.pi * f0 * 3.01 * t) * math.exp(-t * 18))
            sparkle = math.sin(2 * math.pi * f0 * 4.2 * t) * math.exp(-t * 40) * 0.25
            out.append((s + sparkle) * env)
        return out
    return make


ALL = {'pop': pop, 'click': click, 'whoosh': whoosh, 'ding': ding, 'coin': coin,
       'chaching': chaching, 'boom': boom, 'tick': tick, 'shock': shock,
       # yükselen gam: do-re-mi-sol-do
       'tring1': tring(1047)(), 'tring2': tring(1175)(), 'tring3': tring(1319)(), 'tring4': tring(1568)(), 'tring5': tring(2093)()}

if __name__ == '__main__':
    import sys
    # Sadece istenen sesleri üret: python3 synth.py shock
    # (public/sfx içindeki gerçek kayıtların üzerine yazmamak için argümansız çalışmaz)
    names = sys.argv[1:]
    if not names:
        print('Kullanım: python3 synth.py <ses> ...  Seçenekler:', ', '.join(ALL))
        sys.exit(1)
    for name in names:
        v = ALL[name]
        save(name, v() if callable(v) else v)
        print('ok', name)
