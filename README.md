# Elemental · Live Reformer Coach

A phone web app that films you on the Pilates reformer, detects your body with on-device pose tracking, and scores your form live against research-backed targets. Point your phone at yourself, cast the screen to a monitor, and get a real-time form score on every move — across the full classical reformer repertoire.

**Live site:** https://tovilam.github.io/elemental-coach/

---

## What it does

- Uses your **phone camera** + **MediaPipe pose detection** (runs entirely on your device — nothing is uploaded).
- **Auto-detects 24 classical reformer moves** and scores each against its own form targets.
- Shows a live dashboard: form score (0–100), phase, live metrics, a form checklist, and a coaching tip.
- Built to be **cast / screen-mirrored** to a monitor or TV so you can check your form across the room.

## Quick start

The camera needs **HTTPS**, so the app must be served (not opened as a local file). GitHub Pages does this for free.

1. Make sure `index.html` is in the repo root.
2. **Settings → Pages → Build and deployment → Source: "Deploy from a branch" → Branch: `main` / root → Save.**
3. Wait ~1 minute, then open the live site on your phone.
4. Tap **Start camera**, allow access, then cast / screen-mirror your phone to your monitor.

Stand **side-on**, full body in frame, with decent lighting. Front camera is used by default (mirror view).

## The 24 moves

Covers the intermediate classical reformer order, grouped as taught. Each move is tagged by how reliably a single 2D camera can read it:

| Tier | Moves |
| --- | --- |
| **High** (reads well) | Footwork, The Hundred, Teaser, Long Stretch, Elephant |
| **Fair** (some occlusion) | Overhead, Coordination, Swan, Pulling Straps, Short Spine, Semi-Circle, Chest Expansion, Thigh Stretch, Knee Stretch, Running, Pelvic Lift |
| **Approximate** (verify before trusting) | Rowing, Backstroke, Horseback, Stomach Massage, Short Box, Snake & Twist, Corkscrew / Tick Tock, Control Balance |

## How scoring works

Each move has a few **checks**. Each reads one measured signal (a joint angle or body-orientation value) and compares it to a target using a tolerance band — full marks near the target, falling to zero as you drift off. The rep score is a weighted average (≈40% primary angle accuracy, ≈60% stability + control), smoothed so it doesn't jitter.

Targets come from Pilates teaching standards and biomechanics sources. They're **guidance-grade, not an official rubric** — tolerance bands are set, not standardized, and meant to be tuned against a real instructor's eye.

## Honest limitations

- **Occlusion** is the weak spot — lying on the carriage with straps and crossing limbs confuses a single 2D camera. Clear, side-on, full-body views work best.
- **2D, not 3D** — one camera sees a flat projection, so angle checks depend on a consistent camera position.
- **Move detection is rule-based** — it reads distinct shapes well but can wobble on transitions and between similar seated moves.
- Not medical advice.

## Tech

Single self-contained `index.html` — no build step. Pose detection via [MediaPipe Tasks Vision](https://developers.google.com/mediapipe) loaded from CDN. Runs client-side only. See the architecture document for the full design.

## Docs

- **User manual** — setup, casting, using the coach, troubleshooting.
- **Architecture** — components, data flow, scoring internals, extension points.
- **Scoring logic sheet** — every move's checks, targets and tolerance bands (tunable).

*(Links to the hosted docs — fill in once shared.)*

---

*Built for [Elemental Reformer](https://elementalreformer.com).*
