"""Egypt (the desert plateau at the city's edge: the sand, the old stone, the wide hot sky): a dance in the bayati mode on D (D, the E a
quarter tone flat, F, G, A, B flat, C), the chords left open (roots and fifths, no thirds against the quarter tone). A goblet drum (a
clay body, a skin on the wide end) plays the four-beat dance figure (DUM tek - tek DUM - tek -), a small frame drum with jingles rings the
eighths; a fiddle sings the tune with slides, a short fretless lute (a deep bowl, plucked with a quill) doubles and answers it, an
end-blown cane flute breathes the intro and the middle. 136.17 bpm: 16 bars from the drop to the race's start.
Original: the tunes, the chords' voicing and every sound are written and computed here (no samples, no quotations).

    intro (the globe)  bars -12..-1  the desert wind, a D drone, the cane flute far away (the tune at half speed);
                                     the build: G minor, C, the goblet drum and the jingles coming nearer, the riser
    drop  (20.0 s)     bar 0         the beat, the bass, the dance figure, the fiddle's tune (D5 C5 Bb D5)
    the answer bars 4-7 (Gm F C5 D5: the lute with the fiddle), breath 8-9 (the cane flute alone over the drone, the drum's roll),
    chorus 10-13 (Gm F C5 D5: the fiddle up an octave), the run 14-15 (Gm C5: the lute's sixteenths), LANDING at bar 16 = 48.2 s on D
"""
from folk import *

P = Piece(N=16, seed=43); T, b, B, LAND = P.T, P.b, P.B, P.LAND
P.chords({'D5': (38, [50, 57, 62, 69]), 'C5': (36, [48, 55, 60, 67]), 'Bb': (46, [58, 62, 65, 70]), 'Gm': (43, [55, 58, 62, 67]),
          'F': (41, [57, 60, 65, 69]), 'Dhi': (38, [50, 57, 62, 69, 74])},
         [(-48, -16, 'D5'), (-16, -8, 'Gm'), (-8, 0, 'C5'),
          (0, 4, 'D5'), (4, 8, 'C5'), (8, 12, 'Bb'), (12, 16, 'D5'), (16, 20, 'Gm'), (20, 24, 'F'), (24, 28, 'C5'), (28, 32, 'D5'),
          (32, 40, 'D5'), (40, 44, 'Gm'), (44, 48, 'F'), (48, 52, 'C5'), (52, 56, 'D5'), (56, 60, 'Gm'), (60, 64, 'C5'), (64, 80, 'Dhi')])

# ================================================================ the tunes (beat, beats, midi, how): 63.5 / 75.5 = the E a quarter tone flat
def row(b0, ns):   # (midi, beats[, how]) one after another from beat b0
    out, t = [], b0
    for nt in ns: out.append((t, nt[1], nt[0], nt[2] if len(nt) > 2 else 't')); t += nt[1]
    return out
HOOK = (row(0, [(69, .5), (70, .5, 's'), (69, .5), (67, .5), (65, 1), (63.5, .5, 's'), (62, .5)]) +
        row(4, [(67, .5), (69, .5), (70, .5, 's'), (72, .5), (74, 1), (72, 1, 'f')]) +
        row(8, [(70, 1), (69, .5), (67, .5, 's'), (65, 1), (67, 1)]) +
        row(12, [(65, .5), (63.5, .5, 's'), (62, 2, 'o'), (57, 1)]))
ANS = (row(16, [(74, 1, 'g'), (77, .5), (75.5, .5, 's'), (74, 1), (70, 1)]) +
       row(20, [(72, 1), (77, .5), (81, .5, 's'), (79, 1), (77, 1)]) +
       row(24, [(79, .5), (81, .5, 's'), (79, .5), (77, .5), (75.5, 1, 's'), (72, 1)]) +
       row(28, [(74, 1), (72, .5), (70, .5, 's'), (69, 2, 'o')]))
