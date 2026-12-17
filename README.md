# Elemental · Coach

A phone web app that coaches you on the Pilates reformer. Prop your phone **side-on**, lie back, and practise — on-device pose tracking watches your movement and a voice coach (**Kaia**) speaks cues aloud, so you never have to look at the screen. No reformer to hand? Film any clip and have it read against the targets, or against a teacher's film.

Everything runs **on your device** — no video is uploaded or stored. Form is scored against *your* body, for every ability level.

**Live site:** https://tovilam.github.io/elemental-coach/

---

## Two ways to practise

**1 · Practise with Kaia's voice** *(live)*
Phone side-on at hip height, screen down. Kaia auto-detects the movement across the full classical repertoire and speaks a cue only when a fault holds — at most every few seconds. Praise comes only when the whole shape is clean. No streaks, no score to chase. On-screen you still get three live quality meters (Control / Stillness / Symmetry) and a check list, but the point is you don't need to watch them.

**2 · Read a film of your practice**
No reformer, or want a careful post-mortem? Pick any side-on clip and Kaia reads it against the anatomical targets for the movement. Add a **teacher's film** and it also aligns your knee trace to theirs (dynamic time-warping) and gives a **Match** score and a tempo ratio. Your film never leaves the phone.

---

## What it does

- **On-device pose detection** via [MediaPipe Tasks Vision](https://developers.google.com/mediapipe) — nothing is uploaded.
- **Auto-detects 40 classical reformer moves** and reads each against its form targets.
- **Voice coaching (Kaia)** — spoken cues, paced so it coaches rather than nags; a spoken affirmation + prescription at the end of each practice.
- **Quality meters, not a grade** — form is expressed as **Control / Stillness / Symmetry** (out of 10) plus **Resistance** (your spring setting), rather than one 0–100 number.
- **Calibrates to your own range** — hold your best shape and it scores you against *your* body, not an elite ideal. Built for all ability levels.
- **Tracks your progress** — keeps a dated history and offers to update your baseline when your range improves.
- **About you (optional)** — flag pregnancy or a sensitive back/knee/shoulder/neck and Kaia adds a word of care on the moves that warrant it. It **warns, never blocks**. Not medical advice.
- **Film reader with teacher-match** — read a clip against targets, or against a reference film for a Match score and tempo.

## Quick start (deploy)

The camera needs **HTTPS**, so the app must be *served*, not opened as a local file. GitHub Pages does this for free.

1. Put `index.html` in the repo root.
2. **Settings → Pages → Build and deployment → Source: "Deploy from a branch" → Branch: `main` / root → Save.**
3. Wait ~1 minute, then open the live site on your phone.
4. Choose **Practise with Kaia's voice**, tap **Open the camera**, allow access.

Stand **side-on**, full body and footbar in frame, even light, fitted clothes. Prop the phone at about hip height, roughly two metres away.

> **End users don't deploy anything** — they just open the live link. These steps are only for publishing the app.

**No reformer?** On the live screen tap **"No reformer? Test with a clip"**, or use **Read a film of your practice**, and pick a local video. It runs the full pose + scoring pipeline over the clip. It plays local files only (not YouTube links), so download a clip first. Best with side-on, single-person, full-body footage.

## Calibration & personalization

Different bodies reach different angles — proportions, mobility, injuries and more. Scoring everyone against one ideal would unfairly fail people whose bodies simply work differently. So:

- Tap **Calibrate this move**, hold your best shape for ~4 seconds, and the app records *your* comfortable range as your baseline (stored on your device).
- From then on that move is scored against **your range** — a "your range" tag shows on calibrated checks.
- As your mobility improves, the app notices you consistently exceeding your baseline and offers: *"Your range improved — update?"* with a before→after. It celebrates progress; it never demands you push further.
- Everything is on-device. Nothing uploads.

**Coach, not judge:** calibration captures your *comfortable* range, and coaching cues stay about control and alignment within it — never "go deeper."

## The 40 moves

Covers the classical reformer repertoire — foundations, long box, carriage flow, seated box, kneeling, inverted, prone finishers, and more. Each move is tagged by how reliably a single 2D camera can read it (**high / fair / approximate**).

Standing moves (Splits, Russian Squats) and front-view-only moves (Mermaid, Side Sit-Ups) aren't scored yet — they need a different camera setup.

## How scoring works

Each move has a few **checks**. Each check reads one measured signal (a joint angle or body-orientation value) and compares it to a target — the research ideal, or *your calibrated baseline* if you've calibrated. Every check is also tagged with the quality it feeds:

- **Control** — range, extension, reach, the working shape of the move.
- **Stillness** — a quiet pelvis, neutral spine, a stable base.
- **Symmetry** — even left/right, true tracking, an even circle (also read live from left/right joint difference).

Those per-check scores are averaged into the three meters, smoothed so they don't jitter. In the voice coach, a check that stays "off" for ~2 seconds becomes the next spoken cue; when every check reads true, Kaia offers a spoken affirmation. Targets are **guidance-grade, not an official rubric**, tuned from instructor clips (see the Scoring logic / Calibration log sheets).

## Honest limitations

- **Occlusion** — lying on the carriage with straps and crossing limbs confuses a single 2D camera. Side-on, full-body views work best.
- **2D, not 3D** — angle checks depend on a consistent camera position.
- **Rule-based detection** — reads distinct shapes well, can wobble on transitions and between similar seated moves.
- **Teacher-match needs reference films** — the Match score and trace only appear once a teacher's film is supplied; the library is otherwise empty.
- **Voice** — uses the device's built-in speech; an English (AU/GB) female voice is preferred where available, otherwise it falls back to any English voice.
- **Calibration v1** — one baseline per hold.
- Not medical advice.

## Tech

Single self-contained `index.html` — no build step. Pose detection via MediaPipe Tasks Vision from CDN; the pose model loads from Google's model host the first time a mode starts. Runs client-side only. Calibration, progress history and the About-you intake are stored in the browser's `localStorage`. Voice via the Web Speech API. The film reader aligns clips with dynamic time-warping on the knee-angle series. See the architecture document for the full design.

## Design lineage

This build is a **merge of two prototypes** that already shared the same scoring engine:

- the **Live Coach** engine — 40 instructor-calibrated moves, per-user calibration, progress tracking, safety intake, frame-check, video-test; and
- **Samantha's "Elemental Beta"** design — the voice-first *"Screen down. Kaia is listening."* experience, the Control/Stillness/Symmetry framing, the consent flow, and the film reader with teacher-matching.

The merged app keeps Sam's experience on top and the full calibrated engine underneath. Every one of the 40 moves' checks was tagged by quality and given spoken cues so the voice coach and quality meters work across the whole repertoire, not just the four moves the design prototype covered.

## Docs

- **User manual** — setup, the two modes, calibration, About-you, the voice coach, the film reader, troubleshooting.
- **Architecture** — components, data flow, scoring internals, personalization, voice cadence, the film reader / DTW, extension points.
- **Scoring logic / Calibration log sheets** — every move's checks, targets, and the full calibration history.

---

*Built for [Elemental Reformer](https://elementalreformer.com).*
