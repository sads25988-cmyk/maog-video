"""Synthesised soundtrack (beat, whooshes, pops, typing) for the three Zawiya videos."""
import wave
from pathlib import Path

import numpy as np

SR, FPS = 44100, 30
OUT = Path(__file__).resolve().parent.parent / "public" / "zawiya"
rng = np.random.default_rng(7)


def t(d):
    return np.arange(int(SR * d)) / SR


def kick():
    x = t(0.3)
    return np.sin(2 * np.pi * (45 * x + 90 * (1 - np.exp(-x * 30)) / 30)) * np.exp(-x * 11)


def hat():
    x = t(0.05)
    return np.diff(rng.standard_normal(len(x) + 1)) * np.exp(-x * 90)


def whoosh():
    x = t(0.5)
    n = np.convolve(rng.standard_normal(len(x)), np.ones(12) / 12, "same")
    return n * np.sin(np.pi * x / 0.5) ** 3


def blip(f, d=0.12):
    x = t(d)
    return np.sin(2 * np.pi * f * x) * np.exp(-x * 30)


def pad(freqs, d):
    x = t(d)
    y = sum(np.sin(2 * np.pi * f * x) + 0.4 * np.sin(2 * np.pi * f * 2.003 * x) for f in freqs)
    return y / len(freqs) * np.minimum(1, x / 0.6) * np.minimum(1, (d - x) / 0.6)


def make(name, frames, bpm, cuts, pops=(), types=()):
    total = frames / FPS
    mix = np.zeros(int(SR * total) + SR)

    def add(sig, at, gain):
        i = int(at * SR)
        if i < len(mix):
            sig = sig[: len(mix) - i]
            mix[i : i + len(sig)] += sig * gain

    beat = 60 / bpm
    drop = cuts[-1] / FPS  # drums stop on the end card
    for i, at in enumerate(np.arange(0, drop, beat)):
        add(kick(), at, 0.55)
        add(hat(), at + beat / 2, 0.09)
    if bpm >= 120:
        for i, at in enumerate(np.arange(0, drop, beat / 2)):
            add(hat(), at + beat / 4, 0.07)
            if i % 2:
                add(blip([55, 55, 65.4, 49][i // 8 % 4] * 2, 0.22), at, 0.45)
        for at in np.arange(beat, drop, beat * 2):
            add(rng.standard_normal(int(SR * 0.12)) * np.exp(-t(0.12) * 35), at, 0.22)
    chords = [(110, 164.8, 220, 261.6), (87.3, 130.8, 174.6, 220), (130.8, 196, 261.6, 329.6), (98, 146.8, 196, 246.9)]
    for i, at in enumerate(np.arange(0, total, beat * 4)):
        add(pad(chords[i % 4], min(beat * 4, total - at)), at, 0.16)
    for c in cuts:
        add(whoosh(), c / FPS - 0.28, 0.5)
    for p in pops:
        add(blip(880), p / FPS, 0.28)
        add(blip(1320), p / FPS + 0.05, 0.16)
    for start, end in types:
        for f in np.arange(start, end, 2.2):
            add(blip(1900 + rng.random() * 500, 0.03), f / FPS, 0.12)
    for i, f in enumerate((523.3, 659.3, 784)):  # logo chime
        add(blip(f, 0.9) , drop + 0.15 + i * 0.09, 0.2)

    mix = mix[: int(SR * total)]
    mix *= np.minimum(1, (total - t(total)[: len(mix)]) / 0.5)
    mix = np.tanh(mix * 1.1) * 0.89
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((mix * 32767).astype(np.int16).tobytes())


make("cafe", 525, 104, [81, 156, 237, 318, 426], pops=[6, 162, 178, 192, 206, 259, 273, 287, 348, 357, 366, 375, 470])
make("chat", 555, 96, [48, 156, 216, 303, 366, 462], pops=[35, 158, 180, 226, 248, 270, 343, 372, 382, 392, 424, 506], types=[(58, 115)])
make("deck", 606, 112, [66, 144, 189, 270, 354, 420, 513], pops=[12, 152, 199, 219, 239, 324, 426, 458, 482, 557], types=[(72, 140)])
make("why", 794, 100, [62, 102, 122, 162, 260, 380, 460, 542, 562, 588, 616, 642, 664, 736], pops=[24, 29, 34, 68, 76, 172, 188, 212, 272, 304, 336, 392, 410, 428, 494])
make("brands", 390, 108, [18, 36, 54, 72, 90, 108, 126, 144, 162, 180, 306])
make("services", 600, 110, [54, 180, 300, 390, 460, 516], pops=[12, 58, 63, 68, 94, 134, 462, 560])
make("blue", 675, 120, [60, 105, 195, 330, 405, 465, 525, 585], pops=[4, 30, 66, 121, 131, 141, 210, 225, 240, 255, 270, 285, 300, 315, 345, 360, 375, 390, 411, 428, 445, 471, 488, 505, 540, 625, 649], types=[(68, 80), (110, 130), (200, 214)])
