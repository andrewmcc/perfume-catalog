# Decisions

Running log of decisions for the perfume catalogue. Tags: **[user]** = user decided; **[my call]** = Claude's call, open to revisit; **[user agreed]** = Claude proposed, user confirmed; **[seeds]** = carried over from a Seeds decision.

## 2026-10-31 — Initial planning
- Goals: get everything in fast; decide what to wear today; diary of wears with notes and ratings. [user]
- Also: searchable catalogue, stats, gaps, wishlist, "smells like", layering. [user]
- Three capture modes: Bottle (auto-capture), Samples (one photo of many vials), Set (box photo creates set + samples). [user]
- Claude identifies each perfume and fills in details, each field labelled by source. [user]
- Collection switches: Owned, Sets, Wishlist. [user]
- Today: three picks with reasons, a "wear" button, nudges. [user]
- Diary: several wears per day, 1-5 stars, notes; month view now. [user]
- Multi-tenant from day one: private collections, shared perfume facts. [user]
- Launch: one collection, two logins, no per-person features. [user]
- No public sign-up; membership set up manually, no invite UI. [my call]
- No running-low alerts ("too much maintenance"). [user]
- No tracking of how full a bottle is. [my call]
- Scanning is a header icon, not a big button. [user]
- Infra copies Seeds. [user]
- Design direction set by the user (see spec). [user]
- Name still open; "Flacon" is a placeholder; infra named `perfume-catalog`. [my call]
- Data model: `collections` + `collection_members`; every private table belongs to a collection. [my call]
- Item status: owned / wishlist / gone; "gone" is a one-tap action. [my call]
- `wears` copy the perfume from the item, so notes survive item deletion. [my call]
- Items of the same perfume group into one expandable row. [my call]
- Add without a photo by typing house and name; private to the collection until a label photo confirms. [user; privacy rule my call]
- Scan mode switch at top: Bottle / Samples / Set. [user modes; switch my call]
- Auto-capture on sharp, steady frame using Seeds' detector heuristics, soft pop and flash. [user, seeds]
- One photo per bottle by default; "+ back / box" adds a second. [my call]
- Samples: manual shutter at full resolution, each vial its own review result. [user; manual + full-res my call]
- Set: house, set name and scents create a set + linked sample items. [user]
- Untick vials not owned in review. [my call]
- Enrichment fills empty perfume fields, labelled "AI-suggested"; names fenced in prompt. [user, seeds]
- Samples and set photos reviewed as a group, whole photo, no crops. [my call]
- Switch Owned / Sets / Wishlist. [user + my call]
- Smells like and Layer with: owned items only, one-line reason each. [my call]
- Estimated value uses purchase price, else typical retail price x size, labelled an estimate. [my call]
- Today picks chosen per the brainstorm design. [my call]
- Stack: Next.js 16, React 19, Tailwind 4, pnpm + Turborepo, Supabase, Vercel. [user, seeds]
- Auth: email + password and Google, as in Seeds. [seeds]
- PWA, online only, service worker for the offline fallback page only. [seeds]
- AI: Claude vision, structured outputs, server-side via `after()`; start with `claude-sonnet-5-5`. [seeds]
- Weather: Open-Meteo, approximate location only. [my call]
- Git author email must be the Vercel-linked one. [seeds]
- Phasing: spike first, then phased build. [my call]

## 2026-10-31 — Phase 0 infra and build rulings
- Supabase project lives on a new, dedicated Supabase account, project in Paris (eu-west-3), not London: the account exists only for this app, CLI create was forbidden, and the latency difference is negligible. Migrate later if wanted; spike data is throwaway. [my call, user supplied the account]
- Not Seeds' Supabase project, and not the Vercel Marketplace integration: the existing org is at the free-project limit, so a new account avoids pausing anything and leaves Seeds untouched. [my call, user agreed]
- Storage bucket is `perfume-spike-captures` (private); deleted at spike end. [my call]
- `SUPABASE_ANON_KEY` is a 5th server-side env var, read in the capture page and passed as a prop; no `NEXT_PUBLIC_*` vars. The anon key is non-secret and supabase-js needs a key even for signed uploads. [my call]
- Spike access uses Seeds' cookie + unlock form (`/spike/unlock`), not `?key=`; the plan's `?key=` text is superseded. Cost: type the passcode once per device. [my call]
- Security review (automated) flagged unlock brute force and a non-expiring HMAC session token. Ruling: no change. The passcode is 96-bit random so brute force is infeasible; revoke by rotating `SPIKE_PASSCODE`; the spike is throwaway and the gated data is bottle photos, deleted before Phase 1. Phase 1 uses real Supabase Auth. [my call]
- Thumbnail object URLs are revoked/downscaled in fix round 1, since the long iPhone session with full-res samples risks Safari memory pressure. [my call]

