// SELF-PLAYING PATCH: press play and leave it alone
setcpm(15)          // clock speed (one cycle = 4 seconds)
const start = 0     // change to any whole number for a different run

// ==== MAIN BLEND: 0 = only synths, 1 = only forest ====
const forest = slider(0.5, 0, 1, 0.01)
const nature = forest.mul(1.6).fmap(x => Math.min(x, 1) * 4)
const music  = forest.mul(-1.6).add(1.6).fmap(x => Math.min(x, 1))

// ==== STATE: 0 = calm, 0.5 = neutral, 1 = focus ====
const state = slider(0.5, 0, 1, 0.01)
const calm  = state.fmap(x => Math.max(0, 1 - 2 * x))
const focus = state.fmap(x => Math.max(0, 2 * x - 1))
const steady = focus.mul(-0.75).add(1)         // focus turns the surprises down

// ---- PATCH CABLES: slow voltages, each one bending the next ----
const cross = slider(0.6, 0, 1, 0.01)          // CROSS-PATCHING: how hard they push each other
const a = perlin.slow(3)
const b = perlin.slow(5).add(a.mul(cross)).div(cross.add(1))
const c = sine.slow(23).add(b.mul(cross)).div(cross.add(1))

// ---- SHARED CONTROLS ----
const bright = slider(1400, 300, 6000, 10).mul(calm.mul(-0.4).add(1))  // BRIGHTNESS (calm darkens it)
const sparse = slider(0.45, 0, 0.95, 0.01)     // SPARSENESS: how many notes go missing
const wander = slider(9, 2, 16, 1)             // WANDER: how far the melody roams
const metal  = slider(1.2, 0, 6, 0.05)         // METAL: FM amount
const echo   = slider(0.5, 0, 0.9, 0.01)       // ECHO level
const regen  = slider(0.6, 0, 0.85, 0.01)      // ECHO feedback
const space  = slider(0.6, 0, 1, 0.01)         // REVERB
const flutter = slider(0.7, 0, 0.9, 0.01).mul(focus)  // FOCUS FLUTTER depth, 16 times a second
const mode   = "<D:dorian D:dorian A:minor F:lydian>/8"

// ---- SEQUENCER: cable a picks the notes, sparseness drops some ----
const seq = n(a.mul(wander).floor().segment(8)).degradeBy(sparse)

// 1. DRONE: cable c opens the filter
$: n("<[0,4] [0,6] [-3,4] [0,2]>/2").scale(mode).sub(note(12))
  .s("supersaw").detune(0.15)
  .attack(3).release(5)
  .lpf(c.range(0.12, 0.6).mul(bright)).lpq(3)
  .phaser(0.1).phaserdepth(0.6)
  .tremolo(16).tremolodepth(flutter)
  .room(space).roomsize(8).orbit(1)
  .gain(slider(0.4, 0, 0.8, 0.01).mul(music))         // DRONE level

// 2. MELODY: the sequencer, with cable b on filter and FM
$: seq.scale(mode).add(note(12))
  .s("triangle").fm(b.mul(metal)).fmh(2)
  .attack(0.01).decay(b.range(0.15, 0.9)).sustain(0)
  .lpf(b.range(0.4, 2).mul(bright))
  .tremolo(16).tremolodepth(flutter)
  .pan(c.range(0.2, 0.8))
  .delay(echo).delaytime(0.75).delayfeedback(regen)
  .room(space).roomsize(8).orbit(2)
  .gain(slider(0.4, 0, 0.8, 0.01).mul(music))         // MELODY level

// 3. ANSWER: the same sequencer heard late, slow and low
$: seq.slow(3).late(0.375).scale(mode)
  .s("sawtooth").vib(4).vibmod(0.08)
  .attack(a.range(0.05, 0.8)).release(1.5)
  .lpf(a.range(0.25, 1).mul(bright)).lpq(6)
  .tremolo(16).tremolodepth(flutter)
  .pan(c.range(0.8, 0.2))
  .delay(echo).delaytime(0.75).delayfeedback(regen)
  .room(space).roomsize(8).orbit(2)
  .gain(slider(0.18, 0, 0.5, 0.01).mul(music))        // ANSWER level

// 4. BELLS: rare high pings, struck harder as cable c rises
$: n(b.range(0, 12).floor().segment(16)).struct("x(<3 5 2 7>,16,<0 3 5>)")
  .degradeBy(sparse).scale(mode).add(note(24))
  .s("sine").fm(c.mul(metal).mul(2)).fmh(3.5).fmdecay(0.3).fmsustain(0)
  .decay(1.4).sustain(0).velocity(c.range(0.3, 1))
  .pan(rand).delay(echo).delaytime(0.75).delayfeedback(regen)
  .room(space).roomsize(8).orbit(2)
  .gain(slider(0.15, 0, 0.5, 0.01).mul(music).mul(steady))        // BELLS level

