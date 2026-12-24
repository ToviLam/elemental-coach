# Elemental · Coach

A voice coach for the Pilates reformer, Pebble, and mat. Your phone watches you side-on, scores your form against anatomical targets for 52 classical moves, and a pre-recorded voice (Josephine, in ElevenLabs' Hope voice) speaks cues aloud so you never have to look at the screen.

Everything runs in the browser. No sign-in. No video upload. No backend.

**Live site:** https://tovilam.github.io/elemental-coach

---

## What it does

- **Live camera mode** — prop the phone side-on at hip height, screen down. The app auto-detects which of the 52 moves you're doing and speaks a cue only when a fault holds for 2+ seconds. Praise comes only when the whole shape is clean. On-screen there's a 0–100 form score, a phases bar, three quality meters (Control / Stillness / Symmetry) and per-check percentages.
- **Film Reader mode** — upload a clip and get the same scoring. Pick a specific move to lock the score to that move, or pick **Auto-detect** for clips that contain several moves in sequence (the engine will call each one out as it settles on it). Optionally upload a teacher's reference film for a DTW-aligned knee-trace and a "Match" score.
- **Per-user calibration** — hold your best shape for 4 seconds and the app saves your personal baseline for that move. From then on it scores against *your* range, not a generic target. Progress prompts offer to update the baseline when you improve.
- **Safety intake** — optional pregnancy / back / knee / shoulder / neck flags. On flagged moves a gentle amber note appears. Warns, never blocks. Not medical advice.
- **Cast mode** — a landscape TV-friendly layout (big score, big meters, tiny controls) that activates on rotation or via the 📺 button. Use Screen Mirroring / Cast from your phone to see it on a TV.
- **Save a report** — a printable, PDF-downloadable summary of the practice.
- **Prop mode** — a dropdown relabels the moves to match your equipment's terminology (Pebble, long box, or no prop). The scoring and voice are unchanged — pure naming layer.

## What it is not

- Not medical advice. Not a diagnosis. Stop if anything hurts. Check with a professional if you're pregnant, injured, or recovering.
- Not a cloud service. No analytics. No account. Nothing leaves your phone except the one small font / model fetch at first load.
- Not a trained ML model for form scoring. The engine is **pose detection + rules** — MediaPipe reads your joints, and 165 hand-written anatomical checks score them against known form targets. See `/docs/04_decision_brief.pdf` for why.

## Try it

Open https://tovilam.github.io/elemental-coach on your phone. Tap **Begin**, then **Practise with Josephine's voice**, then **🔊 Test Josephine's voice** before you set the phone down — if you can't hear anything, check your ringer / media volume (the warning banner will say this too).

For first-time setup you can optionally tap **About you** on the Home screen and flag any sensitive areas. These stay on-device.

## The stack (in one paragraph)

Single self-contained HTML file. **MediaPipe Tasks Vision** (loaded from CDN, with a GPU → CPU fallback) does the pose detection — 33 body landmarks per frame. From those, a `features()` function derives joint angles, body-shape flags (plank / lying / seated / prone / inverted), symmetry and motion signals. A `MOVES` rubric with 52 entries defines each move's `detect()` rule and 2–4 `checks[]`; each check scores 0–1 against a target band and carries a `fam` tag (control / stillness / symmetry) plus three spoken strings (`cue` / `good` / `rx`). Scoring runs every animation frame on-device. Voice is pre-recorded **Hope** (ElevenLabs, voice_id `zGjIP4SZlMnY9m93k97r`) with 4 take variants per line, randomly rotated; the `JOSEPHINE_CLIPS` text→prefix map is auto-populated from the `MOVES` rubric, so adding a move wires up its clips automatically. The 2,408 MP3s live in three folders (GitHub's 1,000-file-per-upload cap) and a small `audio_index.json` maps every filename to its folder so the player goes straight to the right URL in one request.

## Repo layout

```
elemental-coach/
├── index.html              ← the whole app, single file
├── audio_index.json        ← filename → folder lookup for the voice library
├── audio/
│   ├── josephine/          ← Hope MP3 clips, part 1
│   ├── josephine2/         ← Hope MP3 clips, part 2
│   └── josephine3/         ← Hope MP3 clips, part 3 (newest)
├── variants/               ← voice-generation pipeline (dev only; not shipped)
│   ├── README.md           ← how to generate new clips
│   ├── generate_josephine_audio.py
│   └── …
└── docs/
    ├── 01_user_manual.pdf
    ├── 02_architecture.pdf
    ├── 03_scoring_logic.pdf
    ├── 04_decision_brief.pdf
    └── 05_sam_vs_v6.pdf
```

## Numbers (as of v6.1, Dec 2026)

| Thing | Count |
|---|---:|
| Moves recognised | 52 |
| Anatomical checks (across all moves) | 165 |
| Distinct speech lines | 602 |
| Pre-recorded Hope MP3 clips (4 takes per line) | 2,408 |
| Prop modes (labeling layer) | none · Pebble · long box |

## Development

**To change the app** — edit `index.html` directly. There's no build step. Everything is inline.

**To tune a move's scoring** — find its entry in the `MOVES` object (near the top of the inline `<script>`), change the `target` / `ok` / `bad` numbers on the relevant check, save, refresh.

**To add a new move** — add an entry to `MOVES` with a `name`, `sub`, `conf`, `phases`, a `detect(a)` rule, and 2–4 `checks[]` (each check needs `fam`, `cue`, `good`, `rx`). The voice-coaching text→prefix map auto-populates from the rubric. Then generate 4 Hope takes for each new line (see `variants/README.md`), upload them to any `audio/josephineN/` folder, regenerate `audio_index.json`, commit.

**To add a studio's product terminology** — add an entry to `PROP_LABELS` and an `<option>` to `#rd-prop`. No engine change needed.

**Full architecture doc:** `docs/02_architecture.pdf`

## Credits

- **Samantha G.** — Elemental Pilates Reformer founder. Design language, voice coach concept ("Kaia" in her prototype), Pebble product, movement library reference.
- **Karen Lam** (ToviLam) — build, movement rubric, scoring logic, voice persona rewrite (Kaia → Josephine), Hope voice generation, Pebble mode, docs.
- **MediaPipe Tasks Vision** (Google) — on-device pose detection model.
- **ElevenLabs** — Hope voice, Josephine persona.

## License / status

Private repo. For discussion with Samantha G. about the Elemental Reformer studio; not yet published for public distribution.

Not medical advice. Not a medical device.
