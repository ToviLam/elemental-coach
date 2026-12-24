---
title: "Elemental · Coach — Architecture"
author: "Karen Lam"
date: "16 December 2026"
---

Technical design of the Elemental Coach app (v6). A single self-contained HTML page that runs pose detection, rule-based scoring across 52 moves, warm-persona voice coaching ("Josephine"), a landscape letterbox video stage, an orientation-aware cast-to-TV layout, an optional dynamic-time-warping film reader against a teacher's clip, and a printable on-device session report — all entirely in the browser.

## Overview & design principles

The app is a single `index.html` file that runs a real-time form-scoring loop entirely in the browser. There is no backend, no build step, and nothing is ever uploaded.

Five principles shape the design:

- **On-device.** Pose detection, scoring, voice synthesis, and the film-reader all run in the browser; video never leaves the phone. Only the pose model file is fetched (once, from a CDN).
- **Explainable, not learned.** Scoring is explicit rules over measured joint angles — not a trained model. Every score traces to named checks with targets and tolerances, so it can be read, explained, and tuned.
- **Voice-first, screen-optional.** Core coaching is spoken aloud (Josephine), so the practitioner can keep their head on the carriage. The on-screen dashboard is a bonus, not a requirement.
- **Real-time.** The loop runs at the camera's frame rate (~30fps) and the UI is designed to be cast to a second screen.
- **Self-contained & portable.** One static file, hostable anywhere that serves https. Dependencies load from CDN at runtime.

## Two modes, one engine

```
                         ┌── Practise with Josephine's voice ──┐
                         │  (live camera, voice-first)    │
Welcome + consent ─► Home ┤                                ├─► Live Eye + dashboard
                         │  Read a film of your practice  │
                         └── (upload a clip)              ──┘
                                      │
                                      ├─ no teacher's film → open in Live Eye (file mode)
                                      └─ with teacher's film → Deep Read (DTW)
```

Both modes feed the same scoring engine: pose → features → move selection → per-check scores → three quality meters + a 0–100 form score. The move-selection step has **three possible behaviours**: **live/camera mode** auto-classifies every frame with the rule-based detector (tuned for live flow with short hysteresis); **Film Reader mode with a specific movement picked** trusts the user's pick and skips the classifier entirely, because the user is the authority on what they filmed; **Film Reader mode on Auto-detect** runs the classifier on the uploaded clip with a longer hysteresis, for clips that stitch several moves together in sequence.

## Data flow (per frame)

Every frame runs through six stages. Everything runs on the phone; only the pose model is fetched once.

1. **Input** — `<video>` element (camera stream via `getUserMedia`, or an uploaded local file via `URL.createObjectURL`).
2. **Pose detection** — MediaPipe Tasks Vision `PoseLandmarker.detectForVideo()` returns 33 body landmarks.
3. **Feature computation** — `features()` turns raw landmarks into named signals (angles, orientation flags, motion signals, symmetry).
4. **Move detection** — `detectMove()` picks the current move from the live features (rule-based + hysteresis).
5. **Scoring** — each check in the detected move is scored 0..1; results roll up into a 0–100 form score + three quality meters (Control / Stillness / Symmetry).
6. **Render + speak** — the dashboard and skeleton render; when a check fails for 2s+ and 9s have passed since the last cue, Josephine speaks the cue; when every check is clean she offers a quiet affirmation.

## Components

The single file is organized into these logical modules (all plain JavaScript in one `<script>` block, plus a small `<script type="module">` to import MediaPipe Tasks Vision):

