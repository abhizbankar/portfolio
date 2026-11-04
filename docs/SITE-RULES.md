# Site rules

Design, copy and behaviour decisions that are easy to break. Read this before changing the site.

- The look is coloured cut paper, not an engineering theme. Don't bring back graph paper, drawings, stamps or title blocks.
- The page must stay readable with no JavaScript or a blocked CDN: only hide content from inside `site.js` once GSAP has loaded, and keep the reduced-motion guard. The tape follows the same rule: the plain stack list is the default, and tape.js swaps the strips in.
- Screens are AVIF at quality 70 with 4:4:4 colour, because lower settings or WebP blur small text: `name.avif` (full size) and `name-800.avif`, with a 1200px `name.webp` fallback in a `<picture>`. Add all three for a new screen, from a lossless original. `images/share.jpg` is the link preview, a screenshot of the hero: retake it if the hero changes.
- Bumping GSAP means updating both `integrity` hashes on both pages, or the scripts stop loading.
- Glass is only on the floating nav. Keep it off the paper sheets, and keep `--glass` opaque enough for text to read over the dark tape band.
- Night mode tokens are the `:root[data-theme="dark"]` block. Service cards keep their pastel colours on purpose.
- Fonts are Fraunces (soft, wonky cut) for headings, Figtree for text and Anton for the tape and EVERYTHING, all latin-only woff2 files. Fraunces is pinned to SOFT 100 and WONK 1 in the file, so changing those means downloading it again. He picked this pairing on 2026-11-04.
- `case-studies.html` opens one paper folder per project, with tabs, a screen viewer whose caption and named buttons sit in the left column (each `figure` needs `data-label` and a `figcaption`) and feature tiles, built in `case-studies.js`, which runs straight after the folders so they never flash. Links use `?project=name`, not `#name`, so the page opens at its top. With no JavaScript every folder and screen shows in order, so keep the HTML complete.
- Content stops at 1560px through `--gutter`, and the nav lines up with it at every width. Check 1920 and 2560 as well as phones.
- No black icon art. The hero shows real product screens with real features pinned on, and each service card shows a small real-world example. Those examples are made up, so they stay labelled "Example:" and never name a client.
- Controls and paper decoration can't be selected, but body text and the email can, and right-click is never blocked.
- His portrait is `images/photo.jpg`, cropped to the frame's inner shape (about 8:9), so `object-fit` trims almost nothing.
- He is in Pune, and page titles target "freelance full stack developer in Pune". Keep Pune in the home title, description and hero. New pages go in `sitemap.xml`.
- Copy reads like a working freelancer: name the deliverables and keep the process concrete. Vague or clever lines were rejected ("why are we generalising"). Stock phrases such as "passionate" or "scalable solutions" stay out.
- What he offers: automation for repeated tasks, AI agents, websites and apps. He also takes college projects and anything feasible, and sells on shipping fast and secure with no long delays. He offers support after launch and AMC. Pricing is competitive and depends on complexity, so no fixed prices on the site. The six promise cards under "Yes, that too" sell him to clients and recruiters: each needs proof from his real work, or his say-so. He rejected boastful ones: each states what the reader gets, then the proof. The "What I build" sheet is the home for that range, and it is allowed to be eccentric (torn-paper ransom words, joke scraps); the three projects stay as proof.
- About me is a treasure trail timeline in a small card, not paragraphs. Education is one stop only, his Masters in Computer Applications in June 2024, with no universities or CGPA. Marvel-style branding stays out.
- Claim wording: Helpdesk is the company's in-house support platform, not SaaS. Email intake polls "on a 2-minute schedule", which is not a two-minute guarantee. The SonarQube result came from a single backend scan. Say "low escalation rate", not lowest on the team. The knowledge base is internal, not part of email intake.
- Experience is infra, then development: Capgemini Jan 2024 to Jun 2026 was Infrastructure Engineer work, and developer work starts at Inventive Business Solutions in Jun 2026. Never word it as about 3 years of development.
- `helpdesk.inventivebizsol.co.in` is UAT. The link label "Check live" is his choice; don't call it "live" or "production" anywhere else.
- Product screens start from the lossless PNGs in each app repo's `Screenshots/` folder, which come from production builds. Keep client's WhatsApp screen out: it shows a verify token. Names in those screens are fictional demo data, which he confirmed on 2026-11-05, so they need no masking.
- Project text is a brief overview of what it does for people. No counts, internals or jargon like "types" or "REST APIs"; that detail belongs in `case-studies.html`.
- Projects have no tag line above the name, and no completion percentages: he removed both.
- On stacked layouts, headings, buttons and short standalone items are centred, and buttons run full width on phones. The About paragraphs are centred too. Other paragraphs, lists, the trail and step text stay left on purpose.
- Phones have their own layouts in the `max-width: 560px` block: short nav (AB, three links), and one slider style per section, on purpose (folders with a progress bar set by `--p` in `site.js`, a fanned hand of service cards with named tabs, a ticket ribbon of chips, and a pile of promise notes with emoji tabs), one-line steps and a straight dotted trail. Check 320px and 390px after any change there.
- Exactly three projects: Inventive Helpdesk, client IT Service Desk, Support Take-off. The other projects stay off on purpose.
- His number is on the site only inside the WhatsApp link (he asked for it on 2026-11-04). Don't print it as text. The resume PDF stays off.
