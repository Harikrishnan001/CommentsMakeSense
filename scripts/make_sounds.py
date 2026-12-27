import os
import wave

import numpy as np

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "..", "public")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)


def write(name, data):
    data = np.clip(data, -1, 1)
    with wave.open(os.path.join(OUT, name), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((data * 32767).astype(np.int16).tobytes())


def lowpass(x, a):
    y = np.zeros_like(x)
    for i in range(1, len(x)):
        y[i] = y[i - 1] + a * (x[i] - y[i - 1])
    return y


def key(freq, click_decay, thump_decay, length=0.12, gain=0.9):
    t = np.arange(int(SR * length)) / SR
    noise = rng.standard_normal(len(t))
    click = (noise - lowpass(noise, 0.15)) * np.exp(-t * click_decay)
    thump = np.sin(2 * np.pi * freq * t) * np.exp(-t * thump_decay)
    s = 0.55 * click + 0.8 * thump
    return gain * s / np.max(np.abs(s))


for i, f in enumerate([180, 200, 165, 190], start=1):
    write(f"key{i}.wav", key(f, 700 + i * 60, 60 + i * 5))

write("space.wav", key(110, 450, 38, length=0.16, gain=0.95))
write("ctrl.wav", key(140, 600, 55, gain=0.8))

# quiet room tone, 12 s
n = SR * 12
room = lowpass(rng.standard_normal(n), 0.02)
write("room.wav", 0.5 * room / np.max(np.abs(room)))
print("sounds written to", os.path.abspath(OUT))
