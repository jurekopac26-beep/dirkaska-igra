"""Mauritius (the south-west of the island: the lagoon's shore, the forest, the switchbacks up to the plateau): an island dance in a
rolling triple lilt (every beat in three) over a dance beat. A big frame drum (a goat skin on a wide hoop, tightened by the fire's heat)
rolls the lilt, a flat box rattle full of seeds shakes every third, a triangle rings the last third of each beat; a flute sings the
tune, steel strings picked in the triplets answer it, a hummed choir (no words) carries the chorus. The middle: the drum alone, faster
and faster, as the dance does. F major, the landing on F. 136.17 bpm: 16 bars from the drop to the race's start.
Original: the tunes, the chords' voicing and every sound are written and computed here (no samples, no quotations; no words are sung).

    intro (the globe)  bars -12..-1  the sea on the reef, the wind, an F pad, the flute's tune at half speed far away;
                                     the build: B flat, C7, the rattle and the drum coming nearer, the riser
    drop  (20.0 s)     bar 0         the beat, the bass, the drum's lilt, the flute's tune (F Bb C7 F)
    A' bars 4-7 (Dm Bb C7 F: the steel strings), breath 8-9 (C7: the drum alone, quickening, the flute slow over it),
    chorus 10-13 (Bb F C7 F: the flute up an octave, the choir), the run 14-15 (Bb C7: the strings' triplets), LANDING at bar 16 = 48.2 s on F
"""
from folk import *

P = Piece(N=16, seed=29); T, b, B, LAND = P.T, P.b, P.B, P.LAND
P.chords({'F': (41, [57, 60, 65, 69]), 'Bb': (46, [58, 62, 65, 70]), 'C7': (48, [55, 58, 64, 67]), 'Dm': (50, [57, 62, 65, 69]),
          'Fhi': (41, [57, 60, 65, 69, 72])},
         [(-48, -16, 'F'), (-16, -8, 'Bb'), (-8, 0, 'C7'),
          (0, 4, 'F'), (4, 8, 'Bb'), (8, 12, 'C7'), (12, 16, 'F'), (16, 20, 'Dm'), (20, 24, 'Bb'), (24, 28, 'C7'), (28, 32, 'F'),
          (32, 40, 'C7'), (40, 44, 'Bb'), (44, 48, 'F'), (48, 52, 'C7'), (52, 56, 'F'), (56, 60, 'Bb'), (60, 64, 'C7'), (64, 80, 'Fhi')])

# ================================================================ the tunes (beat, beats, midi, how): the lilt in thirds of a beat
u, w = 1 / 3, 2 / 3
def row(b0, ns):   # (midi, beats[, how]) one after another from beat b0
    out, t = [], b0
    for nt in ns: out.append((t, nt[1], nt[0], nt[2] if len(nt) > 2 else 't')); t += nt[1]
    return out
HOOK = (row(0, [(72, w), (69, u), (72, 1), (77, w), (76, u), (74, w), (72, u)]) +
        row(4, [(74, 1), (70, w), (72, u), (74, w), (77, u), (74, 1)]) +
        row(8, [(76, w), (74, u), (72, 1), (70, w), (67, u), (64, 1)]) +
        row(12, [(65, 1), (69, w), (72, u), (77, 2, 'o')]))
ANS = (row(16, [(81, w), (77, u), (74, 1), (77, w), (81, u), (79, 1)]) +
       row(20, [(77, 1), (74, w), (77, u), (82, 2, 'o')]) +
       row(24, [(79, w), (77, u), (76, 1), (72, w), (70, u), (67, 1)]) +
       row(28, [(69, w), (72, u), (77, 1), (76, w), (74, u), (72, 1)]))
