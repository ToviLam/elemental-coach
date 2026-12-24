---
title: "Elemental · Coach — Approach Decision Brief"
author: "Karen Lam"
date: "16 December 2026"
---

For a live-camera Pilates reformer form-scorer, **pose-detection + rules** is the right engine now; a rented AI (Gemini) is a calibration helper, not the engine; training a custom model is a later move, not a starting point. Sam's "Elemental Beta" prototype, when it arrived, used the same engine — so merging the two was a UX + experience merge, not an engine rewrite.

## The three approaches

There are three ways to build "AI that scores Pilates form," not two. They differ in how the "smart part" is made.

- **A — Train a custom model.** Collect thousands of video clips, have an expert label each ("good" / "pelvis tilted"), and let a computer learn the patterns. You build a new brain from examples. Like training a new hire on 10,000 cases until they get an instinct.
- **B — Rent an existing AI's judgment.** Take a model that's already smart about video (Gemini, Claude), show it a clip, and ask it to rate the form. No training. Like asking an experienced coach their opinion.
- **C — Pose detection + rules.** Detect the body's joints, measure the actual angles (knee bend, 45° legs, pelvis, plank line), and score them against known form targets. No learning at all — a tape measure with a checklist. This is what the app does.

## How they score against what matters

Judged against the needs of a live-camera, cast-to-monitor, voice-coached product.

| What matters | A: Train model | B: Rent AI judgment | C: Rules + pose |
|--------------|----------------|---------------------|-----------------|
| Time to working | Months | Days | Already working |
| Data needed | Thousands of labeled clips | Little | Little |
| Cost | High (data + labeling) | Low (API calls) | Free |
| Real-time live mirror | Maybe | Too slow / costly per frame | Yes, on-device |
| Explainable score | Black box | Partly | Yes ("knee 70°, want 90°") |
| Handles occlusion (lying on carriage) | Can learn around it | Sees context | Weak spot |
| You can build it yourself | Needs ML engineering | Yes | Yes |
| Voice coaching that matches the score | No | Prompt-dependent | Yes — each check carries its own spoken cue |

## Recommendation: C as the engine, B as the calibrator

Use pose + rules (C) as the core, Gemini (B) as a helper, and keep training (A) for later.

- **C is the engine.** The product needs real-time, on-device, explainable, voice-coachable scoring. That is C's home turf and B/A's weakness. A live mirror can't call a cloud AI 30 times a second; "you scored 72" is useless without "because your knee didn't reach 90°" — which only C gives cleanly; and a spoken cue that ties to a specific failing check only lands if the engine knows which check failed.
- **B is the calibrator, not the engine.** Gemini's judgment is too slow and variable to run live, but it's excellent offline: grade reference clips to build a benchmark, spot-check C's scores, generate rough labels at scale.
- **A is the wrong first move.** Training a custom model is the heaviest path, needs the labeled data you don't have, needs ML skills, and takes months — to maybe match what C already does for free. Reach for A only once C is working, labeled data exists as a byproduct, and there's evidence the rules aren't enough.

**The path:** C scores live (built). Gemini grades a set of reference clips for a benchmark. Tune C's thresholds so its scores match Gemini's and Sam's eye. Consider A only if C keeps failing on subtle form — and by then the labeled data exists already.

## Where we are now (v6)

The app is live at 52 recognized moves (covering the classical 24 as named slots), voice coaching by **Josephine** in a warm, encouraging voice (renamed from Kaia with a full tone rewrite across all 165 checks' cue / good / rx strings), a letterboxed landscape video stage, an orientation-aware cast-to-TV layout, and an on-device printable session report. All on a single static HTML file hosted via GitHub Pages — no backend, no uploads. The scoring engine still answers directly to approach C.

## What happened — Sam's design was also C

When Sam's "Elemental Beta" prototype arrived, the question of whether to switch engines answered itself: **her prototype uses the same engine.** The source comment in her code reads *"Rubric from Elemental Live Coach,"* and her `MOVES` rubric, `features()`, and `scoreCheck()` are almost identical to the ones already in the live app. When she said "machine learning," that was the natural description of an angle-based scoring engine that someone outside the field would reach for.

So the merge was never about swapping engines. It was about taking what she had built *on top of* the shared engine — the voice-first "Screen down. Josephine is listening." experience, the Control / Stillness / Symmetry framing, the DTW teacher-film comparison, the consent flow, and the design palette — and combining it with what the live app had built *underneath* — 40 calibrated moves (vs her 4), per-user calibration, progress tracking, safety intake, frame-check, video-test. Two prototypes that quietly shared the same engine.

The merged build keeps Sam's experience on top and the full calibrated engine underneath. Every check across all 52 moves was tagged with a quality family and given spoken cues so the voice coach and quality meters work across the whole repertoire, not just her original four.

## The one risk to test early

**Occlusion**, still. When someone lies on the reformer with straps and crossing limbs, a single camera struggles to read the body — C's weak spot. If that breaks the moves that matter most, B or A's "sees the whole picture" advantage gets more valuable. It's cheap to test with Gemini on a few reformer clips before committing to anything heavier.

## Next steps

- Confirm with Sam which direction the merge takes going forward — her prototype as the surface + the engine from the live app, or a single shared codebase.
- Ask Sam to watch the merged app score real reps and flag where a score feels wrong, so the targets / tolerances in the Scoring logic sheet can be tuned.
- Get Sam's non-negotiable cue per move — the one thing that most separates a good rep from a sloppy one — so the primary (40%-weighted) check is the right one, and the spoken `cue` on it carries her exact words.
- Vendor MediaPipe + add a service worker for offline / PWA use (Sam's beta has these in its zip).
- Test the occlusion risk with Gemini on a few supine-carriage clips before considering any heavier model work.
- Keep A on the shelf. Reach for it only if C keeps failing on subtle form — and by then the per-user calibration baselines already form an honest, on-device dataset to train from.
