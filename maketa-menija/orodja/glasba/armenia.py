"""Armenia (the gorge of the Vorotan in the south: the river deep below, the ruins above it, the natural stone bridge, the hairpins up
to the plateau): a slow-breathing reed song over a steady dance beat. A short wooden pipe with a wide double reed sings the tune (dark,
warm, soft-edged, the breath close), a second one holds the tonic under it as a drone, a long-necked lute with a double body plucks the
chords in eighths, a big two-headed drum (the beater on one head, the thin stick on the other) walks under the kick, and in the chorus a
loud open-air double reed takes the tune up an octave. D minor (aeolian), the chorus's last bar on E flat (the flat second's pull) and
the landing on D. 119.15 bpm: 14 bars from the drop to the race's start.
Original: the tunes, the chords' voicing and every sound are written and computed here (no samples, no quotations).

    intro (the globe)  bars -10..-1  the wind up the gorge, the river far below, the D drone, the reed's tune at half speed far away;
                                     the build: Gm, B flat, C, the lute, the drum coming nearer, the riser
    drop  (20.0 s)     bar 0         the beat, the bass, the drum, the reed's tune (Dm C Gm Dm)
    A' bars 4-7 (Dm Bb C Dm: up a fifth, the lute doubles), breath 8-9 (the reed alone over the drone, the drum's DUMs),
    chorus 10-13 (Bb C Gm Eb: the loud reed an octave up, everything), LANDING at bar 14 = 48.2 s on D
"""
from folk import *

P = Piece(N=14, seed=19); T, b, B, LAND = P.T, P.b, P.B, P.LAND
P.chords({'Dm': (50, [57, 62, 65, 69]), 'D5': (50, [57, 62, 69]), 'C': (48, [55, 60, 64, 67]), 'Gm': (43, [55, 58, 62, 67]),
          'Bb': (46, [58, 62, 65, 70]), 'Eb': (51, [58, 63, 67, 70]), 'Dhi': (50, [57, 62, 65, 69, 74])},
         [(-44, -16, 'D5'), (-16, -8, 'Gm'), (-8, -4, 'Bb'), (-4, 0, 'C'),
          (0, 4, 'Dm'), (4, 8, 'C'), (8, 12, 'Gm'), (12, 16, 'Dm'), (16, 20, 'Dm'), (20, 24, 'Bb'), (24, 28, 'C'), (28, 32, 'Dm'),
          (32, 40, 'D5'), (40, 44, 'Bb'), (44, 48, 'C'), (48, 52, 'Gm'), (52, 56, 'Eb'), (56, 72, 'Dhi')])

# ================================================================ the tunes (beat, beats, midi, how)
def row(b0, ns):   # (midi, beats[, how]) one after another from beat b0
    out, t = [], b0
    for nt in ns: out.append((t, nt[1], nt[0], nt[2] if len(nt) > 2 else 's')); t += nt[1]
    return out
HOOK = (row(0, [(69, 1.5, 'g'), (70, .5), (69, 1), (67, .5), (65, .5)]) +
        row(4, [(67, 2, 't'), (64, 1), (65, .5), (67, .5)]) +
        row(8, [(70, 1.5, 'g'), (69, .5), (67, 1), (62, 1)]) +
        row(12, [(65, 3, 'o'), (64, .5), (65, .5)]))
ANS = (row(16, [(74, 1.5, 'g'), (72, .5), (74, 1), (77, 1)]) +
       row(20, [(77, 2, 'o'), (74, 1), (70, 1)]) +
       row(24, [(72, 1.5, 'g'), (74, .5), (76, 1), (72, 1)]) +
       row(28, [(74, 2), (69, 1), (74, 1, 'g')]))
