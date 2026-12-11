"""Bosnia and Herzegovina (the mountain over the city: the beech and pine forest, the old bobsleigh run's concrete in the trees, the
switchbacks up from the valley): a brisk line dance in E harmonic minor (the raised seventh, the step and a half from C to D sharp). A
big double-headed drum (a mallet on the deep skin, a thin stick on the other) keeps the two-step, an accordion (two reeds a hair apart,
the wet tremor of the musette) sings the tune, a long-necked lute plays its tremolo (the plectrum's fast repeats on one string), a
fiddle answers; the middle: the accordion alone, slow, over a held chord. The landing turns to E major. 119.15 bpm: 14 bars.
Original: the tunes, the chords' voicing and every sound are written and computed here (no samples, no quotations).

    intro (the globe)  bars -12..-1  the wind in the forest, an E minor pad, the accordion's tune at half speed far away;
                                     the build: A minor, B7, the drum and the lute's tremolo coming nearer, the riser
    drop  (20.0 s)     bar 0         the beat, the bass, the drum's two-step, the accordion (Em Am B7 Em)
    the fiddle's answer bars 4-7 (C G Am B7), breath 8-9 (Em: the accordion alone, slow, the lute's tremolo under it),
    chorus 10-13 (Am Em C B7: the accordion up an octave, the fiddle with it), LANDING at bar 14 = 48.2 s on E major
"""
from folk import *

P = Piece(N=14, seed=37); T, b, B, LAND = P.T, P.b, P.B, P.LAND
P.chords({'Em': (40, [55, 59, 64, 67]), 'Am': (45, [57, 60, 64, 69]), 'B7': (47, [57, 59, 63, 66]), 'C': (48, [55, 60, 64, 67]),
          'G': (43, [55, 59, 62, 67]), 'E': (40, [56, 59, 64, 68, 71])},
         [(-48, -16, 'Em'), (-16, -8, 'Am'), (-8, 0, 'B7'),
          (0, 4, 'Em'), (4, 8, 'Am'), (8, 12, 'B7'), (12, 16, 'Em'), (16, 20, 'C'), (20, 24, 'G'), (24, 28, 'Am'), (28, 32, 'B7'),
          (32, 40, 'Em'), (40, 44, 'Am'), (44, 48, 'Em'), (48, 52, 'C'), (52, 56, 'B7'), (56, 72, 'E')])

# ================================================================ the tunes (beat, beats, midi, how)
def row(b0, ns):   # (midi, beats[, how]) one after another from beat b0
    out, t = [], b0
    for nt in ns: out.append((t, nt[1], nt[0], nt[2] if len(nt) > 2 else 't')); t += nt[1]
    return out
HOOK = (row(0, [(71, .5), (72, .5, 's'), (71, .5), (69, .5), (67, 1), (64, 1)]) +
        row(4, [(69, .5), (71, .5, 's'), (72, 1), (76, 1), (72, 1)]) +
        row(8, [(75, .5), (76, .5, 's'), (75, .5), (72, .5), (71, 1), (66, 1)]) +
        row(12, [(67, .5), (66, .5, 's'), (64, 2, 'o'), (59, 1)]))
ANS = (row(16, [(79, 1, 'c'), (76, .5), (79, .5, 's'), (84, 1), (79, 1)]) +
       row(20, [(83, 1, 'g'), (81, .5), (79, .5, 's'), (74, 2, 's')]) +
       row(24, [(76, .5), (77, .5, 's'), (76, .5), (74, .5), (72, 1), (69, 1)]) +
       row(28, [(71, 1), (75, .5), (78, .5, 's'), (81, 1), (78, 1, 'f')]))
SLOW = row(32, [(76, 2, 'g'), (75, .5, 's'), (76, .5, 's'), (79, 1, 's'), (78, 1.5, 'o'), (76, .5, 's'), (71, 2, 's')])
CHORUS = (row(40, [(81, 1), (84, .5), (83, .5, 's'), (81, 1), (76, 1)]) +
          row(44, [(79, .5), (81, .5, 's'), (79, .5), (78, .5), (76, 2, 'o')]) +
          row(48, [(79, 1), (84, .5), (83, .5, 's'), (84, 1), (88, 1)]) +
          row(52, [(87, 1), (83, .5), (87, .5, 's'), (90, 1), (87, 1)]))
FAR = [(-44 + 2 * bt, 2 * ln, m, 's' if k else 't', 0.8) for k, (bt, ln, m, _) in enumerate(HOOK[:17])]
P.check(HOOK, ANS, SLOW, CHORUS)

# ================================================================ timbres
def accordion(f, amp, n, seed):   # free reeds in pairs, one tuned a hair sharp (the musette's tremor): buzzy, warm, the bellows' breath
    x = pulse(f, n, 0.38) * 0.45 + pulse(f * 1.0035, n, 0.38) * 0.38 + pulse(f * 0.5, n, 0.45) * 0.12
    y = lp(x, 2600, 0.15) * 0.6 + bp(x, 1100, 0.5) * 0.5 + bp(x, 2400, 0.4) * 0.2
    return y * amp * 0.55 + bp(noise(n, seed), 1500, 0.4) * 0.02 * amp
