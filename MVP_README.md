# Josephine MVP — 124 clips delivered

Three complete moves voiced by Hope (ElevenLabs), four natural takes per cue.

## What's in the zip

`josephine_mp3s_mvp.zip` → unzips to `josephine/*.mp3`

| Move | Checks covered | Clips |
|---|---|---|
| **Overhead** | invert, legsLong, control | 36 |
| **Coordination** | curl, legAngle, width, core | 48 |
| **The Hundred** | legs, curl, ribs, pump | 40 |
| **Total** | **11 checks** | **124** |

Each check has 12 clips (cue × 4, good × 4, rx × 4).

## How to wire it up

1. Unzip the file into `elemental-coach/audio/josephine/` so you end up with:
   ```
   audio/josephine/overhead_invert_cue_v1.mp3
   audio/josephine/overhead_invert_cue_v2.mp3
   ...
   ```
2. Add `<script src="josephine_audio.js"></script>` to `index.html` (file was in the earlier deliverable).
3. In your engine, replace `speak('...')` calls with:
   ```js
   Josephine.say(moveSlug, checkId, 'cue', fallbackText);
   Josephine.say(moveSlug, checkId, 'good', fallbackText);
   Josephine.say(moveSlug, checkId, 'rx', fallbackText);
   ```
4. For moves not yet in the library (anything other than overhead/coordination/hundred), `Josephine.say` falls back to Web Speech automatically using the `fallbackText` you pass. So nothing breaks — Sam just hears Josephine on these three moves and the current Web Speech voice on the rest.

## Credits spent

~3,100 of your 155,688 → **2%** of monthly budget.

## To finish the other 47 moves

Everything is ready — just needs the API key to batch through. Resume path:
1. Create a new ElevenLabs API key (this time copy the `sk_...` string from the one-time modal and keep it).
2. On your Mac: `export ELEVENLABS_API_KEY=sk_...` then `python3 generate_josephine_audio.py` from the `variants/` folder.
3. The script picks up from where this left off (skips already-done files).
4. ~40 min to finish the remaining ~1,760 clips, ~42k more credits.

Or just say "continue the batch tomorrow" and I'll do another chunk via plugin.
