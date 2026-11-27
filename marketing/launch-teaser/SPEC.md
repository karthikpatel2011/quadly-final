GOAL:    The viewer leans in: "wait — what is this? I want to know more" about
         Quadly Workplace, the simulated first job for B.Tech students.
OUTPUT:  HyperFrames, 1920x1080, 30 fps
TIME:    ~56 s x 30 = ~1680 frames. Narrated film: the voice is the clock —
         every scene's start is keyed to the measured TTS clip. Music ~95 BPM
         (frames/beat = 30 x 60/95 = 18.9); cuts land on measured beats only
         where the voice leaves room.
LOOK:    Ground #050505 flat, film grain 8%, vignette 6%. Ink #ffffff; muted
         ink #a1a1aa (product token); paper (exhibits) #f2efe9 with ink
         #17181c. One accent: Quadly blue #2078ff — ONLY the twist word, the
         product reveal panel, and the end card. Product surfaces use the real
         tokens: surface #0a0a0b, border #1f1f22, editor canvas #010101,
         danger #f87171, success #22c55e, hero-blue #4328f8 (product panel
         only). Display: Poppins 600 at 64–96 px (6–9% frame height), -2%
         tracking; body: Inter 400/500 at 30–36 px; artifacts (tickets,
         stamps, chat meta): JetBrains Mono 26–30 px. Medium: documentary case
         file — exhibits are light paper cards under a desk lamp (drop shadow
         0 24px 60px rgba(0,0,0,.55), 1px #1f1f22 hairline), redaction bars
         #050505, stamps in #f87171 at 10% opacity of the frame's ink use.
         Depth: exhibits sit flat, camera pushes scale 1.00→1.12 max; grain
         over everything except the end card (4%).
OBJECTS: (all read without labels)
         - town: flat black skyline silhouette, water tank + antennas, 14
           windows #16171c, ONE window lit #ffce3c at 85%, streetlamp glow
           ellipse at 6% opacity. Moon: 4% white disc.
         - company ID badge: paper card 560x760, lanyard hole + steel clip,
           photo meera.webp 180x180 (real product portrait), mono meta:
           SETU FREIGHT / Platform Team / ID SF-0231, barcode (SVG stripes),
           red scan line sweeping once.
         - manager chat: dark surface #0a0a0b card 880px wide, avatar
           priya.webp 64px round, name "Priya Menon · Manager", real copy
           "Welcome to Setu Freight. First ticket is small on purpose — I want
           to see how you work, not how much you know." delivered letter-typed,
           timestamp 09:02 mono.
         - ticket card: surface card, mono header SETU-114 · P1, title "The
           clock that is five and a half hours off" (real ticket), status
           chip "In Progress", checklist 3 items, one struck through.
         - email: paper card, From: Meera Kulkarni <ops@setufreight.example>,
           Subject: live tracking — URGENT, body excerpt (real copy) "stale
           for about 3 hours … escalating to their COO … next 20 minutes",
           red URGENT stamp rotated -8°.
         - night editor: #010101 canvas, 12 lines of grey code, one red FAIL
           line flipping to green PASS, mono clock 02:14 AM, cursor block.
         - trace board: cork-dark #0d0d0f board, the four exhibits as 120px
           thumbnails with red pins (#f87171, 3px highlight), #f87171 string
           (2px SVG paths) converging on one face-down card.
         - twist card: the face-down card flips (rotateY 0→180) to the Quadly
           diamond mark on blue.
         - product panel: hero-blue #4328f8 rounded panel (28px radius), the
           workplace fragments at ~1.8x real size: nav row "Today at work",
           lesson card "How we use AI here", ticket row SETU-114, six rubric
           axis bars (impact, ownership, communication, prioritization,
           ai_collaboration, teamwork) filling 60–95%, button "Start Day 1".
         - end card: the real logo asset assets/quadly-logo.png (977x373) at
           30% frame width, CTA pill #2078ff "Start at the Workplace", claim
           line "The simulated first job." (Quadly's own words).
MOTION:  Arrivals: expo.out / power4.out, 0.3–0.5 s; camera pushes power2.inOut
         1.2–2 s; exits power3.in, 40–50% of entrance time. Type: word-by-word
         blur 6px→0, 0.13 s, 0.07 s apart, no translate; stamps: scale 1.6→1
         with back.out(1.4) + 2-frame opacity, a thud pop. Typewriter text:
         letter steps of 0.03 s linear with tick sfx every 2nd letter max.
         Springs (damping 0.7–0.85) only on the badge clip, pin drops, logo
         arrival. One hero move per shot; secondaries start 150 ms later at
         50–70% travel. Twist beat: music cut + 0.6 s near-silence, riser
         10 s pre-laid ending 1 frame after the flip, impact on the flip.
SHOTS:   (times = narration-anchored, re-measured after TTS)
         1. 0.0–6.0 town — typewriter stamp types CASE NO. 114 (0.2–1.6), one
            window lights (1.8), slow push 1.00→1.08; VO L1 + L2 start; handoff
            = whip down into the badge lamp.
         2. 6.0–11.0 badge — badge slides in from under frame edge, scan line
            sweeps (0.5 s), punch-in on photo; stamp EXHIBIT A; VO L2 end + L3;
            handoff = badge exits left as chat slides from right (whip).
         3. 11.0–15.6 manager — chat card types Priya's line; VO L4; handoff =
            hard cut on tick.
         4. 15.6–20.0 ticket — card drops with pin pop, priority chip flips to
            P1, one checklist item strikes through; VO L5; handoff = hard cut.
         5. 20.0–24.0 email — paper card lands tilted -2°, URGENT stamp thuds,
            red underline draws; VO L6 start; handoff = whip up to editor.
         6. 24.0–27.5 night — FAIL→PASS flips (the one motion), clock 02:14;
            VO L6 end + L7; handoff = zoom-out morph into the trace board.
         7. 27.5–31.5 board — string draws thumbnail→card in 3 segments, music
            dips to near-silence at 29.0; VO L7 end + L8 "There is no
            company."; handoff = card flip.
         8. 31.5–36.5 twist — card flips (rotateY, 0.45 s) revealing the
            diamond mark on blue; "There never was." lands on blue flood
            (0.4 s power2.inOut); impact sfx; VO L8b + L9; handoff = blue
            panel grows past frame into product.
         9. 36.5–47.0 product — hero-blue panel; fragments assemble: nav →
            lesson → ticket → six axis bars fill 60–95% in stagger 80 ms →
            "Start Day 1" button; VO L10 + L11 start; handoff = panel shrinks
            to black (dip cut).
         10. 47.0–56.0 end card — black ground; logo lockup rises from bottom
             with spring (damping 0.8), light sweep across once, claim line
             "The simulated first job." word-blurs in, CTA pill pops; hold
             last 2.5 s; music bar-line fade under.
BANNED:  (defaults + this film's own) dark void with floating small elements
         (the town/product always have ground, lamp or panel); glow/bloom/neon
         (the lit window and moon are flat fills, the scan line is a solid
         bar); purple-blue mesh gradients (hero-blue is a FLAT brand panel);
         cream-paper-serif-mono-label default combo (paper is one exhibit
         medium, serif is not used, mono is diegetic artifact text); numbered
         01/02 decoration (EXHIBIT stamps are diegetic and used twice, A and
         C — the skipped letter is the joke); pill chips (only the brand's own
         CTA pill and the ticket status chip, which the product really has);
         everything centred (exhibits sit on a 12-col grid, offset); every
         element fading and sliding up (entrances vary: slide-from-under,
         drop+pin, whip, flip, flood); text moving while read (titles land
         dead still); titles drifting after landing; breathing/loops on titles
         and UI; docked logo (the mark appears once, in the end card);
         three cards in a row (product fragments stagger asymmetrically);
         title-over-dimmed-screenshot; corner labels/frame borders/HUD
         decoration (the case stamp is content, not a corner label); redaction
         bars as pure decoration (they cover real text only).
QA:      snapshot frames to verify —
         f2:   case stamp mid-type, town visible, one window lit
         f8:   badge photo + barcode sharp, EXHIBIT A stamp settled
         f13:  chat card with full Priya line, nothing cut off
         f17:  ticket title fully readable ≥28px, P1 chip settled
         f21:  email card with URGENT stamp, no overlap of meta rows
         f25:  editor PASS line green, clock reads 02:14
         f29:  all four strings drawn, card face-down
         f33:  card mid-flip shows mark edge; f34.5 blue flood complete
         f40:  product panel with ≥4 fragments, axis bars mid-fill
         f50:  logo ≥30% width, claim line landed; f54.5 CTA + claim hold
         Audio: voice hits within 0.2 s of each scene's key move; music dip
         at ~29 s; impact 1 frame after the flip; mix around −16 LUFS.
