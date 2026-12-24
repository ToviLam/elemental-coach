---
title: "Elemental · Coach — Pose Detection & Scoring Logic"
author: "Karen Lam"
date: "16 December 2026"
---

The app detects your body with on-device pose tracking, measures real joint angles, and scores each move against research-backed form targets. Every check also carries a spoken-coaching string (`cue`, `good`, `rx`) written in Josephine's warm, encouraging voice, and a quality tag (`fam`) so the voice coach and the three quality meters work across the full 52-move repertoire. This doc explains exactly what's implemented.

## How it works

The pipeline runs entirely in the phone's browser, ~30 times a second:

1. **Camera (or video file)** — the phone's front camera streams video (via `getUserMedia`), or an uploaded local clip plays in the same `<video>` element.
2. **Pose detection** — Google's MediaPipe Tasks Vision `PoseLandmarker` finds 33 body landmarks per frame (shoulders, elbows, wrists, hips, knees, ankles, nose, etc.), each with an x / y position and a visibility score. The model loads from a CDN onto the device; no video ever leaves the phone. GPU first, CPU fallback.
3. **Feature computation** — from those landmarks the app computes joint angles, body-orientation flags, and motion signals (see next section).
4. **Move detection** — rules decide which of the 52 moves and variations the body shape matches, with hysteresis to avoid flicker.
5. **Scoring** — that move's checks compare the measured signals to targets, producing a 0–100 form score and three quality averages (Control / Stillness / Symmetry).
6. **Voice + dashboard** — Josephine speaks a cue when a check has been off for 2s and 9s have passed since her last line; the on-screen dashboard (score, phases, meters, check list) renders over the video.

Nothing here is "trained" or learned. The pose model is pre-built; everything after it is explicit rules you can read and change.

## Landmarks + features tracked

The app uses these landmarks: nose, left/right shoulders, elbows, wrists, hips, knees, ankles. From them it computes a set of signals that the scoring rules read:

| Signal | What it measures | Used for |
|--------|------------------|----------|
| Knee angle | Hip–knee–ankle angle | Footwork 90°, leg-straightness checks |
| Leg angle | Hip–ankle line vs horizontal | The 45° checks (Hundred, Teaser, Coordination) |
| Trunk–thigh angle | Shoulder–hip–knee angle | Teaser V-shape (~90°), Rocking |
| Elbow angle | Shoulder–elbow–wrist angle | Straight-arm checks (Long Stretch) |
| Spine deviation (`pelvisTilt`) | How far shoulder–hip–knee bends from a straight line | Neutral spine / plank line |
| Spine extension | Chest lift above the hip line | Back-extension moves (Swan, Breaststroke) |
| Hip pike | Hip offset from the shoulder–ankle line | Plank sag/pike, Elephant, Up/Tendon Stretch |
| Torso orientation | Shoulder–hip angle vs vertical | Lying vs seated vs plank vs prone |
| Inversion | Hips above shoulders | Overhead, Semi-Circle, Control Balance |
| Prone | Face-down position | Long Box extension moves |
| Symmetry (`sym`) | Left/right knee & ankle evenness | Running, circles, balance moves |
| L/R joint difference (`lrDiff`) | Left/right knee + elbow angle gap | Live Symmetry meter |
| Pelvis travel (`pelvisMove`, `swayV`) | How much the hips move side-to-side | Stability checks |
| Arm pump | Wrist up/down oscillation count | The Hundred, Rowing |
| Knee valgus | Sideways knee drift from the hip–ankle line | Knee-tracking checks |
| Curl height / curl up | Nose lifted toward chest when lying | Hundred, Teaser, Backstroke |
| Arm raise | Elevation of the wrist above shoulder | Rowing, Pulling Straps |
| Torso lean | Trunk lean from vertical | Rowing, Short Box, Horseback |

All angles are computed in 2D from a single camera — which is why some checks (noted as "approximate") are less precise than others.

## How scoring works

Each move has a handful of **checks**. Each check reads one signal and compares it to a target using one of three band kinds.

**Target band** — the usual case: an ideal value plus a tolerance:

```js
{ read: a => a.kneeAngle, target: 90, ok: 6, bad: 16 }
```

- **Full marks** anywhere within `±ok` of target.
- **Zero marks** at `±bad` or further.
- **Linear fall-off** between: `score = 1 − (off − ok) / (bad − ok)`.

