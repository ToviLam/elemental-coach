# Elemental · Live Reformer Coach

A phone web app that films you on the Pilates reformer, detects your body with on-device pose tracking, and scores your form live against research-backed targets. Point your phone at yourself, cast the screen to a monitor, and get a real-time form score on every move.

**Live site:** https://tovilam.github.io/elemental-coach/ *(after Pages is enabled — see below)*

---

## What it does

- Uses your **phone camera** + **MediaPipe pose detection** (runs entirely on your device — nothing is uploaded).
- **Auto-detects** which basic classical move you're doing: Footwork, The Hundred, Teaser, Long Stretch.
- Scores each rep against that move's targets and shows a live dashboard: form score, phase, live metrics, a form checklist, and a coaching cue.
- Built to be **cast / screen-mirrored** to a monitor or TV so you can see your form across the room.

## How to run it

The camera only works over **HTTPS**, so it has to be served (not opened as a local file). GitHub Pages does this for free.

1. Make sure `index.html` is in the repo root.
2. **Settings → Pages → Build and deployment → Source: "Deploy from a branch" → Branch: `main` / root → Save.**
3. Wait ~1 minute, then open **https://tovilam.github.io/elemental-coach/** on your phone.
4. Tap **Start camera**, allow access, then cast / screen-mirror your phone to your monitor.

Tips: stand **side-on**, full body in frame, decent lighting. Front camera is used by default (mirror view).

## The scoring (what "correct" means)

Targets come from Pilates teaching standards and biomechanics sources, translated into measurable joint angles:

| Move | Key targets |
|---|---|
| **Footwork** | Knees bend to ~90° then press long; neutral spine; knees track over toes; pelvis stays still |
| **The Hundred** | Legs ~45°; head/chest curled; ribs down; arms pumping from the back |
| **Teaser** | Legs ~45°; trunk–thigh ~90° (the "V"); legs straight; balanced on the sit bones |
| **Long Stretch** | One straight line head-to-heels; shoulders over wrists; hips don't pike; elbows long |

Each check scores on a tolerance band (full marks near target, falling to zero as you drift off). The rep score weights roughly **40% angle accuracy, 30% stability, 30% control / symmetry**.

## Honest limitations

- **Guidance-grade, not clinical.** There's no official scoring rubric for classical Pilates; the tolerance bands are set, not standardized. Bodies differ — treat the score as coaching toward a range, not a verdict.
- **Move detection is rule-based.** It reads the big shapes well but can wobble on transitions.
- **Occlusion is the weak spot.** Lying on the carriage with straps and crossing limbs can confuse a single-camera 2D model. Clear, side-on, full-body views work best.
- Not medical advice.

## Tech

Single self-contained `index.html` — no build step. Pose detection via [MediaPipe Tasks Vision](https://developers.google.com/mediapipe) loaded from CDN. Runs client-side only.

---

*Built for [Elemental Reformer](https://elementalreformer.com).*
