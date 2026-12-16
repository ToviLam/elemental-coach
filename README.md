# Elemental · Live Reformer Coach

A phone web app that films you on the Pilates reformer, detects your body with on-device pose tracking, and scores your form live — calibrated to *your* body, for every ability level. Point your phone at yourself, cast the screen to a monitor, and get a live form score on every move.

**Live site:** https://tovilam.github.io/elemental-coach/

---

## What it does

- Uses your **phone camera** + **MediaPipe pose detection** (runs entirely on your device — nothing is uploaded).
- **Auto-detects 40 classical reformer moves** and scores each against its form targets.
- **Calibrates to your own range** — tap Calibrate on any move and it scores you against *your* body, not an elite ideal. Built for all ability levels.
- **Tracks your progress** — keeps a dated history and offers to update your baseline when your range improves.
- Shows a live dashboard: form score, phase, live metrics, a form checklist, and a coaching tip — designed to **cast** to a monitor or TV.

## Quick start

The camera needs **HTTPS**, so the app must be served (not opened as a local file). GitHub Pages does this for free.

1. Make sure `index.html` is in the repo root.
2. **Settings → Pages → Build and deployment → Source: "Deploy from a branch" → Branch: `main` / root → Save.**
3. Wait ~1 minute, then open the live site on your phone.
4. Tap **Start camera**, allow access, then cast / screen-mirror your phone to your monitor.

Stand **side-on**, full body in frame, with decent lighting. Front camera is used by default (mirror view).

## Calibration & personalization

Different bodies reach different angles — proportions, mobility, injuries and more. Scoring everyone against one ideal would unfairly fail people whose bodies simply work differently. So:

- Tap **Calibrate this move**, hold your best shape for ~4 seconds, and the app records *your* comfortable range as your baseline (stored on your device).
- From then on that move is scored against **your range** — a "YOUR RANGE" badge shows when it's personalized.
- As your mobility improves, the app notices you consistently exceeding your baseline and offers: *"📈 Your range improved — update?"* with a before→after. It celebrates progress; it never demands you push further.
- Everything is on-device. Nothing uploads.

**Coach, not judge:** calibration captures your *comfortable* range, and coaching tips stay about control and alignment within it — never "go deeper."

## The 40 moves

Covers the classical reformer repertoire — foundations, long box, carriage flow, seated box, kneeling, inverted, prone finishers, and more. Each move is tagged by how reliably a single 2D camera can read it (**high / fair / approximate**), shown in the dashboard.

Standing moves (Splits, Russian Squats) and front-view-only moves (Mermaid, Side Sit-Ups) aren't scored yet — they need a different camera setup.

## How scoring works

Each move has a few **checks**. Each reads one measured signal (a joint angle or body-orientation value) and compares it to a target — the research ideal, or *your calibrated baseline* if you've calibrated. The rep score is a weighted average, smoothed so it doesn't jitter. Targets are **guidance-grade, not an official rubric**, and are tuned from instructor clips (see the Scoring logic / Calibration log sheets).

## Honest limitations

- **Occlusion** — lying on the carriage with straps and crossing limbs confuses a single 2D camera. Side-on, full-body views work best.
- **2D, not 3D** — angle checks depend on a consistent camera position.
- **Rule-based detection** — reads distinct shapes well, can wobble on transitions and between similar seated moves.
- **Calibration v1** — one baseline per hold; doesn't yet ask about injuries/pregnancy to pre-adjust.
- Not medical advice.

## Tech

Single self-contained `index.html` — no build step. Pose detection via [MediaPipe Tasks Vision](https://developers.google.com/mediapipe) from CDN. Runs client-side only; calibration data stored in the browser's localStorage. See the architecture document for the full design.

## Docs

- **User manual** — setup, casting, calibration, using the coach, troubleshooting.
- **Architecture** — components, data flow, scoring internals, personalization, extension points.
- **Scoring logic / Calibration log sheets** — every move's checks, targets, and the full calibration history.

---

*Built for [Elemental Reformer](https://elementalreformer.com).*