TAKSIM = row(32, [(69, 2, 'g'), (70, .5), (69, .5), (67, 1, 'o'), (65, .5), (64, .5), (63, .5), (62, 2.5)])
CHORUS = (row(40, [(86, 1, 't'), (89, 1), (93, 2, 'o')]) +
          row(44, [(91, 1.5, 'g'), (89, .5), (88, 1), (84, 1)]) +
          row(48, [(86, 1, 't'), (82, 1), (86, 1.5, 'g'), (84, .5)]) +
          row(52, [(82, 2, 'o'), (79, 1), (77, .5), (75, .5)]) + [(LAND, 3.5, 74, 'g')])
FAR = [(-40 + 2 * bt, 2 * ln, m, 's' if k else 't', 0.8) for k, (bt, ln, m, _) in enumerate(HOOK[:13])]
P.check(HOOK, ANS, TAKSIM, CHORUS)

# ================================================================ timbres
def reed(f, amp, n, seed):   # a short wooden pipe, a wide double reed: a dark, round tone, the odd partials soft, the breath close
    x = sine(f, n) * 0.7 + tri(f, n) * 0.5 + saw(f * 1.001, n) * 0.18
    y = lp(x, 1500, 0.15) + bp(x, 620, 0.5) * 0.5 + bp(x, 1250, 0.45) * 0.6 + bp(x, 2600, 0.4) * 0.15
    return y * amp * 0.8 + bp(noise(n, seed), 1800, 0.35) * 0.035 * amp
def loudreed(f, amp, n, seed):   # the open-air double reed: a conical bore, bright and loud
    x = pulse(f, n, 0.3) * 0.55 + saw(f * 1.002, n) * 0.45
    y = bp(x, 1400, 0.5) + bp(x, 2700, 0.45) * 0.6 + hp(x, 1000) * 0.2 + lp(x, 450) * 0.25
    return sat(y * 1.3, 1.5) * amp * 0.55 + bp(noise(n, seed), 3200, 0.4) * 0.025 * amp
def lute(f, dur, seed):   # a long-necked lute with a double body and a skin top: bright, ringing, doubled courses
    return pluck(f, max(0.35, dur) + 0.3, 0.993, 0.8, seed, 0.12) * 0.65 + pluck(f * 1.004, max(0.35, dur) + 0.3, 0.991, 0.7, seed + 7, 0.1) * 0.35
def bass(f, dur, seed): return voice_bass(f, dur, cutoff=330, res=0.2, env_amt=1.8, sub=0.35, drive=1.25)
def river(dur, seed=0):   # the river deep in the gorge: low noise, slowly breathing
    n = int(dur * SR); t = np.arange(n) / SR
    return tuple(lp(noise(n, seed + k), 380 + 90 * np.sin(TAU * t / 7.3 + k)) * (0.8 + 0.2 * np.sin(TAU * t / 2.9 + 2 * k)) for k in range(2))

bs = P.buses('drums dhol lute reed loud drone bass pad far fx air')
drums, dho, lut, red, loud, drn, bas, pad, far, fx, air = bs.values()
KICK = kick(0.36, f0=120, f1=44, sweep=0.04, click=0.3, drive=1.3)
DUM = [frame_drum(64, 0.55, k, slap=0.1, damp=1.5) for k in range(3)]; TIK = [rim(0.04, seed=k) * 0.6 + hat(0.04, seed=20 + k, tone=5000) * 0.5 for k in range(3)]
HH = [hat(0.04, seed=k, tone=8500) for k in range(4)]; OH = [hat(open_=True, seed=40 + k, tone=7500) for k in range(2)]; CL = [clap(seed=k) for k in range(3)]

def dhol_bar(bar, g=0.3):   # DUM on the eighths 0, 3 and 4, the stick on 2, 6 and 7 (a walking line-dance figure)
    for k in range(8):
        beat = 4 * bar + 0.5 * k
        if k in (0, 3, 4): dho.add(DUM[k % 3], T(beat) + P.jit(0.003), g * (1.0 if k == 0 else 0.75) * P.hum(0.08), pan=-0.15)
        elif k in (2, 6, 7): dho.add(TIK[k % 3], T(beat) + P.jit(0.003), g * (0.45 if k == 6 else 0.3) * P.hum(0.15), pan=0.3)
