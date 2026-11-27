# REVIEW — "In This Town" (Quadly Workplace launch teaser)

## Creative calls

- Built the brief's storyline (documentary mystery → twist reveal) as the picked
  film; the two alternates live in `STORYLINES.md` (orientation-video-gone-wrong;
  the manager's talking-head testimony).
- Narration is generated (Kokoro `bm_george`, British male) — the brief asked for
  serious documentary narration. 12 lines, 38.2 s of speech, placed as the clock
  of the film; on-screen text never repeats the spoken line verbatim.
- All "evidence" is real product material: Setu Freight, the ID convention,
  Priya Menon's real welcome line (shortened for the 4 s beat), the real ticket
  "The clock that is five and a half hours off", Meera's real urgent-email copy,
  the six real rubric axes, "Today at work", "Start Day 1", and the shipped
  logo asset. Portraits are the product's own character art (meera/priya webp).
- The claim line "The simulated first job." is Quadly's own wording; the sub-line
  "No company. No offer letter. All the work." is teaser copy, not a product claim.
- Sarcastic beat kept small: the case stamp reads "RE: THE FIRST-YEAR HIRES" and
  the evidence is stamped EXHIBIT A (no B) — the skipped letter is the joke.
- Music: local MusicGen (no HeyGen credential) — one tense 28 s seed looped to
  30 s, placed as two crossfaded clips with a volume-automation dip to
  near-silence across the twist (31–35.5 s) and a bloom after the reveal.
  It will repeat once at ~30 s; the dip masks the seam.

## Measured vs looked at

- `npm run check`: **passes** — 0 errors, 5 warnings (below), contrast 21/21 AA.
- Review sheets (beats, seams 1–10, phone width) inspected frame by frame; three
  P1s found and fixed: "SF-0231" wrapped (nowrap), barcode double-offset off the
  card (repositioned), "AI COLLABORATION" wrapped (nowrap). One P0 found and
  fixed: the town scene's class-based CSS did not apply under the scene loader —
  rebuilt with per-element ID rules and explicit geometry; verified by pixel
  probe (buildings (20,22,29), lit window (213,173,54) amber at t=3.5).
- Stamps/underlines verified NOT to appear early (probe at 6.5 s / 22.0 s).
- **The sound was measured, not heard** (no ears in this run): after render, run
  `npx hyperframes audio <file> --json`; music bed 0.14–0.17 under voice via
  automation lanes, SFX 0.35–0.6, narration 1.0.
- Not verified by anyone: the actual listen; the Kokoro narration's delivery
  (bm_george is a steady, slightly dry voice — if it reads too flat, re-run
  `npx hyperframes tts` per line and drop the wavs into `assets/voice/`).

## Weakest shot

The twist card's blue face (35.5–37.2 s): the logo sits small on a flat blue
card and the zoom is fast. With more time I would animate the diamond mark
separately (draw-on) and give the flood a two-step (blue → deep indigo) before
the product panel settles.

## Warnings kept on purpose

- `line_unread` ×4 (FILED 11:59 PM / Priya's chat / the email body / the night
  comment): all are evidence props under a narrated beat — the readable targets
  (the case stamp, the manager name, URGENT + "the next 20 minutes", PASS) hold
  past their floor; the long body text is texture the narrator speaks over.
  Cutting them shorter would gut the documentary evidence.
- `duplicate_audio_track` cleared by moving bgm-b / riser / impact to their own
  Studio lanes; the remaining bgm crossfade overlap (28.5–30 s) is intentional.
- Grain/vignette overlays are static (one feTurbulence bake) — animated grain is
  not seek-stable.

## Handoff

Open in the HyperFrames desktop app to keep editing (Studio preview: the
`preview` command's "Edit with Framey" line applies). `SPEC.md` is the contract;
`STORYLINES.md` holds the two unbuilt alternates.
