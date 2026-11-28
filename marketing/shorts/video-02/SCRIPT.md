# Video 02 — "If you want a cyber job, stop doing this."

Day 2 of the 30-day plan: **CT (Career truth)** · CTA: **follow** · **Narrated edition** — the voiceover is the clock, on-screen notes land on the spoken anchor words.

- **Render:** `out/video-02-stop-doing-this.mp4` — 1080×1920 (9:16), 28.7 s, 30 fps, H.264 + AAC, −16.1 LUFS, no clipping
- **Voiceover:** generated locally with Kokoro (`af_heart`), 8 lines, word timings via `hyperframes transcribe`; verified by re-transcribing the finished MP4 (whisper reads all 67 words back)
- **Timing:** the voice is the clock — every on-screen note slams on its anchor word; scene cuts sit on the bed's bar grid (95.1 BPM, one bar = 2.526 s): 3.1 / 10.7 / 18.3 / 23.3 / 25.9 s
- **Loop:** the last 0.3 s is the exact first frame (verified: luma 19.7076 vs 19.7072)
- **Project:** HyperFrames. Edit in the Studio preview (`npx hyperframes preview`), re-render with `npx hyperframes render --quality delivery --output out/video-02-stop-doing-this.mp4`.

## Shot list

| Time | Beat | Voiceover says | On screen | SFX |
| --- | --- | --- | --- | --- |
| 0–3.1 | Hook | "If you want a cyber job, stop doing this." | Frame 0: "IF YOU WANT / A CYBER JOB…"; **STOP DOING THIS.** slams on the word "stop" (1.6 s) | whoosh |
| 3.1–10.7 | The trap | "Collecting certificates." · "Another course. Another certificate. Another PDF you'll never open." | Paper certificates pile up — one card per spoken phrase (Cyber Security Basics, Ethical Hacking Bootcamp, Network Defense Fundamentals, Cloud Security Essentials), "NEVER OPENED" stamp, then the counter swap: **COURSES: 31 → CALLBACKS: 0** | pop ×6, whoosh |
| 10.7–18.3 | The truth | "Recruiters don't count certificates. They count proof." · "A certificate says you studied. A home lab says you can do the job." | Red strike sweeps the dimmed pile; **RECRUITERS COUNT PROOF.** slams on "proof"; then the compare: `CERTIFICATE = STUDIED` vs `HOME LAB = CAN DO THE JOB` | whoosh ×2 |
| 18.3–23.3 | The fix | "So build proof. Detect a phishing email. Set up a lab. Write it up." | **BUILD PROOF.** header; three chips pop on the spoken phrases: 1 DETECT A PHISHING EMAIL · 2 SET UP A HOME LAB · 3 WRITE IT UP | whoosh, pop ×3 |
| 23.3–25.9 | Payoff | "That's what gets you the interview." | **PROOF GETS INTERVIEWS.** | impact |
| 25.9–28.4 | CTA | "Follow. Tomorrow: find the fake link." | **FOLLOW.** (on the word) + TOMORROW: FIND THE FAKE LINK. + Quadly logo + @quadly | whoosh |
| 28.4–28.7 | Loop-back | — | The exact frame-0 composition, so the replay cuts clean into itself | — |

Retention structure vs the chart: hook on screen at 0–2 s ✓ · loop opener is the trap itself ("collecting certificates") ✓ · a note or cut every ~2.5 s, all on music bars ✓ · payoff → follow CTA → loop back to frame 1 ✓ · 28.7 s inside the 15–30 s window ✓.

## Voiceover script (as spoken)

1. "If you want a cyber job, stop doing this."
2. "Collecting certificates."
3. "Another course. Another certificate. Another PDF you'll never open."
4. "Recruiters don't count certificates. They count proof."
5. "A certificate says you studied. A home lab says you can do the job."
6. "So build proof. Detect a phishing email. Set up a lab. Write it up."
7. "That's what gets you the interview."
8. "Follow. Tomorrow: find the fake link."

The message: **a certificate says you studied; a home lab says you can do the job** — which is also the platform's pitch (learn → hands-on labs → portfolio → hired).

## Post package

**Caption / description**

> If you want a cyber job, stop doing this. Turn the sound on 🔊 — recruiters count proof, not certificates.
> #cybersecurity #infosec #cybersecurityjobs #freshers #techcareers #socanalyst #careertips

**Pinned comment** (post immediately after publishing)

> Nothing wrong with ONE good course. The trap is stopping there — collecting certificates instead of building proof. What are you building this week? 👇 And follow — tomorrow: find the fake link.

**Posting notes**

- This one is a sound-on video (voiceover carries it) — the baked mix is final; do NOT add an in-app trending sound over it. If you want a trending-sound version, the format is video 01's (silent SFX + captions).
- Post 7–10 PM, same slot as video 01. Reply to every comment in the first hour.
- Cover/thumbnail: frame 0 — the question "IF YOU WANT A CYBER JOB…" with nothing else. Never black.
- Tomorrow is Day 3 (ST: "Find the fake link") — the CTA already promises it, so it ships.

## What was checked

`hyperframes check` passes: 0 errors, 0 warnings in lint, runtime, layout, motion, contrast and audio (all-platform safe areas for TikTok, Reels and Shorts). Remaining notes are deliberate: the certificate pile overlaps itself (a pile, marked as intentional layering), the loop-back frame holds 0.3 s (a replay device, not a reading beat), and the 67-word voiceover was verified by re-transcribing the finished MP4. Audio levels measured, not heard — give it one listen before posting.