def lute_bar(bar, g=0.1, up=0):   # the chord's tones in eighths, low-high, the root on the beat
    c = P.CH[P.chord_at(4 * bar)]; vs = c[1]; pat = [vs[0], vs[2], vs[1], vs[-1], vs[0], vs[2], vs[1], vs[2]]
    for k, m in enumerate(pat): lut.add(lute(mtof(m + up), 0.5 * b, 17 * bar + k), T(4 * bar + 0.5 * k) + P.jit(0.003), 1.8 * g * (1.0 if k % 2 == 0 else 0.7) * P.hum(0.1), pan=-0.35)
def bass_bar(bar, g=0.17):
    for o, ln in ((0, 1.4), (1.5, 0.4), (2, 1.8)):
        beat = 4 * bar + o; r = P.CH[P.chord_at(beat)][0]
        while r > 45: r -= 12
        bas.add(bass(mtof(r), ln * b, 0), T(beat), g * P.hum(0.05))
def drone(b0, b1, g, m=50):   # the drone player: the tonic held (and its fifth, softer), breathing in now and then
    for mm, gg, pan in ((m, 1.0, -0.1), (m + 7, 0.45, 0.1)):
        n = int((T(b1) - T(b0)) * SR); f = mtof(mm) * np.ones(n)
        amp = np.clip(np.arange(n) / SR / 1.5, 0, 1) * np.clip((n - np.arange(n)) / SR / 1.0, 0, 1)
        drn.add(reed(f, amp, n, mm), T(b0), g * gg, pan=pan)

# ================================================================ INTRO: the globe
wl, wr = wind(T(-2) + 0.5, seed=21, base=520); wg = np.interp(np.arange(len(wl)) / SR, [0, 0.3, 3.0, T(-12), T(-4), T(-1)], [0, 0, 1, 0.9, 0.4, 0])
air.add((wl * wg, wr * wg), 0.0, 0.11)
rl, rr = river(T(-4)); air.add((rl * wg[:len(rl)], rr * wg[:len(rr)]), 0.0, 0.08)
drone(-42, -4, 0.11)
P.pads(pad, -44, -8, 0.11, cutoff=1100, a=3.0, r=1.5); P.pads(pad, -8, 0, 0.12, cutoff=1700, a=0.5)
t0, x = P.breath(FAR, reed, seed=3, vib=0.18, vib_rate=4.8); far.add(x, t0, 0.17, pan=-0.1)
for bar in range(-6, -2): dhol_bar(bar, 0.05 + 0.04 * (bar + 6))
for bar in (-2, -1): dhol_bar(bar, 0.24); lute_bar(bar, 0.06 + 0.02 * (bar + 2))
bass_bar(-1, 0.16)
for k in range(8): P.kick(drums, KICK, -8 + k, 0.28 + 0.016 * k)
fx.add(riser(2 * B, f0=250, f1=8000, seed=4), T(-8), 0.24); fx.add(rev_cymbal(b * 1.5, seed=6), T(-1.5), 0.25)

