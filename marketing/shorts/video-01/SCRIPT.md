# Video 01 — "Which email is phishing? 5 seconds."

Day 1 of the 30-day plan: **ST (Spot the Threat)** · CTA: **comment A/B/C**.

- **Render:** `out/video-01-phishing-puzzle.mp4` — 1080×1920 (9:16), 26.2 s, 30 fps, H.264 + AAC
- **Audio:** SFX + low bed baked in (−16.1 LUFS, no clipping). Optional: mute and add a trending sound in-app at post time — that is the stronger play on TikTok/Reels.
- **Timing:** every cut lands on a bar of the bed (95.1 BPM, one bar = 2.526 s from the track's first strong beat). The countdown ticks on half-bars. The video is cut to the music, not just paced to it.
- **Loop:** the last 0.3 s is the exact first frame, so the replay cuts seamlessly back into the hook.
- **Project:** this folder is a HyperFrames project. Edit in the Studio preview (`npx hyperframes preview`), re-render with `npx hyperframes render --quality delivery --output out/video-01-phishing-puzzle.mp4`.

## Shot list

| Time | Beat | On screen | SFX |
| --- | --- | --- | --- |
| 0–5.6 | Hook + full countdown (frame 0 = thumbnail) | "WHICH EMAIL IS PHISHING?" + "5 SECONDS. GO." ticking 5→4→3→2→1, three mini email cards A/B/C on screen the whole time — the promised 5 seconds to solve | pop ×4 on the ticks |
| 5.6–8.2 | Loop opener | "MOST PEOPLE PICK THE WRONG ONE." over the dimmed cards; red underline sweep on WRONG | whoosh |
| 8.2–10.7 | Card A | LinkedIn recruiter mail zoom: `notifications@linkedin.com`, green sweep under the real domain | whoosh (long) |
| 10.7–13.2 | Card B | Google "security alert" zoom: `no-reply@google-support-team.xyz`, threat line "deleted in 24 hours" flashes red | whoosh |
| 13.2–15.8 | Card C | Netflix receipt zoom: `info@netflix.com` — feels scammy, domain is real | whoosh (long) |
| 15.8–18.3 | The tell | The fake domain lit up: `google-support-team.xyz` (suffix in red), the button's true link `accounts-google-verify.xyz/signin`, chip "NOT GOOGLE.COM" | whoosh + riser starts |
| 18.3–20.8 | Domain strip | A linkedin.com → REAL · C netflix.com → REAL · B google-support-team.xyz → FAKE (punches in last), then "LOGOS COPY. DOMAINS DON'T." | riser builds |
| 20.8–23.3 | Reveal | Dip-to-black, "IT'S B." slams, PHISHING stamp across the card, red flood, "the domain gave it away" | impact + pop (stamp) |
| 23.3–25.9 | CTA | "COMMENT A, B OR C" + "DID YOU GET IT RIGHT?" + A/B/C bubbles pop + Quadly logo + "Follow — tomorrow's puzzle is harder" | whoosh + pop ×3 |
| 25.9–26.2 | Loop-back | The exact frame-0 composition, held so the replay cuts clean into itself | — |

Retention structure vs the chart: hook on screen at 0–2 s (and held to 5.6 s for the honest 5-second challenge) ✓ · loop opener right as the timer ends ✓ · caption/cut every ~2.5 s through the middle, every one on a music bar ✓ · reveal → CTA → cut back to frame 1 ✓ · 26.2 s inside the 15–30 s window ✓.

## The puzzle (for your reference)

- **A — LinkedIn recruiter notification. REAL.** Real domain, greets by name, no pressure.
- **B — "Google security alert". PHISH.** Lookalike domain `google-support-team.xyz`, generic "Dear Customer", threat + 24-hour deadline, and the button goes to `accounts-google-verify.xyz` — not google.com.
- **C — Netflix receipt. REAL.** The decoy: an unexpected charge feels like a scam, but the domain is genuine.

The teaching beat: **logos can be copied, domains can't** — check the sender's domain, not the vibe.

## Post package

**Caption / description**

> Which email is phishing? Most freshers get this wrong in 5 seconds. Comment A, B or C 👇
> #cybersecurity #infosec #phishing #cybersecurityjobs #freshers #techcareers #socanalyst

**Pinned comment** (post immediately after publishing)

> It's B 🚨 The logo and layout look perfect — but the sender is google-support-team.xyz, not google.com. Logos can be copied. Domains can't. What did you pick — A, B or C? 👇

**Posting notes**

- Post 7–10 PM (audience: students/freshers scrolling at night). Same slot every day builds the series habit.
- Reply to every comment in the first hour — the algorithm reads it as conversation.
- Cover/thumbnail: frame 0 is designed as the thumbnail (question + three cards, no logo, never black).
- The MP4 has sound; adding a trending audio in-app instead is recommended — mute the clip's audio in the app editor first.
- Track: 3-second hold rate, average watch time, comments per video, follows per video — double down on the winning format by day 10.

## What was checked

`hyperframes check` passes: 0 errors, 0 warnings in lint, runtime, layout, motion, contrast and audio (all-platform safe areas for TikTok, Reels and Shorts). Remaining notes are the deliberate genre choices: email-card prose is on screen ~2.5 s (faster than a "read everything" hold, which is the point of a puzzle cut), and the 0.3 s loop-back frame is a replay device, not a reading beat. Audio levels measured, not heard.