SLOW = row(32, [(79, 2, 'g'), (76, 1, 's'), (72, 1, 's'), (70, 1.5, 'o'), (72, .5, 's'), (79, 2, 'g')])
CHORUS = (row(40, [(86, w), (82, u), (86, 1), (89, w), (86, u), (82, 1)]) +
          row(44, [(84, 1), (81, w), (84, u), (89, 2, 'o')]) +
          row(48, [(88, w), (86, u), (84, 1), (82, w), (79, u), (76, 1)]) +
          row(52, [(77, 1), (81, w), (84, u), (89, 2, 'o')]))
def ripple(b0, chord, up=12):   # triplets up and down the chord (the run)
    vs = P.CH[chord][1]; seq = vs + vs[-2:0:-1]
    return [(b0 + k * u, u, seq[k % len(seq)] + up) for k in range(12)]
RUN = ripple(56, 'Bb') + ripple(60, 'C7')
FAR = [(-44 + 2 * bt, 2 * ln, m, 's' if k else 't', 0.8) for k, (bt, ln, m, _) in enumerate(HOOK[:19])]
P.check(HOOK, ANS, SLOW, CHORUS, RUN)

# ================================================================ timbres
def flute(f, amp, n, seed):   # a transverse flute: an almost pure tone, a little octave, the breath in it
    x = sine(f, n) + 0.22 * sine(2 * f, n, 0.3) + 0.06 * sine(3 * f, n, 0.7)
    return (x * 0.7 + bp(noise(n, seed), f * 2, 0.5) * 0.25 + hp(noise(n, seed + 1), 4000) * 0.04) * amp
def steel(f, dur, seed):   # steel strings picked with the thumb and fingers: bright, a quick ring
    return pluck(f, max(0.3, dur) + 0.4, 0.994, 0.85, seed, 0.11) * 0.7
def bass(f, dur, seed): return voice_bass(f, dur, cutoff=420, res=0.2, env_amt=2.2, sub=0.35, drive=1.3)
def triangle(dur=0.8):   # a struck steel bar bent in three: high inharmonic partials, a long ring
    n = int(dur * SR); t = np.arange(n) / SR
    return sum(sine(1180 * r, n, 0.3 * k) * a * np.exp(-t / (0.5 / (k + 1))) for k, (r, a) in enumerate(((1, 1), (2.76, 0.6), (5.4, 0.4), (8.93, 0.25)))) * 0.4
def sea(dur, seed=0):   # the swell breaking on the reef: noise rising and falling in long waves
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for k in range(2):
        sw = np.clip(np.sin(TAU * t / (7.5 + 1.3 * k) + 1.7 * k), 0, 1) ** 2
        out.append(lp(noise(n, seed + k), 700 + 2500 * sw) * (0.25 + 0.75 * sw))
    return tuple(out)

bs = P.buses('drums frame rattle steel flute choir bass pad far fx air')
drums, frm, rat, stl, flu, cho, bas, pad, far, fx, air = bs.values()
KICK = kick(0.3, f0=135, f1=51, sweep=0.032, click=0.35, drive=1.4)
OPEN = [frame_drum(74, 0.55, k, slap=0.0, damp=1.6) for k in range(3)]; SLAP = [frame_drum(96, 0.2, 10 + k, slap=0.9, damp=0.6) for k in range(3)]
SH = [shaker(0.08, seed=k) for k in range(4)]; TRI = triangle(); OH = [hat(open_=True, seed=60 + k, tone=8000) for k in range(2)]; CL = [clap(seed=k) for k in range(3)]

def frame_beat(beat, g=0.3):   # the lilt: the open stroke on the beat, a ghost on the second third, the slap on the last
    frm.add(OPEN[int(beat) % 3], T(beat) + P.jit(0.003), g * P.hum(0.08), pan=-0.15)
    frm.add(SLAP[int(beat) % 3], T(beat + u) + P.jit(0.004), g * 0.25 * P.hum(0.2), pan=-0.1)
    frm.add(SLAP[(int(beat) + 1) % 3], T(beat + w) + P.jit(0.003), g * 0.6 * P.hum(0.1), pan=-0.1)
