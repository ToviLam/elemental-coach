# Elemental · Coach

A phone web app that coaches you on the Pilates reformer. Prop your phone **side-on**, lie back, and practise — on-device pose tracking watches your movement and a voice coach (**Josephine**) speaks cues aloud, so you never have to look at the screen. No reformer to hand? Film a practice and have it scored. Everything runs on your device — no video is uploaded.

Form is scored against *your* body, for every ability level.

**Live site:** https://tovilam.github.io/elemental-coach/

---

## Two ways to practise

**1 · Practise with Josephine's voice** *(live)*
Phone side-on at hip height, screen down. In live mode Josephine auto-detects the movement across the full classical reformer repertoire — all 50 classified moves, covering every slot of the classical 24 — and speaks a cue only when a fault holds. Praise comes only when the whole shape is clean. On-screen you still get three live quality meters (Control / Stillness / Symmetry), a big 0–100 form score, a phases bar and a check list, but the point is you don't need to watch them. In the film reader, the move you pick from the dropdown is trusted — the auto-classifier is bypassed so the app scores against what you actually did, not what it guessed you did.

**2 · Read a film of your practice**
No reformer, or want a careful post-mortem? Pick any side-on clip and the app plays it through the full live dashboard scoring every frame. Add a **teacher's film** and it also aligns your knee trace to theirs (dynamic time-warping) and gives you a **Match** score and tempo ratio.

**At the end of either mode**, tap **Save a report** to open a clean printable summary (date, duration, scores, meters, checks, affirmation, prescription), ready to print to PDF or download.

---

## What it does