## Phase 0 spike findings

- **Auto-capture:** Seeds' minSharpness 2500 never fired on bottles; real bottle captures measured 328–437. Default is now 200 and auto-capture fires. 2 false fires on a static floor scene, both discarded as not perfume. Glare measured 0 on every real capture, so no glare gating; maxGlare stays off. [my call]
- **Identification:** the spec allows branding and shape evidence, so the strict "as printed" prompt was replaced. Naxos identified as Xerjoff from its X plaque and 1861 crest. [my call, spec]
- **Identification, round 2:** 9 of 14 captures fully correct. Misses: 2 partial names (Sospiro "CON…O", Diptyque sample "de Peau Eb…") and 1 bottle with no text, correctly left blank. No confident wrong identifications. [my call]
- **Sets:** the Matière Première lid shows only the house. UI now shows partial results instead of "Nothing recognised". [my call]
- **Back photo** only when needed. Phase 1 review: a poorly identified bottle gets a retake / add-back prompt. [user; prompt my call]
- **Truncated names → Phase 1:** use the most likely name from the house's range, flagged unclear, plus up to 2 alternatives. [user]
- **Fixtures:** hand-correction of `expected.json` skipped; fixtures are unverified model output. [user]
- **Timing:** extraction took about 1.5–9 s per bottle. [my call]
- **Not measured:** seconds per bottle, samples-mode accuracy, set-insert reading. The user moved to the build. [user]

## 2026-11-02 — Phase 1a deployed
- Production deployed (`dpl_Adb3QdHqasJ5M3nrgWTEupQrxfEz`). Smoke tests passed: signed-out `/collection` 307 to login, manifest `start_url` `/today`, `/spike/capture` 307 to `/spike/unlock`. [my call]
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` is stored in Vercel as `--type config`: the CLI requires an explicit choice for public credential-like values, and the anon key is public by design (RLS guards data). [my call]
- `NEXT_PUBLIC_APP_URL` in production is `https://perfume-catalog-cyan.vercel.app`; local stays `http://localhost:3000`, so `add-member.mts` must be run with `--app-url` for production links. [my call]
- Members: two, one collection (`02252a09-3364-4db0-a612-01866577574b`), first as owner. Links handed over manually; no email sent. [user supplied emails]
- iPhone check passed: invite, password set, sign-in, Add to Home Screen lands on `/today` signed in, scan icon and tabs navigate, sign-out works. [user]

## 2026-11-02 — Phase 1b deployed
- Production deployed from `0215b4e`. Smoke: signed-out `/scan` and `/today` 307 to login, `/spike/*` now protected (307 to login), unauthenticated `POST /api/scans/{id}/extract` 401. [my call]
- Eval on unverified fixtures: bottle no_error 15/15, house 11/13, name 8/13, concentration 13/13; alternatives offered on 3/15; median 3.3 s, max 9.5 s. [my call]
- Claude calls capped at 55 s with 1 retry; the pending sweep stops starting work after 60 s, so a run fits the 300 s function limit. [my call]
- Spike removed: bucket `perfume-spike-captures` deleted; `SPIKE_PASSCODE` and `SUPABASE_ANON_KEY` unused (Vercel removal left to the user). [my call]
- Shipped before the iPhone batch (10 bottles, 6+ samples, one set): production had 0 scans at merge. Timings and accuracy on real captures to be recorded after it. [user: "next phase and ship"]