**Range** — reward being anywhere across a healthy range of motion (used for the press-and-bend of Footwork, Hundred leg height, etc.):

```js
{ read: a => a.kneeAngle, kind: "range", min: 70, max: 178 }
```

- Full marks anywhere in `[min−8, max+8]`.
- Linear fall-off (/20) outside that band.

**Minimum** — reward reaching at least a threshold (used for "is the chest curled?" or "are the arms pumping?"):

```js
{ read: a => a.armPump, kind: "min", min: 4 }
```

- Full marks at or above the threshold; proportional below.

**Example** (Teaser "Legs 45°"): `target: 45, ok: 10, bad: 28`. So 35°–55° scores 100%, 64° scores ~44%, 73°+ scores 0.

## The overall form score (0–100)

Per move, the overall form score is a **weighted average** of its checks: the primary check carries 40%, and the rest split the remaining 60%:

```
w(i) = (i == 0 ? 0.4 : 0.6 / (N − 1))
score = round( Σ s_i × w_i × 100 )
```

The on-screen number is **EMA-smoothed** over recent frames (`s_t = 0.8·s_{t-1} + 0.2·s_t`) so it doesn't jitter. The review screen shows the un-smoothed session-average score out of 100.

## The three quality meters

Each check carries a **`fam`** tag — `"control"`, `"stillness"`, or `"symmetry"` — grouping it into one of three qualities displayed on the live screen (and the review) alongside the overall form score:

- **Control** — range, extension, reach, the working shape of the move (knee bend, curl height, chest extension, etc.).
- **Stillness** — a quiet pelvis, neutral spine, a stable base (pelvis move, pelvis tilt, sway).
- **Symmetry** — even left/right, true tracking, an even circle. Also always folds in the live L/R joint difference (`symOf(lrDiff)`), so the meter is populated even on moves with no symmetry check.

Each meter is a plain mean of its own checks (0..1), rendered as a score out of 10 (`ten()`). If a move has no check tagged with a given family, the meter falls back to the **overall mean** rather than showing blank.

## Voice coaching strings (per check)

All 165 checks across the 52 moves carry three spoken strings, consumed by the voice coach and the review. All are written in **Josephine's warm persona** (soothing, encouraging, never commanding):

| Field | When it fires | Example (Josephine) |
|-------|---------------|---------------------|
| `cue`  | A spoken correction when this check has been off for 2s and 9s have passed since the last line | *"Knees to ninety, then press long, no rush."* |
| `good` | A spoken affirmation (rotated across the clean checks) when every check is true and 24s have passed since the last line | *"Beautiful — the knees travel the full range."* |
| `rx`   | The prescription offered in the review when this is the worst check of the session | *"Try five slow presses, a full ninety at the bar each time."* |

The voice coach never speaks more than once every 9 seconds, never fires the same cue within 30 seconds, and acknowledges each newly-detected move with `"<MoveName>. I see you."` Every one of the 602 speech lines across the 52 moves — intros, calibration confirmations, cues, praises, prescriptions — is pre-recorded in Hope's voice (4 take variants each, randomly rotated). A tiny `audio_index.json` fetched once at startup maps each clip filename to its folder, so the player hits the right file in one HTTP request. A whole session runs start-to-end in Hope's voice without the device's built-in speech voice ever being heard. `STRICT_HOPE = true` is kept as a safety default — if a clip is ever missing (e.g. a newly added move whose MP3s haven't been generated yet), the line appears on screen silently rather than switching to the device's voice, preserving voice consistency.

## Move detection

Before it can score, the app has to know which exercise you're doing.

**Live/camera mode:** the app guesses from pose signals. This is **rule-based**, not a trained classifier. Each move has a `detect(a)` rule over the features — e.g.

**Film Reader mode:** the app skips the classifier entirely and uses the move the user picked from the dropdown. The user is the authority on what they filmed. This removes a class of misclassification bugs (e.g. gentler Hundred variations being read as Backstroke because of partial signal overlap) and means the Film Reader result reflects how well you did the move you said you did, not whether the app agreed on which move it was.

**Film Reader auto-detect:** for a clip that contains several moves in sequence, pick **Auto-detect (clip has multiple moves)** at the top of the dropdown. The classifier runs frame-by-frame with a longer hysteresis (switch threshold 9 frames and per-move cap 14 vs. the default 6 and 10, so it stays stable across the natural pose jitter between reps), and Josephine calls each move out as she settles on it.

