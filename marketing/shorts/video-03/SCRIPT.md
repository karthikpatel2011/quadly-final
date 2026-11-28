# Video 03 — "Find the fake link."

Day 3 of the 30-day plan: **ST (Spot the Threat)** · CTA: **comment the number** · Narrated (same voice as video 02).

- **Render:** `out/video-03-find-the-fake-link.mp4` — 1080×1920 (9:16), 28.7 s, 30 fps, H.264 + AAC, −16.1 LUFS, no clipping
- **Voiceover:** Kokoro `af_heart`, 10 lines, verified by re-transcribing the finished MP4 (53 words read back)
- **Timing:** the voice is the clock — row highlights and notes land on the spoken words; cuts on the bed's bar grid (95.1 BPM, one bar = 2.526 s): 3.1 / 13.2 / 23.3 / 25.9 s
- **Loop:** the last 0.3 s is the frame-0 composition, so the replay cuts back into the question
- **Project:** HyperFrames. Edit in the Studio preview (`npx hyperframes preview`), re-render with `npx hyperframes render --quality delivery --output out/video-03-find-the-fake-link.mp4`.

## The puzzle

Five links that all claim to be Microsoft. Exactly one is fake — and the trap is that the *real* ones look scarier:

| # | Link | Truth |
| --- | --- | --- |
| 1 | `login.microsoftonline.com` | REAL — Microsoft's actual SSO domain |
| 2 | `outlook.office.com/mail` | REAL — Office subdomain |
| 3 | `microsoft-verify.top/login` | **FAKE — nobody at Microsoft owns .top** |
| 4 | `www.microsoft.com/security` | REAL — the one everyone trusts |
| 5 | `activedirectory.windows.net` | REAL — the scary-looking one Microsoft genuinely owns |

The teaching: **read the domain backwards** — the registrable domain is the last two labels before the slash. Weird-looking ≠ fake; owned-by-nobody is fake. That's why most comments will say 5.

## Shot list

| Time | Beat | Voiceover says | On screen | SFX |
| --- | --- | --- | --- | --- |
| 0–3.1 | Hook | "One of these five links is fake. Can you spot it?" | Frame 0: "FIND THE / FAKE LINK." + all five links; a highlight sweeps down the list | — |
| 3.1–13.2 | The doubts | "One looks official. Two looks corporate. Four, you already trust. And five? Five looks like the scam, right?" | Each numbered row flashes on its spoken line; then the misdirection slams: **DON'T TRUST / THE VIBE.** | whoosh, pop ×4, pop (note) |
| 13.2–23.3 | The tell | "Here's the trick: read the domain backwards." · "Microsoft owns microsoft online dot com." · "But nobody owns microsoft dash verify dot top." | **READ IT / BACKWARDS.** + right-to-left arrow sweep; then the green dissection `microsoftonline.com` + chip **MICROSOFT OWNS IT**; swap to the red `microsoft-verify.top` + chip **OWNED BY NOBODY** — the `.top` flares as she says "dot top" | whoosh (arrow), pop ×2 |
| 23.3–25.9 | Reveal | "The fake is number three." | **IT'S #3.** — the accused row punches into its slot with a FAKE tag; the four real ones dim | whoosh + impact |
| 25.9–28.4 | CTA | "Comment your number, and follow." | **COMMENT / THE NUMBER.** + TOMORROW: 5 FREE HACKING SITES. + logo + @quadly | whoosh |
| 28.4–28.7 | Loop-back | — | Frame 0 again, so it replays into itself | — |

Retention structure vs the chart: hook + the full puzzle on screen from frame 0 ✓ · loop opener is the misdirection ("five looks like the scam, right?") ✓ · a note or row-flash every ~2 s through the middle ✓ · reveal → comment CTA → loop back ✓ · 28.7 s inside the window ✓.

## Post package

**Caption / description**

> 5 links. One steals your password. 90% pick the wrong one — comment your number 👇 (sound on 🔊)
> #cybersecurity #infosec #phishing #cybersecurityjobs #freshers #socanalyst #techcareers

**Pinned comment** (post immediately after publishing)

> It's #3 🚨 Here's the tell: read a domain BACKWARDS — right to left, before the first slash. That leaves you "microsoft-verify.top". Microsoft owns microsoftonline.com and windows.net — but nobody at Microsoft owns a .top. Weirdest link on the list (#5, activedirectory.windows.net) is real. Looks weird ≠ fake. Owned by nobody = fake. What did you pick? 👇

**Posting notes**

- Sound-on video (voiceover carries) — don't overlay a trending sound.
- Post 7–10 PM, same slot. Reply to every comment in the first hour — this format is built to farm "it's 5!!" arguments; answer them with the pinned explanation.
- Cover/thumbnail: frame 0 — the question plus all five links.
- Tomorrow is Day 4 (TU: "5 free sites to practice hacking legally", CTA: save) — the CTA already promises it.

## What was checked

`hyperframes check` passes: 0 errors, 0 warnings in lint, runtime, layout, motion, contrast and audio (all-platform safe areas for TikTok, Reels and Shorts — the real domains all fit inside every zone). Remaining notes are the deliberate ones: the loop-back frame holds 0.3 s as a replay device. Audio measured, not heard — one listen before posting.