// 5. PULSE: soft sub hits that push the drone down each time
$: n("0(<1 3 2>,8)").degradeBy(sparse).scale(mode).sub(note(12))
  .s("sine").attack(0.02).decay(0.6).sustain(0).orbit(3)
  .duckorbit(1).duckattack(0.8).duckdepth(slider(0.6, 0, 1, 0.01))  // PULSE PUSH on drone
  .gain(slider(0.5, 0, 1, 0.01).mul(music))           // PULSE level

// ==== FOREST: driven by the same cables as the synths ====
const birdsong = slider(0.5, 0, 1, 0.01).mul(steady)  // BIRD ACTIVITY

// 6. WIND: cable a, the melody's own cable, makes the gusts
$: s("pink").attack(2).release(3)
  .bpf(a.range(250, 1100)).bpq(0.8).pan(c.range(0.3, 0.7)).orbit(4)
  .tremolo(16).tremolodepth(flutter)
  .gain(slider(0.9, 0, 2, 0.01).mul(a.range(0.3, 1)).mul(nature))    // WIND level

// 7. LEAVES: rustle when the gusts pick up
$: s("white*2").attack(0.7).release(1.2)
  .hpf(3500).lpf(9000).pan(rand.range(0.2, 0.8)).orbit(4)
  .gain(slider(0.06, 0, 0.25, 0.005).mul(a.mul(a)).mul(nature))        // LEAVES level

// 8. STREAM: a low wash plus little rising bubbles
$: s("brown").attack(2).release(3).bpf(500).bpq(0.7).orbit(4)
  .tremolo(16).tremolodepth(flutter)
  .gain(slider(0.6, 0, 2, 0.01).mul(nature))                         // STREAM level
$: note(rand.range(64, 88).segment(24)).degradeBy(0.4)
  .s("sine").attack(0.005).decay(rand.range(0.03, 0.09)).sustain(0)
  .penv(rand.range(3, 10)).pattack(0.06).pan(rand.range(0.1, 0.5)).orbit(4)
  .gain(slider(0.06, 0, 0.25, 0.005).mul(rand.range(0.2, 1)).mul(nature))  // BUBBLES level

// 9. SONGBIRD: follows the melody's cable, so it sings in key
$: n(a.mul(9).floor().segment(32)).struct("<[~ x*7 ~ ~] ~ [~ ~ x*5 x*3] ~ ~>")
  .degradeBy(birdsong.mul(-1).add(1)).scale(mode).add(note(36))
  .s("sine").attack(0.01).decay(0.09).sustain(0)
  .penv(rand.range(-7, 7)).pdecay(0.07).pan(0.8)
  .room(0.5).roomsize(5).orbit(5)
  .gain(slider(0.15, 0, 0.5, 0.01).mul(nature))                      // SONGBIRD level

// 10. DISTANT CALL: two falling notes, far away
$: n("<~ [~ 4 2 ~] ~ ~ [4 2 ~ ~] ~ ~>").scale(mode).add(note(24))
  .s("sine").attack(0.05).decay(0.35).sustain(0).pan(0.2)
  .room(0.9).roomsize(5).orbit(5)
  .gain(slider(0.15, 0, 0.5, 0.01).mul(birdsong).mul(nature))        // CALL level

// 11. TRILL: one warbling note
$: n("<~ ~ [~ ~ 2 ~] ~ ~ ~ [~ 5 ~ ~] ~ ~ ~ ~>").scale(mode).add(note(48))
  .s("sine").vib(19).vibmod(1.2).attack(0.15).release(0.3).pan(0.65)
  .room(0.6).roomsize(5).orbit(5)
  .gain(slider(0.08, 0, 0.3, 0.01).mul(birdsong).mul(nature))        // TRILL level

// 12. CRICKETS: come forward as cable c rises
$: note("<109 109.3>*2").s("sine").attack(0.4).release(0.6)
  .tremolo(17).tremolodepth(1).pan("<0.15 0.9>*2").orbit(4)
  .gain(slider(0.03, 0, 0.2, 0.005).mul(c).mul(nature))              // CRICKETS level

// ==== CALM END: breathe with it. 10 seconds per breath, 4 in and 6 out ====
// (2.5 cycles x 4 seconds: if you change setcpm, the breath length changes too)
// 13. BREATH: a soft wave, swelling = breathe in, fading = breathe out
$: s("pink").slow(2.5).attack(4).decay(6).sustain(0)
  .lpf(700).hpf(120).orbit(6)
  .gain(slider(1.2, 0, 3, 0.01).mul(calm))                           // BREATH level

// 14. SUB: a 40 Hz tone on the same breath. Off by default: only useful
// with a subwoofer or bass shaker, not headphones. Raise it slowly.
$: s("sine").freq(40).slow(2.5).attack(4).decay(6).sustain(0).orbit(6)
  .gain(slider(0, 0, 1.5, 0.01).mul(calm))                         // SUB level

// ==== FOCUS END: steady noise bed (plus the 16 Hz flutter on synths, wind and stream) ====
// 15. NOISE BED: constant pink noise
$: s("pink").attack(2).release(2).orbit(6)
  .gain(slider(0.5, 0, 2, 0.01).mul(focus))                          // NOISE level

all(x => x.early(start))