| Module | Responsibility |
|--------|----------------|
| **MOVES** | The rubric: 52 moves, each with `name`, `sub`, `conf`, `phases`, a `detect()` rule, and `checks[]` (each check has `fam`, `cue`, `good`, `rx`) |
| **SAFETY** | Keyword-matched flags (pregnancy, back, knee, shoulder, neck) that surface a "take care" note on relevant moves |
| **Angle helpers** | `angle()`, `lineAngle()`, `collinearBend()`, `ptLineDev()`, `zeroCrossings()` — pure geometry over landmark points |
| **makeFeatures()** | Factory returning a stateful features reader (keeps its own temporal history; one for the Live Eye, one for the film reader) |
| **frameCheck()** | Capture-quality diagnostic (joint visibility, cut-off, side-on check, too far/close) |
| **Personalization** | Per-user calibration, dated history, and improvement detection (`startCalibration`, `finishCalibration`, `personalize`, `trackImprovement`) |
| **scoreCheck() / scoreMove() / summarise()** | Band-based scoring, weighted overall score, per-family rollup |
| **makeDetector()** | Rule-based move classifier with hysteresis |
| **Pose loader** | `getLandmarker()` — one-time MediaPipe setup, GPU→CPU fallback |
| **Voice (Josephine)** | `pickVoice()`, `unlockAudio()`, `say()` — Web Speech API with iOS unlock + robust voice selection |
| **Live Eye** | `lvStartCamera()`, `lvStartFile()`, `lvBegin()`, `lvTick()`, `lvStop()`, `lvEnd()` — the per-frame driver, voice cadence, and review |
| **Film Reader** | `rdLoad()`, `rdRun()`, `rdExtract()`, `dtw()`, `kneeSeries()`, `rdDraw()`, `rdPlayback()` — offline frame extraction and teacher-match |
| **Intake** | About-you UI and the `SAFETY` lookup |
| **Navigation** | Six screens (welcome, home, about, live, livereview, read) swapped via `go()` |

## Tech stack & dependencies

- **HTML / CSS / vanilla JavaScript** — no framework, no build step.
- **MediaPipe Tasks Vision** (`@mediapipe/tasks-vision`) — pose detection, loaded as an ES module from jsDelivr. The WASM runtime loads from the same CDN; the model (`pose_landmarker_lite.task`) loads from Google's model storage with GPU→CPU fallback.
- **Web Speech API** (`SpeechSynthesis`) — Josephine's voice. No external TTS.
- **Canvas 2D** — skeleton overlay + the knee-trace SVG in the review.
- **Browser APIs** — `getUserMedia` (camera), `requestAnimationFrame` (the loop), `URL.createObjectURL` (file playback), `localStorage` (calibration + history + intake), `wakeLock` (keep the screen on during practice), the device's own screen-mirroring for casting.

Hosting is any static https host (GitHub Pages in the current setup). The only network calls are the one-time CDN fetches for the library, WASM, and model. No server, database, or API of our own.

## Key data structures

**A move** (entry in `MOVES`):

```js
footwork: {
  name: "Footwork", sub: "supine · side", conf: "high",
  phases: ["set","press","hold","return"],
  detect: (a) => a.lying && a.kneeMoving && !a.plank && !a.curlUp && a.legAngle<40,
  checks: [ /* 2–4 objects */ ],
}
```

**A check** reads one signal, scores it, and carries its own spoken coaching:

```js
{ id:"knee", label:"Knee bend",
  fam:"control",                    // which quality meter it feeds
  read: a => a.kneeAngle,
  kind:"range", min:70, max:178,    // or: target/ok/bad, or kind:"min"
  cue:  "Knees to ninety, then press long.",
  good: "The knees travel the full range, bend to long.",
  rx:   "Five slow presses, a full ninety at the bar each time." }
```

- `read(a)` pulls one value from the features object `a`.
- The scoring band is one of three forms:
  - **Target band** — `target` / `ok` / `bad`: full marks within ±`ok`, zero at ±`bad`.
  - **Range** — `kind:"range"` with `min` / `max`: full marks anywhere inside, linear fall-off outside.
  - **Minimum** — `kind:"min"` with `min`: full marks at or above the threshold.
- `fam` groups the check into one of three qualities (`control` / `stillness` / `symmetry`). If a move has no check in a family, that meter falls back to the overall mean so nothing shows blank.
- `cue`, `good`, `rx` are the spoken strings Josephine uses live and in the review.