- **On-device pose detection** via [MediaPipe Tasks Vision](https://developers.google.com/mediapipe) — nothing is uploaded.
- **50 classical reformer moves** covering the classical 24 as named slots (Footwork split into Walking and Single Leg; Stomach Massage, Short Box and Footwork series split into their variations; Mermaid and Arm Circles added).
- **Josephine voice coaching** — a warm, encouraging voice coach. Spoken cues appear only when a fault holds; praise only when the whole shape is clean.
- **Quality meters, not a grade** — form is expressed as **Control / Stillness / Symmetry** (out of 10) plus **Resistance** (your spring setting), plus a classic **0–100 form score** (with EMA smoothing), plus a phases bar, plus per-check percentages.
- **Calibrates to your own range** — hold your best shape and the app scores you against *your* body, not an elite ideal. Built for all ability levels.
- **Tracks your progress** — keeps a dated history and offers to update your baseline when your range improves.
- **About you (optional)** — flag pregnancy or a sensitive back / knee / shoulder / neck and Josephine adds a word of care on the moves that warrant it. It **warns, never blocks**. Not medical advice.
- **Film reader with teacher-match** — read a clip against targets, or against a reference film for a Match score and tempo.
- **Session report** — on-device, printable, PDF-downloadable summary after any session.
- **Landscape video, letterboxed** — the reformer and the full body always visible at the top of the phone screen (no mid-body crop).
- **Cast to a TV** — a dedicated big-type landscape layout that activates on tap or when you rotate the phone, readable from the couch.

## Quick start (deploy)

The camera needs **HTTPS**, so the app must be *served*, not opened as a local file. GitHub Pages does this for free.

1. Put `index.html` in the repo root.
2. **Settings → Pages → Build and deployment → Source: "Deploy from a branch" → Branch: `main` / root → Save.**
3. Wait ~1 minute, then open the live site on your phone.
4. Choose **Practise with Josephine's voice**, tap **🔊 Test Josephine's voice** first to make sure your phone isn't on silent, then **Open the camera**, allow access.

Stand **side-on**, full body and footbar in frame, even light, fitted clothes. Prop the phone at about hip height, roughly two metres away.

> **End users don't deploy anything** — they just open the live link. These steps are only for publishing the app.

**No reformer?** On the live screen tap **"No reformer? Test with a clip"**, or use **Read a film of your practice**, and pick a local video. It runs the full pose + scoring pipeline over the clip. It plays local files only (not YouTube links), so download a clip first. Best with side-on, single-person, full-body footage.

## Casting to a TV / monitor

The app shows whatever is on your phone, so you cast the phone's screen — no in-app casting. Tap the **📺 Cast** button on the live screen (or rotate your phone to landscape) to switch to a big-type TV layout: huge form score, large voice line, meters along the side, no small controls. Then use your device's screen mirroring: iPhone → Control Center → Screen Mirroring; Android → Quick Settings → Cast; USB-C/Lightning-to-HDMI cable also works.

Expect 1–3 seconds of mirroring lag. Fine for reviewing form trends; don't rely on instant per-rep calls on the TV.

## Calibration & personalization

Different bodies reach different angles — proportions, mobility, injuries. So:

- Tap **⟳ Calibrate this move**, hold your best shape for ~4 seconds, and the app records *your* comfortable range as your baseline (stored on your device).
- From then on that move is scored against **your range** — a "your range" chip shows on calibrated checks.
- As your mobility improves, the app notices you consistently exceeding your baseline and offers *"Your range improved — update?"* with a before → after. Each baseline keeps a dated history.

Everything is on-device. Nothing uploads.

**Coach, not judge:** calibration captures your *comfortable* range, and spoken cues stay about control and alignment within it — never "go deeper."

## The 50 moves

Covers the classical reformer repertoire — foundations, long box, carriage flow, seated box, kneeling, inverted, prone finishers, Stomach Massage and Short Box variations, Mermaid and Arm Circles. Each move is tagged by how reliably a single 2D camera can read it (**high / fair / approximate**).

Moves relying on lateral (side-bending) or rotational shapes — Mermaid, Short Box Side-to-Side and Twist, Stomach Massage Reach-with-Twist and Twist — are flagged **approx** and include a built-in coaching cue telling the user that turning the phone front-on gives a proper lateral read.

Standing moves (Splits, Russian Squats) and purely front-view moves (Side Sit-Ups, some Mat exercises) aren't scored — they need a different camera setup. See Sam's Reformer Beginner / Intermediate list for the full curriculum scope.

## How scoring works

Each move has a few **checks**. Each check reads one measured signal and compares it to a target — the research ideal, or *your calibrated baseline* if you've calibrated. Every check is tagged with the quality it feeds:

- **Control** — range, extension, reach, the working shape of the move.
- **Stillness** — a quiet pelvis, neutral spine, a stable base.
- **Symmetry** — even left / right, true tracking, an even circle (also read live from left/right joint difference).

Per-check scores are averaged into the three meters, the overall 0–100 form score is a weighted average of the checks (primary 40%, rest split 60%), and both are EMA-smoothed so they don't jitter. In the voice coach, a check that stays "off" for ~2 seconds becomes the next spoken cue; when every check reads true, Josephine offers a spoken affirmation.

## Report

After ending a live practice or running a film reader analysis, **Save a report** opens a clean printable summary in a new tab. Content:

- Date, time, duration
- Move, confidence tier, spring setting
- Overall 0–100 form score (large)
- Control / Stillness / Symmetry meters
- Every check with its 0–100 score and visual bar
- Josephine's affirmation + prescription (what to work on next)
- "On-device · not medical advice" footer

Two export buttons (hidden when printing): **Save as PDF** uses the browser's native print dialog; **Download PDF** uses jsPDF client-side. Zero backend; the file is generated on your device from session data that never leaves it.

## Honest limitations

- **Occlusion** — lying on the carriage with straps and crossing limbs confuses a single 2D camera. Side-on, full-body views work best.
- **2D, not 3D** — angle checks depend on a consistent camera position.
- **Rule-based detection** — reads distinct shapes well, can wobble on transitions and between similar seated moves. Lateral / rotational moves scored from a side view are explicitly flagged.
- **Teacher-match needs reference films** — the Match score only appears once a teacher's film is supplied.
- **Voice** — uses the device's built-in Web Speech. Prefers Ava / Zoe / Nicky on iOS, Wavenet-F on Chrome/Android, falls back through Samantha and others. Obeys the phone's mute switch — a common gotcha; a **🔊 Test Josephine's voice** button on the live screen makes this easy to diagnose.
- **Casting** has 1–3 seconds of lag through screen mirroring — fine for form trends, not for instant calls.
- **Calibration v1** — one baseline per hold.
- Not medical advice.

## Tech

Single self-contained `index.html` — no build step. Pose detection via MediaPipe Tasks Vision from CDN; the pose model loads from Google's model host on first use. Runs client-side only. Calibration, progress history, and the About-you intake are stored in the browser's `localStorage`. Voice via the Web Speech API with iOS audio unlock. The film reader aligns clips with dynamic time-warping on the knee-angle series. The report renderer uses jsPDF + html2canvas from CDN, invoked only when the user taps "Download PDF." See the architecture document for the full design.

## Design lineage

This build is a **merge of two prototypes** that already shared the same scoring engine:

- the **Live Coach** engine — originally 40 instructor-calibrated moves (grown to 50 for the classical 24), per-user calibration, progress tracking, safety intake, frame-check, video-test; and
- **Samantha's "Elemental Beta"** design — the voice-first *"Screen down"* experience, the Control / Stillness / Symmetry framing, the consent flow, and the film reader with teacher-matching.

The merged app keeps Sam's experience on top and the full calibrated engine underneath. Josephine (renamed from Kaia) carries the voice coaching across all 50 moves, with a warmer, encouraging, soothing tone rather than instructor-direct. Every one of the 157 checks is tagged by quality and carries spoken cues so the voice coach and quality meters work across the whole repertoire, not just the four moves the design prototype covered.

## Docs

- **User Manual** (PDF) — setup, two modes, the dashboard, calibration, About-you, voice troubleshooting, cast mode, report, tips, troubleshooting.
- **Architecture** (PDF) — components, data flow, voice coaching, DTW film reader, personalization, cast mode, report pipeline, storage, extension points.
- **Scoring Logic & Pose Detection** (PDF) — the pipeline, features, band kinds, overall form score, three quality families, voice coaching strings, move detection, 50-move confidence tiers.
- **Decision Brief** (PDF) — the three approaches, the recommendation, and the merge story.
- **Scoring workbook** (xlsx) — every check's target, band, family tag, and all three Josephine voice strings; moves index; family summary; changelog.
- **Sam Original vs Current** (PDF) — a side-by-side comparison of what was in Sam's "Elemental Beta" zip and what the merged app now has: retained, added, changed.

---

*Built for [Elemental Reformer](https://elementalreformer.com).*
