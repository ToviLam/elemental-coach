# Reformer Coach — Pose Detection & Scoring Logic

Dec 16, 2026 · @Karen Lam

The app detects your body with on-device pose tracking, measures real joint angles, and scores each move against research-backed form targets. No training, no uploaded video — just measurement against rules. This doc explains exactly what's implemented.

## How it works

The pipeline runs entirely in the phone's browser, \~30 times a second:

1. **Camera** — the phone's front camera streams video (via the browser's getUserMedia).
2. **Pose detection** — Google's MediaPipe Pose model finds 33 body landmarks per frame (shoulders, elbows, wrists, hips, knees, ankles, nose, etc.), each with an x/y position and a visibility score. The model loads from a CDN onto the device; no video ever leaves the phone.
3. **Feature computation** — from those landmarks the app computes joint angles and body-orientation signals (see next section).
4. **Move detection** — rules decide which of the 24 moves the body shape matches.
5. **Scoring** — that move's checks compare the measured angles to target values, producing a 0–100 form score.
6. **Dashboard** — the score, live metrics, checklist and coaching tip render over the video, ready to cast.

Nothing here is "trained" or learned. The pose model is pre-built; everything after it is explicit rules you can read and change.

## What's tracked

The app uses these body landmarks: nose, left/right shoulders, elbows, wrists, hips, knees, ankles. From them it computes a set of signals that the scoring rules read:

| Signal | What it measures | Used for |
| --- | --- | --- |
| Knee angle | Hip–knee–ankle angle | Footwork 90°, leg-straightness checks |
| Leg angle | Hip–ankle line vs horizontal | The 45° checks (Hundred, Teaser, Coordination) |
| Trunk–thigh angle | Shoulder–hip–knee angle | Teaser V-shape (\~90°) |
| Elbow angle | Shoulder–elbow–wrist angle | Straight-arm checks (Long Stretch) |
| Spine deviation | How far shoulder–hip–knee bends from a straight line | Neutral spine / plank line |
| Spine extension | Chest lift above the hip line | Back-extension moves (Swan, Pulling Straps) |
| Hip pike | Hip offset from the shoulder–ankle line | Plank sag/pike, Elephant |
| Torso orientation | Shoulder–hip angle vs vertical | Lying vs seated vs plank |
| Inversion | Hips above shoulders | Overhead, Semi-Circle, Control Balance |
| Prone | Face-down position | Long Box extension moves |
| Symmetry | Left/right knee & ankle evenness | Running, circles, balance moves |
| Pelvis travel | How much the hips move side-to-side | Stability checks (pelvis should stay still) |
| Arm pump | Wrist up/down oscillation count | The Hundred, Rowing |
| Knee valgus | Sideways knee drift from the hip–ankle line | Knee-tracking checks |

All angles are computed in 2D from a single camera — which is why some checks (noted as "approximate") are less precise than others.

## How scoring works

Each move has a handful of **checks**. Each check reads one signal and compares it to a target using a tolerance band:

- **Target** — the ideal value (e.g. Footwork knee = 90°).
- **Full marks within ±X** — anywhere inside this band scores 100%.
- **Zero marks at ±Y** — the score falls linearly to 0 as you drift from the band edge to here.

Example: Teaser "Legs 45°" has target 45, full marks within ±10, zero at ±28. So 45°–55° scores 100%, 65° scores \~44%, 73°+ scores 0.

Two other check types exist: **range** (reward being anywhere across a healthy range of motion — used for the press-and-bend of Footwork), and **minimum** (reward reaching at least a threshold — used for "is the chest curled?" or "are the arms pumping?").

**The rep score** is a weighted average of the move's checks: the primary angle check carries \~40%, and the rest split the remaining 60% for stability and control. The on-screen number is smoothed over recent frames so it doesn't jitter.

Every target and tolerance band lives in the "Scoring logic" tab of the sourcing sheet — those are the numbers to tune with Sam. They're guidance-grade (set from teaching standards), not an official rubric.

## Move detection

Before it can score, the app has to guess which exercise you're doing. This is **rule-based**, not a trained classifier (which would need a labeled dataset we don't have). Each move has a `detect()` rule that reads the body shape:

- Is the torso lying, seated, prone (face-down), or in a plank?
- Are the hips above the shoulders (inverted)?
- What's the leg angle — near 0°, 45°, or vertical?
- Are the knees moving? Are the arms pumping?

For example: *lying + hips-over-head + legs steep* → Overhead; *plank + hips piked high* → Elephant; *seated + legs at 45° + trunk leaned back* → Teaser.

To avoid flickering between moves, the app uses **hysteresis**: a new move has to persist for several frames before the display switches to it. It reads distinct shapes well and can wobble on transitions — which is expected, and why the harder moves carry a confidence tag.

## The 24 moves and their checks

The app now covers the full intermediate classical reformer order, grouped as taught. Each move is tagged by how reliably a single 2D camera can read it:

- **High** (camera reads it well): Footwork, The Hundred, Teaser, Long Stretch, Elephant.
- **Fair** (readable, some occlusion): Overhead, Coordination, Swan, Pulling Straps, Short Spine, Semi-Circle, Chest Expansion, Thigh Stretch, Knee Stretch, Running, Pelvic Lift.
- **Approximate** (camera struggles to tell apart or heavy occlusion — verify before trusting): Rowing, Backstroke, Horseback, Stomach Massage, Short Box, Snake & Twist, Corkscrew/Tick Tock, Control Balance.

The full per-check breakdown — every target, tolerance band and tip — lives in the **"Scoring logic" tab** of the Reformer Reference Clips sourcing sheet. That's the place to read and tune the actual numbers.

## Limitations & what to refine with Sam

Being straight about what this is and isn't:

- **Occlusion is the real weak spot.** Lying on the carriage with straps and crossing limbs confuses a single 2D camera. The "approximate" moves suffer most. A fixed side-on camera with the whole body in frame helps a lot.
- **2D, not 3D.** One camera sees a flat projection, so "45° legs" or "neutral pelvis" depend on a consistent camera angle. Depth isn't measured.
- **Move detection can misfire on transitions** and between similar-looking seated moves (Short Box variants, Stomach Massage). That's why those are tagged approximate.
- **Tolerance bands are set, not standardized.** There's no official classical-Pilates scoring rubric; the numbers are translated from teaching standards. They're a sensible starting point, not gospel.
- **One perfect reference per move teaches "good," not "how wrong."** To calibrate scoring properly you'll want a few deliberately-wrong reps per move — the thing only you and Sam can film.

**What to refine together:** have Sam watch the app score real reps and flag where a score feels wrong, then adjust the targets/tolerances in the Scoring logic tab. Also worth getting her "non-negotiable" cue per move — the one thing that most separates a good rep from a sloppy one — so the primary (40%-weighted) check is the right one.