TAQSIM = row(32, [(69, 2, 'g'), (70, .5, 's'), (69, .5, 's'), (67, 1, 's'), (65, 1.5, 'o'), (63.5, .5, 's'), (62, 2, 's')])
CHORUS = (row(40, [(79, 1), (82, .5), (81, .5, 's'), (79, 1), (74, 1)]) +
          row(44, [(77, .5), (79, .5, 's'), (77, .5), (75.5, .5), (74, 2, 'o')]) +
          row(48, [(79, 1), (84, .5), (82, .5, 's'), (81, 1), (79, 1)]) +
          row(52, [(81, 1), (82, .5, 's'), (81, .5), (77, 1), (75.5, 1, 's')]))
def run16(b0, chord, up=12):   # sixteenths up and down the chord
    vs = P.CH[chord][1]; seq = vs + vs[-2:0:-1]
    return [(b0 + k / 4, 0.25, seq[k % len(seq)] + up) for k in range(16)]
RUN = run16(56, 'Gm') + run16(60, 'C5')
FAR = [(-44 + 2 * bt, 2 * ln, m, 's' if k else 't', 0.8) for k, (bt, ln, m, _) in enumerate(HOOK[:20])]
P.check(HOOK, ANS, TAQSIM, CHORUS, RUN)

# ================================================================ timbres
def fiddle(f, amp, n, seed):   # a bowed fiddle: a bright saw through the body's resonances, the bow's hiss
    x = saw(f, n) * 0.6 + saw(f * 1.002, n) * 0.25
    y = bp(x, 520, 0.6) * 0.35 + bp(x, 1100, 0.55) * 0.5 + bp(x, 2800, 0.5) * 0.45 + lp(x, 1600) * 0.2
    return y * amp * 0.6 + hp(noise(n, seed), 3500) * 0.012 * amp
def cane(f, amp, n, seed):   # the end-blown cane flute: a soft, hollow tone with much breath around it
    x = sine(f, n) * 0.6 + sine(2 * f, n, 0.4) * 0.12 + sine(3 * f, n, 0.9) * 0.06
    return (x * 0.7 + bp(noise(n, seed), 1400, 0.3) * 0.22 + hp(noise(n, seed + 1), 5000) * 0.04) * amp
def lute(f, dur, seed):   # the short fretless lute: a deep bowl, a quill pluck, a short dark ring
    return pluck(f, max(0.2, dur) + 0.2, 0.986, 0.55, seed, 0.18) * 0.6 + pluck(f * 1.003, max(0.2, dur) + 0.2, 0.984, 0.5, seed + 7, 0.15) * 0.35
def bass(f, dur, seed): return voice_bass(f, dur, cutoff=360, res=0.2, env_amt=2.0, sub=0.3, drive=1.25)

bs = P.buses('drums goblet riq lute fiddle cane drone bass pad far fx air')
drums, gob, riq, lut, fid, cna, drn, bas, pad, far, fx, air = bs.values()
KICK = kick(0.3, f0=130, f1=52, sweep=0.034, click=0.35, drive=1.35)
DUM = [frame_drum(92, 0.4, k, slap=0.15, damp=1.3) for k in range(3)]; TEK = [frame_drum(300, 0.1, 10 + k, slap=1.0, damp=0.35) for k in range(4)]
JIN = [hat(0.14, open_=True, seed=70 + k, tone=6500) for k in range(4)]; SH = [shaker(0.07, seed=k) for k in range(4)]
OH = [hat(open_=True, seed=60 + k, tone=7500) for k in range(2)]; CL = [clap(seed=k) for k in range(3)]

def maqsum_bar(bar, g=0.3, jingles=True):   # DUM tek - tek DUM - tek - (in eighths), soft 'ka' strokes between
    for e, kind in ((0, 'D'), (1, 'T'), (2, 'k'), (3, 'T'), (4, 'D'), (5, 'k'), (6, 'T'), (7, 'k')):
        t = T(4 * bar + e / 2) + P.jit(0.003)
        if kind == 'D': gob.add(DUM[e % 3], t, g * P.hum(0.08), pan=-0.1)
        else: gob.add(TEK[e % 4], t, g * (0.5 if kind == 'T' else 0.2) * P.hum(0.15), pan=-0.05)
        if jingles: riq.add(JIN[e % 4], t, g * (0.3 if e % 2 == 0 else 0.18) * P.hum(0.15), pan=0.35)