# ================================================================ MAIN (bars 0..13)
fx.add(boom(36.7 * 2, seed=1), T(0), 0.46); dho.add(crash(2.8, seed=41), T(0), 0.22, pan=-0.35); dho.add(crash(2.8, seed=42), T(0), 0.19, pan=0.35)
for bar in range(P.N):
    sec = 'A' if bar < 4 else 'A2' if bar < 8 else 'BR' if bar < 10 else 'CH'; t4 = 4 * bar
    if sec == 'BR':
        for k in (0, 3, 4): dho.add(DUM[k % 3], T(t4 + 0.5 * k), 0.22 if bar == 8 else 0.28, pan=-0.15)
        if bar == 8: P.kick(drums, KICK, t4, 0.4); fx.add(downlifter(B, seed=2), T(t4), 0.13)
        else:
            for k in range(4): P.kick(drums, KICK, t4 + k, 0.26 + 0.05 * k)
            fx.add(riser(B, f0=400, f1=9000, seed=7), T(t4), 0.21); fx.add(rev_cymbal(b * 1.5, seed=9), T(t4 + 2.5), 0.24)
        continue
    for k in range(4): P.kick(drums, KICK, t4 + k, 0.33)
    for k in range(4): drums.add(OH[k % 2], T(t4 + k + 0.5), 0.08 if sec == 'A' else 0.11, pan=0.4)
    if sec == 'CH':
        for k in range(16): drums.add(HH[k % 4], T(t4 + k / 4), (0.065 if k % 2 else 0.045) * P.hum(0.15), pan=-0.45 if k % 4 == 2 else 0.45)
        for q in (1, 3): drums.add(CL[q % 3], T(t4 + q), 0.11, pan=-0.1)
    dhol_bar(bar, 0.25 if sec == 'A' else 0.29); bass_bar(bar); lute_bar(bar, 0.08 if sec == 'A' else 0.1, up=12 if sec == 'CH' else 0)
    if bar in (4, 10): dho.add(crash(2.6, seed=bar), T(t4), 0.2, pan=0.3)
    if bar == 13: fx.add(riser(B, f0=500, f1=10000, seed=6), T(t4), 0.2); fx.add(rev_cymbal(b * 1.5, seed=10), T(t4 + 2.5), 0.26)
P.pads(pad, 0, 32, 0.11); P.pads(pad, 32, 40, 0.1, cutoff=1300, a=0.8); P.pads(pad, 40, LAND, 0.12, cutoff=2800)
drone(32, 40.5, 0.14)
t0, x = P.breath(HOOK, reed, seed=5, vib=0.22, vib_rate=5.0); red.add(x, t0, 0.15, pan=0.05)
t0, x = P.breath(ANS, reed, seed=6, vib=0.22, vib_rate=5.0); red.add(x, t0, 0.15, pan=0.05)
P.play(lut, [(a, l, m) for a, l, m, _ in ANS], lambda f, s, sd: lute(f, s, sd), g=0.1, pan=0.3, seed=600)
t0, x = P.breath(TAKSIM, reed, seed=8, vib=0.3, vib_rate=4.6); red.add(x, t0, 0.17, pan=0.0)
t0, x = P.breath(CHORUS, loudreed, seed=9, vib=0.2, vib_rate=5.6); loud.add(x, t0, 0.26, pan=0.08)
t0, x = P.breath([(a, l, m - 12, h) for a, l, m, h in CHORUS[:-1]], reed, seed=10, vib=0.2); red.add(x, t0, 0.1, pan=-0.08)

# ================================================================ LANDING: bar 14 = 48.2 s
L0 = T(LAND)
P.kick(drums, KICK, LAND, 0.72); dho.add(DUM[0], L0, 0.5); fx.add(boom(36.7 * 2, seed=4), L0, 0.46)
dho.add(crash(3.2, seed=51), L0, 0.24, pan=-0.35); dho.add(crash(3.2, seed=52), L0, 0.2, pan=0.35)
P.pads(pad, LAND, LAND + 6, 0.17, cutoff=5000, a=0.008, r=1.3)
strum(lut, P, LAND, [50, 57, 62, 65, 69, 74], lambda f, s: pluck(f, 2.2, 0.997, 0.8, s, 0.12), 0.15, spread=0.022, pan=-0.2, seed=300)
bas.add(bass(mtof(38), 1.6, 0), L0, 0.45)

P.finish(bs, {'pad': 0.25, 'lute': 0.12, 'reed': 0.22, 'loud': 0.2, 'drone': 0.3, 'far': 0.6, 'fx': 0.2, 'dhol': 0.08, 'drums': 0.03}, 'armenia',
         lufs=-13.5, highs_db=2.0, lows_db=-2.5,
         delays=[('reed', 0.75, 0.12, 0.3), ('far', 1.5, 0.3, 0.5), ('loud', 0.75, 0.1, 0.25)], duck={'bass': (0.35, 0.12), 'pad': (0.45, 0.2), 'lute': (0.1, 0.1)})