**The features object** `a` is produced fresh each frame by `features(landmarks)` and holds every signal the rules read — knee / leg / trunk–thigh / elbow angles, orientation flags (lying / seated / plank / prone / inverted), motion signals (`kneeMoving`, `armPump`, `pelvisMove`), spine extension, symmetry, left/right joint difference (`lrDiff`). This is the clean seam between pose detection and scoring: the classifier and checks never touch raw landmarks, only `a`.

## Scoring pipeline

**Per-check** — `scoreCheck(c, a)` returns 0..1 using the band kind above.

**Per-frame per-move** — `scoreMove(move, a, moveKey)` returns:

- `results[]` — one `{c, s, personal}` per check,
- `score` — overall form score 0–100 (weighted: primary check 40%, rest split 60%),
- `control` / `stillness` / `symmetry` — 0..1 averages of each family (symmetry also folds in `symOf(lrDiff)`),
- `personalized` — true if any check is scored against the user's baseline.

**Over a practice** — `tally()` accumulates per-check scores; `summarise(T)` produces the same shape plus a session-level `score`.

**Review** — `review(sum)` picks the best check as the spoken affirmation (`good` string) and the worst as the prescription (`cue` + `rx`).

## Voice coaching (Josephine)

**Persona — soothing, encouraging, not commanding.** Josephine is the renamed voice coach (from Kaia in the earlier merged build). Her voice brief: warm, present, attentive; uses *"Let's…"* for collaboration; *"Beautiful / Lovely / That's it"* for praise; softens imperatives without losing technical specificity; uses breath + steady language; avoids "don't" in favour of positive phrasing. All 165 `cue` / `good` / `rx` strings across the 52 moves were rewritten in a single pass to fit this voice.

Voice coaching is built on two layers: pre-recorded **Hope** (ElevenLabs, `voice_id zGjIP4SZlMnY9m93k97r`, model `eleven_v4`, stability 0.50, similarity_boost 0.75) MP3 clips for every line that has one, and `SpeechSynthesis` as a fallback for any line that doesn't — unless `STRICT_HOPE = true` (the current default), which suppresses the Web Speech fallback entirely so Josephine's voice stays consistent across a session.

**Hope MP3 library** — a `JOSEPHINE_CLIPS` map keys every pre-recorded line to a filename prefix (e.g. `"Overhead. I see you."` → `system_seeyou_overhead`). Each prefix has **4 take variants** (`_v1.mp3` through `_v4.mp3`) rotated randomly, never repeating the last one used for the same prefix. The map is **auto-populated at load time** from the `MOVES` rubric: every move's `"<Name>. I see you."` intro, its `"Calibrated to you for <Name>."` confirmation, and every check's `cue` / `good` / `rx` strings get a derived prefix (`<movekey>_<checkid>_<kind>`). Only the 3 non-move greeting lines are declared explicitly. Adding a new move or check in `MOVES` therefore wires up its Hope clips automatically.

**Audio index (`audio_index.json`)** — files are hosted in three folders (`audio/josephine/`, `audio/josephine2/`, `audio/josephine3/`) because GitHub's web-upload interface caps a single commit at 1,000 files. Rather than probe folders with a 404-fallback chain, the app fetches a small (~100 KB, ~20 KB gzipped) `audio_index.json` once at startup — a flat `{filename: folder}` map — and uses it to build each clip's URL directly. One HTTP request per clip, no 404s. The index is rebuilt by the Git-side `scripts/build_audio_index.py` pattern whenever MP3s are added, moved, or deleted; the player tolerates a missing/stale index by falling silent on unknown clips (same path as any genuinely absent clip).

Current coverage: **602 distinct speech lines** across the 52 moves (3 greetings + 50 intros + 52 calibration confirmations + 495 per-check cue/good/rx lines), each with 4 take variants = **2,408 total MP3s**. Every line the app can speak has a Hope clip. STRICT_HOPE's silent-on-screen path exists as a safety net; in normal operation nothing falls silent.