def bass_bar(bar, g=0.12):   # the bass on the DUMs: the root, the root, the fifth leading back
    for o, ln in ((0, 0.45), (2, 0.45), (3.5, 0.3)):
        beat = 4 * bar + o; r = P.CH[P.chord_at(beat)][0]
        while r > 45: r -= 12
        bas.add(bass(mtof(r + (7 if o == 3.5 else 0)), ln * b, 0), T(beat), g * P.hum(0.05))
def lute_bar(bar, g=0.1, up=0):   # the lute's chop: root and fifth on the off eighths
    vs = P.CH[P.chord_at(4 * bar)][1]
    for e in (1, 3, 5, 7): lut.add(lute(mtof(vs[(e // 2) % 2 + 1] + up), b / 2, 17 * bar + e), T(4 * bar + e / 2) + P.jit(0.003), g * P.hum(0.12), pan=0.3)
def drone(b0, b1, g, m=50):   # the drone: the tonic and its fifth, bowed softly
    for mm, gg, pan in ((m, 1.0, -0.1), (m + 7, 0.5, 0.1)):
        n = int((T(b1) - T(b0)) * SR); f = mtof(mm) * np.ones(n)
        amp = np.clip(np.arange(n) / SR / 1.5, 0, 1) * np.clip((n - np.arange(n)) / SR / 1.0, 0, 1)
        drn.add(lp(fiddle(f, amp, n, mm), 1400), T(b0), g * gg, pan=pan)

# ================================================================ INTRO: the globe
wl, wr = wind(T(-2) + 0.5, seed=51, base=900, depth=0.8); wg = np.interp(np.arange(len(wl)) / SR, [0, 0.3, 3.0, T(-12), T(-4), T(-1)], [0, 0, 1, 0.9, 0.4, 0])
air.add((wl * wg, wr * wg), 0.0, 0.1)
drone(-44, -6, 0.12)
P.pads(pad, -16, -8, 0.1, cutoff=1400, a=1.5); P.pads(pad, -8, 0, 0.12, cutoff=2000, a=0.5)
t0, x = P.breath(FAR, cane, seed=3, vib=0.12, vib_rate=4.8); far.add(x, t0, 0.3, pan=0.15)
for bar in range(-6, -2): maqsum_bar(bar, 0.05 + 0.035 * (bar + 6), jingles=bar >= -4)
for bar in (-2, -1): maqsum_bar(bar, 0.24); lute_bar(bar, 0.05 + 0.02 * (bar + 2))
for k in range(8): P.kick(drums, KICK, -8 + k, 0.3 + 0.015 * k)
fx.add(riser(2 * B, f0=280, f1=8500, seed=4), T(-8), 0.24); fx.add(rev_cymbal(b * 1.5, seed=6), T(-1.5), 0.25)

# ================================================================ MAIN (bars 0..15)
fx.add(boom(36.7 * 2, seed=1), T(0), 0.46); gob.add(crash(2.8, seed=41), T(0), 0.22, pan=-0.35); gob.add(crash(2.8, seed=42), T(0), 0.19, pan=0.35)
for bar in range(P.N):
    sec = 'A' if bar < 4 else 'A2' if bar < 8 else 'BR' if bar < 10 else 'CH' if bar < 14 else 'RUN'; t4 = 4 * bar
    if sec == 'BR':   # the cane flute over the drone; the goblet drum's roll grows under it in the second bar
        if bar == 8: P.kick(drums, KICK, t4, 0.4); fx.add(downlifter(B, seed=2), T(t4), 0.13); gob.add(DUM[0], T(t4), 0.3)
        else:
            for j in range(16): gob.add(TEK[j % 4], T(t4 + j / 4) + P.jit(0.002), (0.08 + 0.012 * j) * P.hum(0.1), pan=-0.05)
            for k in range(4): P.kick(drums, KICK, t4 + k, 0.26 + 0.05 * k)
            fx.add(riser(B, f0=400, f1=9000, seed=7), T(t4), 0.21); fx.add(rev_cymbal(b * 1.5, seed=9), T(t4 + 2.5), 0.24)
        continue
    for k in range(4): P.kick(drums, KICK, t4 + k, 0.33)
    for k in range(4): drums.add(OH[k % 2], T(t4 + k + 0.5), 0.07 if sec == 'A' else 0.1, pan=0.4)
    if sec != 'A':
        for q in (1, 3): drums.add(CL[q % 3], T(t4 + q), 0.11, pan=-0.1)
    maqsum_bar(bar, 0.27 if sec == 'A' else 0.31); bass_bar(bar); lute_bar(bar, 0.1 if sec == "A" else 0.13, up=12 if sec == 'CH' else 0)
    if bar in (4, 10): gob.add(crash(2.6, seed=bar), T(t4), 0.2, pan=0.3)
    if bar == 15: fx.add(riser(B, f0=500, f1=10000, seed=6), T(t4), 0.2); fx.add(rev_cymbal(b * 1.5, seed=10), T(t4 + 2.5), 0.26)
P.pads(pad, 0, 32, 0.09); P.pads(pad, 40, LAND, 0.1, cutoff=2800)
drone(32, 40.5, 0.14)
t0, x = P.breath(HOOK, fiddle, seed=5, vib=0.3, vib_rate=6.0); fid.add(x, t0, 0.52, pan=0.05)
t0, x = P.breath(ANS, fiddle, seed=6, vib=0.3, vib_rate=6.0); fid.add(x, t0, 0.5, pan=0.05)
P.play(lut, [(a, l, m) for a, l, m, _ in ANS], lambda f, s, sd: lute(f, s, sd), g=0.16, pan=-0.3, seed=600)
t0, x = P.breath(TAQSIM, cane, seed=8, vib=0.2, vib_rate=4.6); cna.add(x, t0, 0.3, pan=0.0)
t0, x = P.breath(CHORUS + [(LAND, 3.5, 86, 'g')], fiddle, seed=9, vib=0.3, vib_rate=6.2); fid.add(x, t0, 0.48, pan=0.08)
P.play(lut, [(a, l, m - 12) for a, l, m, _ in CHORUS], lambda f, s, sd: lute(f, s, sd), g=0.12, pan=-0.3, seed=700)
P.play(lut, RUN, lambda f, s, sd: lute(f, s, sd), g=0.16, pan=-0.2, seed=800)

# ================================================================ LANDING: bar 16 = 48.2 s
L0 = T(LAND)
P.kick(drums, KICK, LAND, 0.72); gob.add(DUM[0], L0, 0.5); fx.add(boom(36.7 * 2, seed=4), L0, 0.46)
gob.add(crash(3.2, seed=51), L0, 0.24, pan=-0.35); gob.add(crash(3.2, seed=52), L0, 0.2, pan=0.35); riq.add(JIN[0], L0, 0.15, pan=0.35)
P.pads(pad, LAND, LAND + 7, 0.16, cutoff=5000, a=0.008, r=1.3)
strum(lut, P, LAND, [50, 57, 62, 69, 74], lambda f, s: pluck(f, 2.2, 0.995, 0.6, s, 0.16), 0.17, spread=0.025, pan=-0.2, seed=300)
bas.add(bass(mtof(38), 1.6, 0), L0, 0.45)

P.finish(bs, {'pad': 0.25, 'lute': 0.12, 'fiddle': 0.2, 'cane': 0.3, 'drone': 0.3, 'far': 0.6, 'fx': 0.2, 'goblet': 0.06, 'riq': 0.1, 'drums': 0.03}, 'egypt',
         lufs=-13.5, highs_db=2.0, lows_db=-3.0,
         delays=[('fiddle', 0.75, 0.1, 0.28), ('far', 1.5, 0.3, 0.5), ('cane', 0.75, 0.15, 0.35)], duck={'bass': (0.35, 0.12), 'pad': (0.45, 0.2), 'drone': (0.2, 0.15)})