def lilt_bar(bar, g=0.3, rattle=True, tri=True):
    for k in range(4):
        frame_beat(4 * bar + k, g)
        if rattle:
            for j in range(3): rat.add(SH[(3 * k + j) % 4], T(4 * bar + k + j * u) + P.jit(0.003), g * (0.5 if j == 0 else 0.25 if j == 1 else 0.4) * P.hum(0.12), pan=0.4)
        if tri: rat.add(TRI, T(4 * bar + k + w), g * 0.18, pan=0.55)
def steel_bar(bar, g=0.1, up=0):   # the chord picked in triplets: thumb on the root, fingers on the rest
    vs = P.CH[P.chord_at(4 * bar)][1]; pat = [vs[0], vs[2], vs[1], vs[0], vs[3], vs[2]] * 2
    for k, m in enumerate(pat): stl.add(steel(mtof(m + up), u * b, 23 * bar + k), T(4 * bar + k * u) + P.jit(0.003), g * (1.0 if k % 3 == 0 else 0.6) * P.hum(0.1), pan=-0.35)
def bass_bar(bar, g=0.13):
    for o, ln in ((0, 0.6), (w, 0.3), (1, 0.6), (2, 0.6), (2 + w, 0.3), (3, 0.6)):
        beat = 4 * bar + o; r = P.CH[P.chord_at(beat)][0]
        while r > 45: r -= 12
        bas.add(bass(mtof(r + (7 if o in (1, 3) else 0)), ln * b, 0), T(beat), g * (1.0 if o == int(o) else 0.6) * P.hum(0.05))

# ================================================================ INTRO: the globe
wl, wr = wind(T(-2) + 0.5, seed=31, base=700, depth=0.9); wg = np.interp(np.arange(len(wl)) / SR, [0, 0.3, 3.0, T(-14), T(-4), T(-1)], [0, 0, 1, 0.9, 0.4, 0])
air.add((wl * wg, wr * wg), 0.0, 0.07)
sl, sr = sea(T(-2) + 0.5, seed=33); air.add((sl * wg, sr * wg), 0.0, 0.09)
P.pads(pad, -48, -8, 0.12, cutoff=1300, a=3.0, r=1.5); P.pads(pad, -8, 0, 0.12, cutoff=2000, a=0.5)
t0, x = P.breath(FAR, flute, seed=3, vib=0.15, vib_rate=5.0); far.add(x, t0, 0.2, pan=0.15)
for bar in range(-6, -2): lilt_bar(bar, 0.05 + 0.035 * (bar + 6), tri=False)
for bar in (-2, -1): lilt_bar(bar, 0.24); steel_bar(bar, 0.07 + 0.03 * (bar + 2))
for k in range(8): P.kick(drums, KICK, -8 + k, 0.3 + 0.015 * k)
fx.add(riser(2 * B, f0=300, f1=9000, seed=4), T(-8), 0.24); fx.add(rev_cymbal(b * 1.5, seed=6), T(-1.5), 0.25)