## 2026-11-02 — Phase 1c deployed
- Review queue, AI enrichment and the Collection (Owned · Sets · Wishlist, perfume and set pages) deployed from `a0621e8`. Smoke: signed-out `/review`, `/collection`, `/collection/{id}` 307 to login; approve route 401. [my call]
- Approval is one security-definer RPC (`approve_result`): it locks the scan, matches or creates the perfume, creates the set once per set scan, then the item and photos. Double approve and parallel set approvals create exactly one item / one set. [my call]
- A perfume enters the **shared** catalogue only when every identity field (house, name, concentration, flanker) came unedited from a label read (`identified_from` label/both); edits are derived on the server, never trusted from the client. Otherwise it is private to the collection. [security review]
- Matching: normalised house + name + flanker, accents folded (`unaccent`); concentration exact or missing on either side. [review fix]
- Flags: "Hard to read" (unclear/missing/alternatives), "Already on your shelf", "New to the catalogue" (no match and not read from a label). A clear label creating a new perfume is not flagged, so bulk approve stays useful. [my call, as Seeds]
- Thumbnails: 240 px **JPEG** uploaded at capture as `thumb-{n}.jpg` (iOS Safari can't encode WebP). [my call]
- Fact edits are stored as overrides on every item of the perfume; the page shows the latest non-empty overrides. Setting a value back to the source removes the override. [my call]
- Enrichment fills only empty fields, labelled AI-suggested; unknown perfumes get no notes rather than invented ones. Real call (Xerjoff Naxos): 5.5 s, sensible. [my call]
- Deferred to later phases: wears, "Wear today", your stats and notes (Phase 2); smells like, layering, wishlist adding, add-from-text (Phase 3). [plan]

## 2026-11-02 — Phase 2 deployed
- Today (three picks with reasons, nudges, Wear), the Diary month view (log, edit, delete), perfume-page stats and notes, set tried marks, rating and worn filters, Stats, and a location setting. [plan]
- Wears are client-written under member RLS; a trigger copies `perfume_id` from the item and refuses items from another collection; `created_by` is always the signed-in member and can't be changed or cleared by members (00013–00016). Deleting an item keeps its wears. [security review]
- Location is per collection: UK postcode (postcodes.io, outward code stored) or browser location, both rounded to 2 dp. Weather from Open-Meteo, cached 15 min, attributed on Today and Settings. [my call]
- Today scoring: season, time of day, occasion, a weight fit against temperature (or season) with the lighter/bolder nudge, and rotation (worn recently down, untried samples and >6-week neglect up). Picks aren't stored: the last six days are replayed and anything shown yesterday or the day before is pushed down, so an unworn favourite rotates instead of topping the list all week. [review fix]
- Model reasons: `claude-haiku-5-5`, thinking disabled (adaptive thinking cost ~900 tokens and ~3 s), 8 s cap, cached per day and context; any failure keeps the rule reasons. Real calls: ~2.0 s. [my call]
- Logging a wear from Today doesn't re-rank the page (the card would vanish under its rating form); picks refresh on the next visit. [my call]
- Stats value: purchase price, else typical £/ml × size; unpriced items counted. Neglected = not worn in 90 days, linking to `/collection?worn=neglected`. Gaps are Phase 3. [plan]
- Not done: gaps, wishlist, smells like, layering, diary year view (Phase 3); delete account (two manual launch users). [plan]

## 2026-11-03 — Phase 3 deployed
- Wishlist: add by name ("Add without a photo"), by ticking "A tester" on a bottle in Review, or "Want this" on a gap suggestion. Rows show the stored reason ("Fills your hot-days gap"), else "Loved the sample · ★4.5", else "Added by you". "Move to owned" flips the status. [plan]
- Add by name: Claude (Sonnet, memory, no search) says which perfume the text means; the sheet shows it as "From text, not label" to check and edit. An existing match (collection or shared) is reused; otherwise the perfume is private to the collection with `sources` "text". Enrichment runs afterwards under the lookup quota. Real call: "diptique philosikos" → Diptyque Philosykos in 5.8 s. [plan]
- AI quota: `claim_ai` over `private.ai_calls`, service role only, rolling 24 h per collection: identify 30, gap suggestions 10, pair reasons 60. Cached results don't claim; a refused claim throws so nothing is cached. [plan]
- Smells like: 3·J(notes) + 2·J(accords) + 1 same family, ≥ 1.2, "very close" from 2.5. Layer with: needs a shared note or accord, scored by bridges + weight contrast + different family, ≥ 2; never a near-twin or something already in Smells like. Candidates: perfumes with an owned item (samples included). Haiku rewrites the lines; rule lines stay on any failure. [plan]
- Gaps (≥ 5 owned; a rule met by fewer than 2): hot days, cold days, date night, office, spring; at most 3. Suggestions exclude everything the collection has, wishlist and gone included. [plan, ruling]
- Diary year view: `/diary?y=YYYY`, wears per day in one oxblood ramp (#D9A397, #A44E47, #5A1F1F; validated against the card surface). [plan]
- Phase 2 minors fixed: wears can't be dated in the future (form); averages are exact and shown rounded down (3.95 → ★3.9, not a 4★ match); "£1k" not "£1.0k"; Stats shows zero tiles when empty; diary entries for perfumes no longer on the shelf aren't links; URL-seeded filters stop being sticky; "your location" casing; Today reasons cache key narrowed to what the prompt reads. [review]

## 2026-11-03 — Phase 4 deployed (loose ends, speed)
- Functions run in Paris (`cdg1`, root `vercel.json`), next to Supabase (eu-west-3); they were in Washington (`iad1`). [my call]
- Sessions are verified with `getClaims()` (the project signs with ES256, so it's a local check) in the proxy and the collection lookup, instead of a `getUser()` round trip to Supabase Auth. [my call]
- AI answers (Today reasons, pair reasons, gap suggestions) and weather use `'use cache: remote'`: the in-memory default missed across instances, so pages waited on Claude and spent quota on every view. Pages that show no photos skip signing URLs. [my call]
- Production timings, median full page load (ms), before → after: Today 2273 → 228, Collection 609 → 174, perfume page 2707 → 327, Stats 489 → 357, Diary 670 → 524. [measured]
- Log a wear of something not on the shelf: the diary's "Log a wear" offers "Not on your shelf? Add it by name", which adds it as owned and goes straight to the wear form. [plan]
- Delete account (Settings → Account, type "delete"): the login goes; a collection with no other member goes with everything in it, photos included; shared perfumes stay. A collection someone else is still in stays. [my call]
- Phase 3 minors: gap suggestions only for gaps the shelf has; identify returns its answer even if the match lookup fails, and "already on your shelf" is scoped to the current collection; the year view stops at 2000 and 2100. [review]

## 2026-11-03 — Phase 5 deployed (interaction design)
- Loading: an animated flacon (scent lapping behind the glass, mist puffing from the atomiser), Seeds' swaying strawberry in this app's palette, as every page's loading state with its own line ("Choosing today’s picks…", "Uncorking…"). Still under reduced motion. [user asked; motif my call]
- Today: changing the occasion or lighter/bolder shows the choice at once, dims the picks with "Choosing again…", and settles in about a quarter of a second; Claude's lines follow. Before, the screen froze until Claude's new lines were ready (up to 8 s): a navigation keeps already-shown Suspense boundaries, so the reasons are now keyed to the context. [user asked]
- Nav: the tapped tab's diamond pulses until its page arrives. Buttons, chips and tabs press slightly. [my call]
- One Sheet for every bottom sheet: slides up, Escape and backdrop close it (not while saving), focus goes in and back to the button that opened it, the page behind doesn't scroll; portalled to the body so nested sheets (add by name inside Log a wear) behave. Sheets animate in only. [my call]

## 2026-11-03 — UX round 2
- Sheets: the card stays still and only its body scrolls, so the card's inner rule no longer cuts across the content (the line through the filter chips); Filters keeps Done / Clear fixed at the bottom. The inner rule draws above content. [user reported]
- Missing photos show a drawn flacon instead of a blank square. [review]
- Perfume page: one source badge per section (its most common source); a row is tagged only when it differs. [review]
- Today: lighter/bolder and the occasion sit above the picks (they were below the fold); the picks' Wear buttons are outlined so three don't compete. [review]
- Gap cards: the gap as a heading with "None of your 8 perfumes" under it. Search placeholder "Search". The diary no longer says "nothing logged" twice. [review]

## 2026-11-03 — Sniffy import, Tried status, renaming
- Imported Jacqui's Sniffy spreadsheet (sheet 1) into "Our collection": 436 new private perfumes, 59 matched (spelling-tolerant: & / and, Thierry Mugler / Mugler, EDT/EDP, typos), seasons/accords/notes/perfumers (family guessed from the first accord), 168 dated reviews as diary entries, undated reviews in item notes, position as the item's note. Matched shared perfumes got her values as collection overrides; shared rows untouched. Manifest of every change: .superpowers/sniffy-import-manifest.json. [user asked]
- Status "tried" (migration 00020): smelled in a shop, never owned or wished for; its own Collection tab; out of Today, Stats and pairings like the wishlist. Nothing in the collection is "gone" after the import; reviewed rows with no position became owned samples. [user]
- Renaming (migration 00021, `rename_perfume`): House and Name are editable in Edit details. Private perfumes are renamed in place; a shared perfume gives the collection its own copy with its items and wears moved (the shared row is never edited); a name the collection already has merges into it. [user reported]

## 2026-12-22 — Sample locations (built, not deployed)
- Storage units per collection (migration 00023): folio (numbered slots), box (dividers, no slots) or somewhere else, with an optional capacity. Managed in Settings → Storage. Over capacity is shown in red, not refused. [my call]
- An item has a unit and, in a folio, an optional slot. The database keeps one item per slot; marking something gone (or anything but owned) frees its place; removing a unit keeps its items and clears their place. [my call]
- The place shows on the perfume page, the Collection list and Today's picks, and is a filter ("Kept in"). "Not put away" means an owned loose sample with no place; samples in a set stay with their set. [user: samples only, not sets or full bottles]
- The migration must be applied before the code is deployed: the collection and perfume queries read the new columns. [note]
- Not done: suggested places by house, a bulk put-away mode, importing the old "Where: 2/1" notes. [plan]

## 2026-12-25 — Grid positions in boxes (built, not deployed)
- A box can have a grid (migration 00025): columns lettered A to Z, rows numbered, so a vial is at "C7". Optional per box; boxes without one work as before. [user asked]
- A cell is stored in the existing `storage_slot`, counted along each row, so the one-item-per-slot index also covers cells. The capacity is columns × rows. [my call]
- Settings won't change a grid while the box has anything in it: positions depend on the grid's width. A grid can be added to a box already in use. [my call]
- The migration must be applied before the code is deployed; it also sets "Vial storage box 1" to 15 × 11. [note]