def fiddle(f, amp, n, seed):   # a bowed fiddle: a bright saw through the body's resonances, the bow's hiss
    x = saw(f, n) * 0.6 + saw(f * 1.002, n) * 0.25
    y = bp(x, 480, 0.6) * 0.35 + bp(x, 1050, 0.55) * 0.5 + bp(x, 2700, 0.5) * 0.45 + lp(x, 1600) * 0.2
    return y * amp * 0.6 + hp(noise(n, seed), 3500) * 0.012 * amp
def lute(f, dur, seed):   # the long-necked lute with steel strings in pairs: thin, bright, ringing
    return pluck(f, max(0.2, dur) + 0.25, 0.992, 0.85, seed, 0.1) * 0.65 + pluck(f * 1.003, max(0.2, dur) + 0.25, 0.99, 0.75, seed + 7, 0.12) * 0.3
def bass(f, dur, seed): return voice_bass(f, dur, cutoff=380, res=0.2, env_amt=2.0, sub=0.3, drive=1.25)

bs = P.buses('drums tapan lute acc fiddle bass pad far fx air')
drums, tap, lut, acc, fid, bas, pad, far, fx, air = bs.values()
KICK = kick(0.3, f0=130, f1=52, sweep=0.034, click=0.35, drive=1.35)
DUM = [frame_drum(84, 0.5, k, slap=0.1, damp=1.3) for k in range(3)]; STK = [rim(0.05, seed=k) for k in range(4)]
OH = [hat(open_=True, seed=60 + k, tone=7500) for k in range(2)]; HH = [hat(seed=k) for k in range(4)]; CL = [clap(seed=k) for k in range(3)]

def tapan_bar(bar, g=0.3):   # the mallet on 1 and 3 (and the 'and' of 4), the stick on every other eighth
    for o in (0, 2, 3.5): tap.add(DUM[int(2 * o) % 3], T(4 * bar + o) + P.jit(0.003), g * (1.0 if o in (0, 2) else 0.6) * P.hum(0.08), pan=-0.15)
    for o in (0.5, 1, 1.5, 2.5, 3):
        tap.add(STK[int(2 * o) % 4], T(4 * bar + o) + P.jit(0.003), g * (0.55 if o == int(o) else 0.4) * P.hum(0.15), pan=0.2)
def tremolo_bar(bar, g=0.06, up=0):   # the plectrum's fast repeats: one chord tone per beat, four strokes to a beat
    vs = P.CH[P.chord_at(4 * bar)][1]
    for k in range(4):
        m = vs[(3, 2, 1, 2)[k]] + up
        for j in range(4): lut.add(lute(mtof(m), b / 4, 41 * bar + 4 * k + j), T(4 * bar + k + j / 4) + P.jit(0.002), g * (1.0 if j == 0 else 0.55) * P.hum(0.12), pan=0.3)
def bass_bar(bar, g=0.11):   # the two-step: the root, the fifth
    for o in range(4):
        beat = 4 * bar + o; r = P.CH[P.chord_at(beat)][0]
        while r > 47: r -= 12
        bas.add(bass(mtof(r + (7 if o % 2 else 0)), 0.55 * b, 0), T(beat), g * P.hum(0.05))
def held(b0, b1, g):   # the accordion's left hand: the chord held on the bellows
    for m, pan in ((52, -0.1), (59, 0.1), (64, 0.0)):
        n = int((T(b1) - T(b0)) * SR); f = mtof(m) * np.ones(n)
        amp = np.clip(np.arange(n) / SR / 1.2, 0, 1) * np.clip((n - np.arange(n)) / SR / 0.8, 0, 1)
        acc.add(accordion(f, amp, n, m), T(b0), g, pan=pan)

# ================================================================ INTRO: the globe
wl, wr = wind(T(-2) + 0.5, seed=41, base=480, depth=1.0); wg = np.interp(np.arange(len(wl)) / SR, [0, 0.3, 3.0, T(-12), T(-4), T(-1)], [0, 0, 1, 0.9, 0.4, 0])
air.add((wl * wg, wr * wg), 0.0, 0.12)
P.pads(pad, -48, -8, 0.12, cutoff=1200, a=3.0, r=1.5); P.pads(pad, -8, 0, 0.12, cutoff=2000, a=0.5)
t0, x = P.breath(FAR, accordion, seed=3, vib=0.08, vib_rate=5.0); far.add(x, t0, 0.35, pan=0.15)
for bar in range(-6, -2): tapan_bar(bar, 0.05 + 0.035 * (bar + 6))
for bar in (-2, -1): tapan_bar(bar, 0.24); tremolo_bar(bar, 0.03 + 0.015 * (bar + 2))
for k in range(8): P.kick(drums, KICK, -8 + k, 0.3 + 0.015 * k)
fx.add(riser(2 * B, f0=260, f1=8000, seed=4), T(-8), 0.24); fx.add(rev_cymbal(b * 1.5, seed=6), T(-1.5), 0.25)