The classifier is also **confidence-weighted**: when multiple rules match the same frame, the one with the higher `conf` tag wins (high > med > approx) instead of whichever rule happens to come first in the `MOVES` object. This cleans up most of the visually-similar-move wobble (Hundred vs Backstroke, Short Box Flat Back vs Hinge variants) that the old first-match-wins approach had.

Each detect rule — used in live mode only — is a feature predicate, e.g.

```js
hundred:   (a) => a.lying && a.curlUp && a.legAngle < 55 && !a.plank && a.armPump >= 3,
elephant:  (a) => a.plank && a.hipPike >= 22,
teaser:    (a) => a.seated && a.legAngle > 25 && a.legAngle < 70 && a.trunkThigh < 120 && !a.kneeMoving,
```

A **hysteresis** counter keeps the display from flicker: a new move's counter has to reach 6 before the display switches to it, and declines by 1 each frame it isn't matched. This reads distinct shapes well and can wobble on transitions — which is expected, and why the harder moves carry a confidence tag.

## The 52 moves and their checks

The app covers the full classical reformer repertoire, grouped as taught. Each move is tagged by how reliably a single 2D camera can read it:

- **High** (camera reads it well): Footwork, The Hundred, Teaser, Long Stretch, Elephant.
- **Fair** (readable, some occlusion): Overhead, Coordination, Swan, Pulling Straps, Short Spine, Semi-Circle, Chest Expansion, Thigh Stretch, Knee Stretch, Running, Pelvic Lift, Feet in Straps (leg lifts and bend & stretch), Roll-Back with Straps, Down Stretch, Up Stretch, Tendon Stretch, Breaststroke, Hamstring Curls, Long Spine Massage, Short Box — Tree.
- **Approximate** (camera struggles to tell apart or heavy occlusion — verify before trusting): Rowing, Backstroke, Horseback, Stomach Massage, Short Box, Snake & Twist, Corkscrew / Tick-Tock, Control Balance, Kneeling Cat-Cow, Long Back Stretch, Grasshopper, Rocking, Swimming, High Bridge.

The full per-check breakdown — every target, tolerance band, cue, good, and rx — lives in the **"Scoring logic" tab** of the Reformer Reference Clips sourcing sheet. That's the place to read and tune the actual numbers.

## Scoring over a session

Every frame while a move is detected, `addTo(T, moveKey, a)` adds the per-check scores and the live symmetry into a `tally`:

```
T.n          — number of scored frames
T.sym        — sum of symOf(lrDiff) across frames
T.checks[i]  — sum of check-i's score across frames
T.move       — the detected move key
```

At the end of practice, `summarise(T)` averages those into:

- per-check `s` values (ready for the review check list),
- Control / Stillness / Symmetry averages (with the same family-fallback rule as live),
- an overall session **form score** using the same weighted formula as live.

`review(sum)` then picks the best-scoring check as the spoken **affirmation** (`good`) and the worst as the spoken **prescription** (`cue` + `rx`).

## Limitations & what to refine with Sam

Being straight about what this is and isn't:

- **Occlusion is the real weak spot.** Lying on the carriage with straps and crossing limbs confuses a single 2D camera. The "approximate" moves suffer most. A fixed side-on camera with the whole body in frame helps a lot.
- **2D, not 3D.** One camera sees a flat projection, so "45° legs" or "neutral pelvis" depend on a consistent camera angle. Depth isn't measured.
- **Move detection can misfire on transitions** and between similar-looking seated moves (Short Box variants, Stomach Massage). That's why those are tagged approximate.
- **Tolerance bands are set, not standardized.** There's no official classical-Pilates scoring rubric; the numbers are translated from teaching standards and tuned against instructor clips. They're a sensible starting point, not gospel.
- **One perfect reference per move teaches "good," not "how wrong."** To calibrate scoring properly you'll want a few deliberately-wrong reps per move — the thing only you and Sam can film.
- **Voice coaching strings** (`cue` / `good` / `rx`) were written to be functional, not final. Sam's own voice would make them sound like her — worth passing them past her.

**What to refine together:** have Sam watch the app score real reps and flag where a score feels wrong, then adjust the targets / tolerances in the Scoring logic tab. Also worth getting her "non-negotiable" cue per move — the one thing that most separates a good rep from a sloppy one — so the primary (40%-weighted) check is the right one, and `cue` carries her exact words.
