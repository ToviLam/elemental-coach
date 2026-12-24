---
title: "Sam's Original Elemental Beta vs Current Coach v6"
author: "Karen Lam"
date: "17 December 2026"
---

A side-by-side of what Sam built in her **Elemental Beta** prototype zip and what the current merged **Elemental · Coach v6** has. Sam, the short version: every one of your product ideas is in the current build. The voice persona changed (your "Kaia" is now "Josephine" with a softer, more encouraging tone — Karen's call), the move repertoire grew from 4 to 52, and three new features sit on top (per-user calibration, a cast-to-TV layout, and a printable session report). Everything else from your prototype is retained, usually enhanced.

## Side-by-side summary

| Area | Sam's Elemental Beta | Current Coach v6 |
|------|----------------------|------------------|
| App shape | Single HTML + vendored MediaPipe + service worker (PWA) | Single HTML, MediaPipe Tasks Vision from CDN (no PWA yet) |
| Voice coach | **Kaia**, en-AU/GB female | **Josephine**, warm persona, en-US young voices preferred (Ava / Zoe / Nicky / Wavenet-F) |
| Voice brief | Warm but instructor-direct | Soothing, encouraging, uses *"Let's…"*, *"Beautiful —"*, *"Try …"* — never commanding |
| Welcome + consent | ✓ | ✓ (retained verbatim in spirit) |
| Two modes on home | Practise with voice · Read a film | Same (retained) |
| Live eye (camera mode) | ✓ side-on, voice-first | ✓ enhanced with iOS audio unlock, test-voice button, framing check, safety banner |
| Film reader | ✓ with DTW knee-trace alignment to teacher's film | ✓ DTW retained; also a **Watch & score live** path that opens the clip in the live eye for immediate scoring |
| Metrics | Control / Stillness / Symmetry out of 10 | **Retained**, plus a 0–100 form score + phases bar + per-check percentages (your 3-meter framing stays as the hero, dashboard restored underneath) |
| Review screen | Affirmation + prescription | **Retained**, plus "Save a report" button → printable, PDF-downloadable summary |
| Moves recognised | Footwork, The Hundred, Teaser, Long Stretch (4) | **50** across the classical 24 as named slots, incl. Mermaid, Arm Circles, 4 Stomach Massage variations, 4 Short Box variations, 2 Footwork variations, full classical intermediate |
| Scoring engine | `MOVES` rubric, `features()`, `scoreCheck()`, `fam` tagging | **Same engine** (your note *"Rubric from Elemental Live Coach"* was the giveaway); all 52 moves carry `fam` tags + warm Josephine voice strings |
| Pose detection | MediaPipe Pose (legacy, vendored) | MediaPipe Tasks Vision (newer, CDN-loaded, with GPU→CPU fallback and iOS audio unlock) |
| Video stage | Square-ish, `object-fit: cover` (cropped mid-body) | **Landscape 16:9 letterbox** — full reformer + full body always visible (fixes a blind spot in your prototype where the heels and footbar were being cropped) |
| Casting to TV | Not addressed | Dedicated **📺 Cast** button + landscape TV layout (large score, big meters, tiny controls hidden) that also auto-activates when phone is rotated to landscape |
| Per-user calibration | Not in your prototype | **Added**: `startCalibration` / `personalize` / dated history / *"your range improved"* progress prompts, stored in `localStorage` |
| Safety intake ("About you") | Not in your prototype | **Added**: optional pregnancy / back / knee / shoulder / neck flags, per-move "take care" banner on flagged moves. Warns, never blocks |
| Frame check | Not in your prototype | **Added**: on-device capture-quality diagnostic (occlusion, cut-off, side-on check, too close / far) with a gentle amber banner |
| Video-test mode | Not in your prototype | **Added**: upload a side-on clip when no reformer is present, run full live scoring over it |
| Session report | Not in your prototype | **Added**: printable HTML + jsPDF download, built on-device, zero backend |
| Storage | `el-agree` consent flag in localStorage | Same `el-agree` + `elemental_profile` baselines + `elemental_history` dated improvements + `elemental_intake` flags, all in localStorage. Nothing uploaded |
| Privacy posture | On-device, no uploads | **Retained** on-device, no uploads; audio-unlock keeps voice working on iOS |

## Retained from Sam's prototype (your ideas, kept intact)

1. **The two modes on home** — "Practise with voice" and "Read a film." Wording and card layout retained.
2. **Voice-first philosophy** — *"Screen down. Josephine is listening."* — directly inherits *"Kaia is listening."*
3. **The visual language** — linen / ink / green palette; Cormorant Garamond for voice lines; Albert Sans UI; Archivo headings; the breathing pulse-dot on welcome. Unchanged.
4. **Control / Stillness / Symmetry as the headline qualities** — kept as the three live meter tiles and the four-metric review (Form + the three + Resistance).
5. **Welcome + consent gating** — "I understand and want to begin" checkbox gates the Begin button. Verbatim.
6. **Spoken-cue cadence rules** — at most every 9 s; cue only after a fault holds 2 s; praise only when every check is true; movement acknowledgment on detection (*"<MoveName>. I see you."*). Unchanged.
7. **The affirmation + prescription review structure** — `review(sum)` picks the best check's `good` string as affirmation and the worst check's `cue` + `rx` as prescription. Unchanged.
8. **DTW film reader with knee-trace overlay** — your dynamic-time-warping alignment of user's knee series to a teacher's knee series, with ink + green overlay in SVG, retained unchanged (now capped at 300 frames for speed).
9. **"Match" and tempo-ratio metrics** — retained for the teacher-film path, surfaced as the fourth tile on film-reader review.
10. **Springs selector** (1R / 1B / 1R 1B / 2R 1B / 3R) — retained in the live header and the film reader; shows in reports.
11. **All the microcopy** — tags like *"filmed tonight,"* "optional · adds Match," "In the app this comes from the film library." Retained.

## Added since Sam's prototype (new in the merged app)

1. **46 more moves and variations** — Sam's 4 moves grew to 52 to cover the classical 24 as named slots: Footwork Single Leg + Walking variations; Stomach Massage 1 / 2 / 3 / 4; Short Box Round / Flat Back / Side-to-Side / Twist + Tree; Mermaid, Arm Circles, Horseback, Rowing, Overhead, Coordination, Swan, Pulling Straps, Backstroke, Teaser, Long Stretch, Elephant, Stomach Massage, Short Spine, Semi-Circle, Chest Expansion, Thigh Stretch, Snake & Twist, Corkscrew, Control Balance, Knee Stretch, Running, Pelvic Lift, Feet in Straps (leg lifts + bend & stretch), Roll-Back with Straps, Down Stretch, Up Stretch, Kneeling Cat-Cow, Tendon Stretch, Breaststroke, Hamstring Curls, Long Back Stretch, Grasshopper, Rocking, Swimming, Long Spine Massage, High Bridge, Short Box — Tree.
2. **Per-user calibration + progress tracking** — the app learns your comfortable range, scores against it, offers to update the baseline when you improve. On-device. Fairness-for-all-abilities is the point.
3. **Safety intake ("About you")** — optional flags that surface a gentle "take care" on affected moves. Never blocks, never prescribes medically.
4. **Frame check** — if the camera can't see you well, a soft amber banner says what to fix (step back, re-aim, turn side-on). Suppressed in file mode.
5. **Overall 0–100 form score + phases bar + per-check percentages** — Karen's original dashboard rebuilt on top of Sam's three-meter framing so you get both views at once.
6. **Confidence tiers** — every move is tagged **high / fair / approx** and the tier shows in the move subtitle live. Lateral and rotational moves (Mermaid, Short Box Side / Twist) carry built-in "face the camera for a proper lateral read" cues.
7. **Watch & score live for film reader** — pick your own film, no teacher's film, and it plays through the live dashboard with scoring every frame. The silent-extraction DTW path only kicks in when a teacher's film is present. Film Reader also now trusts the move you pick from the dropdown — it skips the auto-classifier and scores against your stated intent, which removes a class of "wrong move detected" bugs where gentler variations (e.g. Hundred Prep) were being misread as similar-looking moves (e.g. Backstroke).
8. **📄 Save a report** — tap after End Practice or Read it to open an on-device printable summary. Save to PDF via browser print, or download a PDF via jsPDF. Session data never leaves the device.
9. **📺 Cast mode** — dedicated button + landscape CSS grid layout. Also auto-activates on phone rotation. Reformat suitable for a 10-foot viewing distance.
10. **Landscape letterbox video stage** — switched `object-fit: cover` → `contain` on a 16:9 stage so the full reformer and full body are always visible. Fixes a blind spot in your prototype (the heels and footbar were being cropped during Footwork).
11. **🔊 Test Josephine's voice button** + voice-unavailable warning banner — surfaces iOS mute-switch issues before they ruin a session.
12. **iOS audio unlock** — silent primer utterance on Begin + first-click fallback, cancel-safe first speak. Web Speech on iOS needs this or `speak()` is swallowed; your prototype would occasionally fail silently on iOS.
13. **Broader voice selection** — prefers young US voices (Ava / Zoe / Nicky) before falling through to neural voices (Wavenet-F / -H / Neural2-F / -H) and then Samantha / Allison / AU / GB voices.

## Changed from Sam's prototype

1. **Voice persona: Kaia → Josephine (warmer tone).** Per Karen's direction, the coach was renamed and all 165 checks' `cue` / `good` / `rx` strings were rewritten in a single pass to shift from "instructor-direct" to "soothing + encouraging." Softened imperatives, "Let's / Try / Beautiful," positive phrasing instead of "don't." The scoring itself is unchanged — only the words Josephine speaks and prints.
2. **Pose detection: MediaPipe Pose (legacy, vendored) → MediaPipe Tasks Vision (CDN).** Newer API, with GPU/CPU fallback. Downside: no offline / PWA unless we vendor it back (Sam's zip has the vendored files — this is a future enhancement option).
3. **Service worker and manifest.webmanifest not included.** Sam's prototype was installable as a PWA; the current build isn't yet. Easy to port the `sw.js` + `manifest.webmanifest` from Sam's zip if/when wanted.
4. **Teacher-film path is now explicitly optional.** Clicking "Read it" without a teacher's film routes to the live eye; clicking with a teacher's film runs the DTW analysis. Button label updates to match ("Watch & score live" vs "Read it (compare to teacher's film)").
5. **Film-reader frame cap: 900 → 300.** The 100-second clip Karen tested took minutes to extract at 900 frames. Dropped to 300 (20 s @ 15 fps) so the DTW path finishes within ~45 s on a phone.
6. **Film reader `rd-ex` dropdown** now lists all 52 moves, not Sam's original 7.

## What's deliberately *not* included (and why)

- **Mermaid scored from the side** — Mermaid is in the detect list (so the move name shows) but a side-on camera cannot see a lateral bend. The spoken cue tells the user to turn the phone front-on for a proper lateral score. This is documented, not a bug.
- **Side Sit-Ups, Russian Splits, standing work** — all explicitly excluded (same side-on-camera limitation).
- **Mat work** (your Mat Beginner + Mat Intermediate tabs) — entirely absent from the current app. If this becomes priority, each needs its own `detect` rule, targets, cues, and probably new signals.
- **Barrel work** (your handwritten note on Mat Intermediate) — not yet in scope.

## What would cost the most to port back from Sam's prototype

1. **Vendored MediaPipe + service worker + PWA manifest.** ~3–4 MB bundle, offline-capable, installable as an app. Mostly a plumbing exercise since the files are already in the zip.
2. **A proper Mat mode** with a different camera-angle assumption and ~20 new detect rules — this is weeks of calibration work against instructor clips.
3. **Front-view mode** that properly scores Mermaid / twists / lateral bends — a separate detector set over a different camera assumption. Could share the pose detection and features but needs separate rules and targets.

## Bottom line

Every product idea from Sam's "Elemental Beta" prototype is intact in the current app. The scoring engine was always shared between them (her code said so). On top of that shared engine, the merged app adds the depth that was missing from the prototype — calibration, progress, safety intake, frame check, the full classical repertoire, the cast-to-TV layout, the landscape letterbox, and the on-device session report. The voice persona is the one thing that genuinely changed in tone (Kaia → Josephine, softer), per Karen's direction; the scoring and cadence rules behind it are unchanged.


## Cross-reference: Sam's `Pilates_Exercise_List.xlsx` → Coach v6

Mapping the reformer repertoire Sam catalogued in `Pilates_Exercise_List.xlsx` (sheets **Reformer Beginner** · 19 main exercises + variations; **Reformer Intermediate** · 23 exercises, #4 Arabesque circled by Sam) to what the current Coach v6 recognises.

**Legend**

- ✅ **Covered** — a dedicated V6 slot with a `detect()` rule, checks, and Josephine audio
- 🟢 **Covered by variant** — V6 has it inside a related parent slot
- ⚠️ **Partial / implicit** — covered by an adjacent V6 move but not as its own named slot
- ⬜ **Not yet** — on Sam's list, not in V6 yet

### Reformer Beginner (Sam) → V6

| # | Sam's exercise | Variations Sam listed | V6 slot(s) | Status |
|---|---|---|---|---|
| 1 | Footwork | High heels, Lower & Lift, Walking/Running, Single leg | `footwork`, `footworksingleleg`, `footworkwalking`, `running` (running variant) | ✅ main + 3 variants recognised; High heels / Lower & Lift read as generic `footwork` |
| 2 | Hundred | Legs to the diagonal | `hundred` | ✅ main slot; the diagonal is a leg-angle band inside the same scoring |
| 3 | Shoulder Bridge Preparation | Neutral Pelvis | `pelviclift` | ✅ |
| 4 | Short Spine | — | `shortspine` | ✅ |
| 5 | Leg Circles | — | `feetinstraps` (Leg Lifts) | ⚠️ Leg Lifts slot covers the shape; Leg **Circles** as a distinct oval pattern is not yet separately detected |
| 6 | Bend and Stretch | Parallel, Laterally rotated | `bendstretch` | ✅ rotation variant not separately detected |
| 7 | Arm Series 1 | Side arms, Challenging coordination | `armcircles` | 🟢 one combined slot |
| 8 | Arm Series 2 | Triceps, Door frame, Legs to diagonal | — | ⬜ not individually detected (seated-upright arm work scored by posture only) |
| 9 | Front Rowing | Salute, Hug a tree, Coordination, Offering 1, Offering 2, With Rotation | `rowing`, `coordination` | 🟢 `rowing` covers the main series; `coordination` is its own V6 slot |
| 10 | Back Rowing | Round back with arms press | `rowing` | 🟢 shared slot |
| 11 | Mermaid | — | `mermaid` | ✅ |
| 12 | Side Twist Sitting or Kneeling | — | `snaketwist`, `shortboxtwist` | 🟢 covered by whichever posture the user is in |
| 13 | Long Box Series | Pulling straps, Triceps, T-Press, Swimming, Chest expansion, Roll up | `pullingstraps`, `swimming`, `chestexpansion`, `rollback` | ✅ four of six as their own slots; **T-Press** and standalone **Triceps series** read as generic prone/pulling |
| 14 | Short Box Series | Round back, Add rotation, The Twist | `shortbox`, `shortboxtwist` | ✅ |
| 15 | Twist with Round Back | — | `shortboxtwist` | 🟢 |
| 16 | Knee Stretches | Round back, Flat back | `kneestretch` | ✅ (spine shape held in a single range-check) |
| 17 | Lunge | Deeper Stretch | — | ⬜ **not in V6 yet** |
| 18 | Elephant | Round back, Flat back | `elephant` | ✅ |
| 19 | Side Split | Abduction, Adduction | — | ⬜ **not in V6 yet** (requires standing-on-carriage detection) |

### Reformer Intermediate (Sam) → V6

| # | Sam's exercise | Sam's mark | V6 slot | Status |
|---|---|---|---|---|
| 1 | Long Stretch | | `longstretch` | ✅ |
| 2 | Up Stretch | | `upstretch` | ✅ |
| 3 | Down Stretch | | `downstretch` | ✅ |
| 4 | Arabesque | *circled — Sam* | — | ⬜ **not in V6 yet** (one-leg standing, hard to detect side-on) |
| 5 | Back Split | | — | ⬜ **not in V6 yet** |
| 6 | Front Split | | — | ⬜ **not in V6 yet** |
| 7 | Backstroke | | `backstroke` | ✅ (classifier recently tightened — see *Hundred Prep vs Backstroke* fix in architecture doc) |
| 8 | Hundred | | `hundred` | ✅ (dup with Beginner #2) |
| 9 | Coordination | | `coordination` | ✅ |
| 10 | Long Spine | | `longspine` | ✅ |
| 11 | Frog | | — | ⬜ **not in V6 yet** |
| 12 | Peter Pan | | — | ⬜ **not in V6 yet** |
| 13 | Semi Circle | | `semicircle` | ✅ |
| 14 | Shoulder Bridge | | `pelviclift` | 🟢 the Prep slot covers both preparation and the full bridge body shape |
| 15 | Stomach Massage 1 | ✓ | `stomachmassage` (Round) | ✅ |
| 16 | Stomach Massage 2 | ✓ | `stomachmassage2` (Reach) | ✅ |
| 17 | Stomach Massage 3 | ✓ | `stomachmassage3` (Reach with Twist) | ✅ |
| 18 | Stomach Massage 4 | ✓ | `stomachmassage4` (Twist) | ✅ |
| 19 | Straight Back | | `shortboxflatback` | ✅ |
| 20 | Lean | | — | ⬜ **not in V6 yet** |
| 21 | The Tree | | `tree` | ✅ |
| 22 | Side Bend | | `mermaid` | 🟢 same lateral-flexion pattern |
| 23 | Hawk | | — | ⬜ **not in V6 yet** |

### V6 slots outside Sam's reformer catalog

Classical repertoire additions the current build recognises that aren't on the two reformer sheets of the Excel — intentionally added to round out common practice flows:

| V6 slot | Name | Why added |
|---|---|---|
| `overhead` | Overhead | Classical supine staple; often paired with Short Spine |
| `swan` | Swan | Long box extension (Sam has Swan Dive on the Mat Intermediate sheet) |
| `horseback` | Horseback | Classical long-box seated |
| `thighstretch` | Thigh Stretch | Kneeling extension, commonly paired with Chest Expansion |
| `corkscrew` | Corkscrew / Tick-Tock | Advanced supine (Mat classical crossover) |
| `controlbalance` | Control Balance | Advanced inverted |
| `catcow` | Kneeling Cat-Cow | Warm-up spinal mobility |
| `tendonstretch` | Tendon Stretch | Advanced deep pike |
| `hamstringcurls` | Hamstring Curls | Prone, straps variant |
| `longbackstretch` | Long Back Stretch | Advanced reverse plank |
| `grasshopper` | Grasshopper | Advanced prone |
| `rocking` | Rocking | Advanced prone |
| `highbridge` | High Bridge | Advanced wheel (relates to Sam's Shoulder Bridge) |

### Coverage summary

| Sam's reformer catalog | Total | ✅ full slot | 🟢 variant / shared slot | ⚠️ partial | ⬜ not yet |
|---|---:|---:|---:|---:|---:|
| Beginner (19) | 19 | 12 | 4 | 1 | 2 |
| Intermediate (23) | 23 | 16 | 2 | 0 | 5 |
| **Total** | **42** | **28** | **6** | **1** | **7** |

**Headline:** of Sam's 42 reformer exercises, **35 (83%)** have a V6 slot (direct or shared), **1** is covered partially, and **7** remain to add. The seven gaps are Lunge, Side Split, Arabesque, Back Split, Front Split, Frog, Peter Pan, Lean, Hawk (nine named exercises; four of them — the three splits and Arabesque — all require standing-on-carriage detection, which isn't yet in the pose pipeline).

### Hope voice coverage — complete

Every speech line the app will ever speak has a Hope recording. No Web Speech fallback is ever triggered in normal use.

- 3 greeting / setup lines (`system_hello`, `system_screendown`, `system_settlein`)
- 52 move intros (`system_seeyou_<slug>`) — *"<Move name>. I see you."*
- 52 calibration confirmations (`system_calibrated_<slug>`) — *"Calibrated to you for <Move name>. Now I read against your own range."*
- 495 per-check coaching lines — every `cue` / `good` / `rx` string on every check of every move

Each line has **4 take variants** rotated randomly (never repeating the last one used) → **2,408 MP3s total**, stored across `audio/josephine/`, `audio/josephine2/`, and `audio/josephine3/` (GitHub's 1,000-file per-upload cap forced the three-way split).

The player no longer probes folder-by-folder with 404 fallbacks. A tiny `audio_index.json` (~100 KB uncompressed, ~20 KB gzipped) is fetched once at page load and maps every filename to its folder, so every clip request goes straight to the right URL in a single HTTP request. In `index.html`, the `JOSEPHINE_CLIPS` text→prefix map is auto-populated at load time from the `MOVES` rubric (every check's `cue` / `good` / `rx` string gets a prefix of `<movekey>_<checkid>_<kind>`), so adding or changing a move automatically wires up its clips without touching the voice code.

`STRICT_HOPE = true` is kept as a safety default: if a brand-new move is added to `MOVES` before its MP3s are generated, its lines appear on screen silently rather than switching to the device's Web Speech voice — preserving Josephine's voice consistency.

## Pebble support (Elemental Reformer product)

Sam's own **Pebble** — the waisted EPP Pilates box (71 × 43.5 × 26 cm) sold by Elemental Pilates Reformer — is partially supported as of v6.1. The implementation is deliberately light: a pure labeling layer, plus two net-new move slots (Forearm Plank and Bird Dog with Knee Tuck) for Pebble exercises that don't have a reformer body-shape equivalent. No engine rewrite, no re-training.

### Pebble Movement Library → V6 coverage

The Elemental Pilates Reformer [Pebble Movement Library](https://www.elementalreformer.com/pages/pebble-movement-library) lists **16 exercises** across 4 chapters. Of those, **9 are covered** in v6.1 and **7 remain to add**.

**Support & stability (3 of 4 covered)**

| Pebble move | V6 slot | Pebble-mode label | Status |
|---|---|---|---|
| Mermaid | `mermaid` | Pebble Mermaid | 🟢 same body shape |
| Pebble Bridge | `pelviclift` + `highbridge` | Pebble Bridge / Pebble Bridge (deep) | 🟢 same body shape |
| Bird Dog with Knee Tuck | `birddog` | Bird Dog with Knee Tuck | ✅ **added v6.1** (conf: approx) |
| Bent-Knee Kickback | — | — | ⬜ **not yet** |

**Abdominal control (1 of 4 covered)**

| Pebble move | V6 slot | Pebble-mode label | Status |
|---|---|---|---|
| Hundred Preparation | `hundred` | Hundred Preparation (Pebble) | 🟢 same body shape |
| Double Leg Stretch | — | — | ⬜ **not yet** |
| Toe Reach | — | — | ⬜ **not yet** |
| Criss Cross | — | — | ⬜ **not yet** (rotation reads poorly side-on) |

**Back & shoulders (3 of 4 covered)**

| Pebble move | V6 slot | Pebble-mode label | Status |
|---|---|---|---|
| Swimming | `swimming` | Swimming | ✅ exact |
| Swan Preparation | `swan` | Swan Preparation (Pebble) | 🟢 same body shape |
| Forearm Plank | `forearmplank` | Forearm Plank | ✅ **added v6.1** |
| Incline Plank | — | — | ⬜ **not yet** (variant of `longstretch`) |

**Balance & progression (2 of 4 covered)**

| Pebble move | V6 slot | Pebble-mode label | Status |
|---|---|---|---|
| Single-Leg Bridge | — | — | ⬜ **not yet** (asymmetric `pelviclift`) |
| Teaser Preparation | `teaser` | Teaser Preparation (Pebble) | 🟢 same body shape |
| Side Plank | — | — | ⬜ **not yet** (side-on camera is wrong angle for side plank) |
| Kneeling Side Bend | `mermaid` | — (reads as Mermaid in kneeling) | 🟢 same body shape |

**Coverage summary: 9 of 16 (56%).** The 7 gaps split roughly into easy wins (Double Leg Stretch, Toe Reach, Incline Plank, Single-Leg Bridge — map cleanly to existing body-shape patterns), a medium one (Bent-Knee Kickback — similar to Bird Dog detection), and two hard ones (Criss Cross' rotation and Side Plank's orientation both fight the side-on camera assumption). The two moves added in v6.1 cost 112 Hope MP3s (14 lines × 4 takes × 2 moves).

### Prop selector

Film Reader now has a **Using a prop?** dropdown with three options:

- **No prop · reformer or mat** (default) — classical names: Pelvic Lift, Mermaid, Hundred…
- **Pebble (Elemental)** — Sam's product terminology: Pebble Bridge, Pebble Mermaid, Hundred Preparation (Pebble)…
- **Long box** — classical long-box variants

The selector swaps labels only. Same `detect()` rule, same checks, same Hope MP3s. A studio adopting a different prop can add a new `PROP_LABELS` entry and a dropdown option with no other code changes.

### Why Bird Dog is marked "approx"

The classifier reads pose, not the prop. Bird Dog with Knee Tuck shares its quadruped body shape with Kneeling Cat-Cow and Knee Stretch, so in **live/camera mode** the classifier can misread it as one of those. In **Film Reader** mode the user's picked slug is trusted and this isn't an issue — which matches the pattern we use for the other approx-confidence moves (Horseback, Stomach Massage variants, Corkscrew, Snake & Twist, Control Balance, Bird Dog).

### Updated engine / library totals

- **Moves:** 52 (was 50; added `forearmplank` and `birddog`)
- **Checks:** 165 (was 157)
- **Speech lines:** 602 (was 574)
- **Hope MP3s:** 2,408 (was 2,296; 112 new for the two Pebble moves)
- **Audio index:** rebuilt with the 112 new entries (all pointing to `audio/josephine3/`)