**Web Speech voice selection** (used only when `STRICT_HOPE` is false) cascades through, in order: **young US voices (Ava / Zoe / Nicky)** → high-quality neural voices (Wavenet-F / Wavenet-H / Neural2-F / Neural2-H on Chrome/Android) → the classic Siri US voices (Samantha / Allison / Susan / Karen / Google US) → AU / GB / IE voices → any female-sounding English voice → any US English voice → any English voice → the system default. Pitch is set to 1.1 and rate to 0.85 for a slightly higher, slower, more soothing delivery. If `onvoiceschanged` is supported it re-picks when more voices become available.

**Cadence rules** (from Sam's prototype):

- A spoken cue fires at most **once per 9 seconds**.
- A check must be "off" (score < 0.4) for **at least 2 seconds** before its `cue` string becomes the next line spoken.
- An affirmation (one check's `good` string, rotated) only fires when **every check is true** and at least 24s since the last line.
- The same cue isn't repeated within 30 seconds.
- At move detection, Josephine speaks `"<MoveName>. I see you."` to acknowledge.

**iOS audio unlock** — Web Speech on iOS Safari needs a user-gesture "prime" before any `speak()` will fire. The app does this in three places:
1. a silent utterance in the **Begin** button click,
2. a silent utterance on the very first click anywhere (captured via a one-shot listener),
3. a visible **🔊 Test Josephine's voice** button on the Live screen so the user can self-diagnose.

If the engine doesn't start within 1.5s of the first real `say()`, an amber banner appears telling the user to check the mute switch and media volume — the most common cause of silent audio on iOS.

The first `say()` of a session skips `speechSynthesis.cancel()` (iOS swallows the subsequent speak when cancelled first).

## Film Reader & DTW teacher-match

The Read-a-film screen has two paths:

**Watch & score live** — when the user has only their own film, clicking the button forwards the file plus the picked move key (`$('rd-ex').value`) to `lvStartFile(file, lockedMoveKey)` and navigates to the Live Eye. The full live dashboard scores every frame as the clip plays. This path differs from the live camera path in three ways: the video source is a local file, the selfie mirror is removed, `frame-check` is suppressed (you can't re-aim a recorded clip), and — most importantly — the detector is bypassed. `LV.lockedMove` holds the user's pick, and the frame loop uses `LV.lockedMove || LV.det(a)`: in Film Reader the lock wins; in live camera mode `lockedMove` is null and the classifier takes over.

Rationale: in Film Reader the user already knows and explicitly picks the move. Re-classifying from pose signals can only disagree with them, which is useless at best and wrong at worst. Trusting the pick removes a whole class of "wrong move" bugs that stemmed from signal overlap between visually similar moves (e.g. Hundred Prep vs Backstroke).

**Film Reader auto-detect (v6.1).** For clips that contain several moves in sequence, Film Reader exposes an **Auto-detect (clip has multiple moves)** entry at the top of the movement dropdown. When that's selected, the Film Reader path passes `lockedMove = null` to the live-eye runner, the classifier runs frame-by-frame as the clip plays, and Josephine calls out each move as she settles on it. In this mode the classifier is tuned longer (switch threshold 9 frames and per-move cap 14, vs. the default 6 and 10) so the display stays stable across the natural pose jitter between reps. The classifier is also **confidence-weighted**: when multiple rules match the same frame, the one with the higher `conf` tag wins (high > med > approx), rather than first-in-object-order. This cleans up most of the visually-similar-move wobble that the old first-match-wins approach exhibited.

**Read it (compare to teacher's film)** — when both films are provided, the app:

1. Extracts up to 300 frames from each clip at 15 fps (`rdExtract`), running pose detection on every frame and painting a progress bar.
2. Builds a knee-angle series for each (`kneeSeries`), picking the left or right leg per-frame by visibility.
3. Aligns the two series with **dynamic time warping** (`dtw`) — a classic signal-processing method that finds the best per-frame correspondence between two series even when the tempos differ.
4. Reports a **Match** score (derived from average alignment cost), the user's tempo relative to the teacher's, plus the aggregate Form / Control / Stillness / Symmetry tiles, and overlays the two knee traces in SVG (ink = teacher, green = you).
5. Offers a synchronized playback — step through both clips frame-by-frame along the DTW path, with skeletons overlaid.

The 300-frame cap keeps the extraction under a minute even for long clips.

## Personalization & fairness (per-user calibration)

The app is designed for **all ability levels**, which one-size-fits-all targets alone can't serve fairly.

**How calibration works:**

- The user taps **⟳ Calibrate this move** and holds their best shape for ~4 seconds.
- `startCalibration` → `captureCalibration` samples each target-band check's live value; `finishCalibration` stores the **median** as that user's personal baseline for that move + check, in `localStorage`. Nothing is uploaded.
- `personalize(c, moveKey)` re-centers the check's target on the user's baseline, widening `ok` and `bad` to at least 10 and 30, and sets `personal:true`. Range-of-motion and threshold checks already adapt to the user, so calibration leaves those alone.
- A **"your range"** chip appears by the move name whenever any check is personalized.
- The original research ideal is preserved in `c._ideal` so improvement detection knows which direction "better" is.

**Progress tracking** — `trackImprovement` watches whether the live value consistently moves past the baseline toward the ideal. After ~40 confirming frames the review panel offers *"Your range improved — update?"* with before → after. Acceptance updates the baseline and appends a dated entry to `history[baselineKey]`.

**The safety principle — coach, not judge:**

- Calibration records the user's **comfortable** range. The app never asks them to exceed it, and coaching cues stay about control and alignment within their range.
- This matters most for the exact people the app most risks mis-scoring: those with limited mobility or injuries. Pushing them toward an elite range would be unsafe, so the design deliberately doesn't.

## Capture quality & safety intake

**Frame check** — `frameCheck(landmarks)` runs every live frame and returns the single most important capture problem, surfaced as an amber banner with hysteresis so it doesn't flicker. It checks joint visibility, whether any joint is cut off at the frame edge (feet / head especially), whether the body is too far or too close (shoulder-ankle span), and whether the view is side-on (shoulder / hip horizontal gap). The banner is suppressed in file mode since you can't re-aim a recorded clip.

Height and weight were deliberately excluded from any intake — the app scores angles, which are scale-independent, so neither would help capture or scoring.

**Safety intake** — an optional, on-device `intake` (pregnancy + injury areas) stored in `localStorage`. A `SAFETY` table maps each flag to the moves commonly taken care with for it, by keyword against move name / orientation so it covers variants. Flagged moves show a gentle "take care" banner — it **warns, never blocks** — with a "not medical advice" disclaimer. This keeps the app firmly a coach, not a medical device.

## Layout container

The outermost `.phone` element is sized by viewport. On mobile (`< 480px`) it fills the viewport (`width: 100%`, `height: 100vh`) and centers itself with classic block `margin: 0 auto`. On desktop (`>= 480px`) the body becomes a flex container that centers `.phone` as a 440 × 880 rounded phone-frame with a shadow, giving the preview look.

Flex centering is deliberately **not** used on mobile. Some Pixel displays (observed on a Pixel 9 Pro XL in portrait Chrome) collapse the `.phone` element inside a flex-centered body, leaving it a narrow strip on the left with the dark body background bleeding across the rest of the screen. Block centering works on every device tested.

## Video stage layout

The live stage is a landscape 16:9 rectangle at the top of the phone screen, with `object-fit: contain` (letterbox) rather than `cover` (crop). This guarantees the whole reformer and the whole body are always visible — the earlier `cover` cropping was losing the feet and footbar, which is where Footwork's primary signal lives.

Height is capped at 42 vh so the dashboard below (score, phases, meters, cue line, checks, controls) still fits in portrait on a typical phone without scrolling.

## Input sources (camera or file)

The pipeline is source-agnostic: it processes whatever is in the `<video>` element.

- **Camera**: `video.srcObject` = the media stream; `transform: scaleX(-1)` for selfie mirror.
- **File**: `video.src` = an object URL; `filemode` body class removes the mirror and suppresses `frame-check`. Playback controls (⏸ Pause / ↺ Restart / Use camera) appear.

Everything downstream — pose detection, features, move detection, scoring, voice, dashboard — is identical. This gives a built-in test harness (run any clip through the real scorer without a reformer) and keeps camera and file paths sharing one code path.

## Storage

Everything the app remembers lives in `localStorage` on the user's device; nothing is uploaded.

| Key | Content |
|-----|---------|
| `el-agree` | `"1"` once the user has accepted the consent note (skips the welcome screen next time) |
| `elemental_profile` | `{ "<move>::<check>": baselineValue }` — one entry per calibrated check |
| `elemental_history` | `{ "<move>::<check>": [{v, t}, ...] }` — dated history, capped at 40 entries per key |
| `elemental_intake` | `{ set: boolean, flags: {pregnancy, back, knee, shoulder, neck} }` |

Clearing site data in the browser wipes all of this.

## Constraints & known limitations

- **Single 2D camera.** No depth; angle checks assume a consistent side-on view. This is the root cause of most accuracy limits.
- **Occlusion.** Lying on the carriage with straps and crossing limbs hides joints — the "approximate" moves are where this bites hardest.
- **Rule-based classification.** No trained model, so detection relies on hand-written shape rules; it can misfire on transitions and between visually similar seated moves.
- **Guidance-grade targets.** Tolerance bands are tuned from instructor clips, not a validated rubric.
- **Sandbox note.** The camera cannot be opened inside the Claude artifact sandbox — the app must be hosted on a normal https host for the Live Eye. The film reader works in both.
- **Voice obeys the device mute switch** (classic iOS gotcha). The app detects likely silence and surfaces a warning banner.

## Prop mode (Pebble / long box labeling layer)

A small `PROP_LABELS` map and a `displayName(mk)` helper apply a prop-aware label to each move in the Film Reader dropdown, the live move header, the splash-veil name, and the review subtitle. The scoring engine, the audio clips, and the `MOVES` rubric itself don't move — this is a pure UI layer.

Three prop options are wired in: `none` (default — original classical names), `pebble` (relabels Pelvic Lift → Pebble Bridge, Mermaid → Pebble Mermaid, High Bridge → Pebble Bridge (deep), and prefixes Hundred / Swan / Teaser as "Preparation (Pebble)"), and `longbox` (classical long-box variants). Because the same move slug still runs the same `detect()` rule and the same Hope MP3s, adding a studio's product terminology costs nothing in new audio and nothing in new engine code — just entries in `PROP_LABELS`.

Two move slots exist specifically for Pebble / mat work and are detected natively regardless of prop mode: `forearmplank` (prone forearms, body horizontal, elbow near 90°) and `birddog` (quadruped with asymmetric limb extension). The second is tagged `conf: "approx"` because the pose signature overlaps with other quadruped work (Cat-Cow, Knee Stretch); in Film Reader mode the user's picked slug wins, which matters most for this one.

## Extension points

- **Tune an existing move** — edit the numbers in its `checks[]` (or the Scoring logic sheet, then mirror into the code): change `target`, `ok`, `bad`, or the range endpoints. No other code changes needed.
- **Add a new move** — add an entry to `MOVES` with a `detect()` rule and `checks[]` (every check needs `fam`, `cue`, `good`, `rx` to work in the merged pipeline). If it needs a signal that doesn't exist yet, add it to the `features()` return and reference it from the check's `read()`.
- **Add a studio's product terminology** — add the studio's slug → prop-name pairs to `PROP_LABELS` and an `<option>` to `#rd-prop`. Nothing else to touch.
- **Improve detection** — `detectMove()` can be replaced with a trained classifier later without touching the scoring, since both read the same `features` object. This is the clean upgrade path if the rules prove too brittle.
- **Add teacher reference films** — put real teacher clips behind the Film Reader's "teacher's film" picker and `rdRun` will DTW-align user clips against them.

**Possible future work:**

- Vendoring MediaPipe and adding a service worker for offline/PWA use (Sam's beta zip has these).
- Rep counting and per-rep (rather than continuous) scores.
- Rear-camera mode for a tripod-across-the-room setup.
- A session summary stored on-device (needs adding persistence beyond the baselines).
- Feeding instructor-labeled clips in to calibrate targets against a real expert eye.

## Cast mode

Casting is a passive mirror — the OS mirrors whatever is on the phone — but the Live screen has two layouts:

- **Portrait layout (default)**: letterboxed 16:9 video stage at the top (`aspect-ratio: 16/9`, `object-fit: contain`, max 42vh), dashboard below. The letterbox guarantees the full reformer + body are always visible — no mid-body crop.
- **Cast / landscape layout**: activated either by tapping the `📺 Cast` button (which adds `body.castmode` + `body.inlive` and asks for fullscreen + landscape orientation lock) or automatically when the phone is rotated to landscape (CSS `@media (orientation: landscape) and (min-aspect-ratio: 5/3)`).

The landscape layout is a CSS grid: a huge video panel on the left (3fr), a right-rail (1fr) with the move name, a 72pt form score, phases, and three large meter tiles. Small controls (file picker, calibrate button, check list, Back, voice warn) are hidden — the TV viewer doesn't need them.

The browser can't start screen mirroring itself (iOS Control Center / Android Quick Settings still drive that), and the OS screen-mirror path adds ~1–3 seconds of lag. The in-app layout change is instant on the phone, but TV viewers see the lagged copy.

## Session report (on-device)

After End Practice (live) or the film-reader finishes, a session snapshot is stashed in `LAST_SESSION` via `captureSessionSnapshot(T, mins, springs)`. Tapping **Save a report** calls `openReport(LAST_SESSION)`, which:

1. Builds a complete printable HTML document in a string (`reportHtml(sess)`), styled with Palatino serif body + deep-green accent, with: date / time / duration header, a big 0-100 form score card, three quality meter tiles, a per-check table with coloured score bars, Josephine's affirmation + prescription notes, and a non-medical-advice footer.
2. Opens a blank window and writes the document into it.
3. Injects two bottom-right floating buttons: **Save as PDF** (browser's `window.print()`) and **Download PDF** (loads `jspdf` + `html2canvas` from CDN on first click, rasterizes the page, lays it into a Letter PDF, triggers a download).

Nothing leaves the device. The CDN load for jsPDF is lazy — if the user never taps Download, the libraries never load.

## Design lineage

This build is a **merge of two prototypes** that already shared the same scoring engine:

- the **Live Coach** engine — 52 instructor-calibrated moves, per-user calibration, progress tracking, safety intake, frame-check, video-test; and
- **Samantha's "Elemental Beta"** design — the voice-first *"Screen down. Josephine is listening."* experience, the Control / Stillness / Symmetry framing, the consent flow, and the film reader with teacher-matching.

Her prototype's code comment explicitly said: *"Rubric from Elemental Live Coach."* She took the Live Coach's `MOVES` rubric, its `features()`, its `scoreCheck()` — they're almost identical — and wrapped them in a much more considered product (voice, consent, DTW film reader, a palette).

The merge keeps Sam's experience on top and the full calibrated engine underneath. Every one of the 52 moves' 165 checks was tagged with a quality family (`fam`) and given spoken cues (`cue` / `good` / `rx`) so the voice coach and quality meters work across the whole repertoire, not just the four moves the design prototype covered.