# ================================================================ MAIN (bars 0..15)
fx.add(boom(43.65, seed=1), T(0), 0.46); frm.add(crash(2.8, seed=41), T(0), 0.22, pan=-0.35); frm.add(crash(2.8, seed=42), T(0), 0.19, pan=0.35)
for bar in range(P.N):
    sec = 'A' if bar < 4 else 'A2' if bar < 8 else 'BR' if bar < 10 else 'CH' if bar < 14 else 'RUN'; t4 = 4 * bar
    if sec == 'BR':   # the drum alone, quickening: the beat's strokes, then every third, then a roll
        sub = 1 if bar == 8 else 3
        for j in range(4 * sub):
            beat = t4 + j / sub; frm.add(OPEN[j % 3] if j % sub == 0 else SLAP[j % 3], T(beat) + P.jit(0.003), (0.26 + 0.02 * j / sub) * P.hum(0.1), pan=-0.15)
        if bar == 8: P.kick(drums, KICK, t4, 0.4); fx.add(downlifter(B, seed=2), T(t4), 0.13)
        else:
            for k in range(4): P.kick(drums, KICK, t4 + k, 0.26 + 0.05 * k)
            fx.add(riser(B, f0=400, f1=9000, seed=7), T(t4), 0.21); fx.add(rev_cymbal(b * 1.5, seed=9), T(t4 + 2.5), 0.24)
        continue
    for k in range(4): P.kick(drums, KICK, t4 + k, 0.33)
    for k in range(4): drums.add(OH[k % 2], T(t4 + k + w), 0.07 if sec == 'A' else 0.1, pan=0.35)
    if sec != 'A':
        for q in (1, 3): drums.add(CL[q % 3], T(t4 + q), 0.11, pan=-0.1)
    lilt_bar(bar, 0.26 if sec == 'A' else 0.3); bass_bar(bar)
    steel_bar(bar, 0.07 if sec == 'A' else 0.09, up=12 if sec == 'CH' else 0)
    if bar in (4, 10): frm.add(crash(2.6, seed=bar), T(t4), 0.2, pan=0.3)
    if bar == 15: fx.add(riser(B, f0=500, f1=10000, seed=6), T(t4), 0.2); fx.add(rev_cymbal(b * 1.5, seed=10), T(t4 + 2.5), 0.26)
P.pads(pad, 0, 32, 0.11); P.pads(pad, 32, 40, 0.1, cutoff=1400, a=0.8); P.pads(pad, 40, LAND, 0.12, cutoff=3000)
P.pads(cho, 40, 56, 0.09, voice=lambda f, d, j: voice_choir(f, d, vowel='o', a=0.3, r=0.6, seed=j))
for line, sd in ((HOOK, 5), (ANS, 6)):
    t0, x = P.breath(line, flute, seed=sd, vib=0.18, vib_rate=5.5); flu.add(x, t0, 0.25, pan=0.05)
P.play(stl, [(a, l, m) for a, l, m, _ in ANS], lambda f, s, sd: steel(f, s, sd), g=0.16, pan=0.3, seed=600)
t0, x = P.breath(SLOW, flute, seed=8, vib=0.25, vib_rate=5.0); flu.add(x, t0, 0.25, pan=0.0)
t0, x = P.breath(CHORUS + [(LAND, 3.5, 89, 'g')], flute, seed=9, vib=0.2, vib_rate=5.8); flu.add(x, t0, 0.22, pan=0.05)
P.play(stl, RUN, lambda f, s, sd: steel(f, s, sd), g=0.17, pan=0.3, seed=800)

# ================================================================ LANDING: bar 16 = 48.2 s
L0 = T(LAND)
P.kick(drums, KICK, LAND, 0.72); frm.add(OPEN[0], L0, 0.5); fx.add(boom(43.65, seed=4), L0, 0.46)
frm.add(crash(3.2, seed=51), L0, 0.24, pan=-0.35); frm.add(crash(3.2, seed=52), L0, 0.2, pan=0.35); rat.add(TRI, L0, 0.12, pan=0.55)
P.pads(pad, LAND, LAND + 7, 0.17, cutoff=5000, a=0.008, r=1.3)
strum(stl, P, LAND, [53, 60, 65, 69, 72, 77], lambda f, s: pluck(f, 2.2, 0.997, 0.85, s, 0.11), 0.15, spread=0.02, pan=-0.2, seed=300)
bas.add(bass(mtof(41), 1.6, 0), L0, 0.45)

P.finish(bs, {'pad': 0.25, 'steel': 0.12, 'flute': 0.22, 'choir': 0.3, 'far': 0.6, 'fx': 0.2, 'frame': 0.08, 'rattle': 0.1, 'drums': 0.03}, 'mauritius',
         lufs=-13.0, highs_db=2.5, lows_db=-4.0,
         delays=[('flute', 0.75, 0.12, 0.3), ('far', 1.5, 0.3, 0.5), ('steel', 2 / 3, 0.08, 0.2)], duck={'bass': (0.35, 0.12), 'pad': (0.45, 0.2), 'choir': (0.2, 0.15)})