# ================================================================ MAIN (bars 0..13)
fx.add(boom(41.2 * 2, seed=1), T(0), 0.46); tap.add(crash(2.8, seed=41), T(0), 0.22, pan=-0.35); tap.add(crash(2.8, seed=42), T(0), 0.19, pan=0.35)
for bar in range(P.N):
    sec = 'A' if bar < 4 else 'A2' if bar < 8 else 'BR' if bar < 10 else 'CH'; t4 = 4 * bar
    if sec == 'BR':   # the accordion alone over the lute's tremolo; the drum comes back in the second bar
        tremolo_bar(bar, 0.08)
        if bar == 8: P.kick(drums, KICK, t4, 0.4); fx.add(downlifter(B, seed=2), T(t4), 0.13)
        else:
            tapan_bar(bar, 0.2)
            for k in range(4): P.kick(drums, KICK, t4 + k, 0.26 + 0.05 * k)
            fx.add(riser(B, f0=400, f1=9000, seed=7), T(t4), 0.21); fx.add(rev_cymbal(b * 1.5, seed=9), T(t4 + 2.5), 0.24)
        continue
    for k in range(4): P.kick(drums, KICK, t4 + k, 0.33)
    for k in range(4): drums.add(OH[k % 2], T(t4 + k + 0.5), 0.08 if sec == 'A' else 0.11, pan=0.4)
    if sec == 'CH':
        for k in range(16): drums.add(HH[k % 4], T(t4 + k / 4), (0.06 if k % 2 else 0.04) * P.hum(0.15), pan=-0.45 if k % 4 == 2 else 0.45)
        for q in (1, 3): drums.add(CL[q % 3], T(t4 + q), 0.11, pan=-0.1)
    tapan_bar(bar, 0.26 if sec == 'A' else 0.3); bass_bar(bar); tremolo_bar(bar, 0.08 if sec == "A" else 0.1, up=12 if sec == 'CH' else 0)
    if bar in (4, 10): tap.add(crash(2.6, seed=bar), T(t4), 0.2, pan=0.3)
    if bar == 13: fx.add(riser(B, f0=500, f1=10000, seed=6), T(t4), 0.2); fx.add(rev_cymbal(b * 1.5, seed=10), T(t4 + 2.5), 0.26)
P.pads(pad, 0, 32, 0.1); P.pads(pad, 32, 40, 0.09, cutoff=1300, a=0.8); P.pads(pad, 40, LAND, 0.11, cutoff=2800)
held(32, 40.5, 0.05)
t0, x = P.breath(HOOK, accordion, seed=5, vib=0.06, vib_rate=5.0); acc.add(x, t0, 0.34, pan=0.05)
t0, x = P.breath(ANS, fiddle, seed=6, vib=0.25, vib_rate=5.8); fid.add(x, t0, 0.42, pan=-0.2)
t0, x = P.breath(SLOW, accordion, seed=8, vib=0.08, vib_rate=4.6); acc.add(x, t0, 0.34, pan=0.0)
t0, x = P.breath(CHORUS + [(LAND, 3.5, 88, 'g')], accordion, seed=9, vib=0.06, vib_rate=5.6); acc.add(x, t0, 0.34, pan=0.08)
t0, x = P.breath([(a, l, m - 12, h) for a, l, m, h in CHORUS], fiddle, seed=10, vib=0.25, vib_rate=5.8); fid.add(x, t0, 0.32, pan=-0.2)

# ================================================================ LANDING: bar 14 = 48.2 s
L0 = T(LAND)
P.kick(drums, KICK, LAND, 0.72); tap.add(DUM[0], L0, 0.5); fx.add(boom(41.2 * 2, seed=4), L0, 0.46)
tap.add(crash(3.2, seed=51), L0, 0.24, pan=-0.35); tap.add(crash(3.2, seed=52), L0, 0.2, pan=0.35)
P.pads(pad, LAND, LAND + 6, 0.16, cutoff=5000, a=0.008, r=1.3)
strum(lut, P, LAND, [52, 59, 64, 68, 71, 76], lambda f, s: pluck(f, 2.2, 0.997, 0.85, s, 0.1), 0.15, spread=0.02, pan=-0.2, seed=300)
bas.add(bass(mtof(40), 1.6, 0), L0, 0.45)

P.finish(bs, {'pad': 0.25, 'lute': 0.12, 'acc': 0.2, 'fiddle': 0.22, 'far': 0.6, 'fx': 0.2, 'tapan': 0.08, 'drums': 0.03}, 'bosnia',
         lufs=-13.5, highs_db=2.0, lows_db=-3.0,
         delays=[('acc', 0.75, 0.1, 0.3), ('far', 1.5, 0.3, 0.5), ('fiddle', 0.75, 0.1, 0.25)], duck={'bass': (0.35, 0.12), 'pad': (0.45, 0.2), 'lute': (0.1, 0.1)})
