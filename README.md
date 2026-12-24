# Josephine Voice Library

Voice coach library for Elemental · Coach. Hope ElevenLabs voice, Josephine persona.

## What's here

| File | Purpose |
|------|---------|
| `josephine_variants.json` | The 1,884 string library (original MVP generation; current library is 1,806 strings across 165 checks) × 3 kinds (cue/good/rx) × 4 variants. |
| `josephine_variants.csv` | Flat version for reviewing/editing in a spreadsheet. |
| `build_variants.py` | Regenerates the library from `cues_raw.json`. Edit overrides there. |
| `flag_issues.py` | Grammar/awkwardness flagger. Run to spot-check. |
| `generate_josephine_audio.py` | Batch TTS script. Needs `ELEVENLABS_API_KEY` env var. |
| `josephine_audio.js` | Drop-in module for the app — picks a random variant and plays the MP3. |

## Voice spec

- **Voice:** Hope - The podcaster
- **voice_id:** `zGjIP4SZlMnY9m93k97r`
- **Model:** `eleven_v4`
- **Settings:** stability 0.50, similarity_boost 0.75, style 0.0, speaker_boost on

(Matches the test clip Karen approved.)

## Budget

- 1,884 strings, 91,601 characters
- ≈ **45,800 credits** on Creator plan
- You're at 155,688 credits available → **~29% of monthly budget**

## How to generate the audio

```bash
# 1. Get a restricted API key from ElevenLabs (TTS access only)
export ELEVENLABS_API_KEY=sk_...

# 2. Run the batch script
cd variants/
python3 generate_josephine_audio.py

# 3. MP3s land in variants/out/, named like:
#    hundred_legs_cue_v1.mp3
#    hundred_legs_cue_v2.mp3
#    ...
```

The script is resumable — kill it and restart, it skips already-generated files.

Runs ~1,900 clips × ~0.5 sec/call + rate limit = **~20 minutes**.

## How the audio is wired into the app (as of Dec 2026)

The library is now live. `elemental-coach/index.html` ships with:

- An auto-populated `JOSEPHINE_CLIPS` map that derives a prefix for every move's intro, calibration confirmation, and per-check cue / good / rx directly from the `MOVES` rubric — no manual map maintenance.
- A flat **`audio_index.json`** at the repo root (filename → folder) fetched once at page load. The player uses it to go straight to the right folder in one HTTP request. No 404-fallback chain.
- MP3s split across three folders — `audio/josephine/`, `audio/josephine2/`, `audio/josephine3/` — because GitHub's web-upload interface caps a single commit at 1,000 files.
- `STRICT_HOPE = true` as a safety default: if a brand-new move is added and its MP3s aren't generated yet, the line appears on screen silently rather than switching to the device's Web Speech voice.

**When you generate more clips (new moves, new variants, re-recordings):**

1. Drop the new MP3s into any of the three folders in the repo.
2. Regenerate `audio_index.json` to include the new files (any filename → folder mapping script works; a `scripts/build_audio_index.py` pattern is the natural home for this).
3. Commit both the MP3s and the updated `audio_index.json`.

No change to `index.html` is needed — the player picks up new entries from the fresh index automatically.

## Editing variants

For small tweaks, edit `josephine_variants.json` directly.

For systematic changes, edit `build_variants.py` and re-run:
- Add entries to `OVERRIDES` for specific checks you want to hand-tune
- Modify the opener maps to change transformations wholesale
- Re-run `flag_issues.py` to check quality

## Known limits

- ~40 cases have V4 identical to V1 (no opener pattern matched). Harmless — just means those checks have effectively 3 distinct clips instead of 4.
- ~30 "repeat-noun" flags are false positives (intentional rhetorical repetition like "vertebra by vertebra", "four-count out, four-count home").
- V1 strings are the hand-polished originals from the app engine. V2–V4 are transformations preserving technical meaning.
