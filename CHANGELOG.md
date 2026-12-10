## [v2.110.0] — 2026-12-10
### Added / Changed
- **Public Attendance-Driven Thanksgiving Raffle & CSV Export (`app/raffle/page.tsx`, `app/api/raffle/participants/route.ts`, `components/raffle/StageRaffle3D.tsx`)**:
  - Made `/raffle` publicly accessible (no login required) so the link can be shared directly with the stage host.
  - Added public `GET /api/raffle/participants` pulling attendees checked in via the Attendance app (`attendance_records`) — automatically selecting Today's live check-ins on event day (with 20s background auto-sync + manual `Sync` button), and automatically falling back to the latest Sunday Service with check-ins (`Dec 6, 2026 · Change Your Focus` — 60 attendees) for demo/testing, plus an event selector dropdown to switch between Sundays.
  - Enriched every participant with **Type** (`Family Member` / `Growing Friend` / `New Friend`), **Age Group** (`Adult` / `Youth` / `Kids`), and active **Ministries**, displayed on the winner reveal card and Winners drawer.
  - Added **`Export CSV`** in the top bar (downloads full attendees list with `Full Name, Type, Age Group, Ministry, Event, Attendance Date, Raffle Status, Prize Won`) and **`CSV`** export in the Winners drawer.

## [v2.109.6] — 2026-12-07
### Fixed
- **Password Reset & Login Resilience (`lib/passwordVerify.ts`, `lib/auth.ts`, `app/api/mobile/login/route.ts`, `app/api/members/[id]/reset-password/route.ts`, `app/(public)/login/page.tsx`)**:
  - Sanitized login credentials (stripping leading/trailing spaces, newlines, NBSP, and zero-width characters commonly added when copying from Messenger) on both web and mobile auth routes.
  - Added safe case-insensitive verification fallback strictly for system temporary reset passwords (`Grace12345` / `grace12345`, `HGF-1234` / `hgf-1234`) so existing reset passwords (like `Grace18159`) work even if typed in lowercase or pasted with stray spaces.
  - Switched newly generated admin reset passwords from mixed-case `GraceXXXXX` to all-lowercase `graceXXXXX`, added `force-dynamic`, and blocked resetting archived accounts with a clear error message.
  - Disabled mobile autocapitalize/autocorrect/spellcheck on `/login` inputs and added a show/hide password toggle so users can verify what they typed or pasted.

## [v2.109.5] — 2026-12-07
### Changed
- **Raffle Title Updated (`components/raffle/StageRaffle3D.tsx`, `app/raffle/page.tsx`)**:
  - Renamed the raffle stage title from **Grand Stage Raffle** to **Thanksgiving Raffle** in both fullscreen broadcast mode and the operator header.

## [v2.109.4] — 2026-12-07
### Improved
- **Seamless Christmas Music Auto-Pause & Resume (`lib/raffleAudio.ts`, `components/raffle/StageRaffle3D.tsx`)**:
  - When Christmas Music is ON, it automatically pauses during the 3D raffle spin so the drum roll hits cleanly, and seamlessly resumes right after the winner celebration fanfare finishes (~2.1s after reveal) — eliminating any dull moment while preserving full manual ON/OFF (`B`) and Mute (`M`) control.

## [v2.109.3] — 2026-12-07
### Added
- **Stage Shortcuts Cheat-Sheet Modal (`components/raffle/StageRaffle3D.tsx`)**:
  - Added a **`Shortcuts (?)`** button in the top operator bar (hidden in Fullscreen) and `?` / `H` keyboard toggle to review all stage shortcuts anytime without cluttering the broadcast fullscreen view.

## [v2.109.2] — 2026-12-07
### Improved
- **Clean Broadcast Fullscreen Mode & Keyboard Shortcuts (`components/raffle/StageRaffle3D.tsx`)**:
  - Removed the `Change` badge from the `NOW DRAWING FOR` prize pill and added a dedicated **`Prizes (P)`** button to the top navigation bar.
  - Entering Fullscreen (`F` or Fullscreen button) now hides all navigation controls, action buttons, and hints for a pure broadcast LED-wall look — displaying only the centered **HGF Thanksgiving Party Special / Grand Stage Raffle** title, active category subtitle (**All Active Members**, **Adults Only**, **Youth Only**, or **Kids Only**), the clean `NOW DRAWING FOR` prize banner, and the 3D orbiting names.
  - Added full silent stage keyboard shortcuts: `Space` (Draw), `Enter` (Confirm Winner), `S` (Skip / Not Present), `C` (Cycle Category), `P` (Toggle Prizes), `W` (Winners List), `B` (Christmas Music), `M` (Mute), `F` (Fullscreen), `Esc` (Close popovers).

## [v2.109.1] — 2026-12-07
### Improved
- **Joyful Christmas Music, Top Auto-Hide Prize Picker & Password-Protected Reset (`lib/raffleAudio.ts`, `components/raffle/StageRaffle3D.tsx`)**:
  - Replaced dark suspense underscore with cheerful, bright major-key **Christmas Music** (festive celesta bells, warm major chords, and sleigh bells), upgraded the spin build-up with bright ascending chimes + snare + sleigh bells, and made the winner reveal a joyful celebratory fanfare.
  - Moved the prize selector above the stage as a sleek popover triggered by clicking the `NOW DRAWING FOR` pill, auto-hiding as soon as a prize or custom prize is selected.
  - Persisted winners history & drawn pool in `localStorage` with a **Copy List** button in the Winners drawer and a password-protected **Reset Raffle Pool** modal (`Godisgood`) for safe stage testing and resets.

## [v2.109.0] — 2026-12-07
### Added
- **Super-Admin-Only Live Quiz Analytics Radar (`app/(app)/quiz/admin/live/page.tsx`, `app/api/quiz/admin/live-analytics/route.ts`, `app/api/quiz/presence/route.ts`, `lib/quizPresence.ts`, `app/(app)/quiz/hub/page.tsx`, `app/(app)/quiz/page.tsx`, `app/(app)/quiz/admin/page.tsx`)**:
  - Added a real-time in-memory quiz presence registry (`lib/quizPresence.ts`) and 12s heartbeat (`POST /api/quiz/presence`) from `/quiz/hub` and `/quiz` tracking who is online, actively answering, which sermon, quiz item `#`, challenge type, session start time, and live session duration.
  - Built `GET /api/quiz/admin/live-analytics` and `/quiz/admin/live` strictly restricted to Super Admin (`role === "admin"` only — moderators and all other roles get `403`/blocked), with 5-second live auto-sync, Live Online Now panel, Real-Time Submission Stream, Today's Top Movers, 24h Manila Hourly Activity chart, Most Played Sermons, and Challenge Type Accuracy.
  - Added a **Live Analytics Radar →** button inside `/quiz/admin` visible strictly to Super Admin accounts.

## [v2.108.0] — 2026-12-07
### Added
- **Full-Screen Three.js 3D Stage Raffle App (`app/raffle/page.tsx`, `components/raffle/StageRaffle3D.tsx`, `lib/raffleAudio.ts`, `app/api/admin/raffle/participants/route.ts`, `app/admin/page.tsx`)**:
  - Built a standalone, full-screen Three.js 3D stage raffle experience at `/raffle` (protected for `admin`, `moderator`, and `multimedia`, with a 1-click launch button on `/admin`).
  - Pulls all active church members using the exact Admin Analytics active-member segmentation (`status === "active"` or `status === "approved"` with ≥2 attendances and latest attendance within 30 days, excluding system placeholder accounts), with live `All Active` / `Adults` / `Youth` / `Kids` pool filtering.
  - Added a built-in Web Audio API Stage Sound Engine (`StageSoundEngine`) featuring a toggleable coronation-style suspense underscore, accelerating snare + timpani drum roll with breathless silence right before the reveal, triumphant brass fanfare + chimes, and a **Load MP3** option for any custom local track.
  - Includes preloaded Thanksgiving raffle prizes (Statement T-Shirts, Statement Caps, Wireless Headphones, Speakers w/ Mic, Solar Work Lights, Hair Clipper Sets, Handheld Fans, Power Banks, Character Lunch Bags, Plush Bath Towels, Umbrellas + custom prize input), 3D confetti burst, Confirm/Skip controls, Winners History drawer, and keyboard shortcuts (`Space`, `Enter`, `F`, `M`, `B`).

## [v2.107.2] — 2026-12-07
### Added
- **Editable Quiz Hub Cover Photo (`lib/quiz-settings.ts`, `app/api/quiz/admin/settings/route.ts`, `app/(app)/quiz/hub/page.tsx`)**:
  - Stored the Quiz Hub banner URL in `church_settings` (`quiz_hub_banner_url`, defaulting to `/quiz-grand-prizes-banner.webp`) and exposed it via `GET`/`POST /api/quiz/admin/settings`.
  - Added an **Edit Cover** button for admins/moderators in the `/quiz/hub` top bar (zero overlap on the banner image) with a clean modal to upload a replacement photo (Sharp → WebP via `/api/posts/upload`) or reset to the default banner.

## [v2.107.1] — 2026-12-07
### Added / Changed
- **Edit Post & Replace Attached Photo (`app/api/posts/[id]/route.ts`, `components/feed/PostCard.tsx`)**:
  - Extended `PATCH /api/posts/[id]` so post authors and admins/moderators can update a post's caption and replace or remove its attached photo (uploaded via `POST /api/posts/upload` Sharp → WebP pipeline).
  - Added **Edit Post** to the `•••` post menu with a clean modal supporting rich-text caption editing, live photo preview, Replace/Add/Remove photo, and immediate UI updates (with `hgf-modal-open` mobile bottom-dock protection).
- **Friendlier Quiz Hub Tab Label (`app/(app)/quiz/hub/page.tsx`, `app/(app)/quiz/page.tsx`)**:
  - Renamed the personal stats tab from **My Analytics** to **My Progress** so it feels warm, non-technical, and clear for all church members.

## [v2.107.0] — 2026-12-07
### Added / Changed
- **Quiz for Christ Grand Prizes & Giveaway Hub (`app/(app)/quiz/hub/page.tsx`, `app/(app)/quiz/page.tsx`, `public/quiz-grand-prizes-banner.webp`)**:
  - Replaced the Quiz Hub cover photo with the full uncropped Thanksgiving Party Special Grand Prizes & Giveaway banner (`quiz-grand-prizes-banner.webp`) with a dedicated top bar above the image and zero header or card overlap.
  - Updated the hero prize card wording to highlight the Dec 13, 2026 Thanksgiving Party Special Grand Prizes (2 British Shorthair kittens) and prize/raffle lineup (wireless headphones, speakers w/ mic, solar work lights, hair clipper sets, handheld fans, 10000mAh power banks, character lunch bags, plush bath towels, umbrellas & more).
  - Removed the public Leaderboard from `/quiz/hub` and replaced it with a personal **My Analytics** tab displaying strictly individual metrics (total points, accuracy rate, quizzes finished, remaining items, completed tiers, accuracy by challenge type, and sermon score history) without revealing rankings.
- **Internal Admin Quiz Leaderboard (`app/api/quiz/leaderboard/route.ts`, `app/(app)/quiz/admin/page.tsx`)**:
  - Restricted `GET /api/quiz/leaderboard` to `admin` and `moderator` roles only (`403` for regular members) and added an internal **Internal Leaderboard (Admin Only)** panel inside `/quiz/admin` with All-Time Top and Latest Sunday standings.
- **Community Feed Pinned Posts & Rich Text Captions (`prisma/schema.prisma`, `app/api/posts/route.ts`, `app/api/posts/[id]/route.ts`, `components/feed/PostCard.tsx`, `components/feed/ExpandableCaption.tsx`, `app/(app)/feed/FeedClient.tsx`, `app/(app)/feed/create/page.tsx`)**:
  - Added `is_pinned`, `pinned_at`, and `pinned_by_id` to `posts` so admins/moderators can pin or unpin announcements from the post `•••` menu or when creating a new post; pinned posts stay at the top of the Community Feed with a clean `Pinned Announcement` header strip.
  - Added safe React-based rich-text rendering (`**bold**`, `*italic*`, bullet lists) in `ExpandableCaption.tsx` and published/pinned the Thanksgiving Quiz for Christ Grand Prizes & Giveaway announcement (`#423`).

## [v2.106.4] — 2026-12-05
### Fixed
- **Prevent AI from Inventing `[Intro]` Slides (`app/api/worship/ai-clean-lyrics/route.ts`)**:
  - Pass pre-cleaned `deterministicClean` text (with empty `[Intro]` and pastor/exhortation/worship leader notes already stripped) into `gpt-4o-mini` and forbid duplicating lyrics into `[Intro]`.

## [v2.106.3] — 2026-12-05
### Changed / Improved
- **Reverted ProPresenter Copy to Single AI-Processed Button (`app/band/components/StageTopBar.tsx`, `app/band/page.tsx`, `app/api/worship/ai-clean-lyrics/route.ts`, `app/band/lib/propresenterExport.ts`)**:
  - Removed the `2 Lines / Slide` and `1 Line / Slide` dropdown options and restored the single 1-tap **ProPresenter** copy button that runs AI cleanup (`POST /api/worship/ai-clean-lyrics`) and copies directly to clipboard.
  - Upgraded both the AI system prompt and deterministic cleaner/sanitizer to strictly strip any `[Intro]` / `[Interlude]` / `[Outro]` with no sung lyrics as well as all pastor notes, exhortations, worship leader notes, scripture readings, and spoken intro cues (including on cached `proPresenterLyrics`).

## [v2.106.2] — 2026-11-28
### Fixed
- **Auto-Clear Sidebar Search After Adding/Importing a Song (`app/band/components/SetlistSidebar.tsx`)**:
  - Automatically resets the sidebar search bar whenever a new song is imported from Ultimate Guitar, added to the active setlist, added to the Songbook, or when switching setlists so the full song list under the active setlist is immediately visible.

## [v2.106.1] — 2026-11-28
### Improved
- **YouTube Playback → Auto-Scroll Sync (`app/band/page.tsx`)**:
  - Starting playback in either the **Floating YouTube Video** or **Audio-Only (`Listen`)** player automatically starts the chord sheet **Auto-Scroll** (and pausing/closing YouTube pauses auto-scroll).
  - Stopping or pausing the **Auto-Scroll Bar** manually remains completely independent — YouTube video or audio continues playing uninterrupted.

## [v2.106.0] — 2026-11-28
### Added / Fixed
- **Auto-Scraped Floating YouTube Video & Hidden Audio-Only Player (`app/api/worship/youtube/route.ts`, `app/band/components/FloatingYouTubePlayer.tsx`, `app/band/components/SongSheet.tsx`, `app/band/page.tsx`)**:
  - Added two compact action pills right next to the song duration badge (`4:00`): **`Video`** (auto-finds and floats a draggable embedded YouTube video for the current song, with `<` / `>` switcher for alternate recordings) and **`Listen` / `Pause`** (hides the video embed off-screen while playing/pausing the audio seamlessly via YouTube IFrame `postMessage` API).
  - Built zero-cost server-side YouTube search scraper (`GET /api/worship/youtube`) with 24h in-memory caching and worship-video ranking.
- **Keep Active Setlist When Importing from Ultimate Guitar (`app/band/components/modals/SongScraperModal.tsx`, `app/band/page.tsx`)**:
  - Importing a newly scraped song while inside an active setlist now automatically saves it to **both** the church Songbook and the active setlist, and keeps you inside that active setlist instead of kicking you back to All Songs.

## [v2.105.6] — 2026-11-28
### Improved
- **Auto-Strip Guitar Tab Guides & Decode HTML Entities in Band Chord Sheets (`app/band/lib/musicTheory.ts`)**:
  - Automatically detects and strips ASCII guitar/bass tab guides (`e|---`, `B|-1-0---|`, wrapped `---|---` lines, tab symbol legends, and orphan `x2` tokens sandwiched inside tab blocks) before rendering in `/band`, collapsing leftover blank gaps and empty tab-only section headers.
  - Decodes common HTML entities (such as `&ndash;` → `–`) in rendered chord sheets so scraped song titles and cues display cleanly.

## [v2.105.5] — 2026-11-27
### Fixed
- **Canva & PowerPoint Embedded `.fntdata` EOT Unwrapper, CDNFonts WOFF Decoder & OOXML Layout Normalizer (`scripts/ensure_presentation_fonts.py`, `lib/presentationProcessor.ts`)**:
  - **Root Cause #1 (Embedded EOT `.fntdata` Skipped + Non-Google Font `Norwester`)**: Canva and PowerPoint wrap embedded fonts inside `ppt/fonts/*.fntdata` with a Microsoft EOT (`0x504C` `"LP"`) header rather than raw SFNT magic bytes at offset `0`, and display fonts like `Norwester` or `The Seasons` are not hosted on Google Fonts. Added native EOT SFNT unwrapping (`flags == 0` / XOR / `eot2ttf` via `libeot-bin`), ODTTF GUID-XOR de-obfuscation, and a secondary `fonts.cdnfonts.com` downloader with a pure-Python W3C WOFF 1.0 → `.ttf`/`.otf` unpacker.
  - **Root Cause #2 (Canva `typeface="Roboto Bold"` / `"The Seasons Italics"` Fontconfig Mismatch)**: Canva exports full style names (`"Roboto Bold"`, `"The Seasons Italics"`) inside `typeface="..."`, which Linux Fontconfig fails to match against base `family` (`"Roboto"`), falling back to wide `DejaVu Sans Bold`. Added automatic `<a:rPr>` normalization splitting compound style suffixes into base `typeface` + `b="1"` / `i="1"` attributes.
  - **Root Cause #3 (LibreOffice 7.3 `spc` Right-Edge Clipping & Tight Single-Line Wrapping)**: Fixed LibreOffice 7.3 slicing trailing glyphs on CFF/Type-1 text boxes with positive `spc` tracking (`PROVERBS 27:17` → `PROVERBS 27:1`), locked single-line headings (`cy < 1.85 × font_size`) with `wrap="none"` + `<a:noAutofit/>` (`"IRON"`, `"THE FIVE"`, `"OR"`), and added `+4.5%` alignment-anchored width tolerance on multi-line text boxes.
  - **Live Backfill**: Re-rendered and updated Events `#119` and `#121` (*"Mens Fellowship"* — `Iron Sharpens Iron.zip`) in production MySQL and ProPresenter 7 ZIP packages in place.

## [v2.105.4] — 2026-11-27
### Fixed
- **Respect No-Drip (Open Access) Mode Across All Quiz Cron & Publish Endpoints (`app/api/quiz/daily-post/route.ts`, `app/api/quiz/publish/route.ts`, `app/api/quiz/admin/backfill/route.ts`, `app/api/quiz/auto-generate-sunday/route.ts`)**:
  - `POST /api/quiz/daily-post` and `POST /api/quiz/admin/backfill` now check `isQuizDripEnabled()` and skip creating `QUIZ_DAILY` ("Day X Quiz is LIVE!") feed posts and bell notifications while Open Access Mode is active.
  - `POST /api/quiz/publish` and `POST /api/quiz/auto-generate-sunday` now check `isQuizDripEnabled()` so they skip per-day drip posts and use Open Access copy ("All 7 interactive quizzes are unlocked right now") when Drip Mode is disabled.
  - Cleaned up the stray `Day 5 Quiz is LIVE!` feed post (`#402`) created by the 7:00 AM Manila cron before this guard was in place.

## [v2.105.3] — 2026-11-27
### Fixed
- **Direct New Setlist Creation Form (`app/band/components/modals/SetlistAdminModal.tsx`, `app/band/page.tsx`)**:
  - Tapping `+ New Setlist` inside **Choose Setlist** now opens directly into a fresh **New Setlist** creation form (via `initialCreateMode`) instead of landing on the setlists manager list.
  - Saving a newly created setlist from this flow automatically selects it as the active setlist and closes the modal; Cancel closes cleanly.

## [v2.105.2] — 2026-11-27
### Changed
- **High-Contrast Upcoming Badge (`app/band/components/modals/SetlistPickerModal.tsx`)**:
  - Updated the `Upcoming` pill to a solid green background (`#15803d`) with bold white text (`#ffffff`) to match the solid `Sunday Service` and `Grace Night` badges.

## [v2.105.1] — 2026-11-27
### Changed
- **Simplified Setlist Picker Sort Bar (`app/band/components/modals/SetlistPickerModal.tsx`)**:
  - Removed the `A–Z` sort tab so the picker stays focused on **By Date** and **By Leader**.

## [v2.105.0] — 2026-11-27
### Added / Improved
- **Worship Leader Quick-Select Chips & High-Contrast Service Badges (`app/band/components/modals/SetlistPickerModal.tsx`)**:
  - Added a scrollable row of **Worship Leader** chips (`All Leaders`, `Ryan (N)`, `Karen (N)`, `Vanneza (N)`, etc.) directly beneath the sort bar when **`By Leader`** is active so users can tap a worship leader to filter their setlists instantly.
  - Updated **Sunday Service** badges to solid **Royal Blue** (`#1d4ed8`) and **Grace Night** badges to solid **Neon Cyan-Blue** (`#0891b2`), both with crisp bold white text (`#ffffff`).

## [v2.104.1] — 2026-11-26
### Fixed
- **Removed All T-Shirt / Prize Spoilers in Thanksgiving Open Access Mode (`components/quiz/QuizPlayer.tsx`, `app/(app)/quiz/page.tsx`, `app/api/quiz/status/route.ts`, `app/api/quiz/submit/route.ts`)**:
  - Replaced T-shirt claim copy on the ending confetti screen, weekly progress card, and completion push/bell notification with spoiler-free Dec 13 Thanksgiving Mystery Prize copy whenever Open Access (No Drip) Mode is active.
  - Hid the `Claim Your T-Shirt!` form on `/quiz` while Open Access Mode is active (restores automatically if Classic Drip Mode is re-enabled).

## [v2.104.0] — 2026-11-26
### Improved
- **Adult-Level Discipleship Quiz Difficulty & Anti-Obvious Distractor Engine (`lib/quiz-helpers.ts`, `app/api/quiz/status/route.ts`)**:
  - Upgraded the AI quiz generation prompt to forbid cartoonish/obviously wrong options, enforce balanced option lengths, and ensure all 4 options sound biblically plausible.
  - Added dedicated **Hard / Very Hard Boss Questions** on **Quiz 3 (Spotlight 50:50)**, **Quiz 4 (Floating Lanterns)**, and **Quiz 5 (Scale of Truth)** testing real Scripture knowledge, subtle theological distinctions, and discipleship scenarios, plus crisp 12–16 word truths for **Quiz 6 (3D Word Harvest)**.
### Added
- **Safe Difficulty Upgrade Endpoint (`app/api/quiz/admin/upgrade-difficulty/route.ts`)**:
  - Added `POST /api/quiz/admin/upgrade-difficulty` (cron-secret protected) to regenerate unplayed quiz questions with the upgraded Hard-Mode prompt while strictly preserving any question that already has participant submissions.

## [v2.103.1] — 2026-11-26
### Fixed & Upgraded
- **Quiz 4 Front-Facing 3D Lantern Crests (`components/quiz/LanternCatchStage.tsx`)**: Centered the `A / B / C / D` option letter crest at `u = 0.5` (`cx = 256`) and aligned default `rotation.y = Math.PI` with a slow `±11°` gentle sway so all 4 letters face cleanly toward the player by default instead of sideways.
- **Seamless `Continue →` Flow Between Quiz Items (`app/(app)/quiz/page.tsx`)**: Wired `QuizPlayer`'s `onComplete` (with `key={activeQuestion.questionId}`) to immediately advance straight into the next open uncompleted quiz item in the sermon (e.g. `Quiz 6 → Quiz 7`, wrapping to earliest open item when Open Access is active) instead of kicking the member back to the quiz list.
- **Quiz 2 — Real Three.js 3D Golden-Sapphire Tree of Wisdom (`components/quiz/TreeOfWisdomStage.tsx`)**: Replaced the 2D stick-figure canvas with an interactive drag-to-spin Three.js 3D sculpted Golden-Sapphire Tree of Wisdom (carved sanctuary dais, double glowing wisdom rings, sculpted golden-bronze trunk/roots/boughs, 64 faceted sapphire-cyan & sunlit-gold canopy crystals, 7 orbiting golden wisdom orbs, rising light motes, and a golden illumination surge + 3D spark burst on answer lock-in).

## [v2.103.0] — 2026-11-26
### Upgraded
- **Real Three.js 3D Interactive Quiz Stages for Quiz 4 & Quiz 6 (`components/quiz/LanternCatchStage.tsx`, `components/quiz/WordHarvestTreeStage.tsx`, `package.json`)**:
  - **Quiz 4 — Floating Lanterns (Real Three.js 3D Sky-Lantern Festival)**: Replaced the 2D canvas + flat rectangle buttons with a full-screen interactive Three.js WebGL night-sky scene featuring 4 sculpted `LatheGeometry` glowing paper lanterns (with bamboo/brass rims, flickering candle flame cores, dynamic `PointLight` illumination, swaying gold silk tassels, twinkling 3D starfield, moon halo, reflective dark water, and 36 distant rising lanterns). Players can **drag to orbit the 3D sky**, **tap directly on any 3D lantern** (`THREE.Raycaster`) or its live 3D-projected floating glass label tag to catch it with a golden spark burst & chime, and watch the chosen lantern ascend into the sky on submit.
  - **Quiz 6 — 3D Word Harvest (Real Three.js 3D Blooming Tree of Life)**: Upgraded the 2D dot tree into an interactive drag-to-spin Three.js 3D sculpted tree (tapered bark trunk, forked boughs, moss sanctuary island with golden ring, 56 faceted emerald-to-gold canopy clusters, orbiting fireflies, and tappable hanging 3D golden word-fruit orbs) paired with organic leaf-shaped botanical phrase chips, an illuminated harvest verse ribbon with live bloom percentage (`0% → 100% Full Bloom`), and ascending pentatonic pluck chimes.

## [v2.102.1] — 2026-11-26
### Improved
- **Zero-Friction Continue Prompt After Quiz 7 (`app/api/quiz/status/route.ts`, `app/(app)/quiz/page.tsx`)**:
  - When a member finishes Quiz 7 (or completes all 7 items of a sermon quiz) in Open Access Mode, automatically prompts **Continue / Not Now** with the next unfinished Sunday sermon quiz and jumps straight into its next open item with zero extra navigation.
  - Updated the `Catch-up` pill on `/quiz` cards to **`Open`** when Open Access Mode is active.

## [v2.102.0] — 2026-11-26
### Added
- **7-for-7 Unique Interactive Quiz Game Lineup — Zero Repeats (`components/quiz/MillionaireStage.tsx`, `components/quiz/LanternCatchStage.tsx`, `components/quiz/ScaleOfTruthStage.tsx`, `components/quiz/WordHarvestTreeStage.tsx`, `components/quiz/LanternOfGraceStage.tsx`, `components/quiz/QuizPlayer.tsx`)**:
  - **Quiz 1**: **Balloon Pop** (floating bubble tap)
  - **Quiz 2**: **Tree of Wisdom** (3D rotating golden tree)
  - **Quiz 3**: **Spotlight 50:50** (Millionaire spotlight stage with server-computed cheat-proof 50:50 lifeline & final-answer lock-in)
  - **Quiz 4**: **Floating Lanterns** (3D perspective glowing lantern/leaf canvas + floating answer lanterns)
  - **Quiz 5**: **Scale of Truth** (animated spring-physics golden balance scale + optional 1-line defense)
  - **Quiz 6**: **3D Word Harvest** (3D rotating blooming tree where players pluck glowing word-leaves in order to assemble the sermon truth, with optional Type Own Words fallback)
  - **Quiz 7**: **Lantern of Grace** (3D starry night-sky lantern release for personal heart reflection)
  - Preserves 100% of all existing participant submissions, scores, and questions with zero retakes needed.
### Security / Anti-Cheat
- **Strict 1-Take Per Quiz Item Gate (`app/api/quiz/question/route.ts`)**:
  - Blocked re-opening or re-fetching any already-answered `questionId` (`HTTP 409`), reinforcing the database `@@unique([questionId, memberId])` constraint and `/api/quiz/submit` duplicate guard so every participant strictly gets 1 play, 1 chance per item.

## [v2.101.1] — 2026-11-26
### Changed
- **Dynamic `Quiz 1–7` vs `Day 1–7` Labels Based on Drip Mode (`components/quiz/QuizPlayer.tsx`, `app/(app)/quiz/page.tsx`, `app/api/quiz/status/route.ts`)**:
  - When Drip Delay is disabled (Open Access default), the quiz player badge and challenge cards display **`Quiz 1 — Balloon Pop`** through **`Quiz 7`** instead of `Day 1` / weekday labels.
  - Automatically switches back to **`Day 1 — Balloon Pop`** and weekday labels (`Monday`–`Sunday`) whenever Drip Mode is re-enabled in `/quiz/admin`.

## [v2.101.0] — 2026-11-26
### Added
- **Admin Toggle for Drip Delay & 1-Quiz Limit — Open Access by Default (`lib/quiz-settings.ts`, `app/api/quiz/admin/settings/route.ts`, `app/(app)/quiz/admin/page.tsx`)**:
  - Added a persistent `quiz_drip_enabled` setting (in `church_settings`) with a 1-click toggle card at the top of `/quiz/admin`.
  - Defaults to **Disabled (All Unlocked)** so members can take any Sunday quiz and any of its 7 items immediately with zero daily drip delay and no 1-quiz-at-a-time lock; pastors can re-enable Classic Drip & 1-Quiz Mode anytime after the Thanksgiving Party.
### Changed / Improved
- **Thanksgiving Mystery Prize Challenge Hub & Direct 7-Item Preview (`app/(app)/quiz/hub/page.tsx`, `app/api/quiz/history/route.ts`, `app/api/quiz/status/route.ts`, `app/api/quiz/question/route.ts`, `app/api/quiz/submit/route.ts`, `app/(app)/quiz/page.tsx`)**:
  - Reconstructed `/quiz/hub` with a spoiler-free **Thanksgiving Party Mystery Prize Challenge** hero card highlighting **1 Mystery Grand Prize** (live tie-breaker for qualifiers) and **4 Surprise Prizes** for top finishers, alongside personal points and progress.
  - Added a tappable **7-item quick-jump strip (`1`–`7`)** and expandable **`Preview 7 Items`** drawer on every sermon quiz card so members can preview every question and jump straight into playing any item immediately (`/quiz?quizId=ID&day=N`).
  - Promoted **Thanksgiving Qualifiers — All-Time Standings** to the top of the Leaderboard tab and bypassed the 7-day pass modal and past-quiz lock whenever Open Access Mode is active.

## [v2.100.1] — 2026-11-26
### Improved
- **Daily-Reset Subtle Glow & Pulse on Feed Quizzes Shortcut (`app/(app)/feed/FeedClient.tsx`)**:
  - Added a subtle breathing teal glow (`#4EB1CB` / `#0891b2`) and top-right indicator dot on the **Quizzes** quick-action button that activates automatically on each new day (Asia/Manila midnight reset via `localStorage`), gently drawing members' attention until tapped for the day.

## [v2.100.0] — 2026-11-26
### Added
- **Quizzes Quick-Action Shortcut Next to Write (`app/(app)/feed/FeedClient.tsx`)**:
  - Added a dedicated **Quizzes** shortcut right beside **Write** on the home feed action bar, linking directly to `/quiz/hub?tab=quizzes` so members can discover and join quizzes in one tap.
- **Instant Sunday 12:00 PM Auto-Quiz Pipeline Without YouTube Dependency (`app/api/quiz/auto-generate-sunday/route.ts`, `scripts/sunday-quiz-cron.mjs`, `lib/quiz-helpers.ts`, `app/api/quiz/generate/route.ts`)**:
  - Added `POST /api/quiz/auto-generate-sunday` and `scripts/sunday-quiz-cron.mjs` (scheduled every Sunday at 12:00 PM Manila / `04:00 UTC`) to automatically generate and publish all 7 progressive questions from the Sunday Service event's slide commentary, description, or title — no YouTube script or video upload required.
  - Updated `getQuizDayForDate()` so Day 1 unlocks immediately on Sunday (`diffDays === 0`) right after service.
- **Add / Edit YouTube Video Replay Anytime (`app/api/quiz/admin/update-video/route.ts`, `app/(app)/quiz/admin/page.tsx`)**:
  - Added `POST /api/quiz/admin/update-video` and an inline **`+ Add YouTube Replay` / `Edit YouTube Replay`** editor on every quiz card in Quiz Admin so pastors can attach YouTube sermon replays to any generated Sunday quiz later whenever time permits.
### Changed / Improved
- **Reframed Quiz Hub for Clear Participation (`app/(app)/quiz/hub/page.tsx`, `app/api/quiz/history/route.ts`)**:
  - Defaulted `/quiz/hub` to the **All Quizzes** tab first (ahead of **Leaderboard**) with clean filter pills (`All`, `Open`, `In Progress`, `Completed`), replacing punitive "Missed Quiz" / "Past Quizzes" framing with inviting **`Open to Take`** badges and clear single-line **`Take Quiz`** / **`Continue Quiz`** actions.
  - Fixed weekly leaderboard denominator display from `/5` to `/7` and added a subtle `Video Replay` badge when a YouTube replay is attached.

## [v2.99.0] — 2026-11-26
### Changed / Improved
- **Facebook-Style Community Feed Layout — Separated Captions, "See more" Truncation & Full Uncropped Images (`components/feed/ExpandableCaption.tsx`, `components/feed/PostCard.tsx`)**:
  - Separated Event post captions from their cover posters instead of overlaying white text on top of artwork, eliminating visual clutter and double typography.
  - Added a reusable `ExpandableCaption` component following Facebook's feed standard: clamps captions to **3 lines** on media posts (**4 lines** for event posts with posters, **5 lines** for text-only posts) using `ResizeObserver` overflow detection, revealing clean **`See more`** / **`See less`** toggles only when text overflows.
  - Updated single feed images (event posters, standard `imageUrl` posts, and single-photo `post.photos`) to render edge-to-edge at full natural aspect ratio (`width: 100%; height: auto`) with zero `maxHeight: 300px` or `objectFit: cover` cropping, so both landscape and portrait graphics display in full.
  - Added a clean Facebook-style Event Attachment Footer Bar below event posts with the event title, date, and a single-line **`View Event`** button.
### Fixed
- **Duplicate `AM PM` / `AM AM` Event Time Display (`components/feed/PostCard.tsx`)**:
  - Fixed the event time regex in `PostCard.tsx` so already-formatted 12-hour times (e.g. `4:00 PM`, `10:00 AM`) are not re-formatted into `4:00 AM PM` or `10:00 AM AM`.

## [v2.98.1] — 2026-11-26
### Added
- **Quick `+ New Setlist` Button in Setlist Picker Header (`app/band/components/modals/SetlistPickerModal.tsx`, `app/band/page.tsx`)**:
  - Added a **`+ New Setlist`** button right next to the close button in the **Choose Setlist** modal header so users can create a new setlist directly from either the top bar or sidebar picker.

## [v2.98.0] — 2026-11-26
### Added
- **Touch-Friendly Setlist Picker Modal with Search, Filters & Sort (`app/band/components/modals/SetlistPickerModal.tsx`, `app/band/components/StageTopBar.tsx`, `app/band/components/SetlistSidebar.tsx`, `app/band/page.tsx`)**:
  - Replaced tiny native `<select>` setlist dropdowns in both the top header and sidebar with a spacious, big-finger-friendly picker featuring a `44px` search bar, filter pills (`All`, `Upcoming`, `Sunday Service`, `Grace Night`), sort toggle (`By Date`, `A–Z`, `By Leader`), and `58px` touch cards.
### Changed / Fixed
- **Zero-Cost Instant Local ProPresenter Engine (`app/band/page.tsx`, `app/band/components/StageTopBar.tsx`)**:
  - Replaced OpenAI API calls during ProPresenter copy with our instant, zero-token deterministic local formatter (`formatSongForProPresenter` + `formatProPresenterSlideLayout`), removed `Re-clean with AI`, and shifted the `ProPresenter ▾` popover clear of the right Song Sections rail.
- **Toolbar & Sidebar Polish (`app/band/components/StageTopBar.tsx`, `app/band/components/SetlistSidebar.tsx`)**:
  - Moved **`Draw`** next to **`Notes`** in `StageTopBar`.
  - Removed the redundant **`Online`** button from the `SetlistSidebar` footer so **`+ New Song`** and **`Setlists`** have bigger, roomier `42px` touch targets.
- **Fixed `+ New Song` Opening Existing Song (`app/band/page.tsx`)**:
  - Removed the `editingSong || effectiveSong` fallback on `<SongEditorModal>` so tapping **`+ New Song`** always opens a fresh blank song form instead of editing the currently viewed song.

## [v2.97.0] — 2026-11-26
### Added
- **ProPresenter 2-Line vs 1-Line Copy Options (`app/band/lib/propresenterExport.ts`, `app/band/components/StageTopBar.tsx`, `app/band/page.tsx`)**:
  - Added a clean dropdown on the **`ProPresenter`** button with two slide layout choices: **2 Lines / Slide** (paired 2-line slides with blank spacing) and **1 Line / Slide** (continuous lines with zero blank lines inside sections), plus **Re-clean with AI**.
### Fixed
- **ProPresenter Copy Strips Chord-Only Intros, Repeat Markers & Tabs (`app/band/lib/propresenterExport.ts`, `app/api/worship/ai-clean-lyrics/route.ts`, `app/band/page.tsx`)**:
  - Updated chord-line detection to recognize repeat/no-chord tokens (`x2`, `2x`, `(2x)`, `N.C.`), guitar tab lines (`e|---`), and capo/tempo lines so chord-only lines like `Bb Bb Eb Eb x2` are never copied into ProPresenter lyrics.
  - Applied `formatProPresenterSlideLayout()` / `sanitizeProPresenterLyrics()` on both cached and fresh AI lyrics to strip empty/instrumental-only section headers (such as `[Intro]` with no sung lyrics).

## [v2.96.0] — 2026-11-26
### Added
- **Dual Key Sort Modes — Flow (Circle of Fifths) & Scale (Chromatic C–B) (`app/band/components/SetlistSidebar.tsx`)**:
  - When **`Key`** sort is active, displays a compact inline toggle between **Flow (5ths)** (`C → G → D → A → E...`, default inside active setlists for seamless transitions) and **Scale (C–B)** (`C → C# → D... → B`, default in All Songs).

## [v2.95.3] — 2026-11-26
### Improved
- **Musical Chromatic Key Sorting (`app/band/components/SetlistSidebar.tsx`)**:
  - Updated the **`Key`** sort mode from raw alphabetical order (`A → G`) to industry-standard musical chromatic order (`C → C#/Db → D → Eb → E → F → F# → G → Ab → A → A#/Bb → B`), grouping enharmonic equivalents (`A#` & `Bb`) together and sorting ties alphabetically by title.

## [v2.95.2] — 2026-11-26
### Removed
- **Redundant Setlist Name Presets (`app/band/components/modals/SetlistAdminModal.tsx`)**:
  - Removed the `+Sunday Service`, `+Midweek Service`, `+Youth Service`, and `+Worship Night` quick-preset chips under Setlist Name since service type labels are now inferred automatically from the Service Date.

## [v2.95.1] — 2026-11-26
### Improved
- **Prominent Search Bar in Setlist Sidebar (`app/band/components/SetlistSidebar.tsx`)**:
  - Simplified placeholder text to **"Search"** and upgraded the input to a larger, high-contrast `44px` bar (`15px` font, brighter `1.5px` border, teal active focus ring, and bolder magnifying-glass icon).

## [v2.95.0] — 2026-11-26
### Added
- **Interactive Tap-to-View Guitar Chord Diagrams & Web Audio Strum Player (`app/band/lib/guitarChords.ts`, `app/band/components/GuitarChordPopover.tsx`, `app/band/components/SongSheet.tsx`, `app/band/page.tsx`)**:
  - Tapping or clicking any chord on the song sheet opens a dark-glass HGF guitar chord diagram showing exact finger positions (`1–4`), barre bars, open (`○`) and muted (`×`) strings, and fret indicators (`3fr`, etc.).
  - Supports multiple voicings per chord (Open, Worship, and CAGED Barre shapes) via `<` `>` switcher, covering all roots (sharps & flats), qualities, and common worship slash chords.
  - Built-in zero-asset Web Audio acoustic guitar synthesizer with **Strum** and **Pick (Arpeggio)** playback plus real-time animated glowing strings as each string rings.
### Changed
- **Setlist Label Order (`app/band/lib/sortSetlists.ts`)**:
  - Moved **Sunday Service** and **Grace Night** to the end of the setlist label (after the date), e.g., `Ryan • Nov 29 • Sunday Service (5)`.

## [v2.94.0] — 2026-11-26
### Changed / Improved
- **Floating Backing Track Player Hidden by Default (`app/band/page.tsx`, `app/band/components/modals/AudioStorageModal.tsx`)**:
  - Hid `AudioPlaybackDock` by default (`showAudioDock = false`) so it doesn't clutter or overlap the Auto-Scroll bar during stage use.
  - Added a **`Show Player` / `Hide Player`** toggle button inside the **Backing Tracks & Audio Manager** modal right next to `Detach Track`.
- **Smart Service Type Labels (`app/band/lib/sortSetlists.ts`, `app/band/components/StageTopBar.tsx`, `app/band/components/SetlistSidebar.tsx`)**:
  - Automatically appends **Sunday Service** for Sunday setlist dates and **Grace Night** for Wednesday setlist dates (avoiding duplicate words when already in the setlist name).
- **Removed Redundant `✓ Set` Pill Inside Setlists (`app/band/components/SetlistSidebar.tsx`)**:
  - Removed the redundant green `✓ Set` button when viewing inside a specific setlist (where `✕` already removes the song), while keeping the `✓ N Sets` / `+ Set` multi-setlist picker in **All Songs**.
- **Modernized Setlist Sidebar Header, Search & Controls (`app/band/components/SetlistSidebar.tsx`)**:
  - Replaced the dark musical-note emoji with a crisp vector **Microphone** icon badge + 1-line service/song-count subtitle.
  - Replaced the cluttered idle Ultimate Guitar banner and `SORT:` label with a clean icon-prefixed search input (with inline clear `×`), contextual Ultimate Guitar shortcut while typing, a modern segmented sort bar, and clean vector-icon footer actions.

## [v2.93.1] — 2026-11-26
### Fixed
- **Auto-Clear Setlist Search After Adding Song (`app/band/components/SetlistSidebar.tsx`)**:
  - Tapping **`+ Add`** on a cross-library search match inside an active setlist now immediately clears the search input so the full setlist (including the newly added song) is visible right away.

## [v2.93.0] — 2026-11-26
### Changed / Removed
- **Setlist-Level Key Persistence & Removal of Worship Leader Key Lock (`app/band/hooks/useSetlist.ts`, `app/band/page.tsx`, `app/band/components/StageTopBar.tsx`, `app/band/components/SongSheet.tsx`, `app/band/components/modals/KeyPickerModal.tsx`)**:
  - Changing a song's key inside any setlist (via `−`/`+` or `KeyPickerModal`) now saves directly to that setlist (`updateSetlistSongKey` with 250ms debounced persistence to `/api/worship/setlists`), so each setlist independently remembers its own key for the same song without affecting other setlists or the master library.
  - Audited and removed the legacy Worship Leader key lock / temporary session key override framework (`WL: X ↺` badge in `StageTopBar`, `(WL: X)` suffix in `SongSheet`, `Save as Official Worship Leader Key for Setlist` button in `KeyPickerModal`, `officialWorshipLeaderKey`, `isKeySessionOverridden`, `handleUnifiedRevertKey`, `handleSaveAsMdKey`, `activeSongMdDefaults`, `isCurrentSongSessionOverridden`, `revertToMdDefault`, `setSongSessionKey`).

## [v2.92.0] — 2026-11-26
### Added
- **Smart Cross-Library Search Inside Setlists (`app/band/components/SetlistSidebar.tsx`)**:
  - Searching inside an active setlist now also searches the full Songbook Library and lists matching database songs under **In Songbook (N)** with a 1-tap **`+ Add`** button to add them straight to the current setlist without creating duplicates.
  - Pressing Enter / mobile Search key only opens Ultimate Guitar when no match exists in either the active setlist or the Songbook Library.
- **Multi-Setlist Toggle Picker (`app/band/components/SetlistSidebar.tsx`)**:
  - Upgraded the **`+ Set`** popover in **All Songs** view into a multi-select toggle list showing `✓ Added` / `+ Add` per setlist and staying open until **`Done`** is tapped, so any song can be added to multiple setlists in seconds.
- **Duplicate Song Detection in Ultimate Guitar Search (`app/band/components/modals/SongScraperModal.tsx`, `app/band/page.tsx`)**:
  - Added an **Already in Songbook** banner above online search results whenever the searched song already exists in the church database, with 1-tap **`+ Add`** (to the active setlist) and **`Open`** buttons to prevent duplicate imports.

## [v2.91.7] — 2026-11-25
### Fixed
- **iOS Safari Top Header Clipped Under Dynamic Island (`app/band/layout.tsx`, `app/band/page.tsx`, `app/band/components/StageTopBar.tsx`)**:
  - Replaced `minHeight: '100vh'` in `app/band/layout.tsx` (which exceeds iOS Safari's visible `100dvh` and allowed the outer document to scroll Row 1 of `StageTopBar` underneath the iPhone status bar / Dynamic Island) with a locked `position: fixed; inset: 0; height: 100dvh` app shell and `flexShrink: 0` on `StageTopBar`.
- **Song Sections Rail Touch-Dragging on iPhone Safari, iPhone Chrome, & Tablets (`app/band/components/SongSheet.tsx`)**:
  - Switched `<nav data-testid="section-jump-dock">` from `display: flex` to `display: block` (`overflowY: auto`, `overflowX: hidden`) to eliminate the iOS WebKit fixed flex-column scroll bug, and added a dedicated native touch-drag + inertia glide handler so dragging anywhere on the section pills scrolls smoothly 1:1 on phones and tablets while preserving crisp taps to jump to a section.
- **iPhone AutoScrollBar Slider Overflow (`app/band/components/AutoScrollBar.tsx`)**:
  - Replaced `width: '100%'` on `<input type="range">` with `flex: '1 1 0px'; width: 0; minWidth: '24px'` so WebKit's intrinsic range input width no longer pushes `+` and `3x` on top of the `×` close button on narrow iPhone viewports.

## [v2.91.6] — 2026-11-25
### Fixed
- **Draggable Song Sections Rail & Mobile AutoScrollBar Overlap (`app/band/components/SongSheet.tsx`, `app/band/components/AutoScrollBar.tsx`)**:
  - Enabled `pointerEvents: 'auto'`, `touchAction: 'pan-y'`, and `overscrollBehaviorY: 'contain'` on the far-right Song Sections rail so users can smoothly drag/scroll it up and down to view off-screen sections on long songs.
  - Tuned `AutoScrollBar` responsive `clamp()` sizing so `+`, `1x`, and `×` never overlap on narrow mobile screens (down to `360px` wide) while remaining large and fluid on tablets and laptops.

## [v2.91.5] — 2026-11-25
### Fixed
- **MacBook 2-Finger Trackpad Swipe Listener Attachment (`app/band/components/SongSheet.tsx`)**:
  - Fixed empty `[]` dependency array on the native `wheel` / `touchmove` effect where `containerRef.current` was `null` during initial loading (`song === null`), preventing the 2-finger swipe listener from ever attaching once the song rendered.
  - Added `[hasSong]` dependency and tuned horizontal threshold (`55px`) for effortless MacBook trackpad swiping.

## [v2.91.4] — 2026-11-25
### Added
- **MacBook 2-Finger Trackpad Horizontal Swipe for Next/Prev Song (`app/band/components/SongSheet.tsx`)**:
  - Added a non-passive `wheel` horizontal gesture detector on `#sheetWrapper` matching the existing iOS/Android/iPad touch swipe behavior: 2-finger swipe left moves to the next song, 2-finger swipe right moves to the previous song.
  - Prevents accidental Chrome/Safari browser Back/Forward navigation on horizontal swipes and applies a `750ms` momentum cooldown so macOS trackpad inertia moves strictly 1 song per gesture without ever interfering with vertical lyrics scrolling.

## [v2.91.3] — 2026-11-25
### Fixed
- **Transpose Intro / Instrumental Lines Containing Repeat Markers (`x2`, `(2x)`, `|`, `N.C.`) (`app/band/lib/musicTheory.ts`)**:
  - Updated `isPureChordLineWords()` in `parseAndTransposeSheetLines()` to recognize repeat cues (`x2`, `2x`, `(2x)`, `(x4)`), barlines/separators, wrapped chords (`(G)`, `|G`), and `N.C.` markers so intro/interlude lines like `G  G  C  C  x2` transpose cleanly in both Tab Preview and live stage transposition (`Bb  Bb  Eb  Eb  x2`) instead of staying stuck in the original key.

## [v2.91.2] — 2026-11-25
### Fixed
- **Live Chord Transposition in Tab Preview Modal (`app/band/components/modals/SongScraperModal.tsx`)**:
  - Detected the tab's actual written chord key via `detectRootKeyFromChords()` before falling back to Ultimate Guitar's concert-key metadata (fixing Capo tabs like "More Like Jesus" where UG reports `Key: Bb` while written chords are in `G`, previously causing `0` semitone diff and leaving preview chords untransposed).
  - Normalized enharmonic flat keys (`Bb → A#`, `Eb → D#`, etc.) to match the `Import in Key` dropdown options, enabled proper flat chord spelling (`Bb`, `Eb`, `Ab`, `Db`) when transposing into flat keys, and reset `capo` to `0` when importing transposed concert-key chords.

## [v2.91.1] — 2026-11-25
### Added
- **Press Enter / Mobile Search to Auto-Search Ultimate Guitar (`app/band/components/SetlistSidebar.tsx`)**:
  - Wrapped the Songbook Library search input in a `<form>` with `type="search"` and `enterKeyHint="search"` so pressing Enter on laptop or Search/Go on iOS/Android keyboards when no local song matches automatically closes the sidebar, opens `SongScraperModal`, and searches Ultimate Guitar for the typed query.

## [v2.91.0] — 2026-11-25
### Added / Changed / Performance
- **Band Stage Performance & UI Polish Overhaul (`app/api/worship/route.ts`, `app/api/worship/setlists/route.ts`, `app/band/hooks/useSetlist.ts`, `app/band/page.tsx`, `app/band/components/SongSheet.tsx`, `app/band/components/StageTopBar.tsx`, `app/band/components/NavigationDock.tsx`, `app/band/layout.tsx`)**:
  - **In-Memory Cache + `ETag` / `304 Not Modified`**: Added in-memory caching with automatic invalidation on `POST`/`DELETE` to `/api/worship` and `/api/worship/setlists` plus `If-None-Match` in `useSetlist.ts` so unchanged background sync polls transfer 0 bytes in `<10ms`.
  - **Lazy-Loaded Modals & 1-Tap Auto-Scroll Reopen Pill**: Converted all 13 `/band` modals to `next/dynamic` lazy imports mounted only when opened, and added a minimal bottom-center `Auto-Scroll` reopen pill whenever `AutoScrollBar` is dismissed via `✕`.
  - **Memoized SongSheet Lyrics**: Memoized the rendered chord/lyric token tree on `[parsedLines, fontSizePx, isLyricsOnly]` so scrolling and section-rail highlights never re-parse or re-diff the lyrics DOM.
  - **StageTopBar Spacing, Proper Hamburger, Official HGF Favicon & Anti-Vibe Polish**: Replaced the ugly `🎼` emoji and `/band` favicon with the official HGF Connect app icon (`/HGF-icon-v1.0.png`), upgraded the menu button to a crisp 3-bar SVG hamburger, enlarged Row 1 controls to `40px` with `12px` separation between Burger/Logo and App/Profile to prevent accidental mis-taps, and replaced legacy emojis and purple accents across `StageTopBar`, `SongSheet`, and `NavigationDock` with brand teal (`#4EB1CB`) and crisp SVGs.

## [v2.90.4] — 2026-11-25
### Fixed / Performance
- **Eliminated Chrome GPU Memory Leak & Band Stage CPU/Network Storms (`app/band/components/DrawingCanvas.tsx`, `app/band/hooks/useMetronome.ts`, `app/band/hooks/useSetlist.ts`, `app/band/page.tsx`)**:
  - **Fixed 33 GB GPU Texture Leak (`DrawingCanvas.tsx`)**: Replaced `wrapper.scrollHeight` measurement (which caused an infinite 60fps `ResizeObserver` growth feedback loop when `<canvas>` sat inside `scrollBodyRef`) with in-flow `parentElement.clientWidth` / `offsetHeight` + strict bitmap caps (`4096×8192`), removed the `subtree: true` `MutationObserver`, coalesced resize updates via `requestAnimationFrame`, and skipped mounting/allocating the `<canvas>` completely when Draw mode is off and there are zero strokes (0 bytes VRAM idle).
  - **Stopped 144–240 Full-Page Re-Renders/Min (`useMetronome.ts`)**: Stopped auto-starting `MetronomeEngine` on mount when metronome audio is muted; engine and React beat pulse now run only when metronome audio is actively toggled on.
  - **Eliminated 460 KB/4s Main-Thread Poll Stalls (`useSetlist.ts`)**: Increased background song/setlist poll from `4s` to `30s` (+ instant refresh on tab focus/online), added an in-flight guard, and replaced double-`JSON.stringify()` of ~920 KB with O(n) lightweight fingerprinting.
  - **Reduced Idle Request Storm by 84% (`app/band/page.tsx`)**: Converted `pollSync` (`600ms`) and `pollLiveDrawings` (`400ms`) to adaptive `setTimeout` chains (`800ms`/`700ms` active, `2500ms`/`3000ms` idle) with in-flight guards and `document.hidden` pauses.

## [v2.90.3] — 2026-11-25
### Changed
- **Top-Aligned Stage Tools Dock, Open-by-Default Auto-Scroll Bar & Cleaner Right Rail (`app/band/components/NavigationDock.tsx`, `app/band/components/SongSheet.tsx`, `app/band/page.tsx`)**:
  - Moved `NavigationDock` (Pad, BPM, Chords, Font Size) from bottom-anchored to top-aligned (`top: 114px`) alongside the far-right section rail with clean breathing room below `StageTopBar`.
  - Enabled the bottom fluid `AutoScrollBar` open by default (`showAutoScrollBar = true`) and removed the redundant yellow Play/Pause FAB above `INT` on the section rail.

## [v2.90.2] — 2026-11-25
### Changed
- **Persistent Auto-Scroll Play Button Above Section Rail (`app/band/components/SongSheet.tsx`, `app/band/components/NavigationDock.tsx`)**:
  - Moved the yellow Auto-Scroll Play/Pause FAB out of `NavigationDock` and pinned it persistently at the top of the far-right rail (directly above `INT` / section shortcuts) in both standard and Focus modes, remaining fixed above the scrollable section list even on long songs or songs with no section headers.

## [v2.90.1] — 2026-11-25
### Fixed
- **Active Section Rail Auto-Detection After Clicking Shortcut (`app/band/components/SongSheet.tsx`)**:
  - Fixed the bug where clicking any section shortcut (`V1`, `PC1`, `INST`, etc.) locked `activeSectionId` permanently and prevented subsequent manual or auto-scroll from updating the highlighted/glowing pill.
  - Added `data-section-id` attributes to section headers, computed true section offsets via `getBoundingClientRect()` relative to `#sheetWrapper` (accounting for the song header & leader space), and synced both `activeSectionId` and `activeSectionName` via `syncActiveSectionAtScroll()` with a brief 700ms post-jump lock so tapping a shortcut glows immediately and scroll tracking seamlessly resumes right after.

## [v2.90.0] — 2026-11-25
### Changed / Fixed
- **Band Stage Toolbar Hierarchy, Compact Far-Right Section Rail & Pro GPU Auto-Scroll Engine (`app/band/components/StageTopBar.tsx`, `app/band/components/NavigationDock.tsx`, `app/band/components/AutoScrollBar.tsx`, `app/band/components/SongSheet.tsx`, `app/band/page.tsx`)**:
  - **Toolbar & Settings Gear Toggle (`StageTopBar.tsx`, `page.tsx`)**: Moved `Pad` directly next to `Edit` and added a crisp SVG Settings gear toggle right next to `Pad` to show/hide the stage tools dock (`NavigationDock`), which is now hidden by default.
  - **Prominent Far-Right Section Rail & Secondary Tools Dock (`SongSheet.tsx`, `NavigationDock.tsx`, `AutoScrollBar.tsx`)**: Abbreviated section shortcut labels (`INT`, `V1`, `PC1`, `C2`, `INST`, `BR`, `CODA`, etc.) into compact `40×48px` pills anchored permanently to the far right (`right: 10px`) with tighter sheet right padding so lyrics never break awkwardly; removed the Next/Prev song stepper (`▲ 25/87 ▼`) from `NavigationDock`; positioned `NavigationDock` in the secondary column (`right: 68px`) when toggled open; and expanded `AutoScrollBar` to full liquid width across both modes.
  - **Fixed 1x–4x Slow Auto-Scroll Jitter & Freezes (`SongSheet.tsx`)**: Replaced per-frame `scrollTop` + `translate3d` hybrid writes (which caused 1-frame compositor desync at every pixel boundary) with a pure GPU-composited `translate3d(0, -offset, 0)` virtual scroll engine during playback that atomically commits back to native `scrollTop` on touch, wheel, section jump, or pause; cached `maxScroll` and section header offsets via `ResizeObserver` to eliminate forced layout reflows inside `requestAnimationFrame`; added `onTouchCancel` + 5s touch watchdog to prevent stuck `isUserInteractingRef` freezes on mobile WebViews; and recalibrated `1x`–`4x` speeds (`4.0`–`13.0 px/s`) for silky-smooth slow worship ballads.

## [v2.89.0] — 2026-11-25
### Changed / Improved
- **Band Stage Auto-Scroll Bar, Focus Mode & Right-Side Section Rail (`app/band/components/AutoScrollBar.tsx`, `app/band/page.tsx`, `app/band/components/SongSheet.tsx`)**:
  - **Fluid Full-Width Auto-Scroll Bar**: Expanded `AutoScrollBar` into a liquid full-width bar (up to `960px` centered, respecting safe-area insets and clearing `NavigationDock` in standard mode) with larger `48px` play/pause, `−`/`+`, and close touch targets, fluid flex slider, generous `clamp(12px, 2.2vw, 24px)` button separation to prevent accidental mis-taps on stage, and crisp SVG icons.
  - **Focus Mode (`isImmersionMode`) Cleanup**: Removed the floating top-right `Show Tools` button (double-tap toggles Focus Mode on/off) and kept the `AutoScrollBar` floating at the bottom in Focus Mode so speed/play controls remain accessible without exiting Focus Mode.
  - **Right-Side Vertical Section Shortcut Rail**: Moved the section quick-jump shortcuts (Intro, Verse, Pre-Chorus, Chorus, Bridge, etc.) from the bottom overlay into a clean vertical rail along the right margin in both standard and Focus modes, with `44px` tall touch buttons, `10px` spacing, calm translucent styling (replacing purple Chorus pills with brand teal `#4EB1CB`), and reserved right/bottom sheet padding so lyrics are never covered.

## [v2.88.0] — 2026-11-20
### Added / Changed / Fixed
- **Full Prayer Request Details & Cross-Platform Text + Voice Prayer Overhaul (`v2.88.0`, `mobile/v1.10.0`)**:
  - **Removed Prayer Text Truncation (`components/prayer/PrayCommitModal.tsx`, `mobile/app/(tabs)/prayer.tsx`)**: Replaced the 150-character web slice and 4-line mobile truncation in the "Lift Up in Prayer" modal with the complete prayer request text (preserving line breaks) inside a scrollable container so intercessors can read every detail while praying.
  - **Web Cross-Browser Voice Recording & Error Handling (`components/prayer/PrayCommitModal.tsx`, `app/api/prayer/upload-audio/route.ts`, `app/api/prayer/[id]/pray/route.ts`)**:
    - Added runtime `MediaRecorder.isTypeSupported` MIME detection (`audio/mp4`, `audio/webm;codecs=opus`, `audio/ogg`, fallback) to fix `NotSupportedError` crashes on iOS Safari and macOS Safari, plus proper microphone stream, timer, and `URL.revokeObjectURL` cleanup on modal close/unmount.
    - Checked `res.ok` on both `/api/prayer/upload-audio` and `/api/prayer/[id]/pray` so failed audio uploads or `403`/`500` responses never silently drop audio or fake success; replaced native `alert()` calls with an inline error banner, added `500`-char counter, added `createNotification()` for web prayer responses, and replaced banned purple/emoji button styling with brand teal (`#4EB1CB`) and crisp SVG icons.
    - Upgraded `/api/prayer/upload-audio` to accept both Web NextAuth sessions and Mobile Bearer JWTs with strict MIME/extension whitelisting (`webm`, `mp4`, `m4a`, `ogg`, `aac`, `wav`, `mp3`) and empty-file rejection.
  - **Native iOS & Android Voice Prayer Recording, Playback & Bug Fixes (`mobile/app/(tabs)/prayer.tsx`, `mobile/components/ui/VoicePrayerPlayer.tsx`, `mobile/app.json`, `mobile/package.json`, `app/api/mobile/prayer/route.ts`)**:
    - Installed `expo-audio`, configured `NSMicrophoneUsageDescription` (iOS) and `RECORD_AUDIO` (Android, removing it from `blockedPermissions`), and built `<VoicePrayerPlayer />` + 60s voice recorder with preview/remove inside the mobile Pray Commit modal and audio playback on inline & detail prayer responses.
    - Upgraded `/api/mobile/prayer` (`action: "pray"`) to accept/validate `audioUrl`, block self-praying (`403`), enforce the 500-char limit, evaluate Prayer Warrior badges, and return nested `author` alongside flat author fields.
    - Fixed the `"Church Member"` responder name/avatar bug in mobile inline and detail threads, added error handling (`AlertPromptModal` + inline modal error banner) to `handleInlinePrayerReply` and `handlePrayCommit`, and fixed Android keyboard avoidance (`behavior="height"` + inner `ScrollView`).

## [v2.87.1] — 2026-11-19
### Fixed / Added
- **Alphanumeric Sub-Sequence Sorting (`2a`, `2b. title`, `2-1`, `2.1`) for Hybrid Presentation ZIPs (`lib/presentationProcessor.ts`, `app/api/events/[id]/presentation/download/route.ts`)**:
  - Fixed `parseSequenceKey()` and `compareSequenceEntries()` where sub-letter filenames like `2a.jpg` and `2b. when you mad but a Christian.mp4` had no space between the digit and attached letter, causing `seqNum` to parse as `null` and sorting them to the very end of the deck.
  - Added structured tuple sorting (`seqNum`, `subNum`, `subAlpha`, `cleanLabel`) supporting attached sub-letters (`2a.jpg`, `2b. title.mp4`, `10a.mp4`), separated sub-letters (`2.a`, `2-b`), integer sub-numbers (`2-1`, `2.2`, `2.10`), and untouched base numbers (`2.jpg` + `2a.mp4` or `2.jpg` + `2.mp4`) without requiring creators to renumber the rest of their Canva slides, while preserving English ordinals (`1st`, `2nd`, `3rd`, `4th`).
  - Changed `/api/events/[id]/presentation/download` `Cache-Control` header from `public, max-age=86400` to `private, no-cache` so updated presentation packages are always served fresh.
  - Backfilled Event `#115` (*"Gratitude That Worships"* — `Gratitude Through Worship with vid.zip`) in production MySQL and rebuilt its ProPresenter 7 `.zip` (`01 - Slide 01.jpg`, `02 - Slide 02.jpg`, `03 - when you mad but a Christian.mp4`, `04 - Slide 04.jpg` ... `38 - Slide 38.jpg`) in place with zero re-upload needed.

## [v2.87.0] — 2026-11-18
### Added / Changed / Fixed
- **Hybrid Sequential Canva JPG/PNG + Video MP4/MOV ZIP Support (`lib/presentationProcessor.ts`)**:
  - Added unified media sequence discovery and numerical key parsing (`parseSequenceKey` + `compareSequenceEntries`) so creators can unzip a Canva slideshow, insert videos anywhere in between (`01 slide.jpg`, `02 video.mp4`, ..., `10 video.mp4`, `11 slide.jpg`), re-zip, and upload.
  - Preserves exact numerical order across mixed zero-padding, prefixed labels (`Slide 3.jpg`, `Video 2.mp4`), parenthesized suffixes (`Deck (10).jpg`), and nested folders while ignoring `__MACOSX`, `._*`, `.DS_Store`, and `Thumbs.db`.
  - Generates 1920x1080 JPEG poster thumbnails for standalone videos via `ffmpeg` (installed on production server) with an automatic Sharp 16:9 SVG cinema poster fallback so Web & Mobile carousels preview and play inline videos at their exact sequence slots.
  - Packages the downloadable ProPresenter 7 `.zip` in strict `01..N` filename and central-directory entry order (`01 - slide.jpg`, `02 - video.mp4`, ..., `10 - video.mp4`, `11 - slide.jpg`) using zero-CPU store mode (`zip -n`) for pre-compressed media, without duplicating raw uploaded `.zip` files or adding unwanted still slides for standalone videos.
- **Presentation Pipeline & Font Engine Audit Fixes (`scripts/ensure_presentation_fonts.py`, `app/api/events/presentation/upload/route.ts`, `app/api/mobile/events/route.ts`, `components/AddEventModal.tsx`, `app/admin/events/AdminEventsClient.tsx`, `app/admin/multimedia/MultimediaDashboardClient.tsx`)**:
  - Fixed `pdffonts` fixed-width column parsing for multi-word font names and `CID TrueType` types, added embedded `ppt/fonts/` SFNT binary extraction, expanded Google Fonts downloads to include full weights + italics, added proprietary-to-Google twin mappings (`Century Gothic` -> `Jost`, `Segoe UI` -> `Open Sans`, `Helvetica Neue` -> `Arimo`, `Garamond` -> `EB Garamond`, etc.), and auto-provisioned `/etc/fonts/conf.d/99-hgf-presentation-aliases.conf` so `Calibri Light` and proprietary families map cleanly instead of falling back to `DejaVu Sans`.
  - Replaced shell string interpolation with `execFileAsync` across `unzip`, `ffmpeg`, `python3`, `soffice`, `pdftoppm`, and `zip` to eliminate shell-escaping failures on filenames containing quotes, `$`, `&`, or parentheses.
  - Switched `/api/events/presentation/upload` from double-buffered `arrayBuffer()` to `stream/promises` `pipeline()` disk streaming with `Cache-Control: no-store` and 2-hour completed-job TTL pruning to protect low-RAM server memory.
  - Fixed `/api/mobile/events` `SlideItem` object serialization bug (`s.startsWith is not a function`) and double `/uploads/presentations/` URL prefixing, and locked the Admin Events submit button while slide packaging is in progress.

## [v2.86.0] — 2026-11-18
### Added / Changed / Fixed
- **Canva Slideshow ZIP Upload Support (`lib/presentationProcessor.ts`, `app/api/events/presentation/upload/route.ts`, `components/AddEventModal.tsx`, `app/admin/events/AdminEventsClient.tsx`)**:
  - Allowed uploading `.zip` files containing exported Canva slideshow images (`.jpg`, `.jpeg`, `.png`, `.webp`) in addition to `.pdf` and `.pptx`.
  - Added recursive image discovery with natural numerical sorting (e.g. `1.jpg`, `2.jpg` ... `10.jpg` or `Slide 1`, `Slide 2`), bypassing LibreOffice entirely for 100% pixel-perfect fonts, layouts, shadows, and design fidelity from Canva.
  - Automatically runs Tesseract OCR and OpenAI AI sermon commentary generation on the Canva slides, generates a 16:9 companion PPTX deck, and packages a ProPresenter 7 ZIP package with individual slides, extracted media videos, and the original Canva archive.
- **Dynamic PPTX/PDF Presentation Font Acquisition & Caching Engine (`scripts/ensure_presentation_fonts.py`, `lib/presentationProcessor.ts`)**:
  - Solved headless Linux LibreOffice font substitution and text overflow issues where missing Windows/designer fonts caused slide text boxes to misalign and collide.
  - Implemented dynamic typography inspection that scans PPTX XML (`<a:latin typeface="...">`, `<p:font name="...">`) and PDF non-embedded fonts before LibreOffice renders.
  - Automatically queries Google Fonts and community font repositories to download missing TrueType (`.ttf`) fonts directly into `/usr/local/share/fonts/hgf_fonts/` or the local font cache, refreshing `fc-cache -f` on the fly.
  - Pre-installed metric-compatible Microsoft fonts (`fonts-crosextra-carlito` for Calibri, `fonts-crosextra-caladea` for Cambria) and official TrueType files for `Aptos` and `Aptos Display` on the production server.
  - Configured LibreOffice with isolated profile directories (`-env:UserInstallation=file://${loProfileDir}`) to prevent profile lock collisions and stale font cache reuse.
- **Strict Anti-Vibe-Coding Compliance**:
  - Removed emoji decorations on action buttons in event creation modals and simplified drop zone helper text.

## [v2.85.2] — 2026-11-10
### Changed
- **Quiz schedule: Wednesday and Saturday swapped (`lib/quiz-helpers.ts`, `components/quiz/QuizPlayer.tsx`, `mobile/app/church.tsx`, `app/(app)/quiz/admin/page.tsx`, `scripts/swap-day3-day6.sql`, `mobile/v1.9.2`)**: Wednesday and Sunday both had writing-style answers. Day 3 (Wed) is now Balloon Pop (`MULTIPLE_CHOICE`) and Day 6 (Sat) is the writing question (`SHORT_ANSWER`). Updated the AI generator prompt, day labels, and swapped Day 3/Day 6 questions plus their feed post "Day N" text for all 6 existing quizzes in production MySQL.

## [v2.85.1] — 2026-11-10
### Changed
- **Tree of Wisdom: removed the "Branch X of 7" progress pill (`components/quiz/TreeOfWisdomStage.tsx`, `mobile/components/ui/NativeTreeOfWisdom.tsx`, `mobile/v1.9.1`)**: it read as 7 questions per day. Each day stays at exactly 1 question; the 7-day schedule is unchanged.
- **Mobile Tree of Wisdom now matches the web stage (`mobile/components/ui/NativeTreeOfWisdom.tsx`)**: removed the "V" spotlight cones; added orbiting/rising glowing light motes, soft radial canopy glow, teal-to-gold gradient branches, and hexagonal question chamber + A/B/C/D answer pods (replacing rounded pills).

## [v2.85.0] — 2026-11-10
### Added / Changed / Fixed
- **Quiz for Christ Reconstructed Gaming Strategy — 3D "Tree of Wisdom" Spotlight Stage (`TREE_OF_LIFE`, `v2.85.0`, `mobile/v1.9.0`)**:
  - **Data-Driven Game Replacement (`prisma/schema.prisma`, `lib/quiz-helpers.ts`, `scripts/migrate-tree-of-life.sql`)**:
    - Audited production `quiz_submissions` history across all 6 published/completed sermon quizzes: `SCRIPTURE_ORDERING` (Day 4) had a **100.0% failure rate** (`0/4` passed) and `FILL_IN_BLANKS` (Day 2) had a **50.0% failure rate** (`5/10` passed due to exact string matching on valid synonyms), accounting for 81.8% of all wrong answers in church history.
    - Retained `MULTIPLE_CHOICE` (**Balloon Pop**) on Days 1 & 6, and replaced **both Day 2 (Tuesday)** and **Day 4 (Thursday)** with the new **`TREE_OF_LIFE` ("Tree of Wisdom")** 4-option spotlight stage multiple-choice game across AI generation prompts (`generateQuiz`) and migrated all 12 existing Day 2 & Day 4 questions across Quizzes 1, 2, 3, 4, 6, and 7 in production MySQL via `mysql` CLI.
  - **3D JS Tree & Sanctuary Spotlight Stage (`components/quiz/TreeOfWisdomStage.tsx`, `mobile/components/ui/NativeTreeOfWisdom.tsx`, `components/quiz/QuizPlayer.tsx`, `mobile/app/church.tsx`)**:
    - Built a 3D perspective-projected rotating **Tree of Wisdom** (HTML5 `<canvas>` 3D branch/canopy/mote engine on Web with `@media (prefers-reduced-motion: reduce)` support + `sibling-index()` staggered pod entrance; `react-native-svg` 3D-projected rotating tree on iOS & Android) paired with converging sanctuary spotlight beams, a 7-branch wisdom ascent indicator, chamfered hexagonal question chamber, and 4 diamond-labeled (`◆ A / B / C / D`) spotlight pods with golden lock-in suspense—with zero money, millionaire, or lifeline wording and zero purple colors.
- **Complete 1:1 Quiz for Christ Parity on iOS & Android (`mobile/app/church.tsx`, `mobile/components/ui/NativeQuizMedia.tsx`, `mobile/app/(tabs)/index.tsx`, `mobile/components/admin/AdminSubPages.tsx`, `app/api/mobile/church/route.ts`, `app/api/mobile/admin/route.ts`)**:
  - **Inline YouTube Sermon Replay & Slide Media (`NativeYoutubePlayer`, `NativeSlideVideoPlayer`)**:
    - Installed `react-native-webview` (`14.0.1`) and wired `Livestream Replay` | `Sermon Slides` segmented tabs on Mobile Quiz so every sermon's `youtubeVideoId` plays inline with fullscreen expand and external navigation blocking, alongside inline `.mp4` slide video playback (`currentSlide.video`), scrollable slide thumbnail strips, fullscreen slide lightbox, and authenticated `.zip`/`.pptx`/`.pdf` downloads (`/api/events/[id]/presentation/download?token=...`).
  - **Weekly Progress, Prizes, T-Shirt Claiming, Catch-Up Gating & Dual Leaderboards**:
    - Added the active `7-Day Catch-Up Window` countdown banner, Pre-Flight Catch-Up Briefing modal, Single-Active-Quiz `409` conflict gating (`"One Quiz at a Time"` modal), `Weekly Progress & Points` bar, `This Week's Prizes` showcase, **Perfect Score (7/7) T-Shirt Size (`XS`–`XXL`) Claim form** + `Claimed` / `Distributed` cards, `KeyboardAvoidingView` + `NativeConfetti` in `QuizPlayer`, **Weekly Top Performers** + **All-Time Standings** dual leaderboards with member avatars, dynamic Feed `HeroCarousel` states, `QUIZ_ANNOUNCEMENT` inline YouTube feed playback, day-specific `QUIZ_DAILY` deep-links, and `QUIZ_REWARD` feed CTAs.
    - Fixed Web catch-up bug in `app/api/quiz/question/route.ts` and `app/(app)/quiz/page.tsx` (`!quizStatus?.isCatchup`), and switched 7/7 reward notifications to `createNotification()` so Expo Push banners fire on iOS & Android.
  - **Complete Mobile Pastor/Admin Quiz Suite (`QuizAdminView`)**:
    - Upgraded `/admin` → `Quiz for Christ` with Sunday Event linking, `Live Week` vs `Catch-Up Archive` mode detection, `Fetch CC` YouTube transcript extraction, `Generate 7-Day Quiz` → inline **Preview & Edit** → `Save Draft` / `Publish Live Quiz Week` / `Save to Catch-Up Archive` (+ Bell notify toggle), prize image upload + upsert, interactive **Participant Analytics & 7-Day Funnel Modal** with **1-Tap In-App Bell Drip Nudges**, **Rewards Claims & Mark Distributed Modal**, and **Backfill Posts**.
- **Mobile iOS & Android Project Health Fixes (`mobile/eas.json`, `mobile/app.json`, `mobile/`)**:
  - Fixed `mobile/eas.json` production `EXPO_PUBLIC_API_URL` (`https://connect.houseofgrace.ph/api/mobile`), synced `mobile/app.json` + `mobile/package.json` to `v1.9.0` (build `2`), and resolved all 13 TypeScript compilation errors including the undefined `cCount` ReferenceError on Member Profile Wall.

## [v2.84.1] — 2026-11-10
### Added / Changed / Fixed
- **Expo Router SDK 58 Focus Detection Fix (`mobile/v1.8.1`, `v2.84.1`)**:
  - Replaced `@react-navigation/native` `useIsFocused` with `expo-router` `usePathname` across `mobile/app/(tabs)/index.tsx`, `mobile/app/church.tsx`, and `mobile/app/(tabs)/prayer.tsx` to avoid duplicate React Navigation context resolution in Expo Go SDK 58.

## [v2.84.0] — 2026-11-10
### Added / Changed / Fixed
- **Bidirectional Real-Time Live Sync & Auto-Visible Inline Comment Previews Across Mobile (iOS/Android) & Web (`mobile/v1.8.0`, `v2.84.0`)**:
  - **Ultra-Lightweight Live Sync Pulse Endpoint (`app/api/mobile/feed/sync/route.ts`)**:
    - Built a single-query indexed pulse endpoint (`GET /api/mobile/feed/sync?postIds=...&latestId=...&memberId=...`) supporting both Mobile Bearer JWT and Web NextAuth sessions to stream live `commentCount`, `likeCount`, `myReaction`, `likes`, `latestComments`, deleted post IDs, and `newPostsCount` in `< 5ms` on the 1GB droplet without full-feed overhead.
  - **Auto-Visible Facebook/Instagram Latest Comment Previews (`mobile/components/ui/InlineCommentThread.tsx`, `mobile/app/(tabs)/index.tsx`, `mobile/app/church.tsx`, `components/feed/PostCard.tsx`, `app/api/mobile/feed/route.ts`, `app/api/mobile/church/route.ts`, `app/api/posts/route.ts`)**:
    - Exported `<InlineCommentPreview />` and enriched initial + synced post payloads with `latestComments` (pinned + top 2 latest comments and nested replies). Whenever anyone comments on Web, iOS, or Android, the comment count (`💬 1`) and the inline comment bubble (`[Avatar] Name: Comment`) appear automatically right inside the post card within ~3.5 seconds with zero manual refresh.
  - **Live Background Sync Across All Channels (`mobile/app/(tabs)/index.tsx`, `mobile/app/church.tsx`, `mobile/app/(tabs)/prayer.tsx`, `mobile/components/ui/InlineCommentThread.tsx`, `mobile/components/ui/TopHeader.tsx`, `app/(app)/feed/FeedClient.tsx`, `components/feed/CommentDrawer.tsx`)**:
    - Added 3.5s foreground-aware (`AppState === 'active'` / `document.visibilityState === 'visible'`) + screen-focus (`useIsFocused`) live sync across Community Feed, Member Profile Wall, open `<InlineCommentThread />` / `<CommentDrawer />` threads, Prayer Wall (`4.5s`), and Notification Bell badge (`4s`).

## [v2.83.2] — 2026-11-09
### Added / Changed / Fixed
- **Pull-to-Refresh Top-of-Page Lock & Android ScrollView Focus Jump Fix (`mobile/v1.7.2`, `v2.83.2`)**:
  - **Fixed Pull-to-Refresh Jumping to the Bottom of Member Profile & Feed (`mobile/app/church.tsx`, `mobile/app/(tabs)/index.tsx`, `mobile/app/(tabs)/prayer.tsx`)**:
    - Resolved the Android `ReactScrollView` `requestChildFocus` / `scrollToChild(mFocused)` bug where pulling down to refresh (`<RefreshControl />`) triggered a layout pass that snapped the scroll position to a mounted or previously focused inline `<TextInput>` on a post at the bottom of the page.
    - Added `Keyboard.dismiss()` on `onScrollBeginDrag` and inside `onRefresh`, collapsed open inline comment/reaction drawers on refresh, wired `fetchMemberProfileData(true)` so pulling to refresh on Member Profile actually reloads the member's profile and page 1 newest Wall posts, and pinned scroll position to the top (`y: 0` / `offset: 0`) via `memberScrollRef`, `dirListRef`, `feedListRef`, and `prayerListRef`.
    - Added fallback `targetMemberId` resolution to `user?.id` when navigating to `/church?tab=member` without an explicit `id` param.

## [v2.83.1] — 2026-11-09
### Added / Changed / Fixed
- **Zero Bottom-Up Sliders — Modern Inline Reactions Panel, Curved Thread Connectors & Pill Action Bar (`mobile/v1.7.1`, `v2.83.1`)**:
  - **Inline Expandable Reactions Panel (`mobile/components/ui/InlineCommentThread.tsx`, `mobile/app/church.tsx`, `mobile/app/(tabs)/index.tsx`, `components/feed/PostCard.tsx`)**:
    - Eliminated the bottom-up slide modal (`animationType="slide"` / `justifyContent: 'flex-end'`) for `"People who reacted"` across Member Profile Wall, Community Feed, and Web `PostCard.tsx`.
    - Tapping `[❤️ 🙏 1]` now smoothly unfolds an **Inline Reactions Card** right inside the post card with segmented filter pills (`All 1`, `❤️ 1`, `🙏`, `🤗`), a close button (`✕`), and clickable reactor chips (`[Avatar + mini reaction badge] Full Name ›`) that navigate directly to the reactor's profile.
  - **Upgraded 2026 Facebook/Instagram Inline Comment Thread & Pill Action Bar (`mobile/components/ui/InlineCommentThread.tsx`, `mobile/app/church.tsx`, `mobile/app/(tabs)/index.tsx`)**:
    - Removed the outdated `"No comments yet. Share an encouraging word!"` empty block and boxy grey button highlight; added 1-tap quick encouragement chips (`Amen! 🙏`, `Praise God! 🙌`, `Praying for you ❤️`, `God bless! ✨`), a sleek `#F0F2F5` pill composer with paper-plane send icon (`FontAwesome name="paper-plane"`), floating corner reaction badges (`❤️ 1`) on comment bubbles, and curved vertical/elbow thread connector lines (`╰──`) linking parent comments to nested replies and the inline reply box.
    - Upgraded the 3-Button Post Action Bar (`Love` | `Comment` | `Share`) to modern rounded pills with `FontAwesome` vector icons (`heart-o`, `comment-o`, `share`).
  - **Eliminated All Remaining `animationType="slide"` Bottom-Up Drawers (`mobile/app/(tabs)/prayer.tsx`, `mobile/app/(tabs)/profile.tsx`, `mobile/app/(tabs)/stewardshop.tsx`, `mobile/app/(tabs)/events.tsx`, `mobile/app/admin.tsx`)**:
    - Replaced all remaining `animationType="slide"` and bottom-anchored `justifyContent: 'flex-end'` sheets across the mobile app with `animationType="fade"` and centered floating modal cards (`justifyContent: 'center'`, `borderRadius: 22`).

## [v2.83.0] — 2026-11-09
### Added / Changed / Fixed
- **Inline Facebook/Instagram-Style Threaded Comments, Reactions Analytics Parity, Shimmer Skeleton Loaders & Balanced Member Hero UX (`mobile/v1.7.0`, `v2.83.0`)**:
  - **Inline Facebook/Instagram-Style Threaded Comments & Inline Reply Boxes (`mobile/components/ui/InlineCommentThread.tsx`, `mobile/app/(tabs)/index.tsx`, `mobile/app/church.tsx`, `mobile/app/(tabs)/prayer.tsx`, `components/feed/CommentDrawer.tsx`, `components/feed/PostCard.tsx`, `app/api/mobile/posts/[id]/comments/route.ts`)**:
    - Replaced the slide-up bottom sheet comment modal (`<Modal animationType="slide">`) with an **inline expandable Facebook/Instagram-style comment thread** (`<InlineCommentThread />`) directly inside every post card on Community Feed, Member Profile Wall, Prayer Wall, and Web `PostCard.tsx`.
    - Tapping `Reply` on any comment or nested reply opens an **inline reply box right underneath that specific comment thread** (`↩ Replying to [Name]` + `Cancel` + rounded input + `↑` Send button) instead of jumping to a bottom drawer.
    - Upgraded `GET/POST /api/mobile/posts/[id]/comments` to return top-level comments (`parentId: null`) with nested `replies`, `isPinned`, `likeCount`, and `isLiked`, and support `parentId`, `mentionedMemberIds`, `action: "like"`, `action: "pin" | "unpin"`, and `action: "delete"`.
  - **Community Feed Reactions Summary Row, Who-Reacted Analytics Modal & Line-by-Line Micro-Feature Parity (`mobile/app/(tabs)/index.tsx`, `mobile/app/(tabs)/profile.tsx`, `mobile/app/(tabs)/stewardshop.tsx`, `app/api/mobile/profile/route.ts`)**:
    - Replaced the static left-aligned `❤️ 🙏 {likeCount}` row on Community Feed (`mobile/app/(tabs)/index.tsx`) with dynamic right-aligned overlapping circular reaction badges (`❤️`, `🙏`, `🤗`) + `{likeCount}` that open the **Who-Reacted Analytics Modal** (`All`, `❤️`, `🙏`, `🤗` filter tabs + clickable reactor list with avatar, reaction badge, and full name navigating to `/church?tab=member&id=${r.memberId}`).
    - Synced `handleReact` optimistic `item.likes` updates, single-tap (`onPress` -> instant `HEART` toggle) vs long-press (`onLongPress` -> floating `❤️ 🙏 🤗` picker) gestures, `/p/${post.id}` OG share links, and `https://hgfapp.link/s/${slug}` StewardShop short share links.
    - Upgraded Edit Profile Modal (`mobile/app/(tabs)/profile.tsx`) to the 3-tab Web layout (`Personal`, `Bio & Verse`, `Security`) with 1.5s debounced live username availability check (`/api/members/check-username`), independent `"Update Username"` button, and independent `"Update Password"` button, backed by `PUT` and `PATCH` support in `app/api/mobile/profile/route.ts`.
  - **Cover Photo Rendering, `coverPhotoPositionY` Framing & Balanced Member Hero Card (`mobile/app/church.tsx`, `mobile/app/(tabs)/profile.tsx`, `app/(public)/member/[id]/ProfileClient.tsx`)**:
    - Fixed cover photo rendering on React Native Fabric (`0.84`) by replacing `StyleSheet.absoluteFillObject` inside `TouchableOpacity` with explicit `height` and `top` offsets derived from `coverPhotoPositionY`.
    - Re-balanced the Member Hero Card layout so `[📅 X months in HGF]` and `[🤲 N Ministries]` sit side-by-side (`flexDirection: 'row', flexWrap: 'wrap', gap: 6`) in the horizontal space above the favorite verse.
  - **Native Privacy Policy & Terms of Use Screens (`mobile/app/privacy.tsx`, `mobile/app/terms.tsx`, `mobile/app/_layout.tsx`)**:
    - Created dedicated native `/privacy` and `/terms` screens (matching `app/(public)/privacy/page.tsx` and `app/(public)/terms/page.tsx` with Republic Act No. 10173 Data Privacy Act of 2012 compliance) to fix the `Unmatched Route` error from the Me tab.
  - **Facebook-Style Sweeping Shimmer Skeletons, Top Navigation Progress Bar & Single-Member Fetch Speedup (`mobile/components/ui/SkeletonPulse.tsx`, `mobile/components/ui/TopHeader.tsx`, `mobile/app/church.tsx`)**:
    - Built 60fps native `LinearGradient` sweeping shimmer skeleton loaders (`SkeletonFeedLoading`, `SkeletonPrayerLoading`, `SkeletonStewardShopLoading`, `SkeletonEventsLoading`, `SkeletonDirectoryLoading`, `SkeletonProfileLoading`) and `<TopNavigationProgress />` across all screens, and eliminated redundant 500-member directory fetches when opening a single member profile.

## [v2.82.0] — 2026-11-07
### Added / Changed / Fixed
- **Complete 1:1 Web-to-Mobile Feature & Deep-Link Parity Across All Core Modules (`mobile/v1.6.0`, `v2.82.0`)**:
  - **Universal Notification & Deep-Link Router (`mobile/components/ui/NotificationModal.tsx`, `mobile/app/church.tsx`, `mobile/app/(tabs)/index.tsx`, `mobile/app/(tabs)/prayer.tsx`, `mobile/app/(tabs)/stewardshop.tsx`, `mobile/app/(tabs)/events.tsx`)**:
    - Implemented `resolveNotificationRoute(n)` in `NotificationModal.tsx` to parse all web notification links (`/feed?post=ID`, `/prayer?highlight=ID`, `/prayer/ID`, `/quiz?quizId=N&day=D`, `/quiz/hub?tab=archive&quizId=N`, `/stewardshop/my-listings/ID/prospects`, `/stewardshop/my-shares`, `/stewardshop/ID`, `/event/ID`, `/member/ID`), preserving query parameters (`openComments=1`, `day=N`, `tab=archive`, `prospectsFor=ID`) and routing directly to the target screen, modal, or player.
    - Fixed `mobile/app/church.tsx` to read both `params.page` and `params.tab` so deep-links to `/church?page=quiz`, `/church?page=my-listings`, and `/church?page=my-shares` open the exact target view instead of falling back to Directory.
  - **Quiz for Christ Interactive 5-Type Player, Archive & Leaderboard (`mobile/app/church.tsx`, `app/api/mobile/church/route.ts`)**:
    - Added the 3-tab Quiz switcher (`🎯 Active Quiz`, `📁 Past Quizzes`, `🏆 Leaderboard`), Past Quizzes & Catch-Up Archive cards, Completed Day Feedback & Pastor's Answer Key Modal, and the native **Interactive 5-Type QuizPlayer Modal** supporting `MULTIPLE_CHOICE` (Balloon Pop), `FILL_IN_BLANKS`, `SHORT_ANSWER` (AI-graded essay), `SCRIPTURE_ORDERING` (Verse Builder with `▲`/`▼` reordering), and `TRUE_FALSE_EXPLAIN`.
  - **StewardShop Marketplace, My Listings, Prospects Hub & Love Gifts Pipeline (`mobile/app/(tabs)/stewardshop.tsx`, `mobile/app/church.tsx`, `app/api/mobile/stewardshop/route.ts`, `lib/notify.ts`)**:
    - Replicated full StewardShop Browse, Price Range filter, Listing Detail Modal, Prospect Gate & Coupon Reveal Card, `❤️ Share & Bless` referral link generator, `✨ AI Enhance` for listing titles/descriptions, My Listings management (`Mark as Sold Modal`, `Prospects & Love Gift Hub Modal`, `Edit Listing Modal`), and My Shared Links Love Gift claim & receipt confirmation pipeline.
  - **Prayer Wall, Community Feed, Composer & Public Events Parity (`mobile/app/(tabs)/prayer.tsx`, `mobile/app/(tabs)/index.tsx`, `mobile/app/create-post.tsx`, `mobile/app/(tabs)/events.tsx`, `app/api/mobile/prayer/route.ts`, `app/api/mobile/feed/route.ts`, `app/api/mobile/events/route.ts`)**:
    - Upgraded Prayer Wall with `?mine=true` ("My Prayer Requests" vs "Prayer Wall"), `?highlight=ID` & `?pray=ID` deep-linking, `PrayCommitModal`, **Prayer Detail Modal (`🙏 Who's Praying`)**, and owner inline controls (`🎉 Mark Answered`, `✏️ Edit`, `🗑️ Delete`).
    - Upgraded Community Feed & Composer with `?post=ID&openComments=1` deep-linking, `aiCaption` translation toggle on `PRAISE` posts, `[prayer:ID]` `🙏 Pray Now on Prayer Wall →` CTA, `[event:ID]` & Quiz feed card deep-links, OpenGraph `linkUrl` preview cards, `✨ Make it better with AI` (`Cebuano`/`Taglish`/`English`), and owner inline Edit/Delete.
    - Upgraded Public Events (`/(tabs)/events.tsx`) with `?eventId=ID` deep-linking, 1-tap RSVP (`POST /api/mobile/events`), and the full **Event Detail Modal** (16:9 cover photo, speaker, attendance count, description, sermon commentary, and presentation slides).
  - **Admin Events Cover Upload, Speaker Pills, Analytics & Review History (`mobile/app/admin.tsx`, `mobile/components/admin/AdminSubPages.tsx`, `app/api/mobile/admin/route.ts`)**:
    - Upgraded Admin Events with Cover Photo upload (`/posts/upload?folder=events`), 1-tap primary speaker pills, and the **Event Attendance Analytics Modal**; upgraded Admin Pending Review (`Registrations`, `Ministries`, `History`) and Members ministry multi-select.

## [v2.81.0] — 2026-11-06
### Added / Changed / Fixed
- **Full Member Profile Wall Post Parity, Directory Smooth SVG Gradient & Complete 14-Page Admin Suite (`mobile/v1.5.0`, `v2.81.0`)**:
  - **Authenticated Member Profile Wall Posts & Pagination (`app/api/mobile/church/route.ts`, `mobile/app/church.tsx`, `mobile/app/member/[id].tsx`)**:
    - Added `GET /api/mobile/church?memberId=${id}&page=${page}` returning the member's full profile + all `PUBLIC` and `MEMBERS_ONLY` wall posts (plus `PRIVATE` if viewing own profile), paginated 20 per page (`page`, `totalPages`, `hasMore`) with `author`, `_count`, `photos`, `likes` (with reactor `member` details), and `photoHistory`.
    - Upgraded the Wall tab in `mobile/app/church.tsx` (`renderMemberProfilePage`) to carry over every `PostCard.tsx` feature from the web app: `PROFILE_PHOTO` / `COVER_PHOTO` header subtitle (`updated their profile picture` / `updated their cover photo`), post type badges (`📖 Devotional`, `📜 Bible Verse`, `🙏 Prayer`, `🙌 Testimony`, `📷 Profile Photo`, `🖼️ Cover Photo`), `•••` dropdown menu (`💬 View Comments`, `📤 Share Post`, `🗑️ Delete Post` with `ConfirmModal`), `bg:teal`/`bg:red`/`bg:mountain`/`bg:ocean` background cards, multi-photo `post.photos` horizontal scroll carousel + full-screen lightbox, `post.linkUrl` OG preview cards, `DEVO` AI caption callout, `#2d8fa8` Scripture verse card, right-aligned overlapping Reactions Summary Bubble opening the **Reactions Analytics Bottom Sheet Modal** (`All`, `❤️`, `🙏`, `🤗` tabs + clickable reactors list), 3-button Action Bar (`🤍`/`❤️`/`🙏`/`🤗` with tap & long-press `❤️ 🙏 🤗` picker, `💬` Interactive Comment Drawer Modal, `📤 Share`), Own-Profile Avatar/Cover Photo action sheet, and `Load more posts` pagination button.
    - Enforced Rule #13 (`BottomDock` automatically hides whenever the Reactions Analytics Modal, Comment Drawer Modal, or Own-Profile Photo Sheet is open).
  - **Directory Card Seamless SVG LinearGradient & Tie-Breaker Sort (`mobile/app/church.tsx`)**:
    - Replaced the stepped 3-band `dirFadeBand1`/`2`/`3` overlay on Directory cards with a smooth `react-native-svg` `<LinearGradient>` (`0%` → `38%` `0.97`, `65%` `0.6`, `100%` `0`) when a cover photo exists and pure `#ffffff` when `coverUri` is null, eliminating vertical stripe artifacts.
    - Matched `completenessScore` and alphabetical tie-breaker sorting to `app/(public)/directory/page.tsx`.
  - **Complete 1:1 Web Admin Dashboard & 14 Admin Sub-Pages (`mobile/app/admin.tsx`, `mobile/components/admin/AdminSubPages.tsx`, `app/api/mobile/admin/route.ts`)**:
    - Rebuilt `mobile/app/admin.tsx` with the dark `#0f172a` slide-over `AdminSidebar` (`☰ Menu` floating button + 14 items across `OVERVIEW`, `PEOPLE`, `ENGAGEMENT`, and `SYSTEM`) and all 14 admin views (`Dashboard`, `Members`, `Pending Review`, `Events`, `Ministries`, `Devo Submissions`, `Prayer Moderation`, `StewardShop`, `Love Gifts`, `SMS Settings`, `Email Templates`, `Sermon Studio`, `Quiz for Christ Admin`, and `Audit Logs`).

## [v2.80.0] — 2026-11-06
### Added / Changed / Fixed
- **Complete 1:1 Web-to-Mobile Sub-Pages Replica (`mobile/v1.4.0`, `v2.80.0`)**:
  - **Notifications Dropdown (`mobile/components/ui/NotificationModal.tsx`)**: Removed the `"Test Push"` button and replicated `components/NotificationBell.tsx` 1:1 as a top-right floating card (`Notifications`, `Mark all read`, type emoji icons, unread blue dots, and `View All Notifications →`).
  - **Member Directory (`mobile/app/church.tsx?tab=directory`, `app/api/mobile/church/route.ts`)**: Replaced the old `Directory` tab with a 100% 1:1 replica of `app/(public)/directory/page.tsx` (`👥 Community`, `486 active members`, search input, `All types ▾` / `All ages ▾` / `⭐ Complete ▾` dropdowns, horizontal ministry filter pills, and rich cover-photo Member Cards with `completenessScore` sorting, `60x60` circular avatars, `👤 Adult` / `🧒 Kids` & `📅 May 2025` pills, `#4EB1CB` ministry badges, and `✝️` favorite verses).
  - **Sermon Resources (`mobile/app/church.tsx?tab=resources`)**: Added 100% 1:1 replica of `app/(public)/resources/page.tsx` and `ResourcesClient.tsx` (`Sermon Resources` hero, search input, `{count} Resources Available`, sermon cards with speaker/date, scrollable `📝 SERMON COMMENTARY & SPIRITUAL TAKEAWAYS` box, interactive 16:9 `📽️ SERMON SLIDES` carousel with `Slide X of N` counter, thumbnail strip, fullscreen lightbox, and slide deck download button).
  - **StewardShop Love Gifts (`mobile/app/church.tsx?tab=love-gifts`, `mobile/app/(tabs)/stewardshop.tsx`)**: Wired StewardShop's `"❤️ Love Gifts"` button to a 100% 1:1 replica of `app/(public)/stewardshop/love-gifts/page.tsx` (`❤️ Share & Bless` hero, `❤️ What L.O.V.E. Stands For` with `L`, `O`, `V`, `E` red badges & pink philosophy callout, `How It Works` Steps 1–6, `Frequently Asked Questions`, and `Browse Marketplace →` CTA).
  - **My Grace Blog, Share Your Devo, Quiz for Christ, HGF AI Assistant, My Listings & My Shared Links (`mobile/app/church.tsx`)**: Replaced all legacy hub tabs with standalone 1:1 replicas of `/journal`, `/devo/new`, `/quiz`, `/ai`, `/stewardshop/my-listings`, and `/stewardshop/my-shares` wrapped in `<TopHeader />` and `<BottomDock />`.

## [v2.79.1] — 2026-11-06
### Changed
- **Open Quiz for Christ Participation to All Members (Non-Attendee Exemption)**:
  - Updated `GET /api/quiz/status` (`app/api/quiz/status/route.ts`) to set `attended = true` unconditionally, removing the physical Sunday Service `AttendanceRecord` requirement.
  - Removed the "Join Us in the House!" attendance gating screen in `app/(app)/quiz/page.tsx` and the attendance check modal in `components/feed/PostCard.tsx` (`handlePlayQuiz`), allowing all members (including online/non-attendee members) to participate in Quiz for Christ.

## [v2.79.0] — 2026-11-06
### Added / Changed / Fixed
- **100% Pixel-for-Pixel Web-to-Mobile UI/UX Replica (`mobile/v1.3.0`, `v2.79.0`)**:
  - **UnifiedHeader & User Dropdown (`mobile/components/ui/TopHeader.tsx`)**: Exact replica of `components/layout/UnifiedHeader.tsx` with circular `HGF-icon-v1.0.png` logo, `HGF Connect`, `BETA v2.78.0` pill, notification bell, `[Avatar] {firstName} ▾` user dropdown menu (`View Profile →`, `🏠 Community Feed`, `🧠 Quiz for Christ`, `👤 My Profile`, `📝 My Grace Blog`, `🙏 My Prayer Request`, `✍️ Share Testimony`, `🤝 My Listings`, `🫰 My Shared Links`, `⚙️ Settings`, `✅ Attendance App`, `MANAGEMENT`: `📅 Add Event`, `🎛️ Admin Dashboard`, `🧠 Quiz Admin`, `🚪 Logout`), and `☰` slide-down drawer.
  - **HeroCarousel, 8-Icon Quick-Action Bar & PostCard (`mobile/app/(tabs)/index.tsx`, `app/api/mobile/feed/route.ts`)**: Exact replica of `HeroCarousel.tsx`, `FeedClient.tsx`, and `PostCard.tsx` including `Welcome back, {firstName} 🙌` slide, `🧠 🎯 MISSED SUNDAY QUIZ CATCH-UP` slide (`The Kingdom Mind`), 8 pastel quick-action tiles (`✍️ Write`, `📅 Events`, `🙏 Ask for Prayer`, `🤝 StewardShop`, `👥 Directory`, `📝 Grace Blog`, `📖 Devo`, `💡 AI Helper`), `BIRTHDAY_DAILY` card (`Levine Paco`), `BIRTHDAY_MONTHLY`, `EVENT`, `bg:teal`/`bg:red`/`bg:mountain`/`bg:ocean` background posts, and `❤️`/`🙏`/`🤗` reactions.
  - **BottomDock & Share with the Community (`mobile/app/(tabs)/_layout.tsx`, `mobile/app/create-post.tsx`, `app/api/mobile/posts/upload/route.ts`)**: Exact 5-item `BottomDock.tsx` (`🏠 Home`, `🙏 Prayer Wall`, center elevated `#4EB1CB` `✍️ Write` FAB, `🤝 StewardShop`, `👤 Me`) and `/feed/create` composer (`← Back Share with the Community`, `✍️ Thoughts | 🙌 Testimony | 🙏 Prayer` tabs, `Aa` background picker, `😊` emoji picker, `Add Photos (Optional)` dashed `+ Add` tile with `0 / 21 selected`, `🔒 Visible to: Members Only ▾`, and `✍️ Post Thoughts` CTA).
  - **Prayer Wall, StewardShop, Me, Events & Login (`mobile/app/(tabs)/prayer.tsx`, `stewardshop.tsx`, `profile.tsx`, `events.tsx`, `login.tsx`)**: Rebuilt all tabs and screens to match their web counterparts pixel-for-pixel.

## [v2.78.0] — 2026-11-06
### Added / Enhanced
- **Phase 3 Full Interactive Web-to-Mobile Feature Parity (`mobile/v1.2.0`, `v2.78.0`)**:
  - **Interactive StewardShop Seller & Prospect Flows (`mobile/app/(tabs)/stewardshop.tsx`, `app/api/mobile/stewardshop/route.ts`)**:
    - Added `+ Sell` modal for approved members to publish `For Sale`, `Service`, or `For Rent` listings (`title`, `price`, `loveGiftAmount`, `locationArea`, `description`), plus `My Listings` filter pill, In-App Buyer Inquiry modal (`MarketplaceProspect` + `MarketplaceMessage` + `createNotification` / Expo Push to seller), and 1-tap `Mark Listing as Sold`.
  - **Interactive Events RSVP, Check-In & Sermon Notes (`mobile/app/(tabs)/events.tsx`, `app/api/mobile/events/route.ts`)**:
    - Added 1-tap `RSVP / Check In` button (`AttendanceRecord`) with `Checked In` badge on Upcoming Events and an interactive Event Details & Sermon Commentary modal.
  - **Interactive Prayer Encouragement Notes & Answered Prayers (`mobile/app/(tabs)/prayer.tsx`, `app/api/mobile/prayer/route.ts`)**:
    - Added `Encourage` modal to send written prayer notes (`PrayerResponse`) and 1-tap `Answered` (`Praise Report`) button for prayer request authors.
  - **Native SOAP Devotional & Spiritual Journal (`mobile/app/church.tsx`, `app/api/mobile/church/route.ts`)**:
    - Added the `Journal` tab in HGF Church Hub where members can write and view personal SOAP Devotionals (`JournalEntry`) with an optional 1-tap toggle to cross-post to the Community Feed (`DEVO`).

## [v2.77.0] — 2026-11-06
### Added / Enhanced / Fixed
- **Phase 2 Native HGF Connect Feature Parity (`mobile/v1.1.0`, `v2.77.0`)**:
  - **End-to-End Native Push Notification Pipeline (`lib/notify.ts`, `app/api/mobile/push-token/route.ts`, `mobile/services/notificationService.ts`, `mobile/app/_layout.tsx`)**:
    - Guarded `expo-notifications` with `getNotificationsModule()` in `mobile/services/notificationService.ts` and `mobile/app/_layout.tsx` so Android Expo Go runs with zero console warnings while standalone iOS/Android builds and iOS Simulator automatically register `ExpoPushToken` via `POST /api/mobile/push-token`.
    - Enhanced `lib/notify.ts` (`createNotification` & `notifyAllMembers`) to automatically dispatch real **Expo Push API (`https://exp.host/--/api/v2/push/send`)** banners alongside in-app DB notifications, and wired notifications into `/api/mobile/posts/[id]/react` and `/api/mobile/prayer`.
  - **Native Church Hub (`mobile/app/church.tsx`, `app/api/mobile/church/route.ts`)**:
    - Added 4-tab **HGF Church Hub** accessible from `TopHeader` (`Hub` pill) and the Feed quick-action bar (`Directory`, `Ministries`, `Quiz Hub`, `Grace AI`):
      - **Member Directory**: Live search across all approved (`Auto`) and active (`Force Active`) church members with ministry tags and favorite verses.
      - **Ministries**: Browse all 12 active House of Grace ministries and member counts.
      - **Quiz for Christ Leaderboard**: Live weekly sermon quiz rankings and total points.
      - **Grace AI Assistant**: Interactive Scripture & pastoral chat assistant inside the native app.
  - **Native In-App Member Registration (`mobile/app/register.tsx`, `app/api/mobile/register/route.ts`)**:
    - Added native registration flow linked from `mobile/app/login.tsx` with mandatory Terms of Use (`/terms`) & Privacy Policy (`/privacy`) acceptance checkbox (Apple Guideline 1.2 & 4.2).
  - **Native Admin & Moderator Control Center (`mobile/app/admin.tsx`, `app/api/mobile/admin/route.ts`)**:
    - Added native Admin Control Center with live church KPIs (`Approved Members`, `Pending Approvals`, `Feed Posts`, `Open UGC Reports`), 1-tap Member Status switcher (`Auto (Approved)` vs `Force Active`), and 1-tap UGC Moderation Report resolution.

## [v2.76.0] — 2026-11-06
### Added / Enhanced / Fixed
- **Zero-Touch Auto-Unlock for Approved Members (`middleware.ts`, `app/(app)/layout.tsx`, `app/(public)/dashboard/page.tsx`, `components/VersionGuard.tsx`)**:
  - Removed Edge-runtime `status === "pending"` redirect in `middleware.ts` (since Edge cannot query MySQL and only saw stale browser cookies) and moved authoritative pending verification to `app/(app)/layout.tsx` (Node.js + Prisma live DB lookup).
  - Updated `app/(public)/dashboard/page.tsx` so any approved member whose phone was previously sitting on `/dashboard` is automatically server-redirected straight into `/feed` (the social media feed) the instant they open their phone, with zero taps required.
  - Enhanced `VersionGuard.tsx` to refresh NextAuth JWT cookies (`updateSession()`) once per app version so stale 10-year cookies are permanently overwritten with `Set-Cookie`.
- **Real React Native Mobile App (`mobile/` — Expo SDK 54 / React Native 0.81) for HGF Connect (`ph.houseofgrace.connect`)**:
  - Built standalone native iOS & Android social media community app in `mobile/` featuring 5 native bottom tabs (`Feed`, `Prayer`, `Events`, `StewardShop`, `Profile`), custom native modals (`AlertPromptModal`, `ConfirmModal`, `NotificationModal`), real `expo-notifications` push notifications (`mobile/services/notificationService.ts`), and `expo-image-picker` avatar uploads.
  - Created 11 mobile Bearer-token + session API endpoints (`lib/mobileAuth.ts`, `/api/mobile/login`, `/api/mobile/feed`, `/api/mobile/posts/[id]/react`, `/api/mobile/posts/[id]/comments`, `/api/mobile/prayer`, `/api/mobile/events`, `/api/mobile/stewardshop`, `/api/mobile/notifications`, `/api/mobile/profile`, `/api/mobile/profile/photo`, `/api/mobile/moderation`).
- **Apple App Store & Google Play Store Mandatory Compliance (`mobile-audit` & `mobile-ux` 6-Pillar Pass)**:
  - **In-App Account Deletion (Apple Guideline 5.1.1(v) & Google Play Data Safety)**: Added `/api/profile/delete-account` endpoint and self-service Account Deletion modal flows in both Web (`/profile/edit`, `/me`) and Native (`mobile/app/(tabs)/profile.tsx`).
  - **UGC Moderation — Report & Block User (Apple Guideline 1.2)**: Added `/api/mobile/moderation` and native 1-tap Report & Block User actions on Feed posts, Prayer requests, and StewardShop listings.
  - **Public Legal Pages (`/privacy` & `/terms`)**: Created public Privacy Policy (`app/(public)/privacy/page.tsx`) and Terms of Use & Zero-Tolerance UGC EULA (`app/(public)/terms/page.tsx`).
  - **1024×1024 Non-Transparent Store Icons**: Generated 1024×1024 RGB (`hasAlpha: no`) app icons in `mobile/assets/images/`.

## [v2.75.11] — 2026-11-06
### Fixed / Changed
- **Permanent Fix for "Account Pending Approval" Lockout & `Auto` (`approved`) Status Parity**:
  - **Live JWT Session Status Sync (`lib/auth.ts`, `components/VersionGuard.tsx`)**: Fixed bug where members who logged in while `pending` and were subsequently approved retained `status: "pending"` in their 10-year PWA JWT cookie indefinitely. `lib/auth.ts` now refreshes `token.status` and `token.role` from the database whenever `token.status === "pending"`, `trigger === "update"`, or every 5 minutes (`statusSyncedAt`), while `VersionGuard.tsx` automatically triggers `updateSession()` and reloads if a client holds a stale `"pending"` session.
  - **Full Feature Parity for `Auto` (`status = "approved"`) Members**: Updated `app/(public)/dashboard/page.tsx`, `app/(public)/resources/page.tsx`, `app/api/events/[id]/presentation/download/route.ts`, `app/api/prayer/[id]/pray/route.ts`, `lib/notify.ts`, `app/(app)/birthdays/page.tsx`, `app/(app)/church/page.tsx`, `app/admin/birthdays/page.tsx`, `app/api/admin/birthdays/demo/route.ts`, `app/api/auth/retrieve-account/search/route.ts`, `app/api/members/search/route.ts`, `app/api/quiz/daily-post/route.ts`, `app/api/quiz/rewards/announce/route.ts`, `app/api/quiz/admin/backfill/route.ts`, `app/api/quiz/leaderboard/route.ts`, `app/api/attendance/stats/route.ts`, and `app/page.tsx` so all 387 `Auto` (`approved`) members enjoy identical access, notifications, birthday listings, prayer actions, and search visibility as `Force Active` (`active`) members.
  - **Mobile Store Readiness Skills (`mobile-audit`, `mobile-ux`)**: Added `.agents/skills/mobile-audit/SKILL.md` and `.agents/skills/mobile-ux/SKILL.md` for Apple App Store and Google Play Store compliance auditing.

## [v2.75.10] — 2026-10-24
### Added / Enhanced / Fixed
- **Per-Song Metronome Auto-Saving & Clean Isolation on Song Switch**:
  - **Auto-Save Metronome Settings per Song**: Modifying the BPM (slider, +/- steppers, or Tap Tempo) or Time Signature (presets `4/4`, `3/4`, `6/8`, `8/8`, or custom input) in `MetronomeModal` now automatically saves directly to that active song with zero lag.
  - **Instant Local & Server Persistence**: Persists instantly to device `localStorage ('hgf_song_metronome_${songId}')` and in-memory song state, updates setlist session overrides when inside a setlist, and queues debounced background persistence to `/api/worship` and `/api/worship/setlists`.
  - **No Cross-Song Bleed on Swiping**: Switching songs (swiping left/right, next/prev buttons, or jump navigation) strictly resolves that specific song's saved metronome settings. If a target song has no configured metronome settings, it immediately falls back to the clean stage baseline defaults (**72 BPM, 4/4**) rather than retaining the previous song's tempo or meter.
  - **MetronomeModal Real-Time Synchronization**: Synchronized external time signature changes and reset custom input states when changing songs while the modal is open.

## [v2.75.9] — 2026-10-24
### Added / Enhanced / Fixed
- **Distant Stage Reading & Font Sizing Optimization (Up to 64px Without Overflow or Clipping)**:
  - **No Left/Right Clipping or Overflow**: Solved layout clipping and text overflow at huge font sizes by dividing chord-lyric pairs into atomic wrappable word tokens (`splitPairIntoWrappableTokens`). Chords remain firmly locked over their respective syllables while trailing phrases wrap naturally at word boundaries.
  - **Fluid Lyrics-Only Mode**: In Lyrics-Only Mode, renders each line as a single continuous fluid text block with `whiteSpace: 'pre-wrap'` and `wordBreak: 'break-word'`, eliminating awkward flex chunk wrapping at stage-view font scales.
  - **Stage Stand Scaling (12px to 64px)**: Expanded zoom range from 32px up to 64px so musicians and worship leaders can easily read charts from stands several meters away.
  - **Accelerated Stepper & 1-Tap Reset**: Stepper dynamically scales (`+2px` under 20px, `+3px` under 32px, `+4px` above 32px). Tapping the center `{fontSizePx}px` badge instantly resets the sheet back to the standard 17px stage baseline.
  - **Persistent Font Preference**: Stores chosen font size in `localStorage ('hgf_band_font_size')` across app reloads and song transitions.
  - **Proportional Section Headers**: Section tags (`[Verse]`, `[Chorus]`, etc.) scale dynamically with font size, maintaining clean stage hierarchy.
- **Restored Stage BPM Metronome FAB & Header Pill**:
  - Restored the dedicated pulsing circular BPM Metronome FAB directly above Auto-Scroll in `NavigationDock` with live amber pulse dot, numeric tempo display, audio-active glow, and 1-tap shortcut to `MetronomeModal`.
  - Maintained interactive pulsing BPM badge in the song header row with full live tempo synchronization.

## [v2.75.8] — 2026-10-23
### Fixed
- **Transposed Section Header Recovery & Regex Hardening (`musicTheory.ts`, `ai-clean-lyrics`, `propresenterExport.ts`)**:
  - Fixed edge case where songs transposed across musical keys had section headers mistakenly corrupted by chord replacement (e.g. `[Chorus]` containing root note `C` transposed into `[Dhorus]`, or `[Bridge]` containing root `B` transposed into `[C#ridge]`), causing all sections to fail detection and collapse into `Verse 1`.
  - Added smart transposition recovery in `matchSectionHeader`: automatically detects and recovers corrupted headers (`Dhorus` -> `[Chorus]`, `C#ridge` -> `[Bridge]`, `*erse` -> `[Verse #]`, `*rechorus` -> `[Pre-Chorus]`).
  - Hardened `SECTION_REGEX` and `isBracketedTag` in `musicTheory.ts` to recognize bracketed headers with dynamic/performance notes (e.g. `[Chorus] *Band in softly, cymbal swells*`), preventing them from ever being treated as chord lines during song transpositions.

## [v2.75.7] — 2026-10-23
### Fixed / Changed
- **ProPresenter Lyrics Formatter & AI Trainer Alignment (`/api/worship/ai-clean-lyrics`, `propresenterExport.ts`)**:
  - Aligned AI prompt and clean-up logic with the exact ProPresenter trainer specification:
    - Identifies all song sections and strictly labels every group in bracket format: `[Intro]`, `[Verse #]`, `[Pre-Chorus #]`, `[Chorus #]`, `[Bridge #]`, `[Interlude]`, `[Tag]`, `[Outro]`, or `[Ending]`.
    - Eliminated previous tag stripping bug where only `Verse 1` remained; all verses, choruses, bridges, interludes, tags, and endings are now fully detected and labeled.
    - Strictly formats lyrics into **2-line slides** with **no empty line between the 2 lines** (`Line 1\nLine 2`) and exactly **2 line breaks** (`\n\n`) between slides and sections.
    - Immediately pairs bracket headers with the first slide without redundant empty lines (`[Verse 1]\nLine 1\nLine 2`).
    - Decodes all HTML characters/entities (`&amp;`, `&quot;`, `&#39;`, `&lt;`, `&gt;`, `&nbsp;`, `<tags>`).
    - Strips chords, tablature, and performance cues (`*dynamics*`, `*tom groove*`, `*piano only*`, etc.).
    - Robust fail-safe engine prevents copyrighted worship lyrics from truncating when LLMs hit `content_filter`, guaranteeing 100% complete projection text every time.

## [v2.75.6] — 2026-10-23
### Added / Fixed
- **AI-Powered ProPresenter Lyric Cleaning & Server Persistence (`/api/worship/ai-clean-lyrics`, `propresenterExport.ts`, `StageTopBar.tsx`)**:
  - Implemented 1-click intelligent cleanup using the lowest credit tier LLM (`gpt-4o-mini`) to detect and eliminate all non-lyrical clutter across worship chord sheets, including multi-line asterisks, performance dynamics (`*Piano only*`, `*Band in softly, cymbal swells*`, `*tom groove*`, `*breakdown*`, `*dropdown, 2 bar vamp*`, `*marching snare*`), guitar tab notation (`G=320033...`), scraper tags, inline chords, and empty instrumental sections (`[Intro]`, `[Interlude]`, `[Vamp]`, `[Ending]`).
  - Automatically structures lyrics into standard ProPresenter 7 slide groups (`Verse 1`, `Verse 2`, `Chorus`, `Pre-Chorus`, `Bridge`, `Tag`, `Outro`) and strictly pairs lyrics into **2 lines per slide**, separated by blank lines.
  - **Single-Click Workflow & Disk Persistence**: On first click, AI cleans the song, formats it, copies it to the clipboard, and saves the cleaned presentation text into the song's JSON file (`proPresenterLyrics`). Subsequent clicks on that song copy the saved clean version instantly with zero latency and 0 AI credit spend.
  - Added visual button states (`✨ Cleaning with AI...` -> `✅ Copied Pro7!`) and a dedicated re-clean button (`✨`) for updating cached lyrics whenever chord charts are edited.

## [v2.75.5] — 2026-10-23
### Added / Fixed
- **ProPresenter 7 One-Tap Import from Clipboard**: Added a dedicated `📋 ProPresenter` button placed directly between the Notes icon and Ambient Pad in the stage top bar. Formats lyrics strictly to ProPresenter 7's clipboard import specification (`File > Import > Text from Clipboard`): automatically strips chords, bracketed cues, and instrumental notes; labels standard slide group headers (`Verse 1`, `Verse 2`, `Chorus`, `Bridge`, `Pre-Chorus`, `Interlude`, `Outro`, etc.); and groups lyrics into clean **2 lines per slide** separated by double blank lines for instant 16:9 projection and lower-thirds presentation.
- **Ultra-Smooth GPU Subpixel Auto-Scroll**: Fixed robotic and stuttery stepping at slow scroll speeds (1x to 3x). Replaced integer-quantized `element.scrollTop` stepping with a hybrid GPU subpixel compositor using `translate3d(0, -subpixelRemainder, 0)` on the scroll body. Eliminated frame-by-frame layout thrashing by throttling section detection to 350ms and resetting scroll behaviors to ensure 60fps buttery-smooth motion even at 2.0 px/sec.

## [v2.75.4] — 2026-10-23
### Fixed / Changed
- **Section Quick-Jump Click Scrolling Fix**: Fixed issue where tapping section badges (`VERSE 2`, `CHORUS`, `BRIDGE`, etc.) did nothing or snapped back immediately. Resolved root cause where active auto-scroll animation frames fought scroll position changes, and element `offsetTop` was skewed by `#sheetScrollBody`'s relative positioning. Now uses true bounding client rects relative to the scroll container, synchronizes auto-scroll position refs seamlessly during and after the jump, and adds an instant cyan glow highlight on arrival for clear visual feedback.
- **Section Alias Matching & Roadmap Sync**: Upgraded section lookup with canonical alias matching (e.g., `v2` ↔ `verse2`, `c` ↔ `chorus`, `b` ↔ `bridge`, `ending` ↔ `outro`), occurrence index selection for duplicate sections, and added badge matching support for `refrain` and `interlude`.
- **1x to 20x Auto-Scroll Speed Scale & Super Slow 1x Crawl**: Expanded auto-scroll speed from 10 steps to 20 steps (1x to 20x). Calibrated 1x to a true **super slow 2.0 px/sec crawl** (~21 seconds per line), allowing worship leaders and solo musicians to let slow contemplative ballads and acoustic worship flow without the text rushing ahead. Scaled the remaining 19 steps smoothly up to 215 px/sec for rapid teleprompter scrubbing.

## [v2.75.3] — 2026-10-23
### Fixed / Changed
- **Resolved Dock Overlap (Auto-Scroll Bar vs Section Quick-Jump Dock)**: When the Auto-Scroll speed/timer bar is open, the Section Quick-Jump Dock smoothly glides up (+78px) above it, eliminating visual collision and ensuring both controls remain fully visible and usable.
- **Ambient Pad Long-Press & Clean FAB**: Removed the tiny overlapping gear badge on the Pad button. Implemented a responsive 450ms long-press (with haptic vibration on touchscreens) and double-tap to open the full Ambient Pad modal (where keys and volume can be easily selected with large touch targets), while keeping quick single-tap for Play/Pause toggle.
- **Added Quick Volume Presets**: Added 1-tap volume presets in the Ambient Pad Modal (`15% Soft`, `25% Solo Sweet Spot ✨`, `40% Medium`, `60% Full`).
- **Safe Setlist Song Removal (Prevent Accidental Master Library Deletion)**: In the Setlists view, replaced the red trash can with a safe "Remove from Setlist" button (`✕`). Removing a song from a setlist now strictly modifies the lineup and NEVER deletes the song from the master songbook library. Reserved permanent library deletion strictly for the "All Songs" view with an explicit confirmation dialog.

## [v2.75.2] — 2026-10-23
### Added / Changed
- **Solo Worship Ambient Pad Floating FAB**: Added a floating Ambient Pad action button directly in the stage navigation dock featuring current key readout (`[G]`, `[A]`, `[C]`, etc.), glow state indicator, single-tap Play/Pause toggle with 3.0s smooth fade, and gear shortcut for sound & volume customization.
- **Continuous Worship Auto-Crossfade on Song Switch**: When switching songs during a live set (via left/right swipe gestures, navigation buttons, or setlist selection), if the ambient pad is playing, it automatically shifts to the new song's key with a seamless dual-deck 3.0-second crossfade so there is zero audio cut, zero clicks, and no dead silence during worship transitions. If paused, it automatically primes the new key without playing audio.
- **Ambient Pad Solo Volume Sweet-Spot**: Configured default ambient pad volume to 25% (0.25) specifically tailored for solo acoustic guitar and vocals so the pad creates a warm sonic cushion without clashing, persisted in `localStorage`.
- **Floating Bottom Section Quick-Jump Dock**: Added a glassmorphism pill dock at the bottom of the band stage sheet displaying song sections (Intro, Verse, Chorus, Bridge, Outro, etc.) with color-coded badges. Tapping any section smoothly glides directly to that part of the song chart; active section highlights automatically during playback.
- **Yellow Auto-Scroll Play Button**: Converted the auto-scroll floating action button from a scroll icon to a vibrant yellow Play button (`▶`), toggling to an active Pause indicator (`⏸`) while scrolling.
- **Removed Duplicate Floating BPM Button**: Cleaned up the right-hand floating navigation dock by removing the redundant circular BPM pulse button, keeping the screen clutter-free while preserving metronome settings in the top bar.

## [v2.75.1] — 2026-10-23
### Fixed
- **Setlist Song Sorting & Drag-and-Drop Reliability**: Fixed issue where songs in a setlist could not be moved or sorted to the bottom position (e.g. moving Adlaw-Adlaw to the last spot).
- **Ghost Song Array Desynchronization**: Resolved root cause where deleted library songs left orphan IDs in setlists, desynchronizing the visual display indices from underlying array indices and causing drop actions and down buttons (▼) to target invisible songs or fail to reach the end of the list.
- **Song-ID-Based Reordering**: Upgraded setlist reordering to match songs by immutable IDs rather than raw array indices, automatically prune orphan songs, and suppress accidental click events after desktop drag-and-drop.
- **Auto-Pruning on Song Deletion**: Deleting songs from the master library now automatically cleans their references out of all setlist files.

## [v2.75.0] — 2026-10-17
### Added / Changed
- **ProPresenter 7 Ready ZIP Packages for Sermon Presentations**: PPTX and PDF presentation uploads are now packaged directly into downloadable `.zip` archives containing individual flattened slide images (150 DPI JPEG), extracted embedded videos (e.g., MP4/WebM alongside their corresponding slide), plus the original presentation file intact.
- **MacBook ProPresenter 7 Drag-and-Drop Workflow**: Eliminates PowerPoint video decoding memory lag and freezes on church production laptops by serving separate native media files.
- **Updated Download UI & Endpoints**: Added `.zip` archive support to `/api/events/[id]/presentation/download`, multimedia dashboard, resources page, and quiz presentation download links.

## [v2.74.5] — 2026-10-17
### Fixed
- Quiz announcement notifications only targeted status=active (69), missing 387 approved members (incl. admins). Now target active + approved. Backfilled quiz 6/7 notifications for approved members.

## [v2.74.4] — 2026-10-17
### Added / Changed
- Quiz notifications now announce each quiz with deep links: live week -> /quiz?quizId=N (daily adds &day=N); catch-up -> /quiz/hub?tab=archive&quizId=N, which auto-opens that quiz catch-up briefing.
- Rewrote notification wording; catch-up notify checkbox now defaults ON.

# Changelog

All notable changes to HGF Connect will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [v2.74.3] — 2026-10-17
### Fixed — "Copy Sermon CC" bookmarklet was dead on arrival
- React 19 refuses to render `javascript:` hrefs and swaps in a stub that throws "React has blocked a javascript: URL", so the dragged bookmark did nothing.
- Bookmarklet now lives in `lib/ytBookmarklet.ts` and is attached to the link via a DOM ref (`app/(app)/quiz/admin/page.tsx`).
- Falls back to a same-origin InnerTube call when the page's own caption URL returns empty.
- Shorter link label so the bookmark is named "Copy Sermon CC"; added "Can't drag? Copy the code instead" fallback.

## [v2.74.2] — 2026-10-17
### Added — 1-Click YouTube CC Grabber Bookmarklet & Clipboard Paste Action
- **1-Click Browser CC Grabber (`app/(app)/quiz/admin/page.tsx`)**:
  - Added draggable Chrome Bookmarklet `⭐ [ 🧠 Copy Sermon CC ]` to bypass YouTube's cloud datacenter anti-bot verification (`Sign in to confirm you're not a bot`).
  - Clicking the bookmarklet on any active YouTube sermon tab extracts the full CC transcript directly from player memory in 0.1s and copies all speech words to clipboard.
  - Added **`📋 Paste from Clipboard`** action button above the Sermon Notes textarea to load copied captions in 1 click.
- **Enhanced Cloud Scraping Error Handling (`app/api/quiz/admin/fetch-transcript/route.ts`)**:
  - Detects YouTube datacenter IP blocks and guides pastors/admins with clear next steps.

## [v2.74.1] — 2026-10-17
### Added — YouTube CC Closed Caption Scraper & Auto-Transcript Generation
- **YouTube Closed Caption (CC) Engine (`lib/youtube.ts`)**:
  - Integrated YouTube InnerTube API (Android client context) with timedtext parsing for high-reliability caption extraction without API keys.
  - Automatically parses XML format 3 (`<p t="..." d="...">`) and classic format, stripping HTML tags, decoding entities, and combining speech segments.
  - Extracts video title and speech language (`English (auto-generated)`).
- **Dedicated Transcript API Endpoint (`app/api/quiz/admin/fetch-transcript/route.ts`)**:
  - Added `POST /api/quiz/admin/fetch-transcript` for Pastors/Admins to fetch YouTube captions on demand with word count, character count, and language metadata.
- **Sermon Notes Now Fully Optional (`app/(app)/quiz/admin/page.tsx`, `app/api/quiz/generate/route.ts`)**:
  - Added **`📥 Fetch CC / Transcript`** button next to YouTube URL input in `/quiz/admin` to populate sermon notes in one click.
  - If sermon notes are left blank, clicking **Generate Quiz via AI** automatically downloads and uses the YouTube CC captions as the sermon source text.
  - Added word/character counters and a preview badge with Clear option.

## [v2.74.0] — 2026-10-17
### Added — Quiz Participant Analytics Drawer, In-App Drip Nudges & Archive Notification Toggle
- **Quiz Participant Analytics Drawer (`components/quiz/ParticipantAnalyticsDrawer.tsx`)**:
  - Built comprehensive slide-out analytics and participant management drawer accessible from any quiz card in `/quiz/admin`.
  - Displays high-level summary KPI cards: Total Participants, Completion Count (7/7 days) with completion rate %, Perfect Scores (7/7 correct), and Average Score.
  - Interactive Day Drop-off & Difficulty Funnel showing participant drop-off from Day 1 to Day 7 with per-day accuracy rates.
  - Reward Tier Breakdown (`PERFECT`, `EXCELLENT`, `GOOD`, `PARTICIPANT`).
  - Searchable, filterable participant list (All, In Progress, Completed 7/7, Perfect 7/7) showing:
    - Member avatar, name, masked phone number, and active ministry badges.
    - Interactive 7-day dot progress timeline (green for correct, red for incorrect, gray for remaining days).
    - Total points scored and reward badge eligibility.
- **In-App Bell Drip Nudge Engine (`app/api/quiz/admin/participants/route.ts`)**:
  - Pastors and Admins can nudge in-progress participants individually or in bulk ("Nudge All In-Progress").
  - Strictly creates in-app bell notifications (`type: "quiz_daily"`, Zero SMS sent).
  - Target members receive direct deep links (`/quiz?quizId=<id>`) to resume their quiz and maintain streaks.
- **Archive Sermon Quiz In-App Notification Option (`app/(app)/quiz/admin/page.tsx`, `app/api/quiz/save/route.ts`)**:
  - Added optional checkbox banner when saving past or archived Sunday sermon quizzes: *"Send In-App Notification (Bell) to active members so they know this past sermon quiz is available to play (Zero SMS)"*.
  - When enabled, notifies active members in-app that an archive sermon quiz has been added to their Quiz Hub.

## [v2.73.6] — 2026-10-07
### Added — Voice Word Recognition & Live Auto-Follow Teleprompter Engine
- **Voice-Guided Teleprompter Tracking (`public/thewordtool.html`)**:
  - Built real-time speech recognition using Chrome's native Web Speech API (`webkitSpeechRecognition`) with continuous streaming (`continuous: true`, `interimResults: true`).
  - Added smart forward-window phrase matcher (`[currentIndex + 1 ... + 3]`) utilizing 2-gram consecutive sequences and significant word overlap scoring to track spoken words directly to the script.
  - Automatically advances and anchors the teleprompter to the exact sermon beat or cue as the preacher speaks, without premature jumps or drifting during pauses.
  - Fail-safe auto-reconnect heartbeat: seamlessly recovers from Chrome's speech timeout or periods of stage silence without user intervention.
- **Stage Mode Controls & Live HUD**:
  - Added `🎙️ Voice Follow` button in prompter controls HUD with active glowing state indicator (`🎙️ Voice: ON`).
  - Added floating Stage Mode Voice HUD with live audio pulsing indicator, language selector (`en-PH` Taglish, `fil-PH` Filipino, `en-US` English), and real-time heard word stream display.
  - Added keyboard shortcut `V` to quickly toggle Voice Follow on/off during delivery.
  - Added `🎙️ Voice Follow` auto-start toggle next to **"▶ Start The Word"** in the script editor bar (persisted in local storage).
  - Clean lifecycle integration: automatically stops recognition and releases microphone when exiting stage mode via **"← Edit Script"**, completion screen, or `Escape`.
  - Zero conflict with physical remote clickers: manual clicker advances (`Next`, `▲`, `▼`, Arrow keys, PageUp/PageDown, screen taps) immediately re-anchor voice tracking from the new position.

## [v2.73.5] — 2026-10-06
### Fixed & Enhanced — Teleprompter Element Navigation, Exit Controls & Script Normalization
- **Fixed Next Button Skipping Text & Jumping Straight to Cues (`public/thewordtool.html`)**:
  - Identified root cause where contenteditable paragraphs saved as `<div>` tags (Chromium / Safari behavior) were omitted from the prompter stop query, skipping entire text sections directly to the next `<div class="cue">`.
  - Added `div:not(#prompter-scroll)` with intelligent container filtering to `getPrompterStops()`, ensuring terminal text divs are recognized as first-class stops.
  - Added `normalizeScriptHtml()` engine: cleanly converts legacy/pasted content `<div>` tags into standardized `<p>` tags, unwraps empty wrapper divs around cues and call-to-say elements, and purges empty paragraphs while preserving 100% of text, spans, markers, and inline styles.
  - Set `defaultParagraphSeparator: 'p'` so editing and typing naturally generates standard `<p>` elements.
  - Added automatic script normalization on script open, server load, local load, draft restore, save to server, and save to local.
- **Fixed "← Edit Script" / Exit Prompter Mode (`public/thewordtool.html`)**:
  - Fixed `#back-btn` styling to `position: fixed !important; z-index: 99999 !important; pointer-events: auto !important;` with safe-area inset support, preventing prompter scroll layers or overlays from intercepting clicks.
  - Added dedicated `exitPrompterToEditor()` with both `click` and `touchend` event listeners (`e.preventDefault()`, `e.stopPropagation()`).
  - Wrapped teardowns in robust `try/catch` and added auto-exit from fullscreen (`document.exitFullscreen()`), ensuring view transition back to editor mode never hangs or fails.
  - Hooked `Escape` key directly to `exitPrompterToEditor()`.
- **Database & Sermon File Normalization**:
  - Formatted and normalized sermon `"KINGDOM HEART: A New Way Of Loving"` on the server, converting `<div>` tags to standard `<p>` tags with 100% text and formatting parity verified.

## [v2.73.4] — 2026-10-06
### Fixed & Enhanced — Teleprompter Next Navigation, Anchor Indicator & Centering Engine
- **Bug Fix for Next Button & Off-Screen Scrolling (`public/thewordtool.html`)**:
  - Re-engineered `advanceAndMark()` to maintain a dedicated `activeStopEl` state index, completely eliminating intermittent backward jumps and stuck states during smooth scroll transitions.
  - Added `.cue`, `.next-slide`, and `.call-to-say` as first-class sermon stops alongside paragraphs and headings; cues and stage directions are never skipped or pushed off-screen.
- **Accurate Screen Centering & Anchor Indicator**:
  - Implemented dynamic bounding-box centering (`scrollToCenterElement`) that accurately calculates offset relative to the visible teleprompter viewport on laptops and tablets regardless of screen aspect ratio or resolution.
  - Added smart top-anchor positioning for tall multi-line paragraphs (viewport height > 60%) to prevent the start of paragraphs from cutting off at the top.
  - Moved `.tp-marked` anchor indicator to the actual active destination element upon advance, with glowing 5px–6px red border line so preachers always maintain visual focus.
  - Added tap-to-anchor support: tapping or clicking on any paragraph or cue in prompter view immediately anchors and centers it.
  - Enhanced prompter controls and presentation remotes: `▲` / `▼` buttons, PageUp/PageDown, and Arrow keys now smoothly step through stops.

## [v2.73.3] — 2026-10-06
### Added & Enhanced — "🗣️ Call to Say" Tool in THE WORD Preacher Suite
- **New Toolbar Tool `🗣️ Call to Say` (`public/thewordtool.html`)**:
  - Added dedicated `🗣️ Call to Say` tool button immediately adjacent to `📺 Slide` in the editor toolbar.
  - Automatically wraps selected text or inserts a high-visibility audience callout block: `<div class="call-to-say" contenteditable="true">🗣️ <b>Call to Say:</b> ...</div>`.
- **Visual Styling for Editor and Teleprompter**:
  - **Script Editor**: Distinctive amber/gold callout container with solid amber accent border (`#f59e0b`), dark amber background (`#251c14`), and warm highlight typography (`#fde68a` / `#fbbf24`).
  - **Teleprompter Mode**: High-contrast, large-format stage prompt box (`clamp(22px, 3.2vw, 38px)`) with glowing amber border for unmistakable readability during live delivery.
- **Smart Importer & Parser Integration**:
  - Markdown note importer automatically parses `○ 🗣️ Call to Say: ...`, `* 🗣️ Call to Say: ...`, `* **Call to Say:** ...`, and bullet variants into rich `Call to Say` blocks.
  - Paste listener recognizes sermon notes containing Call to Say markers without losing formatting.
  - Preserved in teleprompter advance stops so speaker pedals/taps stop directly on audience interaction prompts.
  - Integrated into estimated sermon duration calculations and preserved during speech / smart glasses exports.

## [v2.73.2] — 2026-10-06
### Fixed & Enhanced — Deep-Link Auto-Scroll Offset to Past Quizzes Tab
- **Precision Auto-Scroll to Past Quizzes (`/quiz/hub`)**:
  - Implemented automatic viewport scrolling directly to the sticky tab navigation (`#past-quizzes-section`) when landing via deep link (`?tab=archive#past-quizzes-section`).
  - Corrected offset calculations to account for sticky UnifiedHeader (56px) and iOS safe-area insets, ensuring the Past Quizzes cards are immediately visible without senior members having to manually scroll past the hero image and introductory stats.
  - Added staggered layout-settling triggers (50ms, 250ms, 600ms) ensuring smooth alignment even with asynchronous images loading.

## [v2.73.1] — 2026-10-06
### Added & Enhanced — Senior-Friendly Deep Link Catch-Up Navigation
- **Header Past Quizzes Catch-Up Deep Link (`/quiz`)**:
  - Added a prominent, high-contrast **"📁 Past Quizzes (Catch Up →)"** button directly in the main quiz brand header (right side).
  - Deep links directly to `/quiz/hub?tab=archive` with zero friction, specifically tailored for senior and non-tech-savvy church members to quickly find all missed Sunday sermon quizzes.
- **Deep Link Tab Activation (`/quiz/hub`)**:
  - Enhanced `/quiz/hub` to automatically read URL parameters (`?tab=archive`, `?tab=past`, or `?tab=catchup`) and immediately open the "Past Quizzes" tab.
  - Synchronized browser history state on tab switches so navigation and back buttons work seamlessly.
- **Dual Action on Expired Banner (`/quiz`)**:
  - Added a secondary **"📁 View All Past Quizzes →"** button on the expired banner beside the catch-up pass button.

## [v2.73.0] — 2026-10-06
### Added & Enhanced — Manual Multi-Date Quiz Backfill Engine & Direct Expired Catch-Up
- **Direct Expired Catch-Up on Main Quiz Page (`/quiz`)**:
  - Solved the dilemma where members visiting `/quiz` on an expired Sunday were greeted with "This quiz week has ended" and all 7 days labeled "Missed" with no way forward.
  - Replaced the passive expired banner with an interactive **"Start 7-Day Catch-Up Pass"** action button.
  - Clicking any "Missed" day card directly triggers the catch-up pass prompt, unlocking all 7 challenges immediately with a fresh 7-day personal window.
- **Hero Carousel State Intelligence (`components/feed/HeroCarousel.tsx`)**:
  - Replaced the misleading "QUIZ FOR CHRIST IS LIVE!" banner on expired weeks with a vibrant **"🎯 MISSED SUNDAY QUIZ CATCH-UP"** badge and **"Catch Up Now →"** button.
  - Dynamically displays **"⏳ CATCH-UP IN PROGRESS"** when a pass is actively running.
  - Fixed progress counter to display `${completed}/${total || 7} challenges complete`.
- **Manual Multi-Date Admin Backfill System (`/quiz/admin`)**:
  - Added a dedicated Sunday date selector `<input type="date">` enabling admins to backfill any missed past Sunday sermon.
  - Automatically identifies whether a selected date is past (>7 days) or current live week.
  - Shows dynamic mode indicators: **📁 Catch-Up Archive Mode** vs **🌟 Current Live Week Mode**.
  - Decoupled physical calendar event requirements: auto-associates a Sunday Service event record with start time if none exists, ensuring gating and slides work smoothly.
  - Added dedicated YouTube sermon replay URL field with CleanYoutubePlayer embedding.
- **Loophole & Notification Spam Safeguards (`/api/quiz/save`, `/api/quiz/publish`)**:
  - Any past Sunday sermon quiz saved via the backfill system is directly saved with `status: "completed"` (Catch-Up Archive).
  - Explicitly bypasses community feed `QUIZ_ANNOUNCEMENT` post generation and member push/bell notification blasts for backfilled sermons, preventing member spam and feed clutter.
  - Protects the live active quiz slot so backfilled sermons never hijack the current week's quiz.

## [v2.72.0] — 2026-10-06
### Added & Enhanced — Missed Sunday Quiz Catch-Up Engine & Active Quiz Gating
- **7-Day Personal Catch-Up Window**:
  - Members can now catch up on any past sermon quiz they missed or did not complete from the app's history archive.
  - Starting a catch-up unlocks a personal **7-day countdown window** (`quiz_catchup_sessions` database table created on production droplet with cascading integrity).
  - In catch-up mode, the weekday drip lock is lifted: all 7 questions are immediately open and available, allowing members to study and answer at their own pace all at once or across 7 days.
- **Single Active Quiz Gating & Polite Encouragement**:
  - Enforced a strict single-active-quiz rule across both active current-week Sunday quizzes and past Sunday catch-ups.
  - If a member attempts to start another catch-up while currently having an active quiz (either this week's live Sunday quiz or another past catch-up), a gentle, polite modal appears:
    *"You have the chance to answer previous Sunday quiz after you finish this one, and you have 7 days to finish this one."*
  - Includes a direct "Go to Active Quiz" action button to smoothly guide the member back to finishing their in-progress challenge.
- **Dynamic Quiz Status, Submission & Hub Archive Integration**:
  - Updated `/api/quiz/status` to detect active catch-up sessions, unblock expired days, and return active countdown expiration.
  - Updated `/api/quiz/submit` to authorize past quiz submissions under valid catch-up windows and auto-mark `isCompleted: true` upon submitting the 7th challenge.
  - Updated `/api/quiz/history` to provide `catchupStatus` (`none`, `active`, `completed`, `expired`) and expiration timestamps.
  - Enhanced `/quiz/hub` Archive tab with clear status badges, a pre-flight catch-up briefing modal, and resume buttons.
  - Enhanced `/quiz` player with a dedicated 7-day catch-up banner and timer.

## [v2.71.6] — 2026-10-06
### Security & Access Control — Gated Sermon Resources & Downloads
- **Authentication & Membership Enforcement (`/resources`)**:
  - Gated the `/resources` route in `middleware.ts` and `app/(public)/resources/page.tsx` so unauthenticated visitors are automatically redirected to `/login?callbackUrl=/resources`.
  - Restricted access for pending accounts, routing them to the dashboard pending pastoral/admin approval.
  - Enhanced `app/(public)/login/page.tsx` to preserve and redirect back to `callbackUrl` upon successful authentication (both password and biometric/passkey).
- **Protected Presentation Download Endpoint (`/api/events/[id]/presentation/download`)**:
  - Added session authentication and member status verification to the presentation streaming API route, returning 401 Unauthorized for guests and 403 Forbidden for pending accounts.
- **Nginx Upload Shielding**:
  - Blocked raw direct HTTP downloads of presentation decks (`^/uploads/presentations/.*(\.pptx|\.pdf)$`) at the Nginx edge (returns 403 Forbidden), guaranteeing that presentation files are only downloadable through the authenticated Next.js streaming route.

## [v2.71.5] — 2026-10-06
### Fixed & Enhanced — Sermon Presentation & Slide Deck Download Naming
- **Clean & Engaging Slide Deck File Names (`lib/presentationUtils.ts`)**:
  - Implemented `getPresentationDownloadFilename()` utility to dynamically generate meaningful, human-readable file titles for sermon slide downloads (`.pptx` and `.pdf`).
  - Prioritizes the sermon commentary H1 title (e.g. `Kingdom Living Begins with a Kingdom Heart.pptx`), falling back to event title or original upload name instead of saving raw internal UUIDs (`4e409bf6-...pptx`).
  - Automatically sanitizes characters across OS filesystems (`Windows`, `macOS`, `Linux`) to ensure zero download or filename errors.
- **Dedicated Presentation Download API Route (`app/api/events/[id]/presentation/download/route.ts`)**:
  - Added streaming download endpoint providing RFC 5987 / RFC 6266 compliant `Content-Disposition: attachment; filename="..."; filename*=UTF-8''...` headers.
  - Ensures iOS Safari, Android WebViews, and desktop browsers reliably present the beautiful sermon title even when native anchor download attributes are ignored.
- **Resources, Sunday Quiz & Multimedia Integration**:
  - Updated `ResourcesClient.tsx`, `quiz/page.tsx`, and `MultimediaDashboardClient.tsx` to use the new download endpoint and explicit clean `download` attribute values.

## [v2.71.4] — 2026-10-05
### Fixed & Enhanced — Song Key Synchronization, Chord Detection & Device Transposition
- **Chord Sheet Key Integrity (`musicTheory.ts`, `useMusicTheory.ts`, `data/worship`)**:
  - Enhanced `getRootNote` and chord parsing in `musicTheory.ts` to preserve flats properly (e.g. `Db`, `Eb`, `Ab`, `Bb`), support uppercase accidental variants, and prioritize verse/chorus first chords when identifying chord charts' native pitch.
  - Improved `chartKey` deduction in `useMusicTheory.ts` to trust actual chord tokens whenever stored metadata conflicts, preventing semitone jumping on mislabeled songs.
  - Fixed 21 library songs with mismatching key headers in `data/worship/songs/` (including *Battle Belongs*, *Tribes*, *Forever*, *Because Of Jesus*, *Dalangpanan*, *Sa Gugma Mo*, *Faith*, *Gratitude*, *Goodness Of God*, and *Your Grace Is Enough*) and synchronized active setlists in `data/worship/setlists/`.
- **Transposition & Worship Leader Key Reset (`page.tsx`)**:
  - Normalized key comparison in `isKeySessionOverridden` using root pitch extraction (`getRootNote`) to avoid false-positive override indicators caused by minor tags or enharmonic formatting.
  - Enhanced `handleUnifiedRevertKey` to call `resetTranspose()`, reliably zeroing out any device transposition delta and clearing local storage overrides when reverting to the MD/Worship Leader key.
### Fixed & Enhanced — Two-Finger Scrolling Engine in Drawing Mode (iOS & Android)
- **Native Multi-Touch Two-Finger Scroll Engine (`DrawingCanvas.tsx`)**:
  - Implemented dedicated non-passive `{ passive: false }` native touch event listeners (`touchstart`, `touchmove`, `touchend`, `touchcancel`) on the annotation canvas to reliably intercept two-finger pinch/scroll gestures on iOS Safari and Android Chrome/APK.
  - Automatically aborts, clears, and redraws any transient dot caused by human finger stagger when Finger 1 hits the glass milliseconds before Finger 2 lands.
  - Dynamically calculates midpoint coordinates (`midY`, `midX`) and synchronously pans `#sheetWrapper` vertically and horizontally.
  - Releases pointer capture and locks out accidental single-finger strokes during two-finger dragging and for 200ms after fingers lift (`panCooldownUntilRef`).
  - Added smooth deceleration inertia momentum so two-finger flicking feels completely natural and native.
  - Integrated multi-pointer fallback tracking for desktop touchscreens and browser emulators.

## [v2.71.2] — 2026-10-05
### Fixed & Enhanced — Chords Key Integrity, Band Audio Cloud for All Musicians & Responsive Drawing Anchors
- **Accurate Key & Chords Alignment (`useSetlist.ts`, `useMusicTheory.ts`, `SongEditorModal.tsx`)**:
  - Fixed an issue where songs in setlists with customized or pre-transposed chord charts erroneously retained the master catalog's written key as `originalKey`.
  - In `useSetlist.ts`, dynamically resolved `originalKey` from the setlist item (`item.originalKey || (item.chords ? item.key : found.originalKey)`).
  - In `useMusicTheory.ts`, harmonized `chartKey` with `song.key` when detected chord root matches `song.key`, ensuring semitone distance calculations are zero for unchanged charts and strictly accurate when transposing.
  - In `SongEditorModal.tsx`, enhanced `handleKeyChange` to detect actual chords pitch before calculating transposition deltas, preventing unintended +4 or -4 semitone leaps.
- **Band Cloud Server & Audio Track Manager for All Instrument Players (`StageTopBar.tsx`, `app/band/page.tsx`)**:
  - Made the `🎧 Track` button visible to all band instrument players (not just MDs) so musicians can practice, attach, listen to, and calibrate backing tracks, click tracks, and vocal stems.
  - Added guest login prompt (`ConfirmModal`) when non-authenticated users tap Track / Audio Manager.
  - Extended the backtrack audio playback dock to be visible to all logged-in band members when audio stems/tracks are present.
- **Responsive Line & Section Anchoring for Stage Drawings (`SongSheet.tsx`, `DrawingCanvas.tsx`, `types/band.ts`)**:
  - Implemented dynamic DOM musical section and line anchoring (`data-sheet-line-index`, `data-section-name`, `id="sheet-line-${lIdx}"`).
  - Extended `DrawingPoint` with `lineIdx`, `sectionName`, `relX` (fractional line width), and `relY` (vertical offset from line top).
  - Updated `DrawingCanvas.tsx`'s `redraw` and `eraseStrokesAt` with a responsive anchor resolver so annotations stay pinned to the exact musical bars, lyrics, and chords across phones, tablets, and screen sizes, even when text reflows or font size scales.

## [v2.71.1] — 2026-10-01
### Fixed & Enhanced — Deep Linking to Comments & Posts with Pulsation Effect
- **Deep Linking to Comments (`app/api/posts/[id]/comments/route.ts`)**:
  - Updated comment and reply notification links from generic `/feed?post=${postId}` to include the comment ID: `/feed?post=${postId}&comment=${comment.id}` across top-level comments, parent replies, and @mentions.
- **Targeted Single Post Resolution in Community Feed (`app/api/posts/route.ts`, `app/(app)/feed/FeedClient.tsx`)**:
  - Added support for `postId` query parameter in `/api/posts` to fetch an exact post with full author, photos, reactions, and count formatting.
  - In `FeedClient.tsx`, added a deep-link hook that checks if a linked `?post=ID` is absent from page 1 results (e.g. posts from weeks ago) and automatically fetches and prepends it to the feed list so that it is guaranteed to render.
- **PostCard & CommentDrawer Deep Linking with Pulsation Highlight (`components/feed/PostCard.tsx`, `components/feed/CommentDrawer.tsx`)**:
  - Restored drawer opening when `comment` or `comments=1` parameter is present in the deep-link URL.
  - Connected the `.hgf-pulse-highlight` teal box-shadow animation from `app/globals.css`:
    - When deep-linking to an exact comment: opens the drawer, scrolls smoothly to `comment-${id}`, and triggers `.hgf-pulse-highlight` on the comment bubble to guide the user's eye.
    - When deep-linking to a post without a specific comment: smoothly scrolls the post card into center view and applies `.hgf-pulse-highlight` to the card container.
  - Preserved backward compatibility for older notifications in `NotificationBell.tsx` and `NotificationsClient.tsx` by directing legacy comment notifications to `/feed?post=ID&comments=1`.
- **Modals & Accessibility Safety (`components/feed/CommentDrawer.tsx`)**:
  - Replaced native browser `confirm()` with `ConfirmModal` for comment deletion.
  - Toggled `hgf-modal-open` class on `document.body` whenever the comment drawer is opened or closed, preventing mobile bottom-dock overlap.

## [v2.71.0] — 2026-09-30
### Added & Changed — SMS 18+ Age Baseline, Mobile Deduplication (Husband Priority) & Template Revamp
- **SMS Age Baseline (18+ Only) (`app/api/sms/reminders/check/route.ts`, `app/api/birthdays/check/route.ts`)**:
  - Enforced a strict 18-and-above baseline for all outbound SMS campaigns, reminders, and birthday alerts.
  - Automatically excludes all kids and minors 17 and below using exact date-of-birth age calculation.
  - Excludes the `Kids` age group and unverified `Youth` without birthdates to conserve telecom credits and avoid messaging minors.
- **Single SMS per Mobile Number Deduplication (`app/api/sms/reminders/check/route.ts`)**:
  - Grouped and deduplicated eligible recipients by normalized Philippine mobile number (`formatPhoneNumber`).
  - When multiple family members share the same phone number (e.g., husband and wife), the system deterministically picks the husband/male recipient (or older adult), sending exactly 1 SMS instead of duplicate messages.
- **Eliminated Redundant Sender Tags (`lib/smsTemplates.ts`, `app/api/admin/sms/settings/route.ts`, `app/api/marketplace/prospects/route.ts`)**:
  - Removed all redundant `HGF:` prefixes and `-HGF` suffixes across all reminder, birthday, and prospect SMS templates, as telecom SenderID masks (`HGF Church` / `HGF Connect`) already display on mobile devices.
- **Revitalized Urgent Reminder Templates (`lib/smsTemplates.ts`, `app/api/sms/reminders/check/route.ts`)**:
  - Replaced stripped-down, awkward text (`Come worship!?`) with rich, uplifting Scripture hooks and warm invites (`See you there!`).
  - Included Bible verses across all urgent reminder triggers.
  - Optimized template lengths to maximize up to ~150 characters while strictly remaining within the 160-character (1 credit) GSM-7 limit.
  - Enhanced `fitToGsmSingleCredit` safety trimmer to strip redundant prefixes/suffixes and gracefully step down sign-offs before trimming verses.

## [v2.70.6] — 2026-09-26
### Added & Changed — HGF Worship Team Setlist & Chords Branding, Full Multi-Platform OG Images & High-Res App Icons
- **App Rebrand — "HGF Worship Team Setlist & Chords" (`app/band/layout.tsx`, `manifest-band.json`, `strings.xml`, `BandInstallModal.tsx`, `install/page.tsx`)**:
  - Rebranded the musician companion tool from "HGF Band" to "HGF Worship Team Setlist & Chords" (short name: "HGF Worship").
  - Configured comprehensive Open Graph metadata with rich title, description, and multi-format preview imagery.
  - Added Twitter / X `summary_large_image` card configuration.
  - Updated Android `app_name` string in `strings.xml` to `HGF Worship`.
- **Multi-Format Open Graph (OG) Images (`public/og-band.png`, `public/og-band.jpg`, `public/og-band-square.png`)**:
  - Standard 1.91:1 Landscape OG Image (`1200x630` px) tailored for Facebook, LinkedIn, Twitter/X large cards, and iMessage previews, featuring the studio portrait with soft blurred ambient edges so no faces or instruments are cropped.
  - Square OG Image (`800x800` px) tailored for WhatsApp, Telegram, and compact social feed embeds.
  - Clean unbranded version (`public/og-band-clean.png`) for background use.
- **PWA & Android App Launcher Icons (`public/icons/`, `android/app/src/main/res/`)**:
  - Generated crisp, safe-zone padded app icons (`512x512`, `192x192`, `180x180`, `favicon.ico`, `favicon-32x32.png`, `favicon-16x16.png`, and `apple-touch-icon.png`).
  - Generated Android maskable adaptive icon (`icon-maskable-512.png`) with 15% inner padding to prevent OS circle/squircle masking from clipping band members.
  - Updated native Android APK mipmap launcher icons across `mdpi`, `hdpi`, `xhdpi`, `xxhdpi`, and `xxxhdpi`.

## [v2.70.5] — 2026-09-26
### Fixed — Audio Scrubber Smooth Scrubbing, Instant Timeline Section Jump & Generous Bottom Sheet Clearance
- **Smooth Audio Scrubber Buffer Dragging & Auto-Play (`AudioPlaybackDock.tsx`, `useAudioPlayback.ts`)**:
  - Added local scrub state (`isScrubbing`, `scrubTime`) to `AudioPlaybackDock` preventing `<input type="range">` from snapping back or jittering under fingers while dragging the buffer.
  - Commits seek cleanly on pointer release (`onPointerUp`, `onTouchEnd`, `onKeyUp`) and automatically initiates playback from that timeline point if paused.
  - Tapping arrangement chapter chips (e.g. "Interlude", "Chorus", "Bridge") or pressing Next/Prev Section buttons now automatically seeks frame-accurately and triggers immediate playback without requiring a manual Play button tap.
- **Accurate Timeline Seeking & Metadata Preload (`useAudioPlayback.ts`)**:
  - Removed inexact `fastSeek()` which was causing seeks to be delayed, jump to wrong keyframes, or feel out of sync.
  - Added `pendingSeekRef` in `useAudioPlayback` to capture early timeline seeks/jumps prior to `loadedmetadata` / `canplay` without dropping or resetting to 0:00.
  - Configured `audio.preload = 'auto'` so track audio data buffers immediately upon selection.
- **Generous Bottom Clearance for Long Songs (`SongSheet.tsx`, `app/band/page.tsx`)**:
  - Added `hasPlaybackDock` prop to `SongSheet`, boosting bottom padding to `calc(env(safe-area-inset-bottom, 0px) + var(--browser-dock-offset, 0px) + 280px)` whenever the audio playback dock is active.
  - Guarantees that the bottom-most chords of long songs (such as "Oceans") can be scrolled completely above both the navigation dock and audio dock without clipping.

## [v2.70.4] — 2026-09-26
### Fixed — Complete Decoupling of Audio Playback from Sheet Scrolling & Volume Slider Stress-Test Stability
- **Completely Decoupled Audio Playback from Sheet Scrolling (`SongSheet.tsx`, `app/band/page.tsx`)**:
  - Permanently removed all playback-driven continuous animation frame scroll loops and recalibration timeouts from `SongSheet`. Audio playback is now strictly for audio output (mp3/wav) and never touches, moves, or freezes scroll position.
  - Removed `playbackState` prop and removed `playbackState.isPlaying` block from user auto-scrolling (`isAutoScrolling`), allowing MDs and musicians to freely swipe, touch-drag, scroll, and toggle speed/pace auto-scroll without any interference or freezing from audio playback.
  - Always keep planned duration timer visible and interactive regardless of playback state.
- **Volume Stress-Test Stability & Zero-Stall Audio (`useAudioPlayback.ts`)**:
  - Replaced `cancelScheduledValues` and `setValueAtTime` with direct synchronous assignment `gain.value = targetVol` and direct `audio.volume = targetVol; audio.muted = muted;`, eliminating WebKit/Chromium audio decoder pipeline stalls during rapid slider dragging.
  - Made `initWebAudio` a stable zero-dependency callback, eliminating spurious audio element teardowns and AudioContext closures on volume changes.
  - Set empty dependency array `[]` on audio element lifecycle mount effect to ensure the persistent audio element is never unmounted during active playback.
  - Throttled `localStorage` writes to prevent main-thread I/O bottlenecks during rapid volume gestures.

## [v2.70.3] — 2026-09-26
### Fixed — Ambient Pad Web Audio Volume Engine, Audio Playback Stability & Setlist Sorting Lock & Worship Leader Space Visibility
- **Ambient Pad Web Audio Volume Engine (`padSynth.ts`, `AmbientPadModal.tsx`)**:
  - Engineered Web Audio API `AudioContext` with `masterGain` and dual deck gain nodes (`gainDeckA`, `gainDeckB`) for `AmbientPadPlayer`, resolving the limitation where `audio.volume` is ignored on iOS Safari and mobile WebViews.
  - Master volume adjustments now execute immediately on all platforms without waiting for or colliding with 3.0s crossfade intervals.
  - Added real-time continuous input (`onInput` + `step="0.01"`) on the pad volume slider in `AmbientPadModal`.
- **Audio Backtrack Playback & Volume Reliability (`useAudioPlayback.ts`)**:
  - Eliminated audio interruptions by indexing loaded tracks with `loadedTrackKeyRef`, preventing re-rendering components from resetting currentTime to 0 or pausing playback mid-song.
  - Removed volume dependencies from the audio loading effect to prevent spurious audio reload cycles when adjusting playback volume.
  - Added `crossOrigin = 'anonymous'` and `playsInline` to prevent tainted canvas/media element CORS silences on Web Audio.
- **Locked Setlist Sorting for Non-Login Users (`SetlistSidebar.tsx`)**:
  - Gated setlist reordering (`isSetlistSortingEnabled`) strictly to logged-in users, hiding drag handles and step reorder buttons for guests.
  - Locked sort mode to `🔒 Setlist Order (Locked)` for guest viewers in active setlists, preventing non-login users from altering song sequence.
- **Worship Leader Space Role Scoping (`SongSheet.tsx`)**:
  - Scoped the Worship Leader Space (`🎙️ Worship Leader Space`) strictly to worship leaders and admins, explicitly hiding it from musician roles (MD, drummer, bassist, guitarist, keyboardist, sound, etc.) and non-logged-in users.

## [v2.70.2] — 2026-09-26
### Added / Changed — URL Copy & App Reload on Logo, Device vs Personal Sheet Lyrics Storage, Non-Login View-Only Access & MD Worship Leader Key Integrity
- **Top Header Logo App Reload & URL Copy (`StageTopBar.tsx`, `NavigationDock.tsx`)**:
  - Removed redundant floating refresh FAB (`🔄`) from the bottom navigation dock.
  - Upgraded the top header logo button (`🎼` / `🔗` shortlink `https://hgfapp.link/chords`) to perform a simultaneous URL copy, client cache purge (`caches.keys()`), service worker update/unregistration, and full application reload to guarantee instantaneous client updates.
- **Device-Stored (Guests) vs. Personal Database (Logged-In Members) Sheet Customization (`SongEditorModal.tsx`, `SongSheet.tsx`, `app/band/page.tsx`, `/api/worship/scratch`)**:
  - Non-logged-in users editing song lyrics/chords save customizations strictly to device memory (`localStorage`), leaving the church library untouched.
  - Logged-in band members save personal customized song charts to their user account database (`/api/worship/scratch`), automatically syncing across all their personal devices.
  - Admins and Musical Directors (MD) have dual-mode options: publish changes to the Church Master Library or save to their personal sheet.
  - Added a `👤 My Sheet ↺` / `📱 Device Sheet ↺` badge with one-tap revert to restore the Church Master chord chart at any time.
- **Access Control & View-Only Mode for Non-Login Users (`SetlistSidebar.tsx`, `app/band/page.tsx`)**:
  - Gated song additions, scraper imports, and setlist management behind a login check modal (`ConfirmModal`).
  - Restricted song deletion in library to Admin and MD roles only.
- **Preserved Official MD Key Chords Role & Worship Leader Key Reference (`app/band/page.tsx`, `StageTopBar.tsx`, `KeyPickerModal.tsx`)**:
  - Maintained the MD role authority where the MD's setlist key (or master song key) remains the official worship leader key.
  - Any band member or viewer can freely transpose on their device without mutating the church setlist key for others.
  - The `WL: [Key] ↺` button remains active in `StageTopBar` to instantly reset back to the official key set by the MD.

## [v2.70.1] — 2026-09-26
### Changed / Fixed — Auto-Scroll Speed Default, Floating Badge Removal & Immersion Toast Silencing
- **Default Auto-Scroll to Speed Mode (`app/band/page.tsx`, `AutoScrollBar.tsx`)**:
  - Changed the initial auto-scroll mode from Pace (`duration`) to Speed (`speed`).
  - The scroll control bar defaults to raw speed slider mode (`⚡ Speed`), allowing immediate tempo adjustment.
  - Tapping `⚡ Speed` smoothly toggles to Pace mode (`⏱️ Pace`) and reveals song arrangement target duration controls.
- **Removed Floating Time Badge on Scroll FAB (`NavigationDock.tsx`)**:
  - Removed the duration badge overlay from the floating `📜` scroll button in the stage dock to eliminate visual clutter and confusion.
- **Silenced Double-Tap Immersion Mode Toast Notification (`app/band/page.tsx`)**:
  - Double-tapping the sheet still toggles stage immersion mode cleanly (hiding/restoring docks, headers, and controls), but no longer shows the intrusive popup toast notification.

## [v2.70.0] — 2026-09-26
### Added / Changed — Lyrics-Only Mode, Worship Leader Space, Interlocked Chords & Band Member Accounts
- **Interlocked Chord-to-Word Alignment & Responsive Wrapping (`app/band/lib/musicTheory.ts`, `SongSheet.tsx`)**:
  - Implemented atomic `ChordLyricPair` token architecture. Chords are now vertically locked to their corresponding word/syllable using inline-flex columns.
  - Chords and lyric words stay bonded together at any font size (12px to 32px) and screen width; when a line wraps, the chord and word wrap together as one unit without drifting or splitting onto separate lines.
- **Lyrics-Only Mode for Singers (`NavigationDock.tsx`, `SongSheet.tsx`, `app/band/page.tsx`)**:
  - Added a floating `🎤 LYRICS` toggle FAB in the navigation dock that allows vocalists and backup singers to toggle chords off with one tap.
  - When active, all chords and instrumental spacers are hidden, displaying clean, distraction-free, continuously wrapped lyrics.
- **Worship Leader Personal Space & Exhortation Card (`SongSheet.tsx`, `SongEditorModal.tsx`, `app/band/page.tsx`)**:
  - Added a dedicated "Worship Leader Space" card positioned directly before the lyrics/chords on stage.
  - Displays intro cues, scripture readings (e.g. Psalms), exhortation messages, and prayer direction before the song starts.
  - Worship leaders and admins can tap `✏️ Edit Cues` to write or update cues with quick template presets (`+ Scripture Verse:`, `+ Intro Cues:`, `+ Exhortation:`, `+ Prayer Focus:`).
- **Decoupled Follower Scroll from MD Audio Playback (`app/band/page.tsx`)**:
  - Removed forced auto-scroll mirroring for setlist followers when the MD plays backtracks. Band members under the same setlist retain complete independent scroll control.
- **Setlist Creation UI Overhaul & Worship Leader Selection (`SetlistAdminModal.tsx`)**:
  - Overhauled setlist creation modal layout with comfortable 42px touch targets and non-overlapping responsive flow.
  - Added dedicated Worship Leader selector with preset quick-tap pills and dropdown for official leaders (`Ryan`, `Karen`, `Vanneza`, `Darlene`, `Tanna`) plus an expandable `✍️ + Custom / Guest` write-in field.
- **Band Accounts for Worship Leaders & Backup Singers (`data/worship/users.json`, `app/api/worship/users/route.ts`, `BandAdminModal.tsx`)**:
  - Added accounts with default password `Godisgood`:
    - Worship Leaders: `ryan` (Admin / Worship Leader), `karen`, `vanneza`, `darlene`, `tanna`.
    - Backup Singers: `andrea`, `debbie`, `hanna`.
  - Added explicit `'leader'` and `'backup_singer'` role options and distinct color badges in Band Admin Modal.

## [v2.69.0] — 2026-09-25
### Changed / Optimized — SMS Credit Conservation & 1-Credit (160 Character) Overhaul
- **Strict 1-Credit (< 160 Chars) Event Reminder Templates & Short Verses (`lib/smsTemplates.ts`)**:
  - Replaced long verbose Bible verse quotations (previously 100-140 chars) with concise, punchy scripture hooks (30-45 chars).
  - Redesigned reminder templates across all categories (`sunday_service`, `prayer_meeting`, `bible_study`, `special_event`, `grace_night`, `other`) to fit within single-credit GSM-7 limits (~125-135 characters total with dynamic variables).
  - Introduced `fitToGsmSingleCredit(message, 160)` safety guard that dynamically trims or removes verse quotes before clamping to guarantee no reminder ever spills into a 2nd credit.
- **Eradicated Excessive Reminder Cadence (`app/api/sms/reminders/check/route.ts`)**:
  - Reduced reminder frequency from 3-4 reminders per event down to **exactly 1 reminder** (scheduled 1 day prior, e.g. Saturday afternoon for Sunday service).
  - Removed `fiveday` and `threeday` reminders completely, cutting event reminder SMS transmissions by 66%.
  - Added short date formatting (`Sun, Sep 27`) and capped location strings to 20 characters to preserve credit budget.
- **Removed Redundant Attendance Confirmation SMS (`app/api/sms/batches/process/route.ts`)**:
  - Intercepted batches with `source === "attendance"` in the central batch processor, marking them completed with skipped status to prevent sending attendance SMS via the gateway.
- **Removed Account Activation / Approval SMS (`app/api/members/[id]/route.ts`)**:
  - Removed automatic SMS notification upon member registration approval from pending to active status.
- **Optimized Marketplace & Birthday SMS to 1 Credit (`marketplace/prospects`, `admin/sms/settings`)**:
  - Shortened buyer prospect SMS to fit within 1 credit (<160 chars).
  - Shortened default birthday template and verses, stripping emojis to preserve GSM-7 encoding (160 chars) and prevent UTF-16 / UCS-2 credit penalties.
- **Removed Ministry Review Approval SMS (`app/api/ministries/review/route.ts`)**:
  - Ministry approvals now rely exclusively on in-app notifications.

## [v2.68.14] — 2026-09-25
### Fixed — Android WebView & Mobile Audio Playback Volume & Mute Control
- **Hardware-Level Digital Attenuation via Web Audio API `GainNode` (`useAudioPlayback.ts`)**:
  - Replaced native `HTMLAudioElement.volume` calls with a dedicated Web Audio API `GainNode` pipeline (`createMediaElementSource` → `GainNode` → `destination`).
  - Android WebView (Chromium) and iOS Safari notoriously ignore programmatic writes to `HTMLAudioElement.volume` (locking audio output strictly to system maximum). Routing audio through a hardware `GainNode` allows precise 0% to 100% digital volume attenuation and 0-gain full muting on Samsung Galaxy S21 Ultra and all mobile devices.
- **Explicit `audio.muted` Synchronization**:
  - Explicitly synchronized `audioRef.current.muted = isMuted` and `gainNode.gain.setValueAtTime(isMuted ? 0 : volume, ...)` on all mute toggles and track switches, guaranteeing instant complete silence when muted.
- **Real-Time Touch Slider Scrubbing & Percentage Indicator (`AudioPlaybackDock.tsx`)**:
  - Attached `onInput` event listener to the volume slider so sliding your finger adjusts the volume continuously in real-time instead of waiting for touch release.
  - Added a responsive volume percentage badge (`0%` - `100%`) alongside the slider with touch-action isolation.

## [v2.68.13] — 2026-09-25
### Added / Changed — Android Band APK v1.1.0 Release & Active Version Detection
- **Native Android APK Bumped to v1.1.0 (`versionCode = 2`, `versionName = 1.1.0`)**:
  - Rebuilt and signed release binary (`public/downloads/hgf-band.apk`, MD5: `b4be6c668a34fab6bc68dee28d0a8e02`).
  - Updated User-Agent to `HGFBandApp/1.1.0` and exposed `window.AndroidBand.getAppVersion()` and `getVersionCode()`.
  - Completely eliminates native `SwipeRefreshLayout` circular arrow spinner on Android 14/15 devices (Samsung Galaxy S21 Ultra, etc.).
- **Live Device & Version Detection in Band Install Modal (`BandInstallModal.tsx`)**:
  - Automatically identifies whether the user is on the native Android APK (`APK v1.0` vs `APK v1.1.0`) or on `Web v2.68.13`.
  - Displays a dynamic badge in the modal title: `You're on: APK v1.0` or `You're on: Web v2.68.13`.
  - If running on `v1.0`, displays an alert banner explaining that an update to `v1.1.0` is required to fix the pull-to-refresh reload bug.
  - If running on `v1.1.0`, confirms device is up to date with native pull-to-refresh disabled.
- **Updated Install Portal & Download Cards (`/band/install`, `BandInstallModal.tsx`)**:
  - Clear label: `Download HGF Band APK (v1.1.0)` with package metadata (`ph.houseofgrace.band • Build v1.1.0`).
  - Added device status badge to `/band/install` page header so musicians visiting the web link immediately see what version they are on.

## [v2.68.12] — 2026-09-25
### Fixed — Android Band APK Bridge Swipe-To-Refresh Lock & Clean Release Binary
- **Active AndroidBand APK Bridge Lock (`page.tsx`, `SongSheet.tsx`)**:
  - Automatically invokes `window.AndroidBand.setSwipeRefreshEnabled(false)` on mount, on touchstart, and via interval.
  - Instantly disables the native Android `SwipeRefreshLayout` circular arrow inside existing installed APKs on Samsung S21 and other Android devices without requiring immediate manual re-installation.
  - Musicians can now swipe downwards smoothly to reach Verse 1 from Chorus/Bridge without triggering involuntary page reloads or touch interception.
- **Rebuilt & Published Clean Universal APK (`public/downloads/hgf-band.apk`)**:
  - Recompiled release APK with Gradle 8.9 and OpenJDK 21 from native source (`ph.houseofgrace.band`).
  - Completely stripped `SwipeRefreshLayout` from the native Android XML hierarchy and enabled `overScrollMode = never` on `WebView`.

## [v2.68.11] — 2026-09-25
### Fixed — Universal Eradication of Pull-To-Refresh on Android (Web, PWA & Native APK)
- **Universal Browser Pull-To-Refresh Disabled (`globals.css`, `page.tsx`, `SongSheet.tsx`)**:
  - Enforced `overscroll-behavior: none !important` and `overscroll-behavior-y: none !important` on `html, body`.
  - Added `overscrollBehavior: 'none'` and `overscrollBehaviorY: 'none'` to the `/band` page root and the `#sheetWrapper` teleprompter container.
  - In Android Chrome and mobile browsers, this informs the Chromium compositor to disable the browser's native blue reload spinner and prevent page refresh gestures when dragging downwards at `scrollTop = 0`.
- **Hardware-Level Downward Drag Interceptor (`SongSheet.tsx`)**:
  - Added a non-passive `touchmove` event listener to `#sheetWrapper` that intercepts and prevents downward drag default behavior strictly when the user is parked at `scrollTop <= 0`.
  - Upward and downward scrolling through chords and lyrics remains 100% fluid, silky-smooth, and responsive without freezing.
- **Native Android APK Layout Cleanup (`activity_main.xml`, `MainActivity.kt`)**:
  - Completely removed `SwipeRefreshLayout` from the native Android app layout, housing `WebView` directly inside `RelativeLayout`.
  - Configured `webView.overScrollMode = View.OVER_SCROLL_NEVER`, ensuring Android touch interceptors never capture or interrupt stage teleprompter scrolling.

## [v2.68.10] — 2026-09-25
### Fixed & Enhanced — Rock-Solid Double-Tap Calibration, Anti-Flutter Cooldown & Floating "Show Tools" Button
- **Fixed Inconsistent Double-Tap Flutter & Accidental Rapid Toggling (`page.tsx`)**:
  - Added a 450ms hardware debounce lock to `handleToggleImmersionMode`.
  - Strictly prevents rapid double-toggling or stutter where a synthetic mouse `dblclick` immediately un-toggled the immersion mode 300ms after a touch double-tap was already handled.
- **Calibrated Double-Tap Touch Recognition Tolerances (`SongSheet.tsx`)**:
  - Increased finger drag tolerance from 18px to 30px to accommodate natural finger squash, roll, and thumb jitter during rapid taps.
  - Expanded tap spacing tolerance from 36px to 60px so natural thumb spacing between tap 1 and tap 2 never rejects the gesture.
  - Widened the double-tap timing window from 360ms to 480ms, making double-tap responsive and effortless without requiring hyper-fast finger speed.
  - Added synthetic `dblclick` event suppression (`lastHandledTouchTapRef`) so desktop mouse double-clicks work on PC/Mac while touchscreens never double-fire.
- **Dedicated Floating "Show Tools" Button in Immersion Mode (`page.tsx`)**:
  - Added a floating glassmorphic pill button (`[ 👁️ Show Tools ]`) at the top right of the screen whenever immersion mode is active.
  - Band members can now exit clean immersion mode anytime with a single tap, eliminating all stage stress or reliance on gesture timing while playing instruments.

## [v2.68.9] — 2026-09-25
### Removed, Added & Enhanced — Pure Native Android Scrolling, Floating Force Cache Refresh & Sheet Music Logo
- **Removed Finicky Pull-to-Refresh (`SongSheet.tsx`)**:
  - Completely eradicated web pull-to-refresh mechanics, elastic drag thresholds, and `overscrollBehaviorY` restrictions from the song sheet.
  - Eliminated touch-scroll freezing and false pull-to-refresh triggers when Android musicians scroll upward to the top of lyrics or chords.
  - Teleprompter scrolling is now 100% native, unhindered, and silky-smooth across all Android, iOS, and desktop browsers.
- **Dedicated Floating Force Refresh & Cache Clear FAB (`NavigationDock.tsx`, `page.tsx`)**:
  - Added a dedicated floating circular `🔄` button placed directly on top of the BPM metronome pill in the stage dock.
  - Tapping this button forcefully unregisters old service worker caches, clears browser cache storage, and refetches fresh songs, lyrics, and setlists directly from the cloud without disrupting the session.
  - Includes a smooth 360-degree spinning animation while refreshing and a confirmation toast notification banner (`✅ Sheet lyrics & app updated!`).
- **Logo Icon Updated to Sheet Note Emoji (`StageTopBar.tsx`, `install/page.tsx`)**:
  - Replaced the guitar emoji (`🎸`) with the musical score / sheet note emoji (`🎼`) on the main stage top bar brand button and PWA/APK installation screens.

## [v2.68.8] — 2026-09-25
### Fixed & Added — Pointer Capture Drawing, Strict MD Playback Scoping, Audio Pacing Auto-Sync & Double-Tap Immersion Mode
- **Playback Audio Duration Auto-Sync to Pacing Scroll Tool (`page.tsx`)**:
  - Automatically defaults the song's pacing duration to the total time of an uploaded or existing audio backtrack (e.g. `8:09`), matching audio duration in real-time as metadata loads or when tracks are uploaded.
  - Preserves user flexibility: any musician can still adjust or override the duration using the pacing steppers (`+/-`) or duration picker modal without altering the underlying track file.
- **Strict MD Playback Controller Scoping (`page.tsx`, `StageTopBar.tsx`)**:
  - Restricted the floating `AudioPlaybackDock` and `AudioStorageModal` strictly to Musical Directors (`isUserMD`), removing all legacy bypasses for regular musicians or uploader matches.
  - Scoped the `🎧 Track` button in `StageTopBar` so non-MD users cannot see or open audio playback controls.
- **Double-Tap Clean Stage Immersion Mode (`page.tsx`, `SongSheet.tsx`)**:
  - Implemented responsive double-tap gesture (and double-click on desktop) across all scenes to instantly hide the top bar, bottom navigation dock, auto-scroll bar, and sidebar, displaying only lyrics and chords in pure clean mode.
  - If a playback track exists, renders a discreet floating pull-pill at bottom center (`🎧 MM:SS / MM:SS [▲ Player]`) for the MD to expand or hide playback controls without leaving clean mode.
  - Double-tapping anywhere on the song sheet restores all stage tools and docks immediately.
- **Pointer Events API & Palm Rejection for Drawing (`DrawingCanvas.tsx`)**:
  - Upgraded freehand drawing engine from legacy touch events to the modern Pointer Events API (`onPointerDown`, `onPointerMove`, `onPointerUp`) with active `setPointerCapture`.
  - Added palm rejection (`activePointerIdRef`) and gesture isolation: fast circles, loops, and horizontal lines now draw continuously and smoothly without cutting off, dropping strokes, or triggering browser swipe-navigation gestures.

## [v2.68.7] — 2026-09-25
### Fixed & Enhanced — Smooth 60fps/120fps Playback Auto-Scroll, MD Live Whiteboard Streaming & Setlist Jump Fix
- **Smooth 60fps/120fps Continuous Auto-Scroll (`SongSheet.tsx`)**:
  - Replaced discrete 250ms HTMLAudioElement `ontimeupdate` scroll jumps with a continuous 60fps/120fps `requestAnimationFrame` lerp loop (`scrollTop += diff * 0.25`).
  - Completely eliminated the jittery / "jelly" rubber-band effect during backtrack audio playback on iOS Safari ProMotion and Android devices.
- **MD Playback Broadcast & Dynamic Setlist Resolution (`page.tsx`)**:
  - Centralized `isUserMD` authority to reliably recognize Ren across NextAuth session profile (`renz kristofferd` / `Renz Kristoffer`), band aliases, and `MD` roles.
  - Implemented dynamic `effectiveSetlistId` that automatically resolves the setlist containing the active song, ensuring MD playback broadcasts and follower polling communicate on the exact same channel even if the setlist dropdown was not tapped.
  - Follower devices immediately force-transfer to the MD's active song and lock into the MD's playback timeline with network latency calibration.
- **Sub-Second Live Whiteboard Streaming (`/api/worship/drawings/live`, `DrawingCanvas.tsx`, `page.tsx`)**:
  - Created high-speed in-memory live drawing broadcast endpoint (`/api/worship/drawings/live`).
  - When the MD draws, strokes are broadcast with zero delay, and followers poll every 400ms to stream strokes in real time like a live chat / whiteboard stream.
  - Non-MD musicians' drawings remain strictly personal and private to their own devices only.
- **Purged Legacy Drawing Artifacts**:
  - Removed legacy local storage migration code that repeatedly restored the test circle stroke under Ryan's account on "Awesome In This Place".
  - Cleared legacy canvas strokes and decoupled drawing sync tick from `DrawingCanvas` mounting key to prevent canvas flicker.

## [v2.68.6] — 2026-09-25
### Fixed & Enhanced — The Band Stage Tool: MD Playback Force-Transfer & Stage Timeline Sync Lockstep
- **MD Playback Force Song Transfer (`app/band/page.tsx`)**:
  - When the Musical Director (e.g. `Ren (MD)` or any user with `role === 'MD'`) taps Play on backtrack playback, all band members viewing that same setlist are immediately force-transferred to the song the MD is playing.
  - Instantly synchronizes timeline position (`currentTime`) with network latency compensation (`latencySec = (Date.now() - sync.timestamp) / 1000`), locking follower screens directly to the MD's playback position.
- **Intermittent & Slow Connection Recovery**:
  - Resilient stage sync: band members with slow or intermittent connections immediately jump to the MD's exact song and calibrated timeline position upon reconnection.
  - Added instantaneous polling triggers for `online`, window `focus`, and `visibilitychange` events, accompanied by high-speed 800ms stage polling.
- **Strict Active Setlist Boundary**:
  - Song jump and playback lockstep apply ONLY to band members currently on the same active setlist.
  - Band members outside the setlist (e.g. browsing the song library, creating or editing songs, drafting another setlist) are completely unaffected and navigate freely without disruption.
- **SongSheet Lockstep Recalibration (`SongSheet.tsx`)**:
  - Enhanced auto-scroll synchronization to immediately recalculate chart scroll position when a song transfers, aligning the chord sheet to the MD's live playback percentage with zero layout lag.

## [v2.68.5] — 2026-09-25
### Fixed & Enhanced — The Band Stage Tool: MD Global vs User-Level Personal Drawings & Stage Playback Dock Scoping
- **Stage Playback Dock Visibility Scoping (`page.tsx`)**:
  - Musical Director (MD, e.g. `Ren (MD)`) and Admin (e.g. `Ryan (Admin)`) now ALWAYS have playback controls and the bottom player dock visible for any song with an audio track.
  - Regular musicians reading chord charts only see the player dock if they personally created or uploaded the track, keeping their screen uncluttered.
  - Backfilled `uploadedBy: "user-ren"` across legacy tracks on droplet server (`Faith`, `Awesome In This Place`, `Oceans Where Feet May Fail`).
- **Strict MD Global vs User-Level Personal Drawing Layers (`DrawingCanvas.tsx`, `page.tsx`, `/api/worship/drawings`)**:
  - **MD Global Layer**: Only the Musical Director (`role === 'MD'`) has authority to make global drawings. MD strokes (`scope: 'global'`) are persisted to the server song definition and sync in real time across all band members on stage.
  - **Personal User Layer**: Drawings made by non-MD users (including Ryan/Admin and regular musicians) are strictly user-level (`scope: 'user'`). They are saved to isolated user storage (`localStorage` + `/api/worship/drawings`) and NEVER overwrite the global song drawing.
  - **Layered Visibility**: Non-MD musicians view the MD's global stage annotations with their own personal notes rendered seamlessly on top. Personal drawings from other non-MD members are completely isolated and invisible to others.
  - Non-MD users cannot erase or clear the MD's global strokes, protecting the director's annotations during live performance.
  - Migrated previously saved global strokes under `user-ryan` into private personal drawings on droplet server, removing them from the global song layer.

## [v2.68.4] — 2026-09-25
### Fixed & Enhanced — The Band Stage Tool: Upcoming-to-Previous Setlist Ordering Across All Selectors
- **Upcoming-to-Previous Sorting Engine (`sortSetlists.ts`, `/api/worship/setlists`, `useSetlist.ts`)**:
  - Implemented `sortSetlistsUpcomingFirst` across both server API and client state management.
  - Future and upcoming dates (`serviceDate >= today`) are prioritized at the very top of all dropdowns and selection lists, ordered chronologically starting with the soonest upcoming service.
  - Past dates (`serviceDate < today`) are listed immediately following in reverse chronological order (most recent first), followed by undated drafts.
- **StageTopBar Header Dropdown (`StageTopBar.tsx`)**:
  - Center setlist selector automatically lists the upcoming event setlist first.
  - Added clean date tags (e.g. `• Sep 27`) and `✨` sparkle emojis on upcoming setlists to make the next scheduled service immediately distinguishable on stage.
- **Setlist Sidebar & Modals (`SetlistSidebar.tsx`, `SetlistAdminModal.tsx`)**:
  - Sidebar top setlist dropdown and row assignment pickers now sort from upcoming to previous with formatted date indicators.
  - In `SetlistAdminModal`, upcoming setlists display an eye-catching teal `UPCOMING` badge and elevated styling at the top of the manager list.

## [v2.68.3] — 2026-09-25
### Fixed & Enhanced — The Band Stage Tool: Android APK Touch Drag Setlist Sorting & Setlist View Modes
- **Android APK Native Touch Drag Sorting (`SetlistSidebar.tsx`)**:
  - Fixed an issue on Android APK where touch dragging to reorder songs in a setlist failed, caused unwanted list scrolling, or prematurely closed the sidebar.
  - Replaced React delegated touch events on the drag handle with a native non-passive (`{ passive: false }`) `TouchDragHandle` component: calling `e.preventDefault()` on `touchstart` directly suppresses Android Chromium WebView scroll gesture recognizers and guarantees the touch stream is never aborted with `touchcancel`.
  - Attached window-level native non-passive `touchmove`, `touchend`, and `touchcancel` listeners during drag operations with dual-strategy target row detection (`elementFromPoint` + vertical bounding box fallback), ensuring 60fps tracking even if the user's thumb drifts horizontally outside the handle.
  - Implemented 450ms click suppression (`suppressClickRef`) on drag release, stopping Android's synthetic touchup click from inadvertently selecting the song row or dismissing the sidebar.
  - Upgraded 1-tap reorder step buttons (`▲` / `▼`) to `26px x 18px` with `e.stopPropagation()` and `e.preventDefault()` across `onClick`, `onTouchStart`, and `onPointerDown`.
- **Setlist Order vs Alphabetical Sort Mode Clarification (`SetlistSidebar.tsx`)**:
  - Dynamically switches sort pills when an active setlist is loaded: `[ Setlist ]` (custom arranged order), `[ A-Z ]`, `[ Key ]`, and `[ Artist ]`.
  - When in "All Songs" mode, pills display `[ A-Z ]`, `[ Key ]`, `[ Artist ]`, and `[ Recent ]`.
  - Custom drag sorting and step buttons are cleanly enabled when viewing the setlist in user-arranged `[ Setlist ]` mode.
- **Strict 1st-Song Lock on Setlist Switch (`useSetlist.ts`)**:
  - Added `activeSetlistSwitchedRef` effect synchronization, ensuring that switching to any setlist from dropdowns or the sidebar immediately selects and saves `currentLineup[0]` without falling back to stale `localStorage` song IDs.

## [v2.68.2] — 2026-09-25
### Fixed & Enhanced — The Band Stage Tool: Android APK & iOS Scroll/Draw Fixes & Gesture Isolation
- **One-Finger Scrolling Up & Pull-to-Refresh Conflict Fixed (`SongSheet.tsx`, `MainActivity.kt`)**:
  - Eliminated the scroll resistance and deadlock on Android APK when scrolling back up towards Verse 1.
  - In `MainActivity.kt`, disabled aggressive `SwipeRefreshLayout` by default (`isEnabled = false`) so native Android touch interceptors will never hijack WebView touch streams, kill scroll momentum, or intercept upward scroll gestures.
  - Added `touchStartedAtTopRef` in `SongSheet.tsx`: pull-to-refresh is strictly restricted to when the user explicitly started their touch when already parked at `scrollTop <= 0`. Scrolling back up from Chorus, Bridge, or mid-song will never trigger pull-to-refresh or disrupt scroll momentum.
  - Disabled web pull-to-refresh inside the native Android Band APK (`HGFBandApp`) to guarantee 100% pure, uninterrupted, high-framerate teleprompter scrolling.
  - Configured `overscrollBehaviorY: 'none'` on `#sheetWrapper` to prevent native overscroll bounce and scroll chaining.
- **Drawing Canvas "Draw Once" & Bridge Area Fixes (`DrawingCanvas.tsx`)**:
  - Fixed an issue on Android APK where drawing only worked for a single stroke and failed when attempting to draw lines further down in the Bridge area.
  - Implemented native non-passive (`{ passive: false }`) touch event listeners (`touchstart`, `touchmove`, `touchend`, `touchcancel`) on `<canvas>`, guaranteeing `e.preventDefault()` cancels browser scroll gestures and stops Chromium from emitting `touchcancel`.
  - Added child element observation and `MutationObserver` on `#sheetWrapper`, ensuring `<canvas>` automatically resizes to span the entire scrollable height of the song, and auto-expands before any stroke if new content expands.
  - In `onTouchCancel`, strokes are now committed rather than discarded, guaranteeing annotations are never lost.
- **Two-Finger Pan/Scroll Polish (Android APK & iPhone PWA) (`DrawingCanvas.tsx`)**:
  - Calling `e.preventDefault()` and `e.stopPropagation()` on native non-passive `touchstart` suppresses iOS Safari pinch-to-zoom interference, enabling buttery-smooth two-finger panning on iPhone PWA.
  - Clamped two-finger scrolling safely between 0 and `maxScroll` without bubbling or triggering pull-to-refresh when panning back to the top.

## [v2.68.1] — 2026-09-25
### Fixed & Enhanced — The Band Stage Tool: Always Open 1st Song in User-Arranged Setlist Lineup
- **Setlist Selection Song Order Fix (`useSetlist.ts`)**:
  - Fixed an issue where selecting a setlist on the dropdown (e.g. "Karen Sunday") kept displaying an unrelated alphabetical song (such as "All I Need Is You") if that song happened to be present later in the setlist or in the library.
  - `selectSetlist(setId)` now strictly loads the **1st song in the user's arranged setlist sort order** (e.g., "1. Faith", followed by "2. God is Here").
  - Fixed initial lineup song validation on mount/setlist switch: whenever an active setlist is selected, the active song is strictly enforced to be inside that setlist's lineup, defaulting to `currentLineup[0]` if the previous song belonged to another setlist or library.

## [v2.68.0] — 2026-09-25
### Added & Fixed — The Band Stage Tool: MD Live Stage Sync Harmony & Pace Duration Form Override
- **MD Live Playback Sync (Church WiFi Stage Harmony) (`/api/worship/sync`, `page.tsx`, `SongSheet.tsx`)**:
  - Engineered real-time setlist-level playback synchronization across the worship team on church WiFi.
  - When the Music Director (MD) starts playing the backtrack on an active setlist, their playback time, play/pause state, and track position are broadcast to an in-memory/disk backed sync endpoint (`/api/worship/sync`).
  - Followers viewing the **same setlist** automatically synchronize their chord teleprompter scrolling to the MD's playback in real-time, scrolling in lockstep harmony without delay.
  - Automatically switches followers to the MD's active song if the MD jumps songs within the setlist.
  - Follower devices do not play audio locally and do not see the playback dock; their chord sheet scrolls silently in sync with a subtle green `🟢 SYNCED (MD)` status pill.
  - Built-in latency compensation and 60fps requestAnimationFrame interpolation ensures fluid subpixel auto-scrolling.
  - Reconnect / Slow connection handling: if a follower's connection drops or reconnects, the next sync poll calculates real-time elapsed offset and immediately jumps the follower's scroll position straight to where the MD's playback currently is.
  - Strict Setlist-Level Isolation: sync strictly activates ONLY when users are on the exact same setlist. Musicians browsing "All Songs" or viewing chords outside the setlist are never interrupted or forced.
- **Fixed Pace Duration Setting Form (`page.tsx`, `SongSheet.tsx`, `DurationPickerModal.tsx`)**:
  - Fixed issue where setting a custom arrangement duration in Pace mode (e.g. changing 4:00 to 7:00) failed to apply and continued playing at the default 4:00.
  - Added reactive `sessionDurationOverrides` in `page.tsx` for immediate state updates, direct song duration mutation, setlist session overrides, and permanent database persistence for Admins and MDs.
  - Fixed `isBandAdmin` permission check in `DurationPickerModal` to recognize Admin (`role === 'admin'`) alongside MD, enabling the "Save as default duration" option.
  - Added proportional `elapsedMsRef` recalibration in `SongSheet.tsx` so changing arrangement duration while auto-scrolling seamlessly scales the elapsed timer without backwards jumps or teleprompter freezing.

## [v2.67.1] — 2026-09-25
### Changed & Enhanced — The Band Stage Tool: Fast Auto-Dismiss & Split-Second Tap-To-Close for Refresh Notification
- **Instant Refresh Notification Dismissal (`SongSheet.tsx`)**:
  - Reduced notification display time from a 5–10 second freeze down to 2.2 seconds auto-dismiss.
  - Added split-second instant dismissal: touching or tapping anywhere on the screen or directly on the pill immediately closes the banner.
  - Eliminated the slow full-page `window.location.reload()` stall that kept the old banner frozen on screen during network reloads, updating data cleanly in real-time.

## [v2.67.0] — 2026-09-24
### Changed & Enhanced — The Band Stage Tool: Clean TopBar Header & Uncrowded Setlist Selector
- **Compact Brand & Header Restructure (`StageTopBar.tsx`)**:
  - Replaced wide `THE BAND` text logo and `CHORDS` badge with a sleek, compact band emoji button (`🎸`). Retained 1-tap copy of `hgfapp.link/chords` with instant visual checkmark feedback (`🔗`).
  - Streamlined musician user auth button in the top right: removed the wide username text (`Ryan (Admin)` / `Login`) in favor of a clean, circular icon button (`👤`) with tooltip title.
  - Eliminated horizontal header crowding on mobile viewports (~390px), expanding the setlist selector dropdown from a squished blank button (~30px) to full responsive flex width (~200px+), allowing setlist titles and worship leader names to display cleanly without truncation.

## [v2.66.0] — 2026-09-24
### Fixed & Enhanced — The Band Stage Tool: Ceiling & Floor Bounds Clamp & Two-Finger Gesture Lockout Fix
- **Ceiling & Floor Boundaries Clamp (`DrawingCanvas.tsx`, `page.tsx`)**:
  - Implemented strict ceiling clamping (`scrollTop >= 0`) across all drawing scroll mechanisms: two-finger touch panning, toolbar `▲ Up` / `▼ Down` buttons, mouse wheel, and bluetooth foot pedals.
  - Eliminated the runaway negative over-scroll bug where pressing `▲ Up` or dragging two fingers downward would stretch into negative scroll space, pushing the song title down to the bottom and leaving an empty void between the top header and the title.
  - Implemented strict floor clamping (`scrollTop <= maxScroll = scrollHeight - clientHeight`), preventing over-scrolling beyond the bottom lyrics into empty white/dark space.
- **Two-Finger Scroll Gesture Lockout Fix (`DrawingCanvas.tsx`)**:
  - Fixed gesture lockout where using the toolbar `▲ Up` or `▼ Down` buttons previously disabled two-finger touch scrolling.
  - Guaranteed `isPanning` and touch delta tracking variables (`lastMidYRef`, `lastMidXRef`) are reset cleanly whenever touch count drops below 2 (`remaining < 2`) and whenever scroll buttons are clicked.
  - Protected against `NaN` delta calculations by strictly enforcing `touches.length >= 2` before reading secondary touch coordinates, ensuring one-finger tap transitions never corrupt the two-finger pan engine.

## [v2.65.0] — 2026-09-24
### Fixed & Enhanced — The Band Stage Tool: Abuse-Proof Auto-Scroll Teleprompter & Instant Song Import Display
- **Resilient, Abuse-Proof Auto-Scroll Engine (`SongSheet.tsx`)**:
  - Re-architected auto-scroll loop with ref-based parameters (`scrollSpeedRef`, `scrollModeRef`, `onUpdateElapsedRef`, etc.) so prop/state updates from sliders or elapsed second ticks NEVER tear down or restart the animation loop.
  - Eliminated the 1-2 second pause/freeze glitch caused by inline function recreations and circular state resets.
  - Added continuous subpixel accumulator (`scrollPosRef`), preventing fractional movements from being truncated to 0 at lower 1x speeds.
  - Calibrated musical gradual speed curve (14 px/s at 1x to 155 px/s at 10x) with smooth increments (+6 to +10 px/s) instead of sudden double-speed leaps.
  - Stress-tested and abuse-proofed rapid mode/speed switching (e.g. 1x → 3x → 1x → 6x → 2x → 1x) with zero lag, zero animation death, and smooth instantaneous adaptation.
  - Seamless manual touch / drag intervention: when user touches the screen, auto-scroll pauses fighting and resumes smoothly from where the user scrolled without pausing or jumping back.
- **Immediate Navigation on Song Search & Import (`page.tsx`, `useSetlist.ts`)**:
  - Updated `currentSong` resolver to check the full library (`songs`) as well as the active setlist so newly imported songs immediately open and render on screen.
  - Automatically switches view to the imported song (`selectSong(newSong.id)`), whether added to the current setlist or imported to the master library.

## [v2.64.0] — 2026-09-24
### Fixed & Enhanced — The Band Stage Tool: Two-Finger Smooth Scrolling & Persistent Drawing Annotations
- **Two-Finger Scroll Gesture on Canvas (`DrawingCanvas.tsx`)**:
  - Implemented multi-touch gesture separation: 1 finger draws smooth annotations, 2 fingers smoothly pan/scroll the song sheet up and down.
  - Automatically aborts and discards any single-finger stroke if a 2nd finger joins, preventing accidental vertical lines when attempting to scroll.
  - Supports mouse drag on desktop and trackpad/mouse wheel scrolling (`onWheel`).
- **Toolbar Quick-Scroll Buttons (`DrawingCanvas.tsx`)**:
  - Added dedicated `▲ Up` and `▼ Down` quick-scroll buttons directly to the floating drawing toolbar (320px smooth jump), allowing 1-tap navigation to the Bridge or Outro without needing multi-touch.
  - Added status badge indicator: `✌️ 2-finger scroll`.
- **Eliminated Stroke Disappearing & Appearing Glitches (`page.tsx`, `DrawingCanvas.tsx`)**:
  - Added dedicated `localSongStrokes` memory cache and `getActiveDrawingStrokes` resolver in `page.tsx`.
  - Re-anchored coordinate space to exact CSS pixels `(x, y)` with DPR context scaling, preventing annotations from shifting down or drifting off-screen when the document expands.
  - Guarded against empty server poll overwrites: background sync will never overwrite non-empty local strokes with empty data from the server.
  - Protected `DrawingCanvas` prop updates so that empty arrays never clear local strokes.
  - Expanded global stroke visibility to Admins as well as MDs so all stage annotations are visible across band members.
- **Scroll Container Architecture (`SongSheet.tsx`)**:
  - Maintained `overflowY: 'auto'` and `touchAction: 'pan-y'` on `#sheetWrapper` while drawing is active so the full document height (Bridge, Outro) is always scrollable.

## [v2.63.0] — 2026-09-24
### Fixed — The Band Stage Tool: Strict Track Uploader-Only Playback Dock Visibility
- **Strict Uploader-Only Playback Dock Scoping (`page.tsx`)**:
  - Removed admin and MD bypasses from `isPlaybackDockVisible`. Neither Admin, developer, nor worship leaders see the playback dock unless THEY personally uploaded the track (`track.uploadedBy === currentUser.id`).
  - Guarantees regular musicians, admins, and band members reading charts will NEVER see the bottom playback bar for tracks uploaded by others.
  - Automatically tags `uploadedBy` on newly uploaded cloud tracks and locally attached tracks (`AudioStorageModal.tsx`, `audio/route.ts`).
  - Attributed legacy "God Is Here" WAV backtrack to uploader (`user-ren`), immediately hiding the dock for `Ryan (Admin)`.

## [v2.62.0] — 2026-09-24
### Enhanced — The Band Stage Tool: Pull-To-Hard-Refresh with Dancing Note Emojis & Snappy Touch Response
- **Full App & Chart Hard Refresh on Pull-Down (`SongSheet.tsx`, `MainActivity.kt`)**:
  - Pulling down from the top now performs a full application hard refresh, invalidating service worker caches to fetch the latest cloud release, code updates, bug fixes, and latest songs/setlists.
  - Automatically executes `window.location.reload()` while seamlessly preserving the active setlist and viewed song from local storage.
  - In Android APK, native `SwipeRefreshLayout` now also calls `webView.clearCache(true)` to guarantee fresh content on pull down.
- **Waving Note Emoji Loading Animation (`SongSheet.tsx`)**:
  - Replaced generic spinner with a rhythmic musical note wave animation (`🎵 🎶 🎵`) with staggered harmonic bounces, glow filters, and a deep glassmorphism pill.
  - Added dynamic rotation and tilt while dragging down, transitioning to an active musical pulse upon release.
- **Snappy, Non-Finicky Touch Physics (`SongSheet.tsx`)**:
  - Lowered trigger threshold to 48px with subpixel scroll tolerance (`scrollTop <= 2`) for effortless 1-handed activation on mobile devices.
  - Completely isolated swipe gestures to prevent unintended song switches when refreshing.

## [v2.61.0] — 2026-09-24
### Fixed & Enhanced — The Band Stage Tool: Local-First Zero-Latency Setlist Reordering, Instant Song Ingestion, Stabilized Drawing Strokes & Scoped Playback Dock
- **Local-First Zero-Latency Setlist Sorting (`useSetlist.ts`)**:
  - Eliminated setlist sorting flicker and split-second bouncebacks by persisting reordered lineup directly to local storage (`hgf_band_setlists`) and in-memory state before background synchronization.
  - Implemented 8-second background polling lockouts (`lastSetlistMutationTimeRef`) to prevent asynchronous polling cycles from reverting snappy local modifications over slow connections.
  - Removed disruptive re-fetching and full-page loading indicators on setlist mutations.
- **Instant Optimistic Song Ingestion (`useSetlist.ts`, `page.tsx`)**:
  - Added `optimisticAddSong` for 0ms instantaneous song importation and library ingestion upon clicking import in Search Chords.
  - Bypasses multiple blocking network round-trips and loading delays by injecting the song and active setlist lineup locally and immediately selecting it while server sync completes in the background.
- **Drawing "Ghost" Strokes Elimination (`page.tsx`)**:
  - Fixed disappearing and reappearing drawing strokes caused by premature background polling overwriting in-flight debounced stroke saves.
  - Added a 6-second local stroke protection window (`lastLocalStrokeTimeRef`) in the real-time sync loop.
  - Stabilized `<DrawingCanvas>` DOM key to `drawing_${currentSong?.id}` so the canvas element is preserved without unmounting or destroying strokes when remote sync increments.
- **Scoped Backtrack Playback Dock & 0 MB Cloud Storage Cleanup (`page.tsx`, `AudioStorageModal.tsx`, `route.ts`)**:
  - Scoped bottom audio playback dock visibility so only MDs, Admins, or the specific user who attached the backtrack sees the player.
  - Regular musicians reading chord charts now enjoy an uncluttered, distraction-free stage screen without bottom scrubber bars.
  - Tagged audio tracks with `uploadedBy` identifier on upload/attach.
  - Cleaned up 0 MB empty audio files from cloud storage and rejected 0-byte uploads in `/api/worship/audio`.

## [v2.60.0] — 2026-09-24
### Added & Enhanced — The Band Stage Tool: Hold & Drag Setlist Reordering & Search Chords Branding
- **Setlist Hold & Drag Reordering (`SetlistSidebar.tsx`, `useSetlist.ts`)**:
  - Restored full cross-platform drag-and-drop sorting for songs at the active setlist level.
  - Added dedicated drag handles (`⠿`) with responsive touch dragging via `document.elementFromPoint` for mobile and standard HTML5 drag-and-drop for desktop.
  - Added 1-tap quick step reorder buttons (`▲` / `▼`) on every song row in the active setlist for instantaneous single-handed reordering.
  - Supported real-time visual feedback including drag-over indicators (`borderTop` / `borderBottom`), opacity dimming, and dashed teal boundary markers.
  - Implemented `reorderSongInSetlist` with zero-latency optimistic local state updates and instant synchronization to `/api/worship/setlists`.
- **Setlist Admin Lineup Order Editor (`SetlistAdminModal.tsx`)**:
  - Added an interactive **Setlist Lineup Order** section in the setlist editor displaying all selected songs with numbered sequence badges, 1-tap `▲` / `▼` position adjustments, and direct removal controls.
- **Search Chords UI Branding (`SetlistSidebar.tsx`, `SongScraperModal.tsx`)**:
  - Renamed the `"🎸 Scrape Tabs"` button in the sidebar footer to `"🔍 Search Chords"`.
  - Updated the Song Scraper modal header from `"Search & Scrape Worship Chords"` to `"Search Worship Chords"`.

## [v2.59.0] — 2026-09-24
### Added & Enhanced — The Band Stage Tool: Drawing Gesture Isolation, Tactile Pull-to-Refresh & MD Auto-Sync
- **Drawing Gesture Isolation & Android/iOS Refresh Prevention (`DrawingCanvas.tsx`, `SongSheet.tsx`)**:
  - Isolated touch interactions when active drawing mode is enabled. Strokes drawn left or right no longer trigger horizontal song switching (`prevSong` / `nextSong`).
  - Vertical downward lines while drawing no longer trigger browser pull-to-refresh on Android.
  - Dynamically configured `touchAction: isDrawingActive ? 'none' : 'pan-y'`, `overscrollBehaviorY: isDrawingActive ? 'none' : 'contain'`, and `overflowY: isDrawingActive ? 'hidden' : 'auto'` with event propagation stops on `<canvas>`.
- **Native-Feeling Pull-To-Refresh for iPhone PWA & Android (`SongSheet.tsx`)**:
  - Implemented custom elastic rubber-band pull-to-refresh when dragging downward from the top of the chord sheet in non-drawing mode.
  - Added a floating glassmorphism pill indicator with rotational arrow indicator, spinning loader, and tactile completion checkmark (`✓ Synced & Updated!`).
  - Seamlessly bridges the gap for standalone iPhone PWAs where native pull-to-refresh is unavailable.
- **Silent Background Auto-Sync for Setlist & Chart Edits (`useSetlist.ts`)**:
  - Added a silent 4-second background polling cycle that compares remote setlists and song charts against local memory.
  - Any edit made by the Music Director (Ren) — such as setlist song order, keys, capo, tempo, duration, or lyrics/chords — automatically appears on all connected musicians' screens without requiring a manual refresh or interrupting active performance.
- **Strict Role Separation for Music Director vs. Musician Developer (`DrawingCanvas.tsx`, `ScratchpadModal.tsx`, `page.tsx`)**:
  - Separated technical administrative privileges from musical leadership. Developer/admin user (Ryan) is now treated as a regular musician for all stage charts, chord transpositions, and annotation layers.
  - Official Worship Leader master key changes and global setlist durations are strictly reserved for the Music Director (`role === 'MD'`).
  - Band cues in the Scratchpad modal are restricted so only the MD sets global cues, while regular musicians/admin edit their private notes.
  - Ryan's stage annotations default to private personal notes (`🔒 PERSONAL`), preventing unintentional overwriting of the MD's official stage cues.

## [v2.58.0] — 2026-09-24
### Fixed & Enhanced — The Band Stage Tool: Transposition, Key Selection, Scraper Import & Real-Time Drawing Sync
- **Frictionless Transposition & Key Selection (`app/band/page.tsx`)**:
  - Eliminated the invasive `mdGateModal` confirmation popup that continuously interrupted worship musicians whenever adjusting or transposing keys during rehearsal or stage performance.
  - Transposition (+/- semitones) and Key Picker modal selections now apply immediately with zero popups, saving setlist session overrides automatically.
- **Accurate Form Key Selection & Transposition (`useSetlist.ts`, `musicTheory.ts`, `SongEditorModal.tsx`)**:
  - Fixed critical bug in `useSetlist.ts` lineup builder where `originalKey` was overwritten with `mdKey`, causing semitone transposition distance to calculate as 0 and leaving chords in the original scraped key despite the key badge changing.
  - Preserved physical chord baseline key `found.originalKey || found.key || 'C'` and added `detectRootKeyFromChords` fallback in `musicTheory.ts` to auto-detect the root key when `originalKey` is omitted or uncalibrated.
  - Upgraded `SongEditorModal.tsx` KEY field to an auto-transposing `select` dropdown with all 12 enharmonic keys; selecting a new key instantly transposes the chord sheet text in the editor.
- **Target Key Selector on Song Scraper & Search (`SongScraperModal.tsx`)**:
  - Added an interactive **Target Import Key** selector before importing scraped tabs from Ultimate Guitar / worship archives.
  - Monospace preview box now dynamically transposes chords in real time to the selected target key before saving.
  - Clicking "+ Import" from search results directs worship leaders to the preview with the key selector ready.
- **Real-Time Cross-Device Drawing Sync (`page.tsx`, `api/worship/route.ts`)**:
  - Upgraded `handleSaveStrokes` to debounce and persist annotations directly to the server `/api/worship`, rather than only local storage.
  - Added safe field merging on `POST /api/worship` to protect against data wiping on partial song updates.
  - Implemented 3.5s background polling in `page.tsx` so annotations drawn or erased by the MD (Ren) immediately appear on all connected band members' phones and tablets.
- **Floating Drawing Toolbar & Rendering Stability (`DrawingCanvas.tsx`)**:
  - Teleported the Drawing Toolbar to `document.body` via `createPortal` and pinned it to the bottom of the viewport (`bottom: calc(env(safe-area-inset-bottom, 0px) + 20px)`), completely preventing overlap with the top stage bar and keeping it floating during scrolling.
  - Removed destructive 1.2s `setInterval` and `canvas.style.width = '0px'` resets that caused strokes to disappear; replaced with a non-destructive `ResizeObserver` guarded against mid-stroke resets.
  - Added single-point tap rendering (`ctx.arc`) so dots and accents stick, along with quadratic bezier smoothing for smooth curves.
  - Replaced opaque dark strokes with true vector stroke hit-testing erasing so erased annotations disappear cleanly.
### Added — LIFE Group Registration: Disciple vs. Discipler Goal Preference
- **Interactive UI/UX Preference Cards (`JoinFormClient.tsx`)**:
  - Added a tactile, mobile-friendly selection widget directly after the Mobile Number input on `/lifegroup/join`.
  - Introduced two intuitive goal options with custom checkmark rings, icons, and descriptions:
    - **🌱 I want to be discipled**: *"I want to learn, grow in faith, and be mentored in a small group."*
    - **📖 I want to be a discipler**: *"I want to mentor, facilitate, and help disciple others in their walk."*
  - Included the chosen goal on the registration success screen along with tailored next steps (connecting to small group vs pastor connecting for leadership & cell group facilitation).
- **Database Schema Migration (`schema.prisma`)**:
  - Added `rolePreference` (`VARCHAR(30) NOT NULL DEFAULT 'discipled'`) to `LifeGroupRegistration` model with column mapping `role_preference`.
  - Migrated production MySQL database and regenerated Prisma Client.
- **Registration & Admin APIs (`route.ts`)**:
  - Updated `/api/lifegroup/register` to validate and save `rolePreference`.
  - Enhanced pastor/leader SMS notification alert to include goal tag `[Wants to be Discipled]` or `[Wants to be a Discipler]`.
  - Updated `/api/admin/lifegroup/[id]` PATCH endpoint to support updating `rolePreference` and include it in leader appointment SMS notifications.
- **Admin Management Panel (`LifeGroupAdminClient.tsx`)**:
  - Added a **Goal Breakdown** card to the admin analytics dashboard displaying active counts of attendees wanting to be discipled vs disciplers.
  - Added a **Goal Filter** dropdown in the filter controls to isolate registrants by role preference.
  - Added a stylized `Goal / Role` badge column (`🌱 Discipled` / `📖 Discipler`) to both the desktop data table and mobile cards.
  - Added role preference selector in the Edit Registrant modal and included the field in UTF-8 CSV exports.

## [v2.56.0] — 2026-09-22
### Added — HGF Band Dedicated Native Android App & iPad Stage Experience (Sunday Edition)
- **Dedicated Android Stage APK (`ph.houseofgrace.band`)**:
  - Initialized and built the official native Android stage wrapper for **The Band Tool (`/band`)**, providing a dedicated app experience strictly for worship musicians on stage.
  - Implemented `FLAG_KEEP_SCREEN_ON` on the Android `Window` to keep tablet screens awake continuously on stage music stands without sleeping or dimming during worship or prayers.
  - Implemented hardware Bluetooth and USB foot pedal event capture (`KEYCODE_PAGE_DOWN`, `KEYCODE_PAGE_UP`, `KEYCODE_DPAD_DOWN`, `KEYCODE_DPAD_UP`, `KEYCODE_MEDIA_NEXT`, `KEYCODE_MEDIA_PREVIOUS`), forwarding them directly to WebView listeners for hands-free auto-scrolling and song transitions.
  - Configured full WebView settings with DOM storage, persistent `CookieManager` sync, `WebChromeClient` file chooser for chord PDFs/stems, and media autoplay without user gesture requirements.
  - Built universal release APK (`hgf-band.apk`, 4.6MB) and published it directly to `public/downloads/hgf-band.apk`.
- **Apple (iPad / iPhone) Stage Workflow**:
  - Created dedicated PWA manifest (`public/manifest-band.json`) configured specifically for `/band` with `standalone` display mode and dark `#0a0d14` stage branding.
  - Updated `app/band/layout.tsx` with `manifest: '/manifest-band.json'` and Apple Web App meta tags (`appleWebApp.capable = true`), enabling iPad musicians to install a clean fullscreen stage app to their Home Screen without Safari address bars or App Store review delay.
- **In-Band Mobile App Distribution & Install Modal (`BandInstallModal.tsx`, `StageTopBar.tsx`, `/band/install`)**:
  - Built `BandInstallModal.tsx` accessible directly from the stage top bar via a new **📲 App** button.
  - Created standalone responsive landing page `/band/install` with automatic device detection (Android vs iOS), 1-tap APK download button, and visual 4-step iPad Safari "Add to Home Screen" guide.
  - Enhanced `useFootPedal.ts` to bridge both native Android pedal events (`hgf-pedal`) and standard web keyboard events (`ArrowDown`, `ArrowUp`, `MediaTrackNext/Prev`).

## [v2.55.14] — 2026-09-17
### Fixed — Audio Timecode Chapter Calibration Server Persistence & Permanent Login Sessions
- **Audio Backtrack Timecode & Cue Persistence (`page.tsx`, `useSetlist.ts`, `AudioChaptersModal.tsx`)**:
  - Resolved an architectural bug where saving chapter marker timings in `AudioChaptersModal` while inside an active setlist only targeted the setlist structure and skipped `/api/worship`, causing timecodes to be lost upon page refresh or when checking from another device (phone/tablet).
  - Updated `handleUpdateMarkers` and `handleAttachTrack` to always persist audio tracks and calibrated timecode chapter markers directly to `/api/worship` (master library song), while keeping the active setlist snapshot in sync.
  - Updated `useSetlist.ts` (`currentLineup`) to preserve `audioTrack` across both setlists and master song records.
  - Added async `isSaving` state, Admin/MD indicator badge, and error handling in `AudioChaptersModal.tsx`.
  - Implemented automatic cross-device sync of previously calibrated chapter markers from local storage to `/api/worship` when an Admin or MD opens the song.
- **Permanent Login Across Devices (`lib/auth.ts`, `users/route.ts`, `page.tsx`)**:
  - Configured NextAuth JWT session `maxAge` to 10 years (`315360000` seconds) and set explicit `cookies.sessionToken` attributes so church account logins remain active permanently without expiring.
  - Implemented dual-storage session persistence for `/band` using both a 10-year persistent HTTP/browser cookie (`hgf_band_user`) and `localStorage`, preventing mobile Safari ITP from dropping musician logins across tab closures or PWA launches.
  - Enhanced NextAuth auto-link on `/band` to immediately authenticate members upon visiting if an active church session is present, clearing stale explicit logout flags.

## [v2.55.13] — 2026-09-17
### Fixed — Ambient Worship Pad Play Button Event Crash & Safari Audio State
- **Play Button Event Signature Fix (`AmbientPadModal.tsx`, `padSynth.ts`)**:
  - Fixed an issue where the Play button passed a synthetic React `MouseEvent` into `onTogglePad(key)` and `toggle(key)`. In `padSynth.ts`, attempting `keyName.replace('m', '')` on the event object caused an uncaught `TypeError: keyName.replace is not a function`, preventing the play button from starting playback.
  - Added strict runtime string type guards in `toggle()`, `play()`, and `useAmbientPad.ts` so non-string arguments gracefully fall back to the currently selected key.
  - Replaced `<button onClick={onTogglePad}>` with `<button onClick={() => onTogglePad()}>` ensuring no event payload is passed down.
- **WebKit / Mobile Safari `HAVE_NOTHING` Audio Safety (`padSynth.ts`)**:
  - Wrapped `deck.currentTime = 0` in a safe readyState check (`if (deck.readyState > 0)`) and `try/catch` block, preventing Safari from throwing `DOMException: The element's readyState is HAVE_NOTHING` when assigning a new audio `src`.
  - Re-used currently loaded media source if already matching the target pad file path instead of aggressively resetting `deck.src`.

## [v2.55.12] — 2026-09-17
### Fixed & Hardened — Ambient Worship Pad Dual-Deck Audio Engine & Zero-Ghost Playback
- **Dual-Deck Audio Engine (`padSynth.ts`)**:
  - Replaced unbounded `new Audio()` allocations with a dedicated **Dual-Deck architecture** (`deckA` and `deckB`), permanently eliminating mobile Safari hardware decoder exhaustion and silent play button failures.
  - Implemented high-precision 3.0-second fade-in and crossfade ramps (60 steps @ 50ms) where the incoming deck smoothly increases from 0 to master volume while the outgoing deck cleanly ramps down to 0 and pauses.
- **Strict Key Selection vs Playback Isolation (`AmbientPadModal.tsx`)**:
  - Fixed the 12-key grid so when the pad is **Inactive** or **Fading Out**, clicking any key **ONLY selects that key** without triggering unwanted playback.
  - Playback strictly requires tapping **▶ Play (3s Fade)** or clicking a key while already in an active playing state.
- **Immediate Hard-Stop on Repeated Taps (`padSynth.ts`, `AmbientPadModal.tsx`)**:
  - Tapping Stop initiates a smooth 3.0-second fade out. Tapping Stop a second time during the fade-out immediately cuts all audio to zero and pauses all decks, eliminating any possibility of background ghost audio.

## [v2.55.11] — 2026-09-17
### Fixed — Setlist-Level Metadata Preservation (Key, Capo, Planned Duration) on Official Saves
- **Setlist Metadata Preservation (`page.tsx`, `SetlistAdminModal.tsx`)**:
  - Preserved existing custom setlist-level song properties (`duration`, `capo`, `title`) when an Admin or MD saves an official Worship Leader Key via `handleSaveAsMdKey`.
  - Fixed `SetlistAdminModal` so saving setlists retains previously customized keys, capos, and durations rather than resetting them to master song defaults.
  - Replaced native browser `alert()` with inline UI error state banner in `SetlistAdminModal` in accordance with project standards.

## [v2.55.10] — 2026-09-17
### Fixed — Persistent Band User Login Across Page Refreshes & Seamless NextAuth Auto-Link
- **Band Musician Login Persistence (`app/band/page.tsx`)**:
  - Persisted the active band user (`BandUser`) to `localStorage` (`hgf_band_current_user`), preventing the top-bar button from resetting to `👤 Login` and forgetting the user's role, permissions, and musician identity upon browser refresh or page reload.
  - Automatically restores saved session state on mount without UI flicker or hydration mismatch.
  - Added background revalidation with `/api/worship/users` to ensure display names, assigned instruments, and MD/Admin permissions remain updated if modified on the server.
- **Church Account NextAuth Auto-Link (`app/band/page.tsx`)**:
  - Integrated `useSession()` so logged-in church members (e.g. `Ryan (Admin)`) automatically match their band musician profile without being forced to re-type username and password on the band stage page.
  - Added explicit logout tracking (`hgf_band_explicit_logout`) so manual logouts are respected and won't unexpectedly re-auto-authenticate the user against their wishes.
  - Ensured Live Drawing, Personal Scratchpad notes, and MD Key permissions remain instantly unlocked across all device reloads.

## [v2.55.9] — 2026-09-17
### Fixed — Instant 1-Tap Auto-Scroll Pacing on Any Song & Continuous Time Accumulator
- **Instant Default 4:00 Duration Fallback (`page.tsx`, `AutoScrollBar.tsx`, `SongSheet.tsx`)**:
  - Eliminated the requirement to manually touch steppers or open the modal before auto-scroll pacing works on uncalibrated songs.
  - Songs without a saved duration now immediately fallback to a standard `4:00` (240s) arrangement duration, enabling 1-tap auto-scroll pacing right out of the gate.
- **Continuous Millisecond Time Accumulator (`SongSheet.tsx`)**:
  - Replaced scroll-derived elapsed timing with frame-by-frame delta accumulator (`elapsedMsRef.current`), guaranteeing that the stopwatch timer begins ticking `0:00 → 0:01 → 0:02` immediately upon pressing Play on any song.
  - Aligned the control dock time pill to consistently display `[elapsed] / [target]` (e.g. `0:00 / 4:00`) before, during, and after playback.

## [v2.55.8] — 2026-09-17
### Fixed & Enhanced — 60fps/120fps Silky Smooth Teleprompter Auto-Scroll
- **Fluid Subpixel Animation Engine (`SongSheet.tsx`)**:
  - Replaced the stepped 1-second interval scrolling with native `requestAnimationFrame` continuous subpixel motion at 60fps / 120fps (ProMotion).
  - Calculated instantaneous displacement per frame from high-resolution timestamps (`performance.now()`), eliminating robotic stutter, jumps, and line snapping.
- **Intelligent Manual Scroll & Gesture Recognition (`SongSheet.tsx`, `page.tsx`)**:
  - Added user scroll interception (`onScroll`) so manual dragging, swipe gestures, or roadmap section jumps seamlessly adjust the internal playhead and timer without fighting the auto-scroller.
  - Automatically rewinds and starts from the top if auto-scroll is activated while already at the end of the sheet.
  - Throttled React state timer updates to 1-second ticks while the underlying visual scroll renders at display refresh rate, preventing re-render thrashing.

## [v2.55.7] — 2026-09-17
### Added & Enhanced — Planned Song Arrangement Duration with Teleprompter-Paced Auto-Scroll
- **Manual Arrangement Duration Tracking (`types/band.ts`, `useSetlist.ts`, `SongEditorModal.tsx`)**:
  - Added independent `duration` (MM:SS) property to songs and setlist items so musicians can set planned lengths (e.g. `5:00`) for acoustic sets, live arrangements, or altar calls without needing audio backtracks.
  - Added Duration input field in `SongEditorModal` alongside Key, Capo, BPM, and Time Signature.
  - Fully supports setlist-level duration overrides with instant reactivity and optional permanent persistence to library or setlist.
- **Teleprompter-Paced Auto-Scroll (`SongSheet.tsx`, `AutoScrollBar.tsx`)**:
  - Implemented lockstep teleprompter pacing where scroll position smoothly traverses from top to bottom over the exact planned song duration: `targetScroll = (elapsed / targetDuration) * maxScroll`.
  - Added dual auto-scroll mode toggle: `⏱️ Pace` (duration-driven auto-scroll) and `⚡ Speed` (traditional 1x–10x constant speed slider).
  - Added live elapsed timer (`elapsed / targetDuration`) with smooth progress bar and ±30s quick adjustment steppers.
- **Interactive Duration Picker Modal & Dock Integration (`DurationPickerModal.tsx`, `NavigationDock.tsx`)**:
  - Added dedicated `DurationPickerModal` with 1-tap presets (`3:00` through `8:00`), ±30s / ±15s steppers, custom MM:SS inputs, clear/remove option, and "Save as default" option.
  - Added duration badge on the Floating Auto-Scroll FAB (`⏱️ 5:00`) and song header badge row (`⏱️ 5:00` or `⏱️ 0:15 / 5:00` during active scrolling) with 1-tap access to open the duration picker.

## [v2.55.6] — 2026-09-17
### Fixed — Setlist Worship Leader Key Isolation & Elimination of All-Songs Transpose Leak
- **Setlist Key Context Isolation (`useMusicTheory.ts`, `page.tsx`)**:
  - Connected `activeSetlistId` directly to `useMusicTheory`'s synchronization cycle so transpositions made in "All Songs" or another setlist never bleed into or overwrite a Worship Leader's setlist key.
  - Switching back to a setlist (e.g. Karen's setlist) now instantly restores the Worship Leader Key (e.g. Key D) on the spot.
  - Fixed the loophole where changing a song's key in "All Songs" and switching back to the setlist bypassed the Worship Leader Key Gate modal.
- **Smart Song Retention on Setlist Switch (`useSetlist.ts`)**:
  - Updated `selectSetlist` so that if the song currently being viewed is part of the newly selected setlist, it stays on that song rather than forcing a jump to song 1, while immediately aligning to that setlist's key, capo, tempo, and time signature.
  - Key changes attempted within an active setlist now consistently trigger the Worship Leader Key Gate modal.

## [v2.55.5] — 2026-09-17
### Fixed — Persistent Active Song Across Page Refreshes & Elimination of Library Race Condition
- **Active Song Persistence Across Refreshes (`useSetlist.ts`)**:
  - Added `STORAGE_ACTIVE_SONG` (`hgf_band_active_song_id`) to `localStorage` so the currently viewed song is preserved and restored upon browser refresh.
  - Eliminated the race condition where `songs[0]` (*"All I Need is You"*, the first alphabetical song in the global library) was prematurely selected on page load before the active setlist had finished fetching.
  - Setlist navigation (`nextSong`, `prevSong`, `selectSong`, and setlist picker) now updates the persisted active song ID in real-time.

## [v2.55.4] — 2026-09-17
### Added & Enhanced — Interactive Audio Chapter Timings & Cue Calibration Modal
- **Interactive Audio Chapter Editor (`AudioChaptersModal.tsx`, `AudioPlaybackDock.tsx`)**:
  - Added dedicated **"✏️ Edit Cues"** button and interactive modal allowing the Music Director to calibrate exact chapter timecodes for backtracks.
  - Features 1-tap **"📍 Sync to Playhead"** button next to each chapter (e.g. easily setting Verse to `00:17` when paused where the cue voice speaks).
  - Supports adding custom sections (`Intro`, `Verse`, `Chorus`, `Interlude`, `Instrumental`, `Bridge`, `Drop`, `Hold`, `Outro`), manual MM:SS editing, quick test seek (`▶`), and permanent persistence across cloud and local storage.
- **Improved Vocal & Phrasing Detection Sensitivity (`audioAnalysis.ts`)**:
  - Reduced minimum section interval from 26s down to 8s, allowing early intro-to-verse transitions (such as 14s–18s) to be accurately captured instead of skipped.
- **Dynamic Marker Updates in Audio Engine (`useAudioPlayback.ts`, `page.tsx`)**:
  - Added `updateMarkers` method to immediately reflect adjusted timestamps across the playback scrubber, chips row, and database without reloading.

## [v2.55.3] — 2026-09-17
### Changed & Enhanced — BPM FAB in Floating Menu & Uncluttered Song Title Header
- **Relocated BPM to Floating Navigation Dock (`NavigationDock.tsx`, `page.tsx`)**:
  - Moved the interactive pulsing BPM button from the song sheet header directly into the floating action button stack on the right side, positioned directly above the Auto-Scroll FAB.
  - Features real-time tempo beat pulsing, live BPM numerical badge, active metronome audio glow, and 1-tap access to MetronomeModal settings.
  - Replaced redundant bell FAB with this dedicated BPM FAB.
- **Uncluttered Song Sheet Header (`SongSheet.tsx`)**:
  - Removed top-right BPM badge from the song title row, giving song titles full horizontal width without mobile wrapping or clipping.

## [v2.55.2] — 2026-09-17
### Fixed & Added — Zero-Lag Audio Engine, Upload-Time Chapter Analysis & Local Device Storage (IndexedDB)
- **Eliminated Live Playback Decoding Lag (`useAudioPlayback.ts`)**:
  - Removed all live Web Audio `decodeAudioData` calls on song switch or playback start that were freezing the browser CPU and causing random pause/stop stutters.
  - Replaced multi-instance audio allocation with a single persistent `HTMLAudioElement` singleton, properly revoking blob URLs (`URL.revokeObjectURL`) to eliminate memory leaks.
  - Protected `play()` / `pause()` calls against unhandled `AbortError` promises during rapid tapping.
- **One-Time Chapter Detection Upon Upload (`AudioStorageModal.tsx`, `audioAnalysis.ts`)**:
  - Chapter and vocal transition detection now executes strictly **once upon upload** directly from the selected file's memory buffer (`detectAudioChaptersFromBlob`).
  - Precalculated chapters are stored permanently on `audioTrack.markers` and in `localStorage`, so stage playback loads instantly in 0ms.
- **Local Device Storage Only Option (`AudioStorageModal.tsx`, `useAudioPlayback.ts`)**:
  - Added dedicated **"📱 Local Device Only"** storage mode allowing the Music Director to link backtracks from mobile files / Google Drive / iCloud directly into their phone's local IndexedDB.
  - Upload to server is completely optional (0MB server bandwidth/storage used).
  - Attached local tracks stay permanently linked across sessions without repetitive file picking.
- **Setlist Audio Track Persistence (`page.tsx`)**:
  - Added `audioTrack` field to setlist song update mapping, ensuring attached audio tracks persist across both active setlists and master library views.

## [v2.55.1] — 2026-09-17
### Enhanced — Setlist Picker Close Buttons & High-Contrast Visibility
- **Solid High-Contrast Top Close Button (`SetlistSidebar.tsx`)**:
  - Replaced subtle red outline with solid red (`#ef4444`, `#ffffff` text, bold `✕ Close`) with `box-shadow` and `flex-shrink: 0`.
- **Secondary Bottom Close Button (`SetlistSidebar.tsx`)**:
  - Added a full-width `✕ Close` button at the bottom of the setlists list for fast thumb tapping without having to reach the top header.
- **Service Worker Cache Refresh (`CACHE_NAME v2.55.1`)**:
  - Auto-evicts old client assets so mobile Safari / Chrome instantly load the new buttons upon refreshing.

## [v2.55.0] — 2026-09-17
### Added & Enhanced — Audio Backtrack Chapters, Voice Transition Detection, Volume Control & Mobile Dock Clearance
- **Voice Activity & Energy Section Chapters (`audioAnalysis.ts`, `useAudioPlayback.ts`)**:
  - Built client-side Web Audio API analysis engine (`detectAudioChapters`) detecting vocal onsets, dynamic energy bursts (Chorus drops), and quiet holds without server load.
  - Automatically aligns audio transition timestamps with chord sheet roadmap headers (`Intro`, `Verse`, `Chorus`, `Bridge`, `Drop`, `Hold`, `Outro`).
  - Caches detected markers per song in `localStorage` for instant load on revisit.
- **YouTube-Style Chapter Scrubber & Fast Section Navigation (`AudioPlaybackDock.tsx`)**:
  - Added vertical chapter notch indicators along the buffer scrubber bar with amber highlights.
  - Added tap-to-jump section pill buttons showing section name, timecode, and glowing active section indicator.
  - Added `⏮` (Previous Section) and `⏭` (Next Section) skip buttons.
- **Backtrack Volume Control & Mute Toggle (`AudioPlaybackDock.tsx`, `useAudioPlayback.ts`)**:
  - Added integrated volume controller with `🔊 / 🔇` mute toggle and smooth slider.
  - Persists chosen playback volume level in `localStorage`.
- **Floating Controls Overlap Prevention (`NavigationDock.tsx`, `AutoScrollBar.tsx`)**:
  - Dynamically elevates the bottom-right floating FAB dock (`NavigationDock`) and `AutoScrollBar` when audio playback is active (`hasPlaybackDock`) with smooth CSS transitions.
  - Constrained playback dock maximum width to prevent visual collisions with stage action buttons.
- **Mobile Browser Chrome Bottom Clearance (`page.tsx`, `SongSheet.tsx`)**:
  - Integrated `window.visualViewport` tracking setting `--browser-dock-offset` and `--app-viewport-height` dynamically.
  - Replaced rigid `100vh` with `100dvh` and dynamic viewport heights.
  - Added dynamic `paddingBottom: calc(env(safe-area-inset-bottom, 0px) + var(--browser-dock-offset, 0px) + 180px)` to `SongSheet.tsx` ensuring lyrics and chords are never obscured by iOS Safari or Chrome Android bottom navigation bars.

## [v2.54.11] — 2026-09-17
### Added & Fixed — Setlist Picker Close Action & Backdrop Dismissal
- **Explicit Close Word Button (`SetlistSidebar.tsx`)**:
  - Added an explicit `✕ Close` word button with prominent hover state directly in the top header of the `"ADD TO SETLIST:"` popup.
- **Outside-Click Backdrop Dismissal (`SetlistSidebar.tsx`)**:
  - Added a transparent fixed backdrop overlay (`inset: 0`) that captures clicks anywhere outside the picker popup, allowing users to dismiss it intuitively by tapping anywhere on the screen or clicking the close button.

## [v2.54.10] — 2026-09-17
### Fixed — Transpose Delta Target Calculation & Revert to Worship Leader Key
- **Direct Target Key Calculation from Effective Playing Key (`page.tsx`)**:
  - `handleTransposeDelta` now calculates the target key directly from `effectiveKey` (`transposeNote(getRootNote(effectiveKey), delta, isFlats)`).
  - Eliminates the previous desynchronization bug where pressing `-` while in a transposed key (e.g. `C`) incorrectly referenced the un-rendered root note, displaying "Key C" instead of "Key B".
- **Deterministic Baseline Revert (`page.tsx`, `useMusicTheory.ts`)**:
  - Refactored `useMusicTheory` to compute `transposeOffset` strictly as the deterministic distance from `chartKey` to `activeKey`.
  - Clicking "Keep Worship Leader Key (D)" or "Revert to Worship Leader Key" now deterministically resets `activeKey` to `activeSongMdDefaults.key` (`D`) and `transposeOffset` to `0`, ensuring it always goes directly back to the original baseline key without any half-step or whole-step offsets.

## [v2.54.9] — 2026-09-17
### Fixed & Added — Worship Leader Key Protection Gate & Transpose Cross-Setlist Insulation
- **Dynamic Transpose Reset & Chart Baseline Sync (`useMusicTheory.ts`)**:
  - Bound `chartKey` baseline strictly to the physical chord chart key (`originalKey || key`).
  - Added reactive reset: switching songs or switching setlists immediately resets manual transpose offsets, ensuring songs in setlists open strictly in the Worship Leader's Key (e.g. `D`) instead of carrying over uncommitted transpositions from "All Songs".
- **Worship Leader Key Gate Modal (`page.tsx`)**:
  - Rephrased prompt to **"Worship Leader Key Gate"** to clearly emphasize that keys are calibrated to match each worship leader's specific vocal range.
  - Added explicit notification that changing keys in a setlist is temporary for the active session only, and will automatically restore back to the Worship Leader Key on the next day or upon logging out.
  - Reverting back to the Worship Leader Key via transpose or picker immediately clears the temporary session override without prompting.
- **Stage UI Session Key Indicators (`StageTopBar.tsx`, `SongSheet.tsx`, `KeyPickerModal.tsx`)**:
  - Added interactive `WL: {key} ↺` amber restore badge in `StageTopBar` when playing on a temporary session key, enabling instant 1-tap return to the Worship Leader's key.
  - Added temporary session notice to the song sheet header badge: `Key: {displayKey} (WL: {worshipLeaderKey})`.
  - Updated Key Picker modal to save official defaults as *"⭐ Save as Official Worship Leader Key for Setlist"*.
  - Added full session key clearing on logout.

## [v2.54.8] — 2026-09-17
### Fixed — Setlist Song Chord Isolation & MD Baseline Protection
- **Setlist Chords Snapshotting & Master Library Insulation**:
  - Enhanced `SetlistSongItem` (`types/band.ts`) with `chords?: string` to preserve the MD's official chord chart snapshot for each service lineup.
  - Updated `useSetlist.ts` (`currentLineup`): songs in an active setlist now strictly render the MD's setlist chord chart (`item.chords || found.chords`), fully insulating setlists from experimental edits made at the library master level ("All Songs").
  - Updated `handleSaveSong` (`page.tsx`): saving a song while viewing a setlist updates that setlist's song item, whereas saving under "All Songs" updates the library master without mutating existing setlist snapshots.
  - Updated `GET /api/worship/setlists` and `pdf/route.ts` to preserve song objects and chord snapshots during fetch and PDF import.
  - Restored clean baseline chord chart for *"All I Need is You"* in Karen's Sunday setlist on production.

## [v2.54.7] — 2026-09-17
### Fixed — Chord Insertion Bracket Removal & Chord Line Detection
- **Chord Palette Insertion (`SongEditorModal.tsx`)**:
  - Removed brackets `[Chord]` from quick chord buttons in the editor palette (`+D`, `+Em`, `+Bm`, etc.), inserting clean chord symbols (`Bm `) directly into chords-over-lyrics without breaking line formatting.
- **Robust Chord Line Parsing (`musicTheory.ts`)**:
  - Enhanced `parseAndTransposeSheetLines` to evaluate whether a line is purely chords by testing chord tokens regardless of bracket wrapping.
  - Ensures lines with mixed or bracketed chords (e.g. `D   A   [Bm]`) render all chords in styled amber badges rather than misinterpreting non-bracketed tokens as lyrics.
- **Login Placeholder Cleanup (`BandAuthModal.tsx`)**:
  - Removed example usernames `(e.g. ryan, ren)` from the username input placeholder, displaying clean `Enter username`.

## [v2.54.6] — 2026-09-17
### Changed — Relocated Metronome BPM Badge to Song Sheet Header
- **Menu Edits Bar De-Cluttering**:
  - Removed the pulsing BPM badge from `StageTopBar.tsx` row 2 to save horizontal space for stage action buttons (`Edit`, `Draw`, `Track`, `Notes`, `Pad`), preventing crowding and overflow on mobile devices.
- **Header-Embedded Pulsing BPM Badge**:
  - Moved the interactive pulsing BPM badge into `SongSheet.tsx`, positioned at the top right of the song header directly across from the song title.
  - Retains real-time amber pulse, audio active glow, and tap-to-open metronome modal functionality.

## [v2.54.5] — 2026-09-17
### Added & Fixed — Band Auth Privacy & Gating, MD Setlist Protection Gate, Backtrack Lockstep Scroll, Metronome 8/8 & Custom Sig, Ambient Pad Concurrency Fix
- **Band Auth Dialog Privacy & Role Management Gating**:
  - Replaced public user roster list in `BandAuthModal.tsx` with a clean, private username and password login form.
  - "⚙️ Manage Band Members & Roles" is strictly gated to authenticated `admin` users only.
- **Login Gating for Notes & Annotations**:
  - Gated "Draw" and "Notes" features: attempting to access while logged out triggers a clear `ConfirmModal` informing the user they must log in to draw annotations or save personal song notes, with a direct 1-tap "Log In Now" action.
- **MD Setlist Gating (Session Overrides vs All Songs Free Transpose)**:
  - In setlists, the Worship Leader / Music Director's key, tempo, and time signature serve as the protected default.
  - If a musician transposes or changes tempo within a setlist, a `ConfirmModal` alerts them (*"The MD set this song to [Key/BPM/Sig] for this setlist. Would you like to change it for this session only?"*). Confirming applies a session-only override that resets on setlist switch, with a top-bar banner to revert back to MD defaults.
  - Songs opened under "All Songs" (library) remain fully editable and transposable without prompts.
- **Backtrack Audio Lockstep Auto-Scroll & Duration Badge**:
  - Synchronized auto-scrolling with attached backtrack playback (`useAudioPlayback`), calculating scroll speed dynamically to reach the bottom of the chart at track completion.
  - Added live playback duration badge (`🎧 00:18 / 03:56`) on the song sheet header.
- **Metronome 8/8 & Custom Time Signatures**:
  - Added `8/8` quick-preset button and custom time signature input mode (`isCustomSig`) allowing arbitrary signatures (e.g., `2/4`, `5/4`, `7/8`, `12/8`).
  - Updated `MetronomeEngine` to parse dynamic beats-per-measure and accent downbeats accurately.
- **Song Editor Improvements & Worship Cues**:
  - Renamed "🎸 Scrape Chords" to "🔍 Search Chords".
  - Implemented cursor-aware chord insertion using `selectionStart`/`selectionEnd` on `textareaRef`.
  - Added dynamic diatonic chord chips based on song key, plus worship cue buttons (`Intro:`, `DROP:`, `HOLD:`, `BREAK:`, `STOP:`).
  - Extended section formatting regex to recognize trailing colons (`Intro:`, `DROP:`, `HOLD:`) and render them as styled stage section banners.
  - Added toggleable ChordPro vs Chords-Over-Lyrics cheat sheet in the editor modal.
- **Ambient Worship Pad Engine Concurrency Fix**:
  - Fixed audio overlap bug during rapid play/stop toggling by introducing monotonic `requestId` locking and tracking all active HTMLAudioElements in a Set.
  - Key selection while stopped now only updates the selected key without triggering unwanted audio playback.

## [v2.54.4] — 2026-09-17
### Fixed — Drawing Canvas Targeting Accuracy & Clear Functionality
- **100% Precise Coordinate Targeting (`DrawingCanvas.tsx`)**:
  - Fixed coordinate calculation mismatch: normalized coordinates `(nx, ny)` now divide client pointer offsets `(clientX - rect.left)` by element CSS bounding dimensions `(rect.width, rect.height)` instead of bitmap dimensions.
  - Aligned live stroke interpolation directly with high-DPI canvas bitmap scaling (`dpr = min(window.devicePixelRatio, 2)`), eliminating all mouse/finger cursor displacement.
  - Relocated canvas overlay to anchor as a direct child of `#sheetWrapper` (`position: relative`), covering 100% of the scrollable song sheet (header, roadmap, chords, and lyrics).
- **Guaranteed Canvas Clear Action**:
  - Overhauled `clearAll` logic to purge personal and guest strokes for members, or all annotations for MD/Admin.
  - Immediately flushes the 2D canvas context via `ctx.clearRect(0, 0, width, height)` and redraws any preserved global cues.

## [v2.54.3] — 2026-09-17
### Added & Fixed — Songbook Quick Emoji Actions, ConfirmModal Song Deletion, and Ultimate Guitar / Worship Tab Scraper
- **Quick Small Emoji Actions on Song Rows**:
  - Added quick `➕ Set` / `✓ Set` button on each song item in `SetlistSidebar` to immediately add or remove a song from the active setlist, or choose from a setlist popup in library view.
  - Added dedicated `🗑️` emoji button on every song row for instant library management.
- **`ConfirmModal` Song Deletion Safety**:
  - Replaced native `confirm()` in `SongEditorModal` and added custom `ConfirmModal` to `SetlistSidebar` so deleting a song prompts with full confirmation (`"Are you sure you want to delete '[Title]' from the songbook?"`) adhering to mobile/PWA dialog safety standards.
- **Search & Scrape Worship Chords (`SongScraperModal`)**:
  - Created `SongScraperModal` integrated with the existing `/api/worship/scrape` endpoint for searching chords and lyrics across Ultimate Guitar and online worship archives.
  - Added `Search on Ultimate Guitar` banner dynamically inside the sidebar search results, as well as a direct `🎸 Scrape Tabs` action button in the sidebar footer and in `SongEditorModal`.
  - Rich tab preview with chords-over-lyrics monospace display, key and BPM detection, and one-click import into the songbook or current active setlist.

## [v2.54.2] — 2026-09-17
### Added & Fixed — Auto-Scroll Speed Bar, 3s Ambient Pad Fades, Stage Metronome, Persistent Tiered Drawings, Per-User Notes & Band Member Roster
- **Auto-Scroll Floating Speed Bar & Library Sorting**:
  - Implemented `AutoScrollBar` floating dock with play/pause (`▶ / ⏸`), 1-10 speed slider, step buttons, and real-time multiplier (`Speed: 3x`).
  - Added multi-criteria sorting to `SetlistSidebar` (`Title A-Z`, `Key`, `Artist`, `Recent`).
- **Ambient Pad Volume & 3-Second Crossfade / Fade-Out**:
  - Upgraded `AmbientPadPlayer` engine in `padSynth.ts` so volume adjustments take effect immediately in real time while playing.
  - Implemented exact 3.0-second fade-in/crossfade and 3.0-second smooth exponential fade-out on stop with visual `● Fading Out (3.0s)...` indicator.
- **Stage Metronome Modal for Every User**:
  - Added dedicated `🔔` Metronome FAB to `NavigationDock` and wired top bar BPM badge.
  - Built `MetronomeModal` with Audio Click toggle, tempo slider, +/- steppers, Tap Tempo detector, time signatures (`4/4`, `3/4`, `6/8`), and volume.
- **Persistent Tiered Drawing Canvas & Show-All Mode**:
  - Fixed drawing canvas unmount bug: `<canvas>` now remains permanently mounted over `#sheetScrollBody` with `pointer-events: none` when closed so annotations stay visible and scroll in lockstep with chords and lyrics.
  - Tiered permissions: strokes by MD/Admin are global (`scope: 'global'`) and visible to all band members; member strokes are private (`scope: 'user'`).
  - Added `👁️ Show All` toggle for MD/Admin to view all band member markings simultaneously.
- **Login-Protected Per-User Musician Notes**:
  - Protected `ScratchpadModal`: unauthenticated users are prompted to log in to access personal notes.
  - Separate sections for Band Global Cue (set by MD/Admin) and Private Musician Notes (saved per user to `/api/worship/scratch` & localStorage).
- **Official Band Member Management & Pre-seeded Roster**:
  - Created `BandAdminModal` ("⚙️ Manage Band Members & Roles") allowing MD & Admin to add, edit, and delete members with 2-letter username support and default password `Godisgood`.
  - Pre-seeded requested official roster: `ryan` (Admin), `ren` (MD), `la` (Drums), `jl` (Lead Guitar), `joven` (Bass), `rabid` (Drums), `ronnel` (Acoustic Guitar).

## [v2.54.1] — 2026-09-17
### Changed — Complete Deprecation of Old HTML Monolith & Unified Shortlink Routing to /band
- **Old Monolith Decommissioned**:
  - Deleted obsolete 8,000-line vanilla HTML monolith (`public/thebandtool.html`).
  - Added redirect in `next.config.js` mapping `/thebandtool.html` directly to `/band`.
- **Unified Shortlink & Navigation Routing**:
  - Updated all shortcode redirects in `app/s/[code]/route.ts` (`chords`, `band`, `theband`, `musician`, `themusician`) to point directly to `https://connect.houseofgrace.ph/band`.
  - Updated `theband-manifest.json` PWA start_url to `/band`.
  - Updated `theworshiptool.html` quick-switch navigation button to `/band`.
  - Updated `thebandtool-og.html` preview and meta refresh to `https://connect.houseofgrace.ph/band`.

## [v2.54.0] — 2026-09-17
### Added & Architected — Modern Next.js 16 + React 19 + TypeScript App Router for THE BAND
- **Next.js Modular Architecture for Stage Tool (`/band`)**:
  - Decomposed the 8,000-line vanilla HTML/JS monolith (`public/thebandtool.html`) into 26 strongly typed React components and pure TypeScript modules under `app/band/`.
  - Created pure TypeScript music theory engine (`app/band/lib/musicTheory.ts`) with slash chords (`G/B`), enharmonics (`F# / Gb`), and ChordPro bracket parsing with 100% test coverage.
  - Implemented Web Audio engines (`metronomeEngine.ts`, `padSynth.ts`) and offline IndexedDB caching (`offlineStorage.ts`) for stage performance resilience.
  - Built dedicated React hooks: `useMusicTheory`, `useMetronome`, `useAmbientPad`, `useSetlist`, `useAudioPlayback`, and `useFootPedal`.
  - Built modular UI components: `StageTopBar`, `SongSheet`, `SetlistSidebar`, `DrawingCanvas`, `AudioPlaybackDock`, and `NavigationDock`.
  - Cleanly encapsulated all modals: `SongEditorModal`, `KeyPickerModal`, `AmbientPadModal`, `AudioStorageModal`, `SetlistAdminModal`, `ScratchpadModal`, and `BandAuthModal`.
- **Mobile Store & Native Deployment Ready**:
  - Prepared architecture for native iOS App Store (.ipa) and Google Play Store (.aab) packaging via Capacitor / Expo per the platform transition strategy.
  - Configured safe-area notch insets, mobile touch swipe gestures, and viewport controls.
- **Zero-Downtime Routing**:
  - Maintained `public/thebandtool.html` intact for backward compatibility while routing `/band`, `/chords`, `/theband`, and `/musician` to the Next.js App Router application.

## [v2.53.19] — 2026-09-16
### Fixed — Topbar BPM Badge Rendering, Dynamic Tempo Binding, and Stage Button Spacing
- **Topbar BPM Metronome Badge Fix**:
  - Restored proper `.stage-bpm-badge` pill styling with inner pulsing amber dot (`#topbarBpmDot`) and tempo label (`#topbarBpmVal`).
  - Fixed bug where the topbar BPM badge had erroneous class `.bpm-pulse-dot`, restricting the container to an 8px circle and causing the dots, tempo value, and BPM label to overflow and wrap vertically.
  - Corrected element IDs so `renderSheet()` dynamically updates the topbar BPM to the active song's tempo (e.g. 72 BPM instead of static 65 BPM) and synchronizes with the visual metronome pulse.
- **Topbar Stage Actions & Playback Cleanup**:
  - Removed duplicate unstyled `sheetPlaybackBtn` from topbar row 2 which previously shadowed the actual sheet audio playback trigger in DOM lookups.
  - Restored `.stage-actions-group` / `.stage-action-btns` flex gap and alignment to prevent stage buttons (`✏️ Edit`, `🎨 Draw`, `🎧 Track`, `🗒️ Notes`, `🎹 Pad`) from squishing together.
  - Restored correct button click handlers (`openEditCurrentSong()`, `toggleMarkupBar()`, `openSourceModal()`).

## [v2.53.18] — 2026-09-16
### Fixed — Setlist Lineup Restoration, Active Set Persistence, and Edge Chevron Cleanup
- **Setlist Lineup Crash Fix (`getRootNote`)**:
  - Defined missing `getRootNote` utility in music theory transposition engine. This resolves an uncaught `ReferenceError` during `loadSongFromSet()` that previously crashed script execution and caused the active setlist's song lineup to fail rendering in both the sidebar and topbar stage banners.
- **Active Setlist Persistence**:
  - Stored `hgf_band_active_setlist_id` in `localStorage` so refreshing the browser retains the active setlist instead of reverting to `null` while the dropdown retained the old selection.
  - Sidebar now remains open when a musician switches setlists within the sidebar dropdown so the song lineup is immediately visible.
- **Floating Edge Chevron Removal & Overlap Fix**:
  - Removed obsolete fixed edge chevrons (`stageEdgePrevBtn` / `stageEdgeNextBtn`) that scrolled awkwardly with lyrics/chords and collided with the floating action button (FAB) dock on the bottom right. Full-screen horizontal swipe gestures and stepper banners remain the streamlined navigation mechanism.
- **Topbar Emoji Clean-up**:
  - Removed duplicate static emoji prefix in the topbar setlist pill to eliminate double emojis (`🎼 🎼`).

## [v2.53.17] — 2026-09-16
### Fixed — Confirmation Modal Stacking Context & Setlist Startup Key Preference Bug
- **Confirmation Modal Top-Layer Stacking (`z-index: 99999`)**:
  - Fixed issue where `#confirmDeleteModal` rendered behind parent modals (`#bandAdminModal`) due to DOM ordering and shared `z-index: 200`.
  - Elevated `#confirmDeleteModal` to `z-index: 99999 !important;` and its inner `.edit-modal` to `z-index: 100000 !important;` with distinct drop-shadows.
  - Added `#confirmDeleteWarning` support so deleting band members or setlists shows relevant context-specific warnings instead of hardcoded song library text.
- **Setlist Key Preference ReferenceError Fix & Song List Restoration**:
  - Replaced legacy `getUserKeyPreference` reference in `loadSongFromSet()` with session-scoped setlist key check (`setlistSessionKeys`), and added backward-compatible aliases (`const getUserKeyPreference = getLibraryKeyPreference`).
  - Resolved uncaught `ReferenceError` during page boot that halted script execution, restoring the song list and active setlist lineup.
  - Enforced MD key reset: whenever a setlist is opened or revisited, songs reset to the MD's official setlist keys. Custom key changes within a setlist prompt the musician to keep for that session only. Returning to All Songs mode automatically restores personal library keys.

## [v2.53.16] — 2026-09-16
### Fixed & Enhanced — Tablet/Laptop Topbar Layout, Device-Only Offline Audio Storage (IndexedDB), and Personal Key Recall with MD Key Sync Reminders
- **Tablet & Laptop Topbar Layout Refinement**:
  - Resolved button squishing and text stacking on widescreen viewports (tablets, iPads, laptops, desktops).
  - Overrode conflicting `.icon-btn` styles with dedicated `.icon-btn.stage-action-btn` rules (`width: auto !important`, `min-width: 68px`, `padding: 0 12px !important`, `display: inline-flex !important`, `gap: 6px`), keeping labels (`✏️ Edit`, `🎨 Draw`, `🎧 Track`, `🗒️ Notes`, `🎹 Pad`) clean, non-wrapping, and properly proportioned while retaining compact icon-only mode on mobile phones (`max-width: 768px`).
- **Device-Only Offline Audio Storage (IndexedDB Engine)**:
  - Added **"📦 Audio Storage Mode"** switcher in Audio Manager: `📱 This Device Only (Offline Local Storage)` vs `☁️ Cloud Server`.
  - In Device Mode, backtracks are saved directly to the device's persistent IndexedDB (`HGF_Band_Audio_DB`) as binary blobs. Zero server quota consumed, zero network upload lag, and audio stays attached across browser reboots and app closures.
  - Automatically loads from IndexedDB upon selecting any song, instantly creating local blob URLs.
- **Personal Key Transposition Recall & MD Official Key Sync Reminder**:
  - Individual musicians' transpositions are stored per-user / per-device in `hgf_key_${user}_${songId}`, remembering each musician's preferred key across browser sessions.
  - When opening a song, the system compares the musician's effective key against the **MD Official Key** (from the active setlist or song library default).
  - If transposed away from the official key, a non-intrusive reminder banner appears: `👑 MD Official Key: [Key] • Your device is transposed to [Key] [Apply MD Key] [Keep My Key]`.
  - Added **"👑 Set as MD Official Key"** in the Key Picker for Music Directors and Band Admins, allowing leads to set the official band key directly from stage.

## [v2.53.15] — 2026-09-16
### Fixed & Enhanced — Mobile Browser Dock Clearance, Horizontal Swipe & Edge Navigation, Full Member Deletion, and Ryan Admin Credential Management
- **Mobile Browser Bottom Dock Clearance (`100dvh` + `--browser-dock-offset`)**:
  - Replaced rigid `100vh` with `100dvh` and dynamic visual viewport tracking (`window.visualViewport`) on mobile browsers.
  - Added `--browser-dock-offset` to automatically elevate the floating action button (FAB) dock and chord sheet viewport above persistent mobile browser toolbars (e.g. Chrome iOS "Ask Gemini / New Tab / All Tabs" dock).
  - Compacted mobile FAB sizing (38px buttons with 6px gap) so all 7 tools fit without truncation.
- **Fluid Horizontal Swipe & 1-Tap Thumb Edge Navigation (`◀` / `▶`)**:
  - Upgraded swipe gesture detection to listen globally on viewport with a forgiving 35px threshold, allowing natural diagonal thumb swipes.
  - Setlist-aware step navigation: swiping left/right in an active setlist advances to the exact next/previous song with proper setlist key, live stage banner counter (`Song 2 of 5`), and instant scroll-to-top.
  - Added subtle floating stage edge chevrons (`◀` and `▶`) for 1-tap thumb navigation on mobile phones on stage.
- **Band Member Administration & Deletion Fix (`/api/worship/users`)**:
  - Implemented `DELETE` HTTP route handler (`/api/worship/users?id=...` and `?all=true`), fixing the 405 Method Not Allowed "Failed to remove member" error.
  - Added 1-tap **"🗑️ Remove All"** button with in-app confirmation modal to clear all test/sample members while preserving the Primary Admin.
  - Upgraded Primary Administrator to **`@ryan`** (`Ryan (Admin)`), with auto-migration of legacy admin records.
  - Added **"🔑 Change Password"** modal allowing Ryan to change the admin password or any member's password directly from the admin panel.

## [v2.53.14] — 2026-09-16
### Added — Fluid Drag-and-Drop & 1-Tap Touch Sorting for Active Setlists
- **Touch & Mouse Drag-and-Drop Reordering**:
  - Added dedicated drag handles (`⠿`) on all songs in the active setlist (both in the sidebar lineup and setlist manager detail view).
  - Built cross-platform drag engine supporting both HTML5 Drag & Drop (desktop mouse) and Touch drag events (iOS Safari / Android touchscreens).
  - Visual insertion indicator (`drag-over-top` / `drag-over-bottom`) highlights exactly where the dragged song will drop.
- **1-Tap Quick Step Buttons (`▲` / `▼`)**:
  - Added micro-step reorder buttons on each setlist song for instant 1-tap reordering on mobile phones without needing full drag gestures.
- **Instant Persistence & Stage Sync**:
  - Reordering automatically updates song position numbers (1, 2, 3, 4, 5...) in real time.
  - Automatically persists to local storage and syncs to `/api/worship/setlists` backend.
  - Instantly syncs with the stage setlist stepper banner (`Song 1 of 5`, etc.).

## [v2.53.13] — 2026-09-16
### Fixed & Enhanced — Active Auto-Scroll Loop, Master Play/Stop FAB, Real-time Visual BPM Pulse, Song Edit Emoji Restoration, & Scratchpad Auth Flow
- **Active 40ms Auto-Scroll Animation Loop**:
  - Replaced sporadic `timeupdate` auto-scroll with a continuous 25fps (40ms) animation loop.
  - Added `.is-autoscrolling` class to `#sheetWrapper` to prevent CSS `scroll-behavior: smooth` from fighting programmatic scrolling.
  - Added generous `padding-bottom: 280px` to `.chord-sheet-container` ensuring songs of all lengths have ample scrolling clearance.
  - Seamless lockstep interpolation when scrubbing or playing backtrack audio; smooth progression based on duration and speed when running without backtrack.
- **Unified Master Play / Stop FAB Button**:
  - Removed redundant stop button from the top stage bar.
  - Transformed the top floating action button into a unified Master Play / Stop controller (`#masterPlayStopFab`).
  - When stopped: displays green/emerald `▶` Play button.
  - Tapping Play: if song has a backtrack attached, starts backtrack audio and auto-scrolls; if no backtrack is attached, starts auto-scroll and generic audible metronome at song's BPM.
  - When playing: transforms into vivid red pulsing `⏹` Stop button. Tapping Stop cleanly halts all audio, metronome, auto-scroll, and smoothly resets to the top.
- **Worship Tool-Style Real-time Pulsing BPM Badge**:
  - Added real-time pulsing amber dot (`●`) and BPM label (`[ ● 74 BPM ]`) right next to the Key widget in the stage bar and on the song header.
  - Automatically pulses silently in real time to the song's exact tempo (`(60 / bpm) * 1000` ms).
  - Tapping the badge toggles crisp WebAudio synthesized metronome click (accented downbeat).
- **Restored Song Edit & Drawing Emojis**:
  - Restored `✏️` as dedicated **Edit Song** (`openEditCurrentSong()`).
  - Restored `🎨` as dedicated **Draw / Annotate** (`toggleMarkupBar()`).
  - Cleaned up top action buttons: `✏️ Edit`, `🎨 Draw`, `🎧 Track`, `🗒️ Notes`, `🎹 Pad`.
- **Scratchpad Auth Flow**:
  - Clicking `🗒️ Notes` when not logged in displays a friendly toast and immediately opens the login modal.
  - Logging in automatically opens the requested song's scratchpad once authenticated.

## [v2.53.12] — 2026-09-16
### Fixed & Enhanced — Floating Buttons Dock Clearance, Playback/Scroll Harmony, Login Modal Repair, & User Management with 'Godisgood' Password
- **Floating Buttons & Playback Dock Overlap Fix**:
  - Dynamically lifts the stage floating button dock (`.stage-fab-dock`) upward whenever `#playbackDock` or `#autoScrollBar` is visible (`bottom: calc(var(--safe-bottom) + 94px)`).
  - Smooth 0.25s easing animation ensures floating buttons fluidly rise and lower without colliding with the playback scrubber or volume slider.
  - Increased bottom padding (`padding-bottom: 140px`) on `#sheetWrapper` when playback dock is active, preventing lower chords and lyrics from being covered.
- **Full Lockstep Harmony: Backtrack Play/Stop & Auto-Scroll**:
  - Pressing **Play** on the playback dock (or stage header) now automatically triggers **Auto-Scroll** in precision lockstep with the track audio duration.
  - Pressing **Pause** or **Stop** on the playback dock automatically pauses or stops the auto-scroll and smoothly resets the view to the top.
- **Login Modal & Musician Profile Bug Fix**:
  - Resolved critical DOM nesting bug where a missing closing `</div>` tag on `#pdfImportModal` caused `#scratchpadModal`, `#bandAuthModal`, `#bandAdminModal`, and `#durationModal` to be trapped inside a hidden parent element.
  - Standardized all modals to use `.classList.add('visible')` and `.classList.remove('visible')` with `hgf-modal-open` body scroll lock.
  - Corrected `topbarUserName` and `topbarUserIcon` DOM synchronization on the top bar.
  - Added `Enter` key listeners on login fields to submit credentials immediately.
- **Simplified Band User Management & 'Godisgood' Default Password**:
  - All default band roles (MD, guitarist, bassist, keyboardist, drummer, vocalist, sound, admin) configured with default password **`Godisgood`**.
  - Creating a new band member defaults password to **`Godisgood`** if left blank.
  - Added direct **`⚙️ Admin: Manage Users & Roles`** button directly on the login modal.
  - Enabled direct access link: visiting **`https://connect.houseofgrace.ph/thebandtool.html#admin`** immediately opens the Band Members & Roles management panel.

## [v2.53.11] — 2026-09-16
### Fixed & Enhanced — Instant Song Save Reflection, Zero-Flicker Drawing Sync, & Universal Backtrack Attachment with Live Bypass
- **Instant Song Edit Reflection ("Edit Twice" Fix)**:
  - Fixed race condition where 2.5s `silentSync()` background poll would fetch pre-save data from disk before write completion, reverting single edits and requiring a second save.
  - Added `localSongModifiedAt` tracking map: cloud songs are only accepted if strictly newer (`>`) than local modification timestamp.
  - Automatically pauses `silentSync()` whenever edit modal is open or musician is drawing.
  - `saveSongFromEditor()` updates in-memory `currentSong`, chord sheet DOM, and `localStorage` immediately upon clicking Save, ensuring zero delay.
- **Zero-Flicker Drawing Stroke Synchronization**:
  - Eliminated stroke disappearance bug where drawn markings vanished upon finger/stylus release and reappeared seconds later.
  - Removed canvas-clearing redraws during pointer release (`stopDrawing()`) since canvas 2D context already holds rendered stroke.
  - Reduced cloud sync debounce from 800ms to 250ms with instantaneous `localStorage` backup and protected 4-second local edit window.
- **Universal Backtrack Attachment & Live Band Bypass**:
  - Added **Target Song Selector** in Audio Manager modal, enabling musicians to attach MP3/WAV tracks to *any* library song directly from the audio browser.
  - Added **`useBacktrack` Toggle**: seamlessly switch each song between **In-Ear Backing Track Mode** (`🎧 Track ON`) and **Live Band Mode** (`🎸 Live Mode`).
  - Added stage header pill `[🎧 Track ON] / [🎸 Live Mode]` for quick 1-tap toggle during rehearsal.
  - When in Live Band Mode, the stage play button dynamically operates as 1-tap duration-based smooth auto-scroll, bypassing audio loading while keeping track attached for future use.

## [v2.53.10] — 2026-09-16
### Added & Enhanced — Single-Column PDF Layout, Dual Scratchpad (MD + User), Auth & Roles, Playback Harmony, & Touch Swipe
- **Single-Column Vertical Sequence for SongbookPro PDF Import (`/api/worship/pdf`)**:
  - Eliminated 2-column horizontal cramping on mobile devices.
  - Automatically isolates Column 1 (left) and Column 2 (right) using coordinate boundaries.
  - Normalizes Column 2's starting X-offset back to zero and appends it sequentially underneath Column 1.
  - Ensures standard worship progression (Intro → Verse → Pre-Cho → Chorus → Bridge → Outro) flows continuously top-to-bottom without line-wrapping or cramped columns.
- **Dual-Layer Scratchpad Notepad (`/api/worship/scratch` & `#scratchpadModal`)**:
  - **MD Global Broadcast Cues**: Musical Directors (`role: MD`) can publish arrangement notes, key change alerts, and structure cues visible across the whole band.
  - **Musician Private Notepad**: Individual band members (guitarist, bassist, keyboardist, drummer, etc.) have private scratchpads for instrument-specific cues, capo/fret markers, and pedal presets.
  - Displays both pads harmoniously for each song (up to 2 notepads per song).
- **Musician Authentication & Role Administration (`/api/worship/users` & `#bandAuthModal`, `#bandAdminModal`)**:
  - Clean username/password authentication for band members.
  - Pre-seeded rehearsal profiles: `md` (👑 MD), `guitar` (🎸 Guitarist), `bass` (🎸 Bassist), `keys` (🎹 Keyboardist), `drums` (🥁 Drummer), `vocals` (🎤 Vocalist), and `admin` (⚙️ Full Admin).
  - Admin management modal allowing creation, role assignment, and deletion of band member accounts.
- **Resilient Mobile WAV Playback & Google Drive Support**:
  - Added synchronous `URL.createObjectURL(file)` instant local playback fallback for files picked via mobile Files / Google Drive, eliminating upload latency and network stream errors.
  - Extended upload timeout to 180 seconds with upload progress indicators.
  - Eliminated all native `alert()` dialogs in compliance with application standards, replacing with non-blocking toast notifications.
- **Stage Navigation, Floating Controls & Playback Harmony**:
  - Mobile topbar redesigned into an ergonomic 2-row layout with large (42-44px) touch targets for stage use.
  - Added floating action dock buttons: instant **`⏹ Stop All`** (stops backing track, smoothly fades out ambient pad over 3 seconds, and halts auto-scroll), **`⏱ Duration`** quick-setter, and **`📜 Auto-Scroll`** toggle.
  - Harmonized auto-scroll: when backing audio plays, auto-scroll stays in lockstep with track elapsed percentage; when scrolling solo, scroll rate dynamically calculates to complete the chord sheet across the exact song duration.
  - Added touch swipe navigation on the chord sheet: swipe left for next song, swipe right for previous song (automatically paused when markup drawing canvas is active).

## [v2.53.9] — 2026-09-16
### Added & Enhanced — SongbookPro PDF Import, Song Deletion with Confirm Modal, & Setlist Selector Bar
- **SongbookPro PDF Import Engine (`/api/worship/pdf` & `The Band Tool`)**:
  - Implemented coordinate-based PDF text and chord extraction preserving exact horizontal character positions of chords directly over lyrics.
  - Verbatim preservation of custom structural and performance markings including **`Hold`**, **`HOLD`**, **`Intro`**, **`Verse`**, **`Chorus`**, **`Bridge`**, **`Interlude`**, and repetitions (e.g. `x5`).
  - Automatic detection of sounding key (`Key: D`), tempo/BPM (`65 BPM`), song title, and artist.
  - Multi-file drag & drop batch upload with preview cards and optional 1-click auto-add into the active or chosen worship setlist.
- **Song Deletion with In-App Confirmation Modal (`#confirmDeleteModal`)**:
  - Replaced native system dialogs with a custom dark-mode glassmorphic confirmation modal displaying the song title, artist, and irreversible warning.
  - Added delete actions (`🗑`) on every song row in the sidebar library and a prominent `🗑 Delete Song from Library` button inside the Song Editor General tab.
  - Safely deletes the song from the cloud filesystem (`DELETE /api/worship?id=...`), removes it from memory and localStorage, and cleans it up from all saved setlists.
- **Active Setlist Selector Bar & 1-Tap Add to Setlist**:
  - Added an **Active Setlist Bar** at the top of the sidebar with a selector dropdown (`📚 All Songs (Full Library)` vs saved worship sets) and a `+ New Set` shortcut.
  - Added a matching topbar setlist pill on stage so musicians can jump between setlists without opening the sidebar.
  - Dynamic filter pills: switch between `🎼 Setlist Lineup (N)` (shows songs in performance order with keys and remove `✕` buttons) and `📚 Browse All (Total)` (full library).
  - 1-Tap `+ Set` / `✓ In Set` quick buttons on every song row to instantly add library songs into the active setlist with zero friction.

## [v2.53.8] — 2026-09-16
### Added & Fixed — Worship Setlists Management, Infinite Pad Loop with 3s Fade In/Out, & Exact 1:1 Pointer Drawing
- **Worship Setlists Management System (`The Band Tool`)**:
  - Activated the Sets tab (`switchLibraryTab('sets')`) in the sidebar: view worship sets with service dates, leader names, and song counts.
  - Added `+ New Set` modal to create worship sets with name, date, leader, notes, and optional inclusion of the active song.
  - Added `Add to Set...` modal to attach songs into existing or new sets with a designated performance key.
  - Interactive Setlist Detail view in sidebar with 1-tap stage loading, song reordering, and removal.
  - Added on-stage Setlist Stepper banner (`🎼 Sunday Set • Song 2 of 4 [◀ Prev] [Next ▶]`) for 1-tap live song transitions during service.
- **Ambient Pad Infinite Looping with 3.0s Fade-In & Fade-Out**:
  - Implemented infinite pad looping (`audio.loop = true` plus `ended` fallback restart) that never stops until explicitly told to stop.
  - Added smooth **3.0-second fade-in** curve on start and **3.0-second fade-out** curve on stop to eliminate abrupt silence.
  - Added smooth **3.0-second crossfade** when morphing keys during live worship.
  - Real-time UI indicator: button reflects `⏹ Fading Out...` until completion.
- **Drawing Canvas & Pointer Coordinate Precision**:
  - Encapsulated canvas and song sheet inside `#sheetScrollBody` with matching physical dimensions (`position: relative; width: 100%; min-height: 100%`).
  - Switched to unified `PointerEvents` (`pointerdown`, `pointermove`, `pointerup`, `pointercancel`) with `setPointerCapture`.
  - Exact 1:1 coordinate calculation using `getBoundingClientRect()` without scroll or header offset discrepancy across laptop, tablet, and mobile.
- **Service Worker Cache Busting**:
  - Updated `public/theband-sw.js` cache to `theband-v2.53.8` with network-first strategy for `thebandtool.html`.

## [v2.53.7] — 2026-09-16
### Added & Enhanced — Authentic Peace Worship Pads (Peaceful Vol. 5) & Crossfade Engine
- **Preset Peace Worship Pad Audio (12 Keys)**:
  - Extracted and packaged all 12 chromatic keys (C, C#/Db, D, D#/Eb, E, F, F#/Gb, G, G#/Ab, A, A#/Bb, B) from the Peaceful Vol. 5 album.
  - Replaced artificial Web Audio computer synth oscillators with authentic, warm 8.5-minute continuous worship pad audio tracks.
- **Stage Seamless Crossfade Engine**:
  - Implemented 1.5-second crossfading when switching keys so pad transitions during worship flows are smooth and free of pops or clicks.
  - Added infinite seamless looping and an intuitive ambient pad volume mix slider.

## [v2.53.6] — 2026-09-16
### Added & Enhanced — Chord Sheet Live Preview Before Import & Clear Key Badges
- **Interactive Chord Sheet Preview Before Import**:
  - Tapping any search result card or the `👁️ Preview` button opens a live in-modal Preview Pane.
  - Formatted chord sheet with glowing chords, lyrics, original Key badge, recommended Capo, and BPM.
  - Dedicated `📥 Import This Song` button inside the preview and `← Back to Results` button without losing search query or results list.
- **Clarified Key Badges on Search Cards**:
  - Replaced ambiguous isolated `Bm` badges with explicit `Key: Bm`, `Key: C# / Db`, or `Key: ?` tags.
  - Added version badges (`Ver 1 (Chords)`) and community rating/votes (`★ 4.9 (1.2k)`) on every search card so musicians know the exact version and key they are selecting.

## [v2.53.5] — 2026-09-16
### Fixed — Drawing Canvas Coordinate Offset & Touch Gestures on Mobile / Tablet / Desktop
- **Canvas Vertical Sizing & Coordinate Fix**:
  - Removed CSS `height: 100%` on `#drawCanvas` that was compressing the scrollable canvas into the viewport height, causing strokes to appear far above the cursor/finger.
  - Sized canvas explicit CSS layout dimensions (`canvas.style.width` and `height`) to match `Math.max(wrapper.scrollWidth, wrapper.clientWidth)` and `Math.max(wrapper.scrollHeight, wrapper.clientHeight)` dynamically.
  - Normalized coordinates using `getBoundingClientRect().width` and `height`, mapping directly to canvas bitmap scaled with `window.devicePixelRatio` for 100% pixel-perfect accuracy.
- **Mobile & Tablet Touch Enhancement**:
  - Added `touch-action: none;` to prevent mobile browser gestures from interfering with freehand drawing.
  - Permitted two-finger gestures (`touches.length > 1`) so users can smoothly pan or zoom while drawing mode is active.
  - Added orientation change and font-zoom resize hooks to maintain canvas alignment across device rotations and zoom levels.

## [v2.53.4] — 2026-09-16
### Added & Enhanced — Section Roadmap, 1-Tap Playback Duration & Enharmonic Keys
- **Section Order Arrangement Roadmap**:
  - Songs with a defined `sectionOrder` (e.g. `Intro, V1, C, V2, C, B, C, Outro`) now render an interactive pill bar directly beneath the song title.
  - Tapping any section chip smoothly scrolls the chord sheet directly to that section on stage.
- **Duration & Backing Track Auto-Sync**:
  - Prominent 1-tap playback button and duration badge (`[▶ 5:40]` / `[⏸ 01:23 / 05:40]`) added directly inside the song header.
  - When a backing track audio file is loaded or uploaded, its detected duration auto-syncs to the song's duration field in memory and cloud storage.
- **Unambiguous Enharmonic Key Labels**:
  - Key picker modal and ambient pad key selectors now explicitly display enharmonics: `C# / Db`, `D# / Eb`, `F# / Gb`, `G# / Ab`, `A# / Bb`.
  - Sounding key badge renders `Key: C# / Db` eliminating confusion between sharp and flat notations.

## [v2.53.3] — 2026-09-16
### Fixed & Overhauled — Chords Scraper, Cross-Device Drawing Sync, Ambient Pad & Mobile UX
- **Chord Scraper & Tab Importer**:
  - Direct import into active song: importing a chord sheet now directly updates the song currently open on stage (including preserving its existing ID and arrangement) instead of creating an orphaned duplicate.
  - Tab scraping in `theworshiptool.html` now retains chords (`stripChords: false`) alongside lyrics so songs created in the worship tool include full chord sheets for musicians.
  - Patched Phil Wickham's "Battle Belongs" (`song-1789220469006`) with complete chords in the cloud database.
- **Cross-Device Vector Drawing & Cloud Sync**:
  - Converted canvas annotations to normalized vector strokes (`0.0 - 1.0` coordinates) saved in `song.drawingStrokes` and synced through `/api/worship`.
  - Drawings automatically scale and render identically on laptops (1440px+), Android tablets (768px-1024px), and iPhones (390px).
  - Added `touch-action: none` and prevented default scroll gestures on touchscreens during markup mode.
- **Glitch-Free Ambient Pad Engine**:
  - Overhauled the WebAudio synth to eliminate race conditions, timeout collisions, and key switching bugs.
  - Added real-time oscillator frequency morphing: switching keys while playing smoothly transitions to new root, fifth, and sub frequencies in 0.45s without stopping.
  - Synchronous Play/Stop button state updates with zero delay.
- **Backing Tracks & Mobile File Picker**:
  - Replaced programmatic `.click()` on hidden inputs with native accessible `<label for="audioFileInput">` and explicit "Choose File" touch targets compatible with iOS Safari and Android Chrome.
  - Guarded against duplicate event listener registration on the backing audio player element.
- **Mobile Bottom-Sheet UI Overhaul**:
  - Transformed modals on screens ≤ 640px into native bottom sheets with rounded top corners, top drag handles, and `max-height: 90dvh`.
  - Re-arranged the pad key selector into a clean 6-column grid for fast two-row access on mobile screens.
- **Dedicated Standalone PWA Manifest**:
  - Created `/theband-manifest.json` configured with `display: standalone` for full-screen musician stage monitor use.

## [v2.53.2] — 2026-09-14
### Fixed & Optimized — iPhone Mobile View & Scraper Search
- **iPhone Mobile Screen Optimization**:
  - Restructured the topbar header specifically for mobile widths (≤ 640px) to prevent element overlapping and squishing.
  - Reduced transpose stepper footprint and optimized touch targets (32px) so brand, key controls, and actions fit comfortably without horizontal collision.
  - Redesigned the floating stage action dock on mobile to be compact (38px buttons with subtle translucent blur) preventing clutter over lyrics.
- **Fixed Missing `escapeHtml` Reference & Search Freeze**:
  - Restored `escapeHtml` at the top of the script scope, resolving the `ReferenceError` that froze the search modal on "Searching...".
  - Resolved the blank sheet bug on songs loaded without chords, ensuring lyrics and section headers render properly with a prominent "🔍 Import Chords" quick action.
  - Automatically pre-populates and searches active song titles upon opening the scraper modal.

## [v2.53.1] — 2026-09-14
### Added — Backing Track Audio Import, In-Ear Playback & Server Storage Buffer
- **Audio File Import (`.mp3`, `.wav`, `.m4a`, `.aac`)**:
  - Musicians can import backing tracks or click tracks directly into **THE BAND** for live in-ear playback via Bluetooth receiver hooked to the mixer.
  - Dedicated API endpoint `/api/worship/audio` supporting multipart uploads with drag & drop or file selector.
  - Audio files are directly associated with the active song and loaded automatically upon selecting the song.
- **Temporary Server Storage Buffer Meter & Warning Bar**:
  - Live progress bar showing exact storage usage vs. 1.0 GB server buffer limit (e.g. `42 MB / 1024 MB (4%) used • 3 tracks`).
  - Dynamic warning color states: Normal (Teal `< 60%`), Warning (Amber `60%–80%`), Danger (Red `> 80%`).
  - Buffer warning banner noting temporary local storage pending Dropbox cloud integration.
  - File management interface to preview, attach, or delete stored audio tracks to reclaim server space.
- **Docked In-Ear Playback Controller**:
  - Bottom docked player with Play/Pause, high-precision timeline scrubber, elapsed/remaining time, volume/in-ear gain control, repeat loop toggle, and Bluetooth indicator.
  - Native HTML5 audio streaming with HTTP Range header support for instant seeking without buffering whole files.

## [v2.53.0] — 2026-09-14
### Added — THE BAND: Musician Songbook & Live Chord Transposer
- **Dedicated Musician Web App (`/thebandtool.html`)**:
  - Engineered a brand new, zero-latency progressive web application designed specifically for church worship musicians and band members.
  - Hybrid design combining the live chord transposing and tab scraping of **Ultimate Guitar** with the clean stage performance layout, chords-over-lyrics formatting, and setlist management of **SongBook Pro**.
- **Live Key Transposition Engine**:
  - Live transposition (`[-]` and `[+]` semitones or direct key selector: C, Db, D, Eb, E, F, F#, G, Ab, A, Bb, B).
  - Music theory transposer accurately handling sharps/flats, complex chord extensions (`Gsus4`, `Cadd9`, `F#m7b5`), and slash chords (`G/B`, `D/F#`, `F/C`).
  - Capo setting support with sounding key calculations.
- **SongBook Pro Style Song Editor**:
  - Two-tab layout (`General` & `Advanced`) matching SongBook Pro.
  - Format toggle between `Chords over Lyrics` and `ChordPro`.
  - Dynamic chord helper toolbar (`Chorus`, `Verse`, `Bridge`, `F`, `C`, `G/B`, `Am`, `Gsus4`, `Undo`) with cursor-aware insertion.
  - Advanced metadata support: Time signature, Tempo BPM, Duration, Section Order, Song Number, Copyright, and external Web URL.
- **Simple Word Search & Worship Tab Scraper**:
  - Upgraded scraper supporting simple keyword and lyric search queries (e.g., "bless the lord", "10,000 reasons", "gratitude", "great are you lord").
  - 1-tap import directly into the musician chord sheet with auto-detected key, tempo, and clean chords-over-lyrics formatting.
- **Built-in Ambient Worship Pad Generator**:
  - Client-side Web Audio API drone synth producing warm, lush church pads in any key with zero external audio dependencies.
  - Silent visual metronome BPM pulse dot.
  - Interactive canvas drawing layer for live stylus/finger annotations and section highlighting.
- **Shortlink Routing & Cross-Device Sync**:
  - Mapped clean shortlink `https://hgfapp.link/chords`, `https://hgfapp.link/band`, and `connect.houseofgrace.ph/chords`.
  - 2.5s silent background cloud sync sharing the setlist and song database between worship leaders and band musicians.

## [v2.52.18] — 2026-09-13
### Enhanced & Cleaned
- **1-Tap Logo Copy Shortlink (`/theworshiptool.html`)**:
  - Removed the standalone shortlink pill button from the main header action bar to keep the toolbar clean and uncluttered.
  - Made the brand logo and title (`✝ THE WORSHIP`) interactive with smooth hover and click micro-animations.
  - Clicking or tapping the logo instantly copies the clean shortlink `https://hgfapp.link/worship` to clipboard with toast confirmation.

## [v2.52.17] — 2026-09-13
### Added & Enhanced
- **Stage Mode Quick Song Selector Dropdown (`/theworshiptool.html`)**:
  - Added a prominent, dark-themed song selector dropdown directly in the Stage Teleprompter top bar.
  - Worship leaders and pastors on stage can now instantly jump to any song in the active setlist (e.g. `1. Goodness of God [Key G]`, `2. Battle Belongs [Key A]`) or spontaneously jump to any song in the library.
  - Automatically synchronizes with Next/Prev button navigation and Bluetooth pedal triggers in real time.

## [v2.52.16] — 2026-09-13
### Fixed & Enhanced
- **Lyric Editor Cursor-Aware Tag Insertion & Selection Replacement (`/theworshiptool.html`)**:
  - Fixed a bug where clicking an `ADD TAG:` button (e.g. `+ Chorus`, `+ Verse 1`) would jump and append to the very bottom of the lyrics editor instead of replacing highlighted text or inserting at the active cursor position.
  - Implemented selection tracking and `mousedown` preventDefault protection so clicking toolbar tag buttons preserves the textarea focus and highlighted text range.
  - Replaces selected section headers (e.g. replacing `[Intro]` with `[Chorus]`) seamlessly without duplicating text or misplacing the cursor.
- **Shortlink Mapping for THE WORSHIP (`hgfapp.link/worship` & `/s/worship`)**:
  - Mapped shortlinks `https://hgfapp.link/worship`, `https://hgfapp.link/stage`, `https://hgfapp.link/s/worship`, and `connect.houseofgrace.ph/worship` directly to the prompter tool.
  - Created `public/theworshiptool-og.html` providing rich social cards and OpenGraph metadata when shared on WhatsApp, Facebook, or Messenger, and auto-redirecting browsers.
  - Added a `🔗 hgfapp.link/worship` 1-click copy shortlink button to the main tool header.

## [v2.52.15] — 2026-09-12
### Added & Enhanced
- **Real-Time Instant Cross-Device Cloud Sync (`/theworshiptool.html` & `/theworship-sw.js`)**:
  - Added real-time background sync polling every 3 seconds to seamlessly propagate new/updated setlists and songs across devices (Mac, Android tablets, iPads, mobile) within seconds without requiring manual page refreshes.
  - Added an interactive `☁️ Live Sync` button with smooth spin animations in the header for on-demand cloud synchronization and visual status feedback (`Live Sync` / `Syncing...` / `Offline`).
  - Added instant sync triggers on window focus and screen wake-up (`visibilitychange`), ensuring devices that wake up from sleep or switch tabs immediately catch up with the latest cloud setlists.
  - Upgraded service worker (`theworship-sw.js` v2) with a network-first policy for the tool and explicit bypass for `/api/` dynamic endpoints, eliminating stale cache issues on tablets and mobile browsers.
  - Implemented typing-conflict safeguards so background synchronization never clobbers or interrupts active inputs when users are actively composing lyrics or notes in the editor.

## [v2.52.14] — 2026-09-12
### Fixed & Enhanced
- **Cross-Device Cloud Sync for Setlists & Songs (`/api/worship/setlists` & `/theworshiptool.html`)**:
  - Fixed a backend serialization bug in `/api/worship/setlists` where song ID strings were mapped into empty objects `[{}, {}]`, causing songs in saved setlists to disappear across devices.
  - Added background auto-hydration `syncFromServer()` on startup and whenever opening the Setlist Manager. The tool now seamlessly loads and merges all cloud setlists and songs created on Mac onto Android tablets and phones.
  - Automatically selects the most recent cloud setlist and song on new devices so tablets are never stuck on an empty screen on refresh.

## [v2.52.13] — 2026-09-12
### Added & Enhanced
- **Two-Step Double Confirmation for Deletions (`/theworshiptool.html`)**:
  - Implemented a safety-first, two-step double confirmation system for deleting songs from the library and deleting entire setlists.
  - Step 1: Displays initial impact verification (`Step 1 of 2`) explaining what will be removed and what stays safe.
  - Step 2: Transitions to a prominent `⚠️ FINAL WARNING` state (`Step 2 of 2`) requiring an explicit final click on `🔥 Yes, Delete Permanently` before executing the wipe.
  - Added single-step confirmation prompts when removing songs from an active setlist lineup (`✕`), preventing accidental taps on tablet/touchscreens.

## [v2.52.12] — 2026-09-12
### Added & Enhanced
- **Smart Mashup / Medley Search & Source Tagging (`/api/worship/scrape` & `/theworshiptool.html`)**:
  - Added multi-song delimiter parsing (`+`, `/`, `&`, `and`, `with`, `mashup`, `medley`, `vs`) to smartly decompose combined search queries like `"Gratitude + great are you lord"`.
  - Implemented a +160 multi-part boost in the ranking algorithm so actual mashups and medleys (e.g. *Gateway Worship*, *Misc Mashups*) rank at the very top above high-vote single tracks.
  - Added worship query typo auto-correction (e.g. `gratite` ➔ `gratitude`, `schek` ➔ `zschech`, `goodnes` ➔ `goodness`, etc.).
  - Added visible **Source Badges** (`🎸 Ultimate Guitar`) to all search result items and within the live song preview modal header for complete transparency on data origins.

## [v2.52.11] — 2026-09-12
### Added & Enhanced
- **Dynamic Scrollspy Section Tracker in Stage Prompter (`/theworshiptool.html`)**:
  - Added real-time scroll tracking (Scrollspy) to the stage teleprompter view. As the lyrics auto-scroll down or as the leader manually drags/swipes through lyrics, the active state in the bottom jump dock (`[📖 Intro / Prayer]`, `[Verse 1]`, `[Pre-Chorus]`, `[Chorus]`, etc.) updates dynamically to reflect whichever section is currently passing the reading line.
  - Added smooth auto-centering in the bottom jump dock bar so the active button remains visible even when overflowing on smaller mobile and tablet screens.
  - Fully preserved instant jump navigation when tapping dock buttons without breaking or jarring the auto-scroll engine.

## [v2.52.10] — 2026-09-12
### Added & Enhanced
- **Smart Worship Search Engine & Artist Disambiguation (`/api/worship/scrape`)**:
  - Replaced strict title-only search with an intelligent multi-phase query decomposition engine.
  - Added query token extraction, phrase generation, and automatic artist alias mapping for worship teams and leaders (e.g. `darlene scheck` / `darlene` ➔ `Darlene Zschech` / `Hillsong Worship`, `brandon lake` ➔ `Bethel Music`, etc.).
  - Executes parallel searches across candidate phrases, deduplicating and ranking results by title match precision, artist boost, community rating, and chord format preference.
  - Queries like `"you are near darlene"` and `"you are near by darlene scheck of hillsong"` now seamlessly resolve to the exact *You Are Near by Hillsong Worship* / *Darlene Zschech* chord charts at rank #1.

## [v2.52.9] — 2026-09-12
### Added & Enhanced
- **Interactive Song Lyric & Chord Preview in Scraper Modal (`/theworshiptool.html`)**:
  - Added dedicated live **Preview Mode** (`👁 Preview`) before importing any searched online tab.
  - Clicking a search result opens the preview screen displaying the song title, artist, key, tempo, and formatted scrollable lyrics with colored section tags (`[Verse 1]`, `[Chorus]`, `[Bridge]`).
  - Added dual import options directly from the preview card:
    - `➕ Import as New Song`: Safely adds the song to the library and active setlist without overwriting whatever song was previously open.
    - `✍️ Overwrite Current Song`: Replaces the current editor song when desired.
  - Added `⬅ Back to Results` navigation to explore other versions if the previewed tab isn't the right one.

## [v2.52.8] — 2026-09-12
### Fixed & Enhanced
- **Setlist Title Save & Smart Creation (`/theworshiptool.html`)**:
  - Fixed "Save Name" button in Setlist Manager modal so typing any custom title (e.g. `Ryan @ HGF Sunday Service (Sep 13, 2026)`) and clicking "Save Name" immediately creates and selects the setlist even when no prior setlist was active.
  - Enabled `Enter` key shortcut inside the setlist title input to trigger instant saving/creation.
  - Improved "+ New Setlist" handler to cleanly adopt the typed name without unwanted `(New)` suffixes.

## [v2.52.7] — 2026-09-12
### Fixed & Enhanced
- **State Persistence & Song Library Restoration (`/theworshiptool.html`)**:
  - Fixed syntax issue in sidebar rendering that previously prevented songs and setlists from populating.
  - Added full `localStorage` persistence across page reloads for the user's active setlist (`hgf_worship_active_setlist`) and active song (`hgf_worship_active_song`).
  - Reloading the page now keeps the current setlist and open song active, while fresh first-time visits and incognito sessions start with a clean `-- No Setlist (Click to Create) --` selector with direct 1-tap options to create or pick a setlist.

## [v2.52.6] — 2026-09-12
### Fixed & Enhanced
- **First Visit & Incognito Clean Empty State (`/theworshiptool.html`)**:
  - Removed pre-populated hardcoded demo setlist on first load and incognito visits. The app now opens cleanly with **no active setlist** forced upon the user.
  - Setlist dropdown starts on `-- No Setlist (Click to Create) --` with direct 1-tap prompts in the sidebar and header to create a new setlist, pick an existing setlist from history, or browse the 5 library songs in the "All Songs" tab.
  - Adding any song when no setlist is active automatically initializes a new Sunday service setlist for today and seamlessly adds the song.

## [v2.52.5] — 2026-09-12
### Fixed
- **Leader Spoken Notes & Scripture / Prayer Template Insertions (`/theworshiptool.html`)**:
  - Fixed sample template chips (`+ Scripture`, `+ Prayer`, `+ Declaration`, `+ Exhortation`) to insert genuine line breaks instead of literal `\n\n` escape characters into the input box.

## [v2.52.4] — 2026-09-12
### Added & Enhanced
- **Android Tablet Portrait Mode Optimization (`/theworshiptool.html`)**:
  - **Responsive 2-Row Header Layout**: Redesigned header to never squish brand logo or push action buttons off-screen on tablets in portrait mode (CSS width ≤ 880px / 600px - 800px). Split into top row (Brand + `[📋 Setlists]` `[🔍 Scrape]` `[▶ START STAGE]`) and secondary row (Setlist/Song Selectors + `[➕ Add to Setlist]` `[💾 Save]` `[🗑 Delete]`).
  - **Tablet/Mobile Segmented View Switcher**: Added responsive tactile toggle bar (`[📋 Setlist & Songs]` vs `[✍️ Lyrics & Cues Editor]`) allowing full-screen focus on tablet portrait, with auto-switching to the editor upon selecting any song from the lineup.
  - **Empty Setlist Hub**: Added 1-tap quick action cards when opening or creating an empty setlist (`[🔍 Search & Scrape Online Tab]`, `[📂 Add from Song Library]`, `[📋 Switch to Another Setlist]`).
  - Optimized touch button sizing, tap targets, and smooth scrolling for Android 10 tablet browsers.

## [v2.52.3] — 2026-09-12
### Added & Enhanced
- **Stage Spoken Exhortation / Scripture / Prayer Leader Toolkit (`/theworshiptool.html`, `/api/worship`)**:
  - Added dedicated **Stage Spoken Notes & Scripture / Prayer** panel in the editor with quick 1-click template chips: `+ Scripture` (e.g. Psalm 136:1), `+ Prayer`, `+ Declaration`, and `+ Exhortation`.
  - In Stage Teleprompter mode (`▶ START STAGE`), spoken intro notes and scriptures are rendered in a distinct, high-contrast, glowing amber card (`📖 SPOKEN INTRO / SCRIPTURE / PRAYER` with `🎙 READ ALOUD` badge) before song lyrics begin, accompanied by a dedicated `📖 Intro / Prayer` dock button.
- **Empty Guide Tag Filtering & Scraper Cleanup (`/theworshiptool.html`, `/api/worship/scrape`)**:
  - Filtered out trailing or outline guide tags (e.g. `[Pre-Chorus]\n[Chorus]` with no lyric text beneath) from generating blank section blocks or unnecessary jump dock buttons on stage.
  - Enhanced lyric scraper to remove duplicate leading song title and artist lines from imported tabs.
- **Delete Functionality & Confirmation Modals (`/theworshiptool.html`, `/api/worship`, `/api/worship/setlists`)**:
  - Added `🗑 Delete` button to top action bar, `🗑` delete buttons on library song items in sidebar, and setlist deletion inside the Setlists modal with custom confirmation modals (`#modal-confirm`) to prevent accidental deletions.

## [v2.52.2] — 2026-09-12
### Fixed
- **THE WORSHIP Section Jumping & Smooth Scroll (`/theworshiptool.html`)**:
  - Fixed section jump dock buttons on live stage teleprompter so tapping any section (e.g. `Verse 1`, `Chorus`, `Bridge`) immediately scrolls the lyrics container straight to the selected section, pauses the auto-scroll timer during the smooth transition, and resumes scrolling forward seamlessly.

## [v2.52.1] — 2026-09-12
### Fixed & Enhanced
- **THE WORSHIP Setlist Management (`/theworshiptool.html`)**:
  - Added a prominent, dedicated **`➕ Add to Setlist`** / **`✓ In Setlist (#X)`** toggle button directly on the top header action bar.
  - Added 1-click **`+ Add`** buttons on every song card in the "All Songs" sidebar list.
  - Enhanced empty setlist state with direct **`➕ Add "[Song Title]"`** and **`📂 Browse All Songs`** buttons.
  - Added a **"Library Song Picker"** inside the `📋 Setlists` modal to easily search and add any song into the active setlist in one click.
  - Auto-adds scraped songs into the currently active setlist upon import.

## [v2.52.0] — 2026-09-12
### Added
- **THE WORSHIP — Advanced Stage Teleprompter, Setlist Manager & Lyric Scraper (`/theworshiptool.html`, `/api/worship`, `/api/worship/scrape`, `/api/worship/setlists`, `theworship-manifest.json`, `theworship-sw.js`)**:
  - **Live Stage Teleprompter & Performance Mode**:
    - High-contrast OLED dark stage mode with glowing HGF Teal (`#4EB1CB`) section highlights and large readable typography (resizable from 20px to 64px).
    - Smooth continuous auto-scroll engine with granular speed controls (Levels 1–10, `+`/`−`), Play/Pause toggle, and tap-to-pause.
    - **Tactile Section Jump Dock**: Floating, prominent jump buttons for every song section (`[Verse 1]`, `[Chorus]`, `[Bridge]`, `[Vamp]`, `[Tag]`, `[Outro]`) allowing worship leaders to smoothly jump to any section during spontaneous worship.
    - **Musical Stage HUD**: Current Key & Capo badge, BPM with silent flashing metronome pulse dot, Time Signature, and elapsed service timer.
    - **Bluetooth Foot Pedal & Keyboard Shortcuts**: `Space` (Play/Pause), `Page Down` / `Arrow Right` (Next Song), `Arrow Up`/`Down` (Scroll), `1-9` (Direct Section Jump).
    - **Screen WakeLock API**: Keeps mobile and tablet displays awake during live worship sets.
  - **Smart Multi-Source Lyric Scraper & Auto-Tagger (`/api/worship/scrape`)**:
    - Built-in search and extraction from Ultimate Guitar and web lyric databases.
    - Extracts song title, artist, tonality/key, BPM, and capo.
    - Automatically cleans tab formatting, decodes HTML entities, strips chord-only lines, and formats structural tags (`[Verse]`, `[Chorus]`, `[Bridge]`, `[Pre-Chorus]`, `[Tag]`, `[Vamp]`, `[Intro]`, `[Outro]`).
    - **✨ 1-Click Auto-Formatter**: Automatically parses and structures raw untagged lyric pastes into standardized HGF sections.
  - **Setlist & Lineup Manager (`/api/worship/setlists`, `/api/worship`)**:
    - Manage Sunday worship lineups (e.g. 5-song setlist with instant `◀ Prev` / `Next ▶` song switching on stage).
    - Key modulation tracking, worship leader cues, and custom arrangement flow strips (`[Intro] [V1] [CH] [V2] [CH] [BR] [CH] [TAG] [OUT]`).
    - Offline-first IndexedDB / LocalStorage persistence + cloud backup on the HGF server.

## [v2.51.0] — 2026-09-09
### Added
- **Embedded PPTX Video Extraction & Interactive Slide Player (`lib/presentationProcessor.ts`, `ResourcesClient.tsx`, `ImageLightbox.tsx`, `MultimediaDashboardClient.tsx`, `quiz/page.tsx`)**:
  - **Automated PPTX Media Unpacking**: When PPTX presentations with embedded local video files (e.g. MP4/MOV videos inserted via PowerPoint) are uploaded, the processor inspects slide relationships (`slideN.xml.rels`) and unpacks embedded video files into `/public/uploads/presentations/videos/`.
  - **Dual-Play Compatibility**:
    - **Church Laptop / Sanctuary PC**: The original PPTX is preserved and downloaded with native PowerPoint video controls and audio intact.
    - **Web & Mobile App (`/resources`, `/quiz`, `/admin/multimedia`)**: Specific slides containing video (e.g. Slide 22) render an interactive HTML5 video player (`<video controls>`) with audio and fullscreen playback.
  - **Slide Badges & Lightbox Playback**: Displays `🎬 VIDEO` indicators on slide thumbnail strips and enables direct video playback inside the fullscreen `ImageLightbox`.
  - **Admin & Multimedia Console**: Shows detected video counts on event forms and previews videos on the Pre-Service Operations dashboard.

## [v2.50.0] — 2026-09-09
### Added
- **SMS Transmission Details & Attendance Analytics Modal (`/admin/sms`, `AdminSmsHubClient.tsx`, `/api/admin/sms/analytics`)**:
  - **Double-Click & 1-Click Trigger**: Added row double-click and an `👁️ Details` action button to open an interactive analytics modal for any SMS transmission log.
  - **Formatted Message Display**: Displays the full formatted SMS text with preserved line breaks and a 1-click **"📋 Copy Text"** button.
  - **Member Attendance & Reminder Effectiveness Metrics**:
    - 📱 **Lifetime SMS Received**: Total messages sent, successful deliveries, and failure counts.
    - ⛪ **Total Check-ins**: Lifetime count of services and events attended by the member.
    - 🎯 **Reminder-to-Attendance Conversion Rate**: Calculates percentage of past reminded events that the member actually attended.
    - 📅 **This Event Attendance Status**: Live check-in detection showing whether the member attended the exact reminded event, check-in timestamp, or scheduled status.
  - **Recent Attendance Timeline**: Displays the member's last 5 church check-ins with quick link to their directory profile.

## [v2.49.4] — 2026-09-09
### Added / Fixed
- **SMS Hub & Activity Logs Real-Time Backfill (`/admin/sms`, `AdminSmsHubClient.tsx`, `page.tsx`)**:
  - **Connected to `sms_logs` & Event Reminders**: Fixed the SMS Activity Logs tab on `/admin/sms` which was querying audit `app_logs` instead of the 35,000+ entries in the dedicated `sms_logs` table. Now loads real transmissions with recipient names, mobile numbers, event reminders, and gateway responses.
  - **Live Search & Filter Toolbar**: Added instant debounce search (by recipient, phone number, event title, or message keyword) and status filter pills (`All`, `✓ Sent`, `✕ Failed`) with live count badges.

## [v2.49.3] — 2026-09-09
### Fixed
- **The Word Tool List Formatting in Smart Glasses Export (`public/thewordtool.html`)**:
  - **Numbered List Formatting (`<ol>` → `1.`, `2.`, `3.`)**: Fixed a bug where all list items were converted to bullets (`•`). Now distinguishes `<ol>` and `<ul>`, preserving ordered lists as sequential numbers with support for `start` offsets.
  - **Bullet List Formatting (`<ul>` → `•`)**: Preserves bullet dots for unordered lists.

## [v2.49.2] — 2026-09-09
### Fixed
- **The Word Tool Smart Glasses Export Fixes (`public/thewordtool.html`)**:
  - **Stage & Visual Cues Option Wired Up**: Fixed a bug where unchecking "Strip Stage & Visual Cues" did not preserve cues in the export preview/download because `stripCues: chkCues.checked` was omitted from options. Now keeps visual, action, and stage cues cleanly formatted as `[Visual: ...]` or `[Cue: ...]` when unchecked.
  - **HTML Entity Decoding (`&AMP;` / `&amp;` → `&`)**: Fixed entity encoding issues where uppercase section headings converted `&amp;` to `&AMP;` and remained un-decoded due to case-sensitive replace. Implemented case-insensitive entity decoding across all headings, slide titles, cues, and content.

## [v2.49.1] — 2026-09-08
### Added / Enhanced
- **Advanced Sorting & Duplicate Grouping in Review History (`/admin/review`, `AdminReviewClient.tsx`)**:
  - **7 Flexible Sort Options**:
    - 📅 **Newest to Oldest** (`createdAt: desc`)
    - 📅 **Oldest to Newest** (`createdAt: asc`)
    - ⚠️ **Potential Duplicates First** (groups duplicate pairs/clusters together alphabetically by name & phone)
    - 🔤 **Name (A → Z)** (`firstName: asc, lastName: asc`)
    - 🔤 **Name (Z → A)** (`firstName: desc, lastName: desc`)
    - 👥 **Member Type** (Family Member, Growing Friend, New Friend)
    - 🎂 **Age Group** (Adult, Youth, Kids)
  - **1-Click Duplicate Grouping Action**: Added an interactive **"🔍 Group & View Duplicates"** button in the duplicate warning banner to immediately view and compare matching records side-by-side.
  - **API Sorting Backend**: Updated `GET /api/admin/review/history` to support all sorting keys and direct duplicate-only / duplicate-first filtering.

## [v2.49.0] — 2026-09-08
### Added / Enhanced
- **Action Review Queue History Tab (`/admin/review`, `AdminReviewClient.tsx`)**:
  - Added a dedicated **"📜 Review History"** tab alongside Registrations and Ministry Requests.
  - **Full History with 50-Item Pagination**: Lists all past registration and ministry review requests from the beginning with pagination (50 items per page), First/Previous/Next/Last controls, and total record counts.
  - **Live Search & Filter System**: Real-time debounce search by full name, phone number, email, and invited by, with category (`Registrations`, `Ministry Requests`) and status (`All`, `Active/Approved`, `Pending`, `Inactive`) filters.
  - **Double Entry & Duplicate Detection**: Automatically identifies records sharing the same phone number, email address, or full name, marking them with an eye-catching `⚠️ Double Entry` badge with match reasons.
  - **New Action Controls on Review History**:
    - **↩️ Revert to Pending**: Reverts approved or inactive member registrations and ministry requests back to Pending status, returning them to the active review queue with full `ConfirmModal` safety.
    - **🚫 Cancel / Inactivate**: Deactivates mistakenly created or obsolete registrations and ministry assignments.
    - **🗑️ Delete Record**: Permanently and cleanly deletes duplicate registrations or mistaken entries from the database with audit logging and destructive confirmation dialogs.
    - **👁️ View Profile**: 1-click link to view full member profile details.
- **Backend API Routes (`/api/admin/review/history`, `/api/ministries/review`, `/api/members/[id]`)**:
  - Implemented `GET /api/admin/review/history` supporting 50-item pagination, multi-field search, status filtering, and duplicate analysis.
  - Added `action: "revert"`, `"cancel"`, and `"delete"` to `POST /api/ministries/review` with automatic `Member.ministryInvolvement` synchronization and `AppLog` tracking.
  - Updated `PATCH /api/members/[id]` to log status transitions to `MemberStatusHistory` and send approval welcome SMS on activation.
  - Updated `DELETE /api/members/[id]` with `AppLog` audit logging for member deletion.
- **Attendance App Service Worker & AJAX Cache Fix (`attendance/sw.js`, `get_attendance_report.php`)**:
  - **Service Worker Cache-First Bug Resolved**: Fixed an issue where `sw.js` in the Attendance PWA cached dynamic `/ajax/` GET requests (including `get_attendance_report.php` and `get_quick_stats.php`), causing same-day attendance reports to serve stale morning snapshots and hide recently checked-in attendees until subsequent days.
  - Updated `sw.js` to strictly bypass cache for all dynamic `/ajax/` routes (Network-Only) and bumped cache to `hog-attendance-v2`.
  - Added `Cache-Control: no-store, no-cache, must-revalidate, max-age=0` headers to live report endpoints.

## [v2.48.0] — 2026-09-08
### Added / Enhanced
- **Smart Glasses & Teleprompter Export Tool in THE WORD (`public/thewordtool.html`)**:
  - Added dedicated **"📤 Export"** button in the top sticky file bar.
  - **Even Realities G1 / G2 & Eyewear Smart Teleprompter Optimization**:
    - **Metadata Stripping**: Automatically removes non-spoken document metadata headers (Sermon Series, Format, Preaching Style, Structure) which would clutter the glasses HUD or confuse AI speech-tracking.
    - **Stage & AV Cue Stripping**: Strips stage directions, visual slide graphics, and sticky headline cue markers, retaining only spoken text and scriptures.
    - **Post-Sermon & Prep Notes Stripping**: Excludes breakout session questions and speaker preparation notes for an uninterrupted preaching flow.
    - **Even G2 HUD-Safe Text Cleaner**: Normalizes ASCII quotes (`"`, `'`), dashes (`--`), and strips emojis/unsupported Unicode symbols to prevent red character highlights on the 576×136 monochrome waveguide display.
    - **Configurable Export Options**: Live toggle checkboxes for Series/Metadata, Stage Cues, Post-Sermon Notes, HUD Safe formatting, Section Headings, and Slide Markers (`[SLIDE X]`).
  - **Live Export Preview & Metrics**:
    - Real-time text preview box showing the exact cleaned export text.
    - Live statistics: Word count, Character count, and Estimated Speaking Duration (~130 words/min).
  - **1-Tap Actions**:
    - **📋 Copy to Clipboard**: Instant 1-tap copy for pasting directly into the Even Realities companion app.
    - **💾 Download .txt File**: Downloads a standardized `.txt` file ready to import into the Even Realities teleprompter.

## [v2.47.0] — 2026-09-08
### Added / Enhanced
- **Markdown (.md) Sermon Source Importer in THE WORD Tool (`public/thewordtool.html`)**:
  - Added full native support for importing sermons and scripts directly from Markdown (`.md`, `.markdown`) files and raw Markdown text (e.g. from Google NotebookLM, AI sermon generators, study notes).
  - **Intelligent Sermon Layout Parsing**:
    - `# Title` &rarr; Extracts clean title for document naming and renders styled `<h1>`.
    - Metadata blocks (`**Sermon Series:**`, `**Format:**`, `**Preaching Style:**`, `**Structure:**`) &rarr; Auto-grouped into a purple prep stage cue box (`.cue`).
    - `## Part/Section Headers` &rarr; Renders clean `<h2>` section headers.
    - `### Slide X` &rarr; Auto-converted to teleprompter slide transition indicators (`<div class="next-slide">📺 SLIDE X</div>`).
    - Stage cues (`* **Visual:**`, `* **Sticky Headline:**`, `* **Text Slide:**`, `* **Scripture Slide:**`, `* **Scripture:**`) &rarr; Auto-formatted with contextual icons (🎬, 📌, 🖥️, 📖) inside grouped `.cue` stage direction cards.
    - Spoken sermon text (`* **Sermon Text:**`) &rarr; Seamlessly extracted into formatted `<p>` paragraphs with bold, italics, and quotes preserved.
    - Post-sermon questions & notes (`1. ...`, `**Sermon Prep Notes:**`) &rarr; Structured into clean ordered lists and speaker prep note cards.
  - **Tabbed Import Modal (`📥 Import`)**:
    - **Tab 1: 📄 Markdown (.md)**: Includes an interactive drag-and-drop file dropzone, file browser, and direct raw text paste textarea.
    - **Tab 2: 🔗 JustPaste.it URL**: Seamless JustPaste.it / jpst.it URL scraper.
  - **Native File Open Integration**: Updated Open File dialog (`⌘O`) and file inputs to accept `.md` and `.markdown` files, auto-parsing them on load.
  - **Smart Markdown Paste Detection**: Pasting structured markdown into the editor automatically converts it into the formatted teleprompter document.

## [v2.46.1] — 2026-09-08
### Added / Fixed
- **Quick-Select Pastor Pills & Speaker Auto-Detect in Header Modal (`components/AddEventModal.tsx`)**:
  - Brought the 1-tap quick pastor pill badges (`Ptra. Shalom`, `Ptr. William`, `Ptra. Beth G.`, `Ptr. Ryan`, `Ptra. Karen`, `Ptr. Jun-jun`, `Ptra. Rina`, `Caryn P.`, `Bishop Joel`) into the global header's quick Add Event modal.
  - Added automatic speaker detection of the logged-in pastor/admin via `useSession()` upon opening the modal.
  - Added `datalist` autocomplete suggestions alongside custom typing support.
  - Added a 1-tap "Clear" button to easily reset the speaker selection.

## [v2.46.0] — 2026-09-04
### Added / Enhanced
- **SMS Command Hub, Reminder Verses Pool Manager & Birthday SMS Automation (`app/admin/sms/`, `app/api/admin/sms/settings/`, `app/api/birthdays/check/route.ts`, `app/api/sms/reminders/check/route.ts`)**:
  - Converted `/admin/sms` into a tabbed SMS Command Hub featuring **Activity Logs**, **Reminder Scripture Verses**, and **Birthday SMS**.
  - **Reminder Verses Randomization Manager**: Church leaders can now view, add new Scripture verses, edit, or remove verses across all event categories (Sunday Service, Prayer Meeting, Bible Study, Special Events) and reminder timing intervals (5-day, 3-day, 1-day, same-day).
  - **Automated Birthday SMS**: Integrated daily morning automated SMS greetings for celebrants with custom message templates, placeholder tags (`{firstName}`, `{lastName}`, `{verseText}`, `{verseRef}`), and an expanding pool of blessing verses.
  - Added live preview, character counter, and "Send Test Preview SMS" button for admins.
- **Resources Slide Lightbox Mobile Safe-Area & Close Button Fix (`components/ImageLightbox.tsx`)**:
  - Fixed full-screen slide viewer close button positioning with generous `env(safe-area-inset-top)` and `env(safe-area-inset-right)` clearance.
  - Enhanced close button with high-contrast 44px round touch target (`rgba(15, 23, 42, 0.88)`), preventing collision with phone battery indicators, Dynamic Island, and status bar icons.

## [v2.45.0] — 2026-09-04
### Added / Enhanced
- **Guaranteed PPTX Presentation Conversion (`lib/presentationProcessor.ts`)**:
  - Configured `pptxgen` to always generate and save a widescreen 16:9 `.pptx` presentation to disk whenever a `.pdf` is uploaded from Canva or other tools.
  - Formatted `presentationOriginalName` and `presentationFile` to ensure downloadable assets in the multimedia dashboard always provide a standardized PowerPoint file ready for ProPresenter.
- **Multimedia Dashboard Mobile & iPad Optimization (`app/admin/multimedia/MultimediaDashboardClient.tsx`)**:
  - Implemented responsive single-column layout stack on tablets and mobile screens (`<= 1024px`).
  - Constrained slide preview height (`maxHeight: min(50vh, 460px)`) so it does not dominate mobile viewports.
  - Added touch swipe gesture navigation (swipe left for next slide, swipe right for previous slide) and floating tap navigation arrows (`‹` / `›`) on mobile/tablet.
  - Added full-width responsive download button with `📥 Download Presentation (PPTX)` label.
- **Admin Sidebar Touch Gestures & Drawer Overlay (`components/layout/AdminSidebar.tsx`, `app/admin/layout.tsx`)**:
  - On mobile (`< 768px`), converted sidebar into a full-height slide-over drawer with backdrop blur.
  - Added touch gestures: swipe left on the sidebar to slide it closed, and swipe right from the left screen edge (0–35px) to reveal the sidebar.
  - Added floating menu tab for quick 1-tap access on mobile, backdrop tap-to-dismiss, and automatic close on route changes.

## [v2.44.2] — 2026-09-02
### Enhanced
- **High-Resolution Event Cover Upload & Zero-Disk-Bloat WebP Compression (`app/api/events/upload/route.ts`, `lib/processImage.ts`)**:
  - Expanded event cover upload limit from 5MB up to 100MB to fully accommodate maximum-quality exports directly from Canva and graphic design tools.
  - Integrated in-memory Sharp WebP processing (`event_cover` purpose: up to 1920px width, 85% WebP quality).
  - Automatically discards raw uncompressed uploads from memory without ever writing giant PNG/JPG files to server disk, reducing file footprint by ~95-99% while maintaining crisp display quality.
  - Added 100MB file size validation to client handler in `AdminEventsClient.tsx`.

## [v2.44.1] — 2026-09-02
### Changed / Enhanced
- **Updated Pastor Titles in Speaker Selection (`app/admin/events/AdminEventsClient.tsx`)**:
  - Added official `Ptr.` / `Ptra.` titles to all ordained church pastors: `Ptr. Ryan Paco`, `Ptra. Karen Paco`, `Ptr. Jun-jun Baltazar`, `Ptra. Rina Del Carmen`, and `Ptra. Lilybeth Gabonada`.
  - Maintained `Caryn Pepito` as member/speaker without pastor title as specified.

## [v2.44.0] — 2026-09-02
### Added / Enhanced
- **Smart Logged-in Speaker Auto-Detection (`app/admin/events/AdminEventsClient.tsx`)**:
  - Automatically detects the logged-in pastor/admin creating the event and pre-selects their official preacher title and name (e.g. `Ptr. William Del Carmen`, `Ptra. Shalom Love Joy Baltazar`, `Lilybeth Gabonada`, `Ryan Paco`, `Karen Paco`, `Jun-jun Baltazar`, `Caryn Pepito`, `Rina Del Carmen`).
- **Interactive Speaker Quick-Select & Autocomplete**:
  - Added 1-tap quick pill selector badges for all primary pastors and church leaders.
  - Retained datalist autocomplete and manual custom input support for any visiting guest speaker or other community members.
  - Passed `currentUser` session context from `app/admin/events/page.tsx` into `AdminEventsClient`.

## [v2.43.3] — 2026-09-01
### Fixed
- **Format Preservation in The Word Editor (`public/thewordtool.html`)**:
  - Implemented recursive DOM tree highlighting (`applyHighlightToNode`) that traverses block containers and inline wrappers without unwrap-stripping them.
  - Existing custom font sizes (e.g. `1.6em`), underlines (`<u>`), italics (`<i>`), bold tags (`<b>`/`<strong>`), blockquotes, stage cues (`<div class="cue">`), headings, and lists are fully preserved when text is highlighted or re-highlighted with any color.
  - Clone-based in-place updates for `toggleBoldState` and `adjustFontSize` preserve all surrounding and inner styles.

## [v2.43.2] — 2026-09-01
### Fixed
- **Highlight Formatting & Undo/Redo in The Word Editor (`public/thewordtool.html`)**:
  - Fixed selection wrapping when selecting vertically across paragraphs/block boundaries or margins. The highlighter now wraps inner inline text rather than enclosing parent block containers inside `<span>` tags, preventing DOM splitting that caused empty highlight capsules/slivers (`|`) above and below text.
  - Added `.word-marker:empty { display: none !important; }` CSS rule as a defensive safeguard against empty highlight artifacts.
  - Replaced manual direct DOM node insertion with `document.execCommand('insertHTML', ...)` across `applyMarker`, `clearMarker`, `toggleBoldState`, and `adjustFontSize`. This registers all highlighting, clearing, bold toggling, and font size resizing directly into the browser's native Undo/Redo stack so `Ctrl+Z` / `Cmd+Z` and the toolbar Undo button revert edits reliably.

## [v2.43.1] — 2026-08-26
### Fixed / Enhanced
- **AI Gateway Resilience & Error Recovery (`lib/ai.ts`)**: Added multi-layered JSON parser (`extractJsonFromText`) that extracts valid JSON objects and arrays even if surrounded by conversational preamble or markdown fences.
- **OpenAI Prompt Validation & Automatic 400 Retry**: Added automatic injection of the `JSON` keyword to system prompts when using `response_format: { type: "json_object" }` to prevent OpenAI 400 Bad Request errors, and built an automatic fallback retry mechanism without strict response format if rejected.

## [v2.43.0] — 2026-08-26
### Changed / Added
- **OpenAI Migration & AI Gateway Replacement**: Migrated all AI features across the application from the discontinued Straico gateway to native OpenAI Chat Completions (`https://api.openai.com/v1/chat/completions`).
- **Centralized AI Architecture (`lib/ai.ts`)**: Built a unified helper function `callOpenAI` and `callOpenAIJson` with native OpenAI message handling (`system`, `user`, `assistant`), automatic model normalization, and robust JSON fallback handling.
- **Cost-Optimized Model Allocation**: Standardized 95%+ of operations to `gpt-4o-mini` (at $0.15/1M input tokens) for fast sub-second replies and high cost savings across Church Chatbot, Devotional Captions, Verse Suggester, Testimony Polishing/Translation, StewardShop Listing Enhancer, and Sermon Presentation Commentary. Phase 2 Quiz Generation uses `OPENAI_SMART_MODEL` (defaults to `gpt-4o-mini` with optional `gpt-4o` upgrade).
- **Updated API Endpoints & Scripts**: Upgraded `/api/ai/chat`, `/api/ai/caption`, `/api/ai/verse`, `/api/ai/improve-testimony`, `/api/ai/process-testimony`, `/api/ai/enhance-listing`, `/api/testimonies`, `lib/quiz-helpers.ts`, `lib/presentationProcessor.ts`, and `scripts/re-process-commentary.mjs`.

## [v2.42.1] — 2026-08-12
### Fixed
- **Late Event Reminders Support**: Updated the reminder generation cron API `/api/sms/reminders/check` to automatically detect when a new event is created late (after the standard 7:00 AM same-day reminder slot, but less than 12 hours before the event starts). In this scenario, it generates and immediately sends an "urgent" reminder message using the event type's urgent SMS template.

## [v2.42.0] — 2026-08-12
### Added
- **Sermon Duration Predictor**: Created a real-time speech/preaching duration calculator widget in the editor header. It realistically predicts the duration in minutes/seconds using word count (at 110 WPM preaching pace) combined with emphasis pauses (1.5s per highlighted word/phrase), heading transitions (2.0s per H1/H2), and scripture blocks or cues (3.0s per blockquote/cue).
- **Service Target Alerts**: Evaluates estimated duration against service target limits (20-30 minutes for Grace Night, 35-40 minutes for Sunday Service) and displays a color-coded status badge ("Good", "Short", "Too Long").

## [v2.41.1] — 2026-08-12
### Fixed
- **Refresh Password Retention**: Replaced the local in-memory folder password cache with a `sessionStorage`-backed Proxy to preserve authenticated folder passwords across page refreshes.
- **Auto-Prompt on Save Failure**: Configured the server save handler to immediately trigger the File Manager's password authentication prompt on 403 (unauthorized/password needed) responses, allowing seamless re-saving.

## [v2.41.0] — 2026-08-12
### Added
- **Highlight Font Size Adjustment**: Integrated Font Increase (`▲ Font`) and Decrease (`▼ Font`) buttons in the editor toolbar to scale highlight sizes dynamically.
- **Font Sizing Keyboard Shortcuts**: Added keyboard shortcuts to adjust text highlight sizing (`Option+Command+Up/Down Arrow` on macOS, and `Ctrl+Up/Down Arrow` on Windows/Linux).

## [v2.40.1] — 2026-08-12
### Added
- **Preset Blue Highlight**: Added Blue (`#2563eb`) to the list of quick preset colors in the editor context selection toast.
### Fixed
- **Highlight Overflow on Enter**: Implemented an Enter key handler in the rich editor to prevent highlight styling from leaking into new paragraphs when pressing Enter at the end of a highlighted section.

## [v2.40.0] — 2026-08-12
### Added
- **Editor Text Highlighter**: Added a text highlighter context toast that displays near the cursor on text selection in "THE WORD" scripture delivery tool, with options to highlight words with Yellow, Green, or Red background (keeping text white and bold) and a toggle for bold/unbold.
- **Custom Color Picker Toolbar Tool**: Integrated a custom color picker marker in the main toolbar, allowing pastors to choose any custom color via a native color input and apply it to their selected text.
- **Prompter Selection Normalization**: Configured CSS resets in the prompter scroll view to bypass `.word-marker` highlights, ensuring highlighted words appear identical in both editor and prompter modes.

## [v2.39.8] — 2026-07-15
### Changed
- **Preserved Original Presentation Files**: Updated `lib/presentationProcessor.ts` to copy and return the original uploaded presentation file (be it `.pptx` or `.pdf`) to the public downloads folder, rather than replacing it with a JPEG-only `.pptx` file. This preserves all native text layers, fonts, shapes, and formatting, allowing the multimedia team to edit the presentation or copy scriptures natively.
- **Dynamic Download Extension Badges**: Configured all presentation download buttons on the public resources, member quiz, and multimedia dashboard pages to dynamically render (.pdf) or (.pptx) labels matching the preserved file type.

## [v2.39.7] — 2026-07-15
### Fixed
- **Presentation Download File Extension Mismatch**: Resolved issue where downloading sermon presentations (PPTX) originally uploaded as PDFs resulted in a file with a `.pdf` extension. The dashboard download link now dynamically normalizes the `download` filename to ensure it always ends with `.pptx`.

## [v2.39.6] — 2026-07-12
### Fixed
- **Punctuation-Insensitive Verse Ordering**: Modified the `SCRIPTURE_ORDERING` challenge validation in the quiz submission handler (`app/api/quiz/submit/route.ts`) to be punctuation-insensitive. It now normalizes both the correct segments and user segments (by stripping all non-alphanumeric characters) before checking the arrangement. This resolves grading errors caused by trailing periods or punctuation mismatched between question answers and draggable options in the database.
- **Database Credit Correction**: Corrected a user's previous correct verse builder submission (Submission ID 29) on the database that was graded as incorrect due to a trailing period discrepancy.

## [v2.39.5] — 2026-07-09
### Fixed
- **Cascade Deletion of Event Feed Posts**: Configured the `DELETE /api/events/[id]` API handler to dynamically delete any linked feed posts (matching the `[event:${id}]` bracket code in post content) when an event is deleted. This prevents orphaned event posts from displaying on the community feed wall when duplicate or misconfigured events are deleted.
- **Production Database Cleanup**: Executed a script on the production database to purge all existing orphaned event posts (successfully deleted posts ID 142 and ID 91).

## [v2.39.4] — 2026-07-09
### Added
- **Slide-Based Quiz Generation**: Made the manual sermon notes input text optional on the Quiz Admin page. If slides are uploaded for the linked Sunday service event, the AI generator automatically falls back to generating progressive quiz challenges using the event's slide OCR commentary summary, streamlining weekly quiz creation.

## [v2.39.3] — 2026-07-09
### Fixed
- **Deleted Event Feed Fallback**: Added a text-parsing fallback mechanism to event posts that refers to deleted/missing database event records. This extracts the date from the post text itself (e.g., `🗓️ Sunday, July 5, 2026`) and rewrites the header prefix from "New Event" to "Event" if that date has passed, fixing past events that remained marked as "New Event" after their DB event record was recreated or deleted.

## [v2.39.2] — 2026-07-09
### Changed
- **Past Event Feed Normalization**: Configured the Social Feed posts and database notification routers to dynamically detect if an event has already occurred. Past events are now correctly prefixed as "Event:" instead of "New Event:", preventing user confusion when slides are updated after the service.

## [v2.39.1] — 2026-07-09
### Changed
- **Sleek Segmented Tab UI**: Upgraded the simple text buttons on the event attendance analytics dashboard into a segmented control track (light slate grey track with white elevated active pills, drop-shadows, and smooth micro-animations) to make them look distinct and interactive instead of resembling static text.
- **Legacy Attendance App Enhancements**: Integrated a helpful reminder notice into the zero-records report view inside `reports_widget.php` on the server. Added instructions suggesting manual logging using the **Log Attendance / Add Member to Event** tool, and updated the section title to clarify functionality.

## [v2.39.0] — 2026-07-09
### Added
- **Dynamic Search & Filtering**: Added a real-time text filter bar to the `/admin/events` list, permitting lookup of events by title, speaker, location, and description.
- **Dynamic Member Auto-Segmentation Alignment**: Integrated the dynamic auto-segmentation algorithm into the Event Attendance Analytics dashboard to evaluate and align active/inactive/guest counts exactly with the general admin dashboard.
- **Attendance Unrecorded Detection & Toggling**: Introduced automated "No Attendance Logged" notices for past events with zero logs. Added a "Mark as Attendance Unrecorded" button and a modal confirmation mechanism that marks events as unrecorded in the database (stored under a `[ATTENDANCE_UNRECORDED]` description prefix), preventing false absentee notifications and follow-up alerts.
- **Future Scheduled Event Notices**: Implemented visual notifications and greyed-out visual styles to denote future/pending events and prevent premature follow-up tracking or SMS dispatches.

## [v2.38.0] — 2026-07-08
### Added
- **Event Attendance Analytics Dashboard**: Designed and implemented a comprehensive analytics dashboard at `/admin/events/[id]/analytics` for detailed event-based tracking. Includes counts of active attendees, returned inactive members, new guests, and active absentees.
- **Pastoral Follow-up & SMS Outreach**: Created dynamic segments to calculate consecutive member absences (e.g. absent for 3+ weeks). Added single-member and multi-select bulk SMS follow-up capabilities directly integrated into the dashboard using standard SMS protocols (no raw protocols in text).
- **Admin Events KPI widgets**: Injected summary metrics cards at the top of the `/admin/events` list, showing total events, Sunday services, active presentations, and monthly activity counts.

## [v2.37.12] — 2026-07-08
### Fixed
- **Memory Optimization for Large PDF Uploads**: Introduced a 20MB file size threshold check inside `lib/presentationProcessor.ts`. Large PDF presentations exceeding 20MB now bypass the memory-heavy `pdf-parse` text extraction step, preventing Out-Of-Memory (OOM) crashes and CPU thread blocks on the droplet.

## [v2.37.11] — 2026-07-08
### Fixed
- **CSS Grid Column Overflow**: Replaced `2fr 1fr` columns with `minmax(0, 2fr) minmax(0, 1fr)` inside `MultimediaDashboardClient.tsx` to prevent wide children from expanding grid boundaries and creating a horizontal scrollbar.
- **Server Font Installation**: Provisioned Microsoft Core Fonts and Noto Core Fonts on the production server to resolve font-substitution formatting and alignment clutter during LibreOffice conversions.

## [v2.37.10] — 2026-07-08
### Changed
- **Dynamic Post Image Formatting**: Enhanced single-photo feed post rendering in `PostCard.tsx` to display full portrait and landscape images dynamically (similar to Facebook) instead of cropping them to a fixed 200px box.
- **Multimedia Admin Mobile Optimizations**: Restructured the layout and container padding on the Multimedia Pre-service Operations page to scale correctly and prevent horizontal scrolling or cut-off download buttons on smaller phone displays.

## [v2.37.9] — 2026-07-08
### Fixed
- **AI Sermon Casing Normalization**: Added cleanup rules to the background AI sermon processor's system prompt to normalize garbled or mixed-casing text (e.g. "jOHN 3:16" or "thE lamb") caused by non-standard PDF font map decodings.

## [v2.37.8] — 2026-07-08
### Fixed
- **Sermon Upload Worker Resolution**: Resolved presentation (PDF/PPTX) upload stalling issue caused by Webpack/Turbopack dynamic worker module resolution failures inside the server-side Next.js bundle by specifying an absolute Tesseract.js `workerPath` and `cachePath`. Also optimized thread pools by instantiating and reusing a single Tesseract worker across each slide batch.

## [v2.37.7] — 2026-07-05
### Changed
- **Protocol Stripping**: Removed `https://` from all copied and shared invite URLs to prevent carrier/telco SMS filter blocks.

## [v2.37.6] — 2026-07-05
### Added
- **LIFE Group Invitations**: Integrated an interactive invite-sharing block on the signup success screen, encouraging users to share and copy customizable messages with loved ones.
- **Open Graph Optimization**: Added Open Graph and Twitter Card tags referencing a custom Filipino cozy cafe LIFE Group Open Graph banner.

## [v2.37.5] — 2026-07-05
### Added
- **Click-to-Copy Form Link**: Transformed the static link in the LIFE Group QR presentation modal into an interactive, one-click copy button with instant state feedback.

## [v2.37.4] — 2026-07-05
### Added
- **SMS Branding & Slogan**: Appended the disciple-making slogan tag *"let's go and make disciple, let's do life together!"* to all cell group SMS broadcasts.

## [v2.37.3] — 2026-07-05
### Added
- **LIFE Group SMS Alerts**: Integrated automatic SMS alerts to the 8 chosen pastors/leaders upon new public cell group registrations.
- **Appointment Confirmation SMS**: Added a ConfirmModal trigger on the admin page to send notification SMS to the pastor upon appointment.
- **Mobile Card View**: Built a responsive mobile card list view inside `LifeGroupAdminClient` to provide a premium layout on smartphones.

## [v2.37.2] — 2026-07-05
### Added
- **LIFE Group Admin Actions**: Added full edit, delete, and pastor/leader appointment capabilities. Built inline dropdown assignments referencing active moderators/admins (pastors).
- **LIFE Group Analytics Dashboard**: Extended stats with total signups, action required (pending assignment), appointed counts, and automatic area distribution segments.
- **Inline Ministry Selection**: Integrated a "+ Manage" checklist modal overlay on both desktop table and mobile card views in the Members admin page for instantaneous ministry assignments.
### Added
- **Admin Sidebar Integration**: Registered the "Life Group" page link in the left-hand sidebar menu (`AdminSidebar.tsx`) for quick and continuous access across all administrative panels.

## [v2.37.0] — 2026-07-05
### Added
- **Public LIFE Group Registration Form**: Created a public access signup form page `/lifegroup/join` collecting name, age, and area (including central, north, south/west, and custom other details) with a premium confirmation view.
- **LIFE Group Admin dashboard**: Built an admin review control interface `/admin/lifegroup` to view, filter, and search registrants with full CSV/excel download capabilities.
- **Sanctuary Screen QR Code Modal**: Added a projection modal in the admin page displaying a scan-to-join QR code for easy screen projection during Sunday services.
- **Database Schema**: Added the `lifegroup_registrations` model mapping to `schema.prisma`.

## [v2.36.16] — 2026-07-03
### Changed
- **Location Area Presentation Layout**: Extracted the location badge from the inline tags row into its own dedicated block line container. Displays on its own line with flex-start alignment and light container borders to wrap long addresses cleanly without stretching the tags flow.
- **Client Coupon Self-Healing**: Added dynamic client-side rewrite in `ListingDetailClient.tsx` to automatically map legacy `"DIRECTXX"` coupon codes loaded from `localStorage` or `previouslyRevealed` server configurations to the corrected `"HGFCHURCHXX"` campaign structure.

## [v2.36.15] — 2026-07-03
### Added
- **Referrer Context in SMS Alerts**: Appended the referrer's identity details directly to the seller notification SMS and in-app alerts (e.g. `referred by member John Doe` or `referred via HGF Church campaign ads`) to give listers immediate clarity on where leads originated.

## [v2.36.14] — 2026-07-03
### Added
- **Listing Location Auto-Prepopulation**: Implemented auto-prepopulation of the "Location Area" field on the listing creation (Sell) page. The client queries the user's previous listings, retrieves the most recent listing's location, and inserts it as the default input value.

## [v2.36.13] — 2026-07-03
### Fixed
- **Mobile Responsive Header Alignment**: Resolved a layout overflow bug on narrow mobile screens (under 440px) where the top navigation elements would stretch wider than the screen, pushing the hamburger menu off the right edge. On smaller viewports, the "BETA vX.X.X" badge and the user's name/arrow are now dynamically hidden, transforming the avatar button into a clean, compact round profile picture, ensuring uniform layout across all phone models.

## [v2.36.12] — 2026-07-03
### Added
- **HGF Church Fallback Referrer**: Added automatic fallback to HGF Church system account for direct marketplace visitors. Generates custom `HGFCHURCHXX` coupon codes (zero-padded listing ID).
- **Auto-Settle & Community Feed Celebration**: Implemented auto-transition of HGF Church claims to the `received` state upon seller payment, automatically generating a public feed celebration post praising God on behalf of HGF Church.
- **Enhanced Seller Contact Card UI**: Redesigned the contact section in the discount reveal component to display a modern, verified-looking contact card with formatted phone numbers, a one-press clipboard copy button (with `✓ Copied` state feedback), and direct dialing buttons.

## [v2.36.11] — 2026-07-03
### Fixed
- **Prospect Notification Alerts**: Corrected the trigger conditions inside `app/api/marketplace/prospects/route.ts` to notify sellers via SMS and in-app notifications on both `reveal` and `contact` prospect forms, rather than strictly on `contact`.
- **Prospect SMS Backfill**: Executed a script to backfill the missing notification SMS to listers for the four most recent prospects from the past 30 days.

## [v2.36.10] — 2026-07-03
### Changed
- **Polite Public Version Updates**: Restricted the `VersionGuard` update modal popup to authenticated members (`sessionStatus === "authenticated"`). For unauthenticated public visitors, the modal is hidden, and version updates are applied transparently by listening to page/route transitions: the app triggers a cache-clearing service worker update and hard-reload on the new pathname whenever they navigate away.

## [v2.36.9] — 2026-07-03
### Changed
- **Checkmark Bullet List Layout**: Refactored `renderFormattedText` in `ListingDetailClient.tsx` to automatically detect list items starting with check emojis (`✅`, `☑`, `✔️`, `✔`) and render them with `listStyleType: "none"` and a matching negative left margin (`marginLeft: "-1.1rem"`). This removes the redundant dot bullets for checkmark lines while preserving them for normal specification items.

## [v2.36.8] — 2026-07-03
### Fixed
- **Database-Backed Prospect Restoring**: Integrated a database check on server-side detail page loads (`page.tsx`) to lookup any existing prospect record matching the current user's email/phone. Automatically populates and hydrates the `revealed` discount/coupon UI on the client if already revealed previously (even if localStorage is cleared or viewed on a different device).

## [v2.36.7] — 2026-07-03
### Changed
- **SMS Prospect Copy Update**: Softened the SMS notification wording sent to sellers when a prospect contacts them to say they are "interested in it" rather than "wants to purchase it".

## [v2.36.6] — 2026-07-03
### Changed
- **StewardShop Branding Suffix**: Renamed title suffix from `HGF Marketplace` to `HGF StewardShop` across public listing detail routes and love gifts page metadata.

## [v2.36.5] — 2026-07-03
### Added
- **Prospect Submission Seller Notifications**: Configured `POST /api/marketplace/prospects` route to create an in-app notification and send an SMS alert to the listing seller when a new contact request prospect is submitted.
- **Short Share Links & Formatting**: Refactored `ListingDetailClient.tsx` to unify share actions using the `hgfapp.link` short link domain, position the short link URL at the bottom of native share triggers, and use dynamic calculated discount percentages (e.g. `(58% OFF) reveal the discounted price!`) instead of static labels.

## [v2.36.4] — 2026-07-03
### Fixed
- **Stale Discount State Cleanup**: Added a check to the client component mount `useEffect` to clear any stale revealed discount state in both local state and `localStorage` if the listing's active discount status becomes false (e.g. if the discount is set to 0 or removed).

## [v2.36.3] — 2026-07-03
### Added
- **Listing Description Markdown Parsing**: Added a basic Markdown-like parser (`renderFormattedText`) in the listing detail page to render headers (`#`, `##`, `###`), bold formatting (`**text**`), bullet lists (`*`, `-`), and line breaks beautifully instead of rendering raw markdown tags.
- **SMS Flagging for Invalid Phone Numbers**: Automatically flags a member's phone number as invalid (`phoneInvalid = true`) in the database upon validation or gateway delivery failures, preventing redundant SMS retry attempts.
- **SMS Flag Reset on Phone Number Updates**: Automatically resets `phoneInvalid = false` when a member or admin updates the phone number in `app/api/members/[id]/route.ts`.

### Fixed
- **StewardShop P0 Discount Bug**: Fixed a bug where a listing with a discounted price of `₱0` (or empty placeholder defaults) was treated as having an active discount (displaying "100% OFF" and a strike-through). The system now requires the discounted price to be strictly greater than 0 for `hasDiscount` to be true.

## [v2.36.2] — 2026-07-03
### Added
- **Listing Header Share Button**: A share button (`📤`) is now available directly in the listing header (next to the title) for all users, enabling quick sharing even if no Love Gift is configured.
- **Discount Strikethrough Share Formatting**: Native sharing copy for all share actions (header share, love-gift share, and owner share) now formats the share text to include a unicode-strikethrough version of the original price followed by `(reveal discount price)`, e.g. `Take All Garage Sale — ₱̶1̶2̶,̶0̶0̶0̶ (reveal discount price)`.

## [v2.36.1] — 2026-07-03
### Added
- **StewardShop Directory Price Strikethrough & Badges**: Strikethrough is now rendered on the original price for discounted listings directly on the main directory page, alongside a "🔒 Reveal Price" badge.
- **Marketplace Listing Deep-Linking**: Clicking a discounted item on the main directory page deep-links directly to `/stewardshop/[id]?reveal=true`, which automatically opens the lead capture and reveal discount modal on page load.

## [v2.36.0] — 2026-07-03
### Added
- **StewardShop Direct Reveal**: Allowed all logged-in members and direct public visitors to reveal discount codes on marketplace listings, removing the previous restriction that only allowed reveals via shared referral links.
- **Pre-filled Lead Forms**: Integrates database session loading to pre-fill the name, mobile number, and email inputs inside the contact and discount reveal forms for authenticated community members.
- **Direct Lead Coupon Code fallback**: Returns a standardized fallback coupon code format (`DIRECT[listingId]`) for direct visitors who reveal listing discounts without a referrer code.
- **Catchy Discount OpenGraph Metadata**: Enhances listing metadata generation to dynamically strike out the original listing price (using Unicode text-combining strikethrough characters) and appends a catchy lead call-to-action (`(Reveal discount price - you won't believe the new price!)`) inside both OpenGraph and page headers.

### Changed
- **Pending Profile Administrative Access**: Allowed logged-in administrators, moderators, and the profile owner to view their own profile even if the account is in `pending` approval status, resolving 404 errors.

## [v2.35.0] — 2026-06-28
### Added
- **Monthly Grid-Calendar Attendance Timeline**: Replaced the flat horizontal sparkline timeline in the Member Attendance History modal with a modern, structured calendar monthly grid:
  - Divides the year into 12 month cards, listing the month name and the member's monthly attendance ratio (e.g. `2/4`).
  - Represents each service as a dedicated interactive circle badge containing a day indicator: `S` for Sunday Service, `M` for Midweek Service, or `Sp` for Special Event.
  - Color-codes circles: solid teal (`#4EB1CB`) for attended, and dashed light gray for missed.
- **Pinned Service Details Panel**: Added an interactive details summary panel beneath the grid. Clicking any service circle pins the full details (Date, Topic, Preacher, and Type) on screen.
- **Preacher Metrics Clarification**:
  - Re-labeled correlation statistics to plain-English `(X of Y attended)` format for instant readability.
  - Renamed database `Unknown Preacher` category to `Guest / Unspecified Speaker`.

## [v2.34.2] — 2026-06-28
### Fixed
- **Special Event Services (Ordinations & Celebrations)**: Integrated `special_event` type into the dashboard, trends API, and member stats queries, resolving missing records like the June 14 Ordination Ceremony.
- **Smart Overflow Prevention and Wrapping**:
  - Implemented dynamic translation transforms (`translate(-10%, -100%)` on the left and `translate(-90%, -100%)` on the right) for the timeline hover tooltips to prevent clipping at the card edges.
  - Aligned pointer arrow left offsets dynamically (`15%`, `50%`, `85%`) to align with the selected service dot.
  - Enabled multi-line title wrapping for long sermon topics inside tooltips using `wordBreak: "break-word"` and `whiteSpace: "normal"`.

## [v2.34.1] — 2026-06-28
### Fixed
- **Historical and Midweek Service Inclusion**: Expanded database events queries to capture both Sunday services (`sunday_service`) and Wednesday midweek services (`grace_night`) under both `scheduled` and `completed` status headers, ensuring past completed events populate correctly.
- **Detailed Month/Year Tooltips**: Re-engineered chart tooltips to render highly comprehensive metadata:
  - In By Month view: Lists exact date, service category, preacher/speaker, and exact attendance.
  - In By Year view: Dynamically queries and renders a scrollable list inside the tooltip showing all services that occurred during that month, complete with exact date, sermon name, preacher, and individual attendance numbers.

## [v2.34.0] — 2026-06-28
### Added
- **Member Attendance History Modal**: Replaced the static hover tooltip on the member list `ℹ️` button (for both desktop and mobile layouts) with a clickable trigger that launches a detailed yearly attendance stats modal. Features:
  - An interactive SVG sparkline charting all scheduled Sunday services chronologically. Color codes attended (solid teal) vs. missed (hollow gray) services.
  - Hover tooltip metrics details for each Sunday service showing date, sermon topic, and preacher.
  - **Sermon Preacher Correlation Engine**: Calculates and charts attendance rates grouped by preacher/speaker to highlight attendance dependencies.
  - Quick summary indicators showing total scheduled services, attended services, and percentage rates.
  - Inter-year navigation arrows.
- **Advanced Dashboard Trends Selectors**: Refactored the dashboard trends chart card to default to the current month and added a selectors header to filter and navigate data dynamically:
  - Toggle between **By Month** and **By Year** modes. In By Month mode, it displays individual services. In By Year mode, it groups data and displays average Sunday attendance per month.
  - Dropdown selectors for Year and Month.
  - Previous and Next navigation arrows to chronologically step through months/years.
- **Age Demographic Segment Filters**: Integrated a status dropdown (All / Active Only / Inactive Only) to the Age Distribution donut chart card header, triggering instant client-side segment counts and legend percentage recalculations.

## [v2.33.0] — 2026-06-27
### Added
- **Interactive SVG Dashboard Charts**: Designed and integrated two responsive SVG-based charts to enhance the admin home page UI/UX:
  - **Sunday Service Attendance Trends Chart**: A curved line/area chart tracking weekly Sunday service attendance over the last 8 weeks. Built with smooth grids, a glowing background area fill gradient, and interactive circle plot markers that trigger floating glassmorphic info tooltips showing event metadata and exact metrics on hover.
  - **Age demographic Distribution Donut Chart**: A circular demographic graph illustrating the breakdown of Adults, Youth, and Kids. Supports segment hover scale transitions, interactive legend controls, and dynamic center labels.

## [v2.32.1] — 2026-06-27
### Added
- **Clickable Sorting on Directory Columns**: Enabled clicking on column headers (MEMBER, TYPE, AGE GROUP, VISITS, LAST VISIT, MINISTRIES) to sort the members list directory in ascending and descending orders. Added matching ▲/▼ indicator arrows to the headers.
- **Universal Sorting Dropdown**: Integrated a Sort select filter to the search controls area for a consistent sorting experience on mobile layouts (where table headers are hidden).
- **Segmented Age Group Widgets**: Re-grouped the home page Age Group cards into 6 separate widgets (Active Adults/Youth/Kids under "Active Age Groups" and Inactive Adults/Youth/Kids under "Inactive Age Groups").

## [v2.32.0] — 2026-06-27
### Added
- **Age Groups Support**: Integrated Age Groups ("Adult", "Youth", "Kids") into the church directory and dashboard. Added a responsive Age Groups widgets breakdown section on the admin home page, inline select-editable dropdowns in both desktop table view and mobile card view, and an Age Group filter on the admin members directory.
- **Active Event Switcher Dropdown**: Passed up to 10 upcoming events to the multimedia dashboard and added a Select Active Event dropdown widget to the header next to the Manila Time clock. This allows team members to switch the active dashboard to any future scheduled event and download sermon slide presentations in advance on Saturday (or any other day).

### Changed
- **Sermon Slides Selection Prioritization**: Default-selects the nearest event containing an uploaded presentation file when multiple events occur on the same day, preventing empty duplicate events from overriding and hiding sermon presentations.

## [v2.31.6] — 2026-06-27
### Fixed
- **Large Presentation Uploads (Stuck at 5%)**: Excluded `/api/` paths from the Next.js middleware matcher inside `middleware.ts` and configured `experimental.proxyClientMaxBodySize: "500mb"` in `next.config.js`. This resolves request body truncation issues on files exceeding 10MB, which triggered `TypeError: Failed to parse body as FormData` and left pastors' uploads hanging.

## [v2.31.5] — 2026-06-27
### Added
- **Facebook-Style Inline Headers**: Added inline action text ("updated their profile picture", "updated their cover photo") to the post author headers in `PostCard.tsx` for photo update posts.
- **Community Feed Post Bumping**: Introduced the `bumped_at` timestamp in the database to decouple feed ordering from the original post creation date. Newly commented or replied posts have their `bumped_at` timestamp bumped, causing them to float to the top of the feed while maintaining their original correct `created_at` timestamp in headers (preventing misleading "updated their profile picture 12m ago" text).
- **Photo Posts Backfill**: Implemented `scratch/backfill_photo_posts.mjs` to reconcile historical database records by creating and linking missing posts for old profile/cover photos, and setting their initial `bumped_at` times based on comment timestamps.
- **Legacy Attendance Export referral Source**: Enhanced the legacy attendance report CSV export to include the "Invited By" referral field for each member attendance record.

## [v2.31.4] — 2026-06-26
### Changed
- **Dashboard Stats Widgets**: Enhanced and aligned the dashboard widgets to display the exact segmented breakdowns of community members: Active Members (✅), Inactive Members (💤), Guests (👋), Archived Members (📁), Pending Approval (⏳), and Total Members (📋), matching the frontend tab counts.
- **Member Directory Query Params**: Enabled passing query search parameters (`tab`) to AdminMembersPage to initialize and switch to the correct active tab immediately upon widget redirection.
- **Pending Members Filtering**: Filtered out pending approval members from counting in Active, Inactive, Guests, and Archived lists on both the dashboard and members page directory tabs, resolving count mismatches.

## [v2.31.3] — 2026-06-26
### Fixed
- **Legacy Attendance App SSO Alignment**: Updated the status queries across the legacy PHP application (`/var/www/hgf-legacy/attendance/`) to validate `status != 'archived' AND status != 'pending'` instead of requiring `status = 'active'`, matching the new member dynamic segmentation model and resolving the "User not found or inactive" SSO block.

## [v2.31.2] — 2026-06-26
### Fixed
- **Profile Page (404 Issue)**: Allowed viewing profile pages for all valid community members (approved, active, inactive, guest), throwing a 404 only for archived and pending registrants.
- **Community Directory**: Fixed the directory page fetching parameter that was querying for active status only, ensuring all approved community members display properly.
- **Custom SMS Recipients**: Aligned the custom SMS composer recipient loader to query all valid members, filtering out archived and pending users.

## [v2.31.1] — 2026-06-26
### Added
- **Password Reset Confirmation**: Added a confirmation step modal before executing a password reset.

### Changed
- **Decluttered Status Overrides**: Dynamically filters dropdown override status choices based on their segment, hiding redundant force options.

## [v2.31.0] — 2026-06-26
### Added
- **4th Member Segmentation Tab (Archived)**: Added an "Archived" (📁) tab to isolate members who have left the church or transferred.
- **Attendance Columns**: Added columns for total visits, last visit date, and last event name to the members table. Used responsive hover-tooltips for desktop and an inline details row on mobile card views.
- **Status Override Selectors**: Replaced static status labels with inline dropdown selectors (Auto, Force Active, Force Inactive, Force Guest, Force Archived).

### Changed
- **SMS Exclusions**: Updated birthday check and SMS reminder APIs to exclude members whose status is "Archived".
- **Authentication Block**: Updated WebAuthn and password authentication logic to deny logins for "Archived" users.

## [v2.30.0] — 2026-06-26
### Added
- **Member Segmentation Tabs**: Admin members page now classifies members into 3 attendance-based segments — **Active** (attended within last 30 days, 2+ total), **Inactive** (2+ attendance but none in 30 days), and **Guests** (0–1 attendance records). Each tab shows a count card with icon, count, and label.
- **SMS Guest Exclusion**: SMS event reminder campaigns now automatically exclude guest-classified members (≤1 attendance) from receiving messages. Inactive members are still included for re-engagement purposes.

### Changed
- **Actions Column Redesign**: Replaced the cramped 2-line text-link action bar (View | Deactivate | Reset Pass | Login As | Delete) with clean single-line icon buttons (👁 🔑 🔄 🗑️) with tooltips, both on desktop table and mobile card views.
- **Removed Manual Deactivate/Activate Toggle**: The manual status toggle has been replaced by the automatic attendance-based segmentation system. Members are now classified by their attendance behavior rather than manual admin action.

## [v2.29.9] — 2026-06-26
### Added
- **Profile Settings Gender & Address**: Added `gender` select dropdown (Male, Female) to the profile settings edit page and displayed it under the Personal Details card on the About profile tab. Enabled gender fetching and updating across Next.js APIs.
- **Attendance CSV Export Enhancements**: Updated the legacy attendance app's CSV export script on the production server to query and include `gender`, `age_group`, and `role` (mapped from member `type`) fields in the exported CSV headers and data rows.

## [v2.29.8] — 2026-06-26
### Fixed
- **Database Duplicate Account Merger (v2)**: Executed database duplicate cleanups on the production server to safely merge 9 duplicate member groups (Lance Kirby Ador, Jhundel Bou, Clarizza Delos Santos, Faith/Fatz Pahimnayan, Ritchel Buro, Elana/Ellana Aguan, Rianah Fama, Monique Milliones, and Cabigon Cj/Gershon Cabigon). This preserves their login credentials, biometrics, profiles, and combines their attendance histories, resolving the delta between registered database accounts (340) and active community records (bringing the count to 331).

## [v2.29.7] — 2026-06-15
### Added
- **StewardShop AI Enhancements**: Integrated "✨ AI Enhance" buttons for both Title and Description fields on the listing creation page (`app/(app)/stewardshop/sell/page.tsx`) and the listing edit page (`app/(app)/stewardshop/my-listings/[id]/edit/page.tsx`). Created a dedicated API route (`app/api/ai/enhance-listing/route.ts`) leveraging the Straico API and GPT-4o-mini to refine, structure, and generate catchy community marketplace listings.
- **Quiz Hub Loading Skeleton**: Implemented a matching loading skeleton for the Quiz Hub (`app/(app)/quiz/hub/loading.tsx`).
### Changed
- **Facebook-Style Quiz Shimmer Loader**: Replaced the custom local spinning wheel loaders inside the member Quiz page (`app/(app)/quiz/page.tsx`) and Quiz Hub (`app/(app)/quiz/hub/page.tsx`) with the proper Facebook-style skeleton shimmers, ensuring smooth visual transitions during content updates.
- **Brand Title Cleanup**: Removed all references to "Brand Hub" or custom branding tags across the Quiz pages, renaming it strictly to "HGF Quiz for Christ Page".

## [v2.29.6] — 2026-06-15
### Fixed
- **PWA Stale Auth State & Artifacts**: Fixed a critical caching regression where logging out would leave navigation bar docks, FAB buttons, and user profile setting items visible.
  - Excluded the root path `/` from the service worker's `PRECACHE` to prevent caching dynamic session states.
  - Simplified the service worker's navigation strategy to fetch pages directly from the network (bypassing caches) and use `offline.html` only as a fallback.
  - Implemented `<ClientAuthGuard />` in `app/(app)/layout.tsx` to immediately redirect unauthenticated users to `/login` client-side if their session becomes invalid or is cleared.
  - Forced dynamic rendering on the home page (`app/page.tsx`) using `export const dynamic = "force-dynamic"` to guarantee fresh server checks.

## [v2.29.5] — 2026-06-15
### Added
- **StewardShop Grid & Detail Skeletons**: Implemented Next.js route loading skeleton screens using the Facebook-style shimmer pulse primitives for the public listing grid page (`app/(public)/stewardshop/loading.tsx`) and single listing detail view (`app/(public)/stewardshop/[id]/loading.tsx`). This resolves perceived visual lag during SSR and IP/geolocation lookups.
- **Events Grid & Detail Skeletons**: Added structured route loader overlays for `/events` (`app/(public)/events/loading.tsx`) and event detail views (`app/(public)/event/[id]/loading.tsx`).
- **Sermon Resources Loading Screen**: Created a widescreen slide carousel and takeaway layout loading skeleton (`app/(public)/resources/loading.tsx`).
### Changed
- **Premium Directory Loader**: Replaced the basic CSS opacity pulse boxes inside `app/(public)/directory/page.tsx` with high-fidelity `SkeletonCard` shimmer structures to match the brand layout.

## [v2.29.4] — 2026-06-15
### Fixed
- **Robust Hamburger Menu Icons**: Replaced the Unicode `☰` and `✕` characters in `UnifiedHeader.tsx` and `PublicNav.tsx` navigation buttons with inline vector SVGs. This fixes issues where navigation buttons were hidden or displayed as blank on some custom Android builds (like Oppo ColorOS, Huawei EMUI, etc.) which lack these symbols in their system font files.

## [v2.29.3] — 2026-06-15
### Fixed
- **Admin Member Type Selector Defaulting**: Corrected the inline member Type dropdown option values to match the database/Prisma `MemberType` CamelCase strings (e.g. `FamilyMember`, `GrowingFriend`, `NewFriend` instead of spaced variants). This resolves the browser layout bug where all selector default values incorrectly loaded as "Family Member" instead of the member's actual stored database status type.

## [v2.29.2] — 2026-06-15
### Added
- **Editable Member Types in Admin**: Replaced the plain text member Type badges in the administration dashboard (`app/admin/members/AdminMembersClient.tsx`) with styled inline select dropdowns. This allows admins and moderators to quickly transition users between "New Friend", "Growing Friend", and "Family Member" statuses dynamically on both desktop (table view) and mobile (card list).

## [v2.29.1] — 2026-06-15
### Changed
- **Profile Edit Tab Consolidation**: Merged Contact and Bio & Verse fields directly into the Personal tab under distinct, premium section headers. Merged SMS event alerts into the Privacy tab. Reordered and positioned the Ministries tab next to the Personal tab.

## [v2.29.0] — 2026-06-15
### Added
- **Ministry Application System**: Added a new interactive "Ministries" tab on the user profile editor page (`app/(public)/profile/edit/page.tsx`) with real-time active, pending, and unsaved state rendering, plus type warning restrictions for "New Friend" accounts.
- **Admin Review Action Queue**: Created a double-tab registrations and ministry requests panel in the admin review dashboard (`app/admin/review/AdminReviewClient.tsx` and `app/admin/review/page.tsx`) to approve/deny ministry requests.
- **Admin Review API Route**: Implemented `POST /api/ministries/review` to handle admin approvals/rejections, write to `db.appLog`, and dispatch congratulatory welcome SMS messages automatically routed through the `HGFMinistry` Sender ID.
- **Member Ministries API Loader**: Updated `GET /api/members/[id]` to return pending ministries for the user themselves and admin/moderator roles, enabling pending application visibility.

## [v2.28.6] — 2026-06-14
### Added
- **Database Duplicate Account Merger**: Created and executed `scratch/merge_duplicates.php` on production to safely merge 12 duplicate member groups, preserving the newer Auth.js credentials while transferring all attendance records (e.g. merging Rechelle Buro's 49 + 40 records to a total of 89 records).
- **Attendance Check-in SMS Backfill Script**: Developed `scratch/queue_today_attendance_sms.php` to identify and queue 74 customized attendance check-in SMS notifications for today's service attendees.

## [v2.28.5] — 2026-06-14
### Added
- **Admin Approval Welcome SMS Notification**: Configured the member status update endpoint (`PATCH /api/members/[id]`) to automatically trigger a welcome SMS notification (routed under the `"HGF Connect"` sender ID) when a pending registrant's status is updated to `"active"`.

## [v2.28.4] — 2026-06-14
### Fixed
- **Fixed Service Worker Cross-Cache Poisoning from Redirects**: Added a check to prevent caching of redirected navigation requests (`!r.redirected`) in both app shell and default fetch handlers, ensuring that pages like `/login` are not incorrectly cached with the HTML structure of private dashboard routes (like `/admin` or `/feed`) when middleware triggers automatic redirects.

## [v2.28.3] — 2026-06-14
### Fixed
- **Resolved Next.js Client-Side Router Cache Collisions on Login**: Switched from `router.push` to `window.location.href` for navigating to `/feed` upon successful login, bypassing the stale client-side router cache that previously caused users to be redirected back to the login page on their first attempt.
- **Prevented Logout Aborts**: Restored NextAuth's native callback redirect handling in `triggerLogout` to ensure the browser processes the HTTP-only cookie clearing headers before navigation, resolving issues where users remained signed in after their first logout attempt.

## [v2.28.2] — 2026-06-14
### Fixed
- **Optimized Login Responsiveness**: Prevented the "Sign In" and "Authenticating..." loading states from resetting early on successful credential/biometric submissions, ensuring the button status remains disabled and visual feedback is maintained throughout the route transition to `/feed`.
- **Instant Secure Logout Utility**: Introduced a centralized `triggerLogout` utility and a global, glassmorphic `<LogoutOverlay />` loader that activates immediately on sign-out to block concurrent clicks. Implemented an asynchronous sign-out race with a `1.2-second` safety fallback timeout that forces a redirect to the home page even if NextAuth network requests hang on poor mobile connections.

## [v2.28.1] — 2026-06-13
### Fixed
- **Carousel Spacing & Dot Indicators Clearance**: Increased the dashboard `HeroCarousel` fixed height to `235px` (along with the loading skeleton) to provide adequate clearance for event slides with 2-line titles and location text, preventing the dot indicators from being pushed down and clipped by `overflow: hidden`.

## [v2.28.0] — 2026-06-13
### Added
- **Navigation Progress Indicator**: Added a global YouTube/GitHub-style `NavigationProgress` bar at the top of the viewport on route transitions.
- **Custom Loading Skeletons**: Created custom `loading.tsx` skeletons and reusable `SkeletonPulse` primitives for all major sections: Feed, Profile, Notifications, Prayer Wall, Quiz, and StewardShop.
- **Bottom Dock & Header Navigation Feedback**: Added optimistic active state highlighting and tap animations to bottom dock and unified header menu links to ensure immediate tactile response on slow 5G connections.
- **Service Worker Route Caching**: Configured service worker to use stale-while-revalidate caching for known app shell routes (`/feed`, `/prayer`, `/stewardshop`, `/me`, `/quiz`, `/events`, `/notifications`), enabling near-instant app shell loading.

## [v2.27.4] — 2026-06-13
### Fixed
- **Fixed Feed Carousel Height Layout Shifts**: Enforced a fixed height of `220px` on the dashboard `HeroCarousel` container, aligned slide content vertically using flexbox, and added CSS line-clamping (`-webkit-line-clamp: 2`) on event titles/locations and prayer spotlight requests. This completely resolves Cumulative Layout Shift (CLS) layout jumps when the carousel auto-advances.
- **Matched Feed Loading Skeleton**: Updated the loading placeholder skeleton in `/app/(app)/feed/loading.tsx` to match the exact `220px` fixed height, `12px` border-radius, and `1rem` margin wrapper of the real carousel to ensure a seamless initial page load transition.

## [v2.27.3] — 2026-06-13
### Fixed
- **Restored Branded Sender IDs**: Removed the temporary `MASKPRO` override and restored the default dynamic branded Sender ID routing (e.g. `HGF Connect` for OTPs, `HGF Church` for general alerts), confirming that all five branded masks are fully registered, approved, and delivering successfully.

## [v2.27.2] — 2026-06-13
### Fixed
- **Approved Sender ID Configuration**: Added support for overriding the default Sender ID using the `ITEXMO_SENDER_ID` environment variable for flexible environment overrides.

## [v2.27.1] — 2026-06-13
### Fixed
- **Instant OTP Transmission**: Refactored the SMS recovery path to use the direct synchronous `sendSms` helper, eliminating the delay from the background batch queuing cron job.
- **Production SMS Credentials**: Resolved missing Itexmo environment variables and the internal API key on the production droplet's `.env.production` file and reloaded PM2.

## [v2.27.0] — 2026-06-13
### Added
- **Multi-Channel Account Recovery Routing**: Implemented conditional prioritized routing for AI account recovery OTP verification. SMS (via Itexmo provider) is prioritized if a mobile number is present. If no mobile number is found, it falls back to Email OTP verification (via Nodemailer). If neither is present, verification is bypassed to allow direct profile recovery.
- **Adjustable OTP Validity Duration**: Increased the OTP waiting/validity period from 10 minutes to **30 minutes** to accommodate carrier delivery delays.
- **Email OTP Provider**: Created a unified SMTP email dispatch utility in `lib/email.ts` using Nodemailer, with support for development mode console logs fallback.

## [v2.26.5] — 2026-06-13
### Added
- **Pastors & Admins Answer Reveal**: Configured `api/quiz/status` to conditionally fetch and expose correct answers ONLY to administrators and active pastoral staff. Added a secure green panel inside the completed challenge information modal in the frontend that reveals the correct draggable verse sequence for SCRIPTURE_ORDERING (Verse Builder) challenges.

## [v2.26.4] — 2026-06-13
### Added
- **Local OCR Fallback for Flattened Slide Decks**: Configured `presentationProcessor.ts` to automatically detect flattened slide presentations containing no native text layers (e.g. rasterized PDF/PPTX). Added local OCR processing via Tesseract.js to extract text from slide image frames on the server, ensuring accurate AI spiritual takeaways and commentaries are generated without requiring vision APIs.

## [v2.26.3] — 2026-06-13
### Added
- **Fullscreen Lightbox Slide Navigation**: Enhanced the maximized image viewer (`ImageLightbox.tsx`) to support slide deck exploration directly in full view. Added centered left/right arrow navigation controls, swipe gestures for touch devices, keyboard arrow triggers (`ArrowLeft` / `ArrowRight`), and a slide count header.
- **Synchronized Active Slide Indices**: Bound `MemberQuizPage` and `ResourcesClient` carousel state updates to lightbox slide changes so current slide states are retained when toggled.

## [v2.26.2] — 2026-06-13
### Fixed
- **Double Path Prefix for Slide Source**: Modified `ResourcesClient.tsx` and `quiz/page.tsx` slide image elements to check if paths already start with a slash prefix (e.g. `/uploads/presentations/slides/`) before interpolating, preventing broken image indicators.
- **Quiz Admin Rewards Drawer UI**: Refined "View Rewards" button in Quiz Admin to toggle open/closed, show a loading status, and display an explicit empty state fallback message when no rewards have been claimed yet.

## [v2.26.1] — 2026-06-13
### Fixed
- **Admin Dashboard Safe Area Notch Alignment**: Added safe-area-inset-top padding to the admin main scroll container (`app/admin/layout.tsx`) and the sidebar navigation container (`components/layout/AdminSidebar.tsx`) to prevent status bar cutoffs and ensure all dashboard elements, menu items, and sidebar toggles are fully visible and clickable on iPhone devices.

## [v2.26.0] — 2026-06-13
### Added
- **Sermon Slides & AI Commentary Integration**: Integrated text extraction via `pdf-parse` and automated sermon commentary generation via Straico AI (`gpt-4o-mini`). Slide optimization transforms decks into progressive WebP slides and outputs a Markdown spiritual takeaway summary.
- **Tabbed Member Quiz Study Guide**: Implemented tabs on the Quiz page (`📺 Livestream Replay` and `📽️ Sermon Slides`) showing the sermon's AI reflection summary, a 16:9 widescreen slide carousel, thumbnail strip, lightbox zoom, and deck downloads.
- **Searchable Quiz Admin Event Linker**: Replaced the static latest-sunday card with a searchable select dropdown in the Quiz Admin page. Admins can search and select past events showing slide counts to link to the week's quiz.
- **Sermon Resources Directory**: Created a public `/resources` page listing all past sermons containing presentation slide files, complete with search filtering and carousel previews.

## [v2.25.0] — 2026-06-11
### Added
- **SMS Centralization & Proxy Integration**: Centralized all SMS sending credentials and broadcast APIs from the legacy PHP app (`app.houseofgrace.ph`) to the Next.js Connect app (`connect.houseofgrace.ph`).
- **Internal SMS Proxy Endpoint**: Added a secure proxy route `/api/sms/send-internal` protected by `INTERNAL_API_KEY` to accept forwarded SMS requests from the legacy PHP application.
- **SMS Batch Processing Endpoint**: Added route `/api/sms/batches/process` to query and process pending custom SMS batches using the unified Itexmo helper, updating statistics and logs in the database.
- **Node.js Cron CLI Triggers**: Created `scripts/send-reminders-cron.mjs` and `scripts/process-sms-batches-cron.mjs` to fetch and execute scheduled reminder events and batch processor actions on the server.
### Changed
- **Legacy PHP App Redirection**: Modified legacy PHP helper `utils/sms.php` to proxy all direct SMS requests to the Next.js internal API via cURL, and updated `config/sms.php` to use proxy credentials and disable the legacy `SMS_NOTICE_TEXT` disclaimer footer.

## [v2.24.33] — 2026-06-11
### Fixed
- **StewardShop Sharing OG Images**: Added an on-the-fly image conversion endpoint (`app/api/marketplace/image/[filename]/route.ts`) to convert WebP upload images to JPEG format for social media crawler requests.
- **Open Graph Metadata**: Added missing `og:url` property and specified image type/dimensions (`image/jpeg`, `1200` width) in listing details metadata generation (`app/(public)/stewardshop/[id]/page.tsx`) to resolve Meta/Facebook Sharing Debugger warnings and fix missing link preview images.

## [v2.24.32] — 2026-06-11
### Added
- **Feed Auto-Refresh & Floating Indicator**: Implemented a hybrid auto-refresh system for the community feed. Silent background polling check runs every 20 seconds; if new posts are found, a floating slide-down pill (`"✨ New Posts Available"`) displays if the user is scrolled down ($>180\text{px}$). Clicking the pill scrolls the viewport to the top and reloads the feed. If the user is already near the top ($<180\text{px}$) or manually scrolls back to the top, the feed automatically refreshes cleanly in the background.

## [v2.24.31] — 2026-06-11
### Fixed
- **Header Display Name Truncation**: Redefined user name extraction to display only the first word of the user's first name in the header button (e.g. showing "Shalom" for "Shalom Love Joy E."). Refined style constraints (`maxWidth: 70`, `flexShrink: 1`) on the display name tag to prevent layout wrapping or overlapping on small viewports.
- **Dynamic Event Feed Updates**: Implemented dynamic event detail backfilling inside GET `/api/posts`. Intercepts event posts (`EVENT` type) containing `[event:id]`, queries the database for the latest event parameters, and replaces the post title, dates, times, description, and cover photo dynamically, ensuring feed announcements stay in sync with event edits.

## [v2.24.30] — 2026-06-11
### Fixed
- **Quiz Active Week Progression**: Resolved quiz week completion blocking logic. The active weekly quiz card now remains in `"🔥 ACTIVE WEEKLY QUIZ"` state throughout the sermon week (rather than immediately completing on first submission). Enabled `"Continue Playing"` and `"View Quiz Progress"` buttons linking to the active game page, letting users catch up or play new daily drip challenges.
- **Quiz Play Gating**: Fixed the `isPastQuizView` flag which blocked playing the active quiz when accessed directly via the Brand Hub link (which passes the `quizId` parameter).
- **Quiz Brand Hub Banner Positioning**: Positioned the cover photo banner background offset to `center 60%` to place the young people and mobile phones vertically centered.

## [v2.24.29] — 2026-06-11
### Fixed
- **Event Timezone and Offset Shifts**: Standardized event time parsing on the server with UTC indicators (`Z`) and event formatting in clients with `timeZone: "UTC"`, eliminating 8-hour timezone shifts in the Admin Dashboard event creation/editing modal.
- **Multimedia Dashboard Countdown**: Locked target date countdown evaluations strictly to Manila Time (`+08:00` offset) to prevent clients outside UTC+8 from displaying wrong timer intervals.

## [v2.24.28] — 2026-06-11
### Added
- **NTC & Itexmo Sender ID Approvals**: Official approval received from NTC and Itexmo for five branded Sender IDs: `HGF Connect`, `HGF Church`, `HGF Care`, `HGFMinistry`, and `HGF Youth`.
- **Sender ID Testing Suite**: Created a temporary PHP testing script (`scratch/test_itexmo.php`) to test SMS deliveries using the approved Sender IDs.

## [v2.24.27] — 2026-06-11
### Fixed
- **Monthly Birthday Catch-Up Logic**: Replaced the fragile `currentDay === 1` gate on the monthly birthday announcement with a resilient catch-up check. The cron now checks every day whether a `BIRTHDAY_MONTHLY` post exists for the current month (by matching the month name in the JSON content and `createdAt >= start of month`). If none exists, it creates one immediately. This ensures the monthly celebrants post is never missed due to server downtime, reboots, or cron failures on the 1st of the month.

## [v2.24.26] — 2026-06-10
### Changed
- **StewardShop Pretty Links**: Removed the numeric listing ID suffix from the direct share links (e.g. `https://hgfapp.link/s/rockford-mixer` instead of `https://hgfapp.link/s/rockford-mixer-21`).
- **Dynamic Slug Redirection Routing**: Updated the `/s/[code]` redirection route to resolve pretty slugs dynamically by searching active listing titles when no numeric ID or referral coupon matches the code.

## [v2.24.25] — 2026-06-10
### Added
- **StewardShop Pretty Short Links**: Updated the owner's direct listing share link to use the short `hgfapp.link/s/{pretty-slug}-{id}` format instead of the long full URL.
- **Short link redirection helper**: Refactored the `/s/[code]` redirection route (`app/s/[code]/route.ts`) to parse pretty slugs and numeric listing IDs to redirect users directly to listing detail pages, while preserving referral link coupon checking.

### Changed
- **StewardShop Analytics IP Display**: Reverted IP masking (removed `xxx` obscuring) in the listing analytics real-time viewer log to display actual, raw IP addresses.

## [v2.24.24] — 2026-06-10
### Added
- **StewardShop Listing Analytics**: Introduced real-time viewer analytics for listing owners, accessible by clicking on the view count/eye icon on both the listing detail page and my-listings dashboard. Displays total views, unique vs repeat viewers, geographic city/country breakdowns with progress bars, and real-time masked IP logs with device parsing.

## [v2.24.23] — 2026-06-10
### Fixed
- **StewardShop Link Preview Image**: Hardcoded the production URL as baseUrl in listing details metadata generation (`app/(public)/stewardshop/[id]/page.tsx`) to prevent `NEXT_PUBLIC_APP_URL` from baking `http://localhost:3000` during local builds.

## [v2.24.22] — 2026-06-10
### Changed
- **Quiz Hub Layout**: Extended the cover banner height to 240px and adjusted background positioning to "center 20%" so faces are visible.
- **Weekly Quiz Visibility**: Added a prominent, highly obvious, and compelling active weekly quiz card above the navigation tabs on the hub page, allowing users to play immediately.

## [v2.24.21] — 2026-06-10
### Added
- **StewardShop N/A Condition**: Added "N/A" listing condition. Automatically set condition to "N/A" and hide the condition selector/badge for "Services" categories/types.
- **StewardShop Facebook Video Integration**: Support pasting Facebook video/reel links and rendering them as the first slide in a Shopee/Lazada-style carousel on the detail view.
- **StewardShop SEO/OG Metadata**: Created custom Filipino/ASEAN shaking hands fallback OG image (`/stewardshop_default_og.png`) and updated listing details SEO metadata with automatic video-token stripping.
- **StewardShop Owner Self-Sharing**: Display a generic, clean share panel for listing owners to copy and share their listings without referral codes.

## [v2.24.20] — 2026-06-10
### Changed
- **Password Change Requirements**: Removed the current password verification requirement both on the client UI and the API route `/api/profile/password`. Members can now change their passwords directly by entering their new password.

## [v2.24.19] — 2026-06-10
### Changed
- **Profile Edit Tabs Order**: Moved the Security tab next to the Bio & Verse tab for a more logical navigation hierarchy.

## [v2.24.18] — 2026-06-10
### Changed
- **Profile Edit Security Separation**: Separated the username update form and password update form in the profile edit security tab, adding an independent "Update Username" button so they can be changed without password prompt or validation issues.

## [v2.24.17] — 2026-06-10
### Changed
- **Church/System Notification Authors**: Changed notification titles for system-wide posts (quizzes, events, birthdays) to use "House of Grace Fellowship" or "HGF Quiz For Christ" instead of the administrator's personal name. Backfilled all existing event notifications in the production database.

## [v2.24.16] — 2026-06-10
### Changed
- **Dynamic Birthday Posts & Celebrants**: Replaced static JSON payload reading in daily/monthly birthday post feed cards. The system now extracts member IDs from the JSON post content, queries current database values, and updates name and photo paths dynamically on the fly to prevent stale data.

## [v2.24.15] — 2026-06-10
### Changed
- **Profile Edit Wording**: Removed the placeholder text `"Karen Joan, Kyrah Grace, Kyan Zach"` from the Family Members input field on the profile edit page to prevent prewritten names from displaying as a placeholder.

## [v2.24.14] — 2026-06-10
### Changed
- **Wording Update**: Changed dropdown menu item "My Journal" to "My Grace Blog" with the `📝` emoji in `UnifiedHeader.tsx`.
- **Prayer Request Redirection**: Linked the "My Prayer Requests" menu item on the profile page (`app/(app)/me/page.tsx`) to `/prayer?mine=true` to guarantee it only displays the logged-in member's personal prayer requests instead of the public Prayer Wall.

## [v2.24.13] — 2026-06-10
### Added
- **Thoughts Photo Uploads**: Enabled photo upload capability (up to 21 images) on the Thoughts tab of the feed creation page, making it fully uniform with the Testimony and Prayer tabs.
- **Mutual Exclusivity logic**: Integrated mutual exclusivity between colored backgrounds and photo uploads (photo upload box is hidden when a colored background is active, and background options button is hidden when photos are present).

## [v2.24.12] — 2026-06-10
### Fixed
- **Mobile Reactions Modal Obscurity**: Applied the `hgf-modal-open` class toggle rule to the Reactions Analytics modal inside `PostCard.tsx` and `PhotoPostViewer.tsx` to automatically hide the `BottomDock` on mobile viewports while the reactions modal is open, preventing its content from being obscured.

## [v2.24.11] — 2026-06-10
### Added
- **Username Editing**: Added username configuration in the Security tab of the Edit Profile page.
- **Debounced Live Validation**: Implemented a 1.5-second debounced JS check to verify if a username is available with format and length constraints.
- **Security Check API**: Added `/api/members/check-username` to verify username uniqueness on the fly.
- **Impersonation Support**: Restored admin impersonation capabilities and the top banner allowing admins to log in as other members.

## [v2.24.10] — 2026-06-10
### Added
- **All Active Members Loaded**: Removed email requirements from the User Roles page to display all active members (including those without an email).
- **Expanded Search**: Allowed searching user roles by first name, last name, email, username, and phone number.
- **Database Role Mapping**: Mapped the database role `user` to the display value `Member` and added support for the `multimedia` role.

## [v2.24.9] — 2026-06-10
### Changed
- **Increased Event Feed Card Height**: Heightened the event cards minimum height inside `PostCard.tsx` to `290px` to successfully expand the background cover image visibility on the feed.

## [v2.24.8] — 2026-06-10
### Changed
- **Taller Event Feed Cards**: Increased the minimum height of the event link cards in `PostCard` to `210px` and applied flexbox spacing to improve cover photo background visibility.
- **12-Hour Time Format**: Configured event creation and dynamic client-side rendering in `PostCard` to format and display start and end times in standard 12-hour AM/PM format instead of military/24-hour format.

## [v2.24.7] — 2026-06-10
### Changed
- **Midweek and Special Services Support on Multimedia Board**: Adjusted the pre-service dashboard event search queries to fetch the nearest active/upcoming event of any type (including midweek Grace Night or special services) rather than strictly filtering for Sunday Services.
- **Service-Wide Default Checklists**: Updated the event creation API to automatically populate default pre-service checklists for all standard service event types (Sunday Service, Grace Night, Special Event, Bible Study, and Prayer Meeting).
- **Generic Dashboard Terminology**: Modified the add-task and default templates checklist modals on the client dashboard to refer to general "Services" rather than strictly "Sunday Services".
### Fixed
- **Grace Night Backfill**: Manually backfilled the default pre-service checklist tasks for the active Grace Night event (ID 66) on the production database.

## [v2.24.6] — 2026-06-10
### Fixed
- **Mobile Long Press Touch Selection**: Added `userSelect: "none"`, `WebkitUserSelect: "none"`, and `WebkitTouchCallout: "none"` CSS styles to the reactions block container, popup popovers, emoji buttons, and main trigger buttons in both `PostCard` and `PhotoPostViewer` to prevent browsers from triggering text selection handles or the copy magnifier context menu when holding down to react.

## [v2.24.5] — 2026-06-10
### Added
- **Async Sermon Presentations in AddEventModal**: Integrated background async PDF/PPTX upload functionality and file optimization polling to the shortcut `AddEventModal` form, matching the core events admin panel features. Includes drag-and-drop support, progress reporting, and state management.

## [v2.24.4] — 2026-06-10
### Fixed
- **Reactions Modal Summary Icon**: Replaced the hardcoded thumbs-up emoji (`👍`) in the "ALL" reactions summary tab with the clean label `"All"` in both `PostCard` and `PhotoPostViewer` to match the global removal of the like reaction.

## [v2.24.3] — 2026-06-10
### Added
- **Event Uploads Drag & Drop**: Implemented HTML5 Drag & Drop file upload support with visual state overlays in `AdminEventsClient` and `AddEventModal`. Administrators can now drag-and-drop cover photos (images) and sermon presentations (PDF/PPTX) directly onto the upload buttons to initiate processing.
- **Event Speaker Input**: Added a new `speaker` field to the `Event` schema and forms. Administrators can now input a speaker's name when creating or editing events.
- **Event Details Speaker Display**: Replaced the "Organized by" label with "Speaker" (with a fallback to the event creator's name) on the public event details page.
### Fixed
- **Dynamic Service Status Display**: Replaced the hardcoded "ACTIVE SERVICE" card badge with dynamic status rendering: "🟢 Active Service (Today)", "📅 Upcoming Service", or "📅 Past Service" based on actual event dates.
- **Robust Manila Timezone Boundaries**: Adjusted server-side date comparison in the multimedia dashboard to use the Asia/Manila timezone midnight boundary, preventing server UTC offsets from causing incorrect "Active" labels on Monday morning.
- **Replaced Native Dialogs with ConfirmModal**: Swapped out native browser `confirm()` and `alert()` popups inside `MultimediaDashboardClient` with the custom `ConfirmModal` component to guarantee layout compatibility on mobile/PWA interfaces.
- **Large File Uploads Support (413 Payload Too Large Fix)**: Configured Nginx proxy limits (`client_max_body_size 500M;`) on the production server to allow uploading large PDF and PPTX sermon presentations (up to 500MB) without triggering entity size rejections.

## [v2.24.2] — 2026-06-10
### Changed
- **Reactions Styling and Labels Layout**: Shifted the overlapping reactions summary bubble to the right-hand side. Removed the text word labels ("Heart", "Pray", "Hug", "Like") from the reactions toggle buttons, displaying only the emoji icon.
### Fixed
- **Clean Member Profile Redirections**: Configured member profile links (on author names, avatars, reactions lists, and birthday cards) to use a normal redirect (`window.location.href`) instead of client-side `router.push`. This ensures any active deep-link query parameters (like `?post=ID`) are completely discarded when transitioning to a member's profile page.

## [v2.24.1] — 2026-06-10
### Fixed
- **Comments Auto-Open Deep-link Fix**: Prevented the comments drawer/popup from automatically opening when clicking deep links (like notifications or Messenger shares). Clicking deep links will scroll the post card smoothly into view but keep the comment drawer closed until manually opened.
- **Multimedia Role Type Declaration**: Added `"multimedia"` role type to `User` and `JWT` interface schemas in `types/next-auth.d.ts` to align with the database schema definitions and fix typescript build errors.

## [v2.24.0] — 2026-06-10
### Added
- **Multimedia Admin Workflow**: Introduced a dedicated `"multimedia"` volunteer role with scoped access restricted to the new Multimedia Dashboard (`/admin/multimedia`). Added middleware guards and layout redirects to enforce role boundaries.
- **Pre-Service SOP Checklist**: Implemented a real-time checklist featuring 8 default pre-service tasks (projector setup, wireless mics battery checks, audio signal routing, video input feeds, countdowns, lyrics sync, rehearsals) that records completing volunteer initials and Manila timestamps.
- **Automated Presentation Compressor**: Integrated background slide processing for uploaded `.pptx` and `.pdf` files. Converts PPTX to PDF via headless LibreOffice, extracts slides as progressive JPEGs via `pdftoppm` at 150 DPI, optimizes dimensions (1920x1080) and quality (80%) using `sharp`, and compiles them into a highly compressed widescreen 16:9 `.pptx` slide deck (slides containing only the compressed JPEGs via `pptxgenjs`), purging massive original uploads immediately.
- **Device-Detected Background Toast**: Built a global `UploadContext` progress tracker. When a presentation is uploaded, it continues processing asynchronously in the background. A floating glassmorphic toast displays progress status and warns the user based on their detected hardware (e.g., "Please do not turn off your laptop/desktop/mobile phone/tablet").
- **MXU-Inspired Dashboard Widgets**: Expanded the dashboard to include a live countdown timer to service, visual slide preview carousels, and an input/output patch sheet reference helper for quick volunteer troubleshooting.

## [v2.23.0] — 2026-06-10
### Added
- **Facebook-like Reactions**: Implemented gesture-triggered reactions (`Heart` ❤️, `Pray` 🙏, `Hugs` 🤗) across all community posts, thoughts, prayers, and member profile photos/cover photos. Hover on desktop or long-press on mobile on the like button will display a floating panel to choose a reaction type. Single click toggles `HEART`.
- **Reaction Summary & Analytics**: Added a Facebook-style overlapping bubble counts summary showing the active types of reactions and total reactors. Tapping the counts bubble opens the Reactions Analytics modal sheet listing the reactor names, filterable by reaction type.
- **PhotoPostViewer Reactions**: Extended the fullscreen photo viewer dialog (`PhotoPostViewer.tsx`) to include the exact same reactions summary bubble, hover/long-press reaction menu, and reactions analytics modal.

## [v2.22.48] — 2026-06-10
### Added
- **Interactive Profile Cover Photo**: Updated the member profile page (`ProfileClient.tsx`) to make cover photos clickable. When tapped, it displays the cover photo history (previous uploads, comments, likes) via `PhotoPostViewer`, similar to profile picture functionality. For own profile, it triggers a bottom sheet option to view or choose a new cover photo.
- **Quiz Hub Cover Alignment & Lightbox**: Shifted the Quiz Hub cover photo `backgroundPosition` to `center 85%` to center the visible portion on the bottom action where people play the quiz on mobile phones. Implemented the standard click-to-enlarge `ImageLightbox` on this banner with propagation overrides for child controls.
- **Photo History API Open Access**: Modified the `GET` handler in `/api/members/[id]/photo-history` to allow any authenticated user to retrieve other members' profile or cover photo history while preserving edit and restoration restriction rules for owners.

## [v2.22.47] — 2026-06-10
### Fixed
- **Homepage Open Graph Image**: Updated the custom `metadata` configuration in `app/page.tsx` to explicitly define Open Graph (`og:image`, `og:url`, `og:site_name`) and Twitter Card tags. This ensures that sharing the root domain (`https://connect.houseofgrace.ph/`) resolves complete previews with the custom branded fallback image (`og-default.png`) rather than overriding and stripping it.

## [v2.22.46] — 2026-06-09
### Fixed
- **Image Lightbox Vertical Centering**: Resolved layout alignment bug on mobile browsers where viewed post images were pushed towards the bottom of the viewport instead of centering vertically. Set the image viewport container to absolute positioning with inset coordinates (`position: "absolute", inset: 0`) to bypass flexbox height rendering quirks on mobile engines.

## [v2.22.44] — 2026-06-09
### Fixed
- **Public Post Share Redirection**: Replaced server-side redirection (HTTP 307) with client-side redirection for public post share pages (`/p/[id]`). This prevents bot crawlers (like Facebook) from following redirects to login/authentication-guarded routes, allowing them to successfully retrieve post-specific Open Graph metadata (such as the actual post image) directly at HTTP 200.
- **Image URL Parsing**: Aligned `ogImage` path resolution logic in `/p/[id]` with `PostCard.tsx` rendering to handle uploaded media paths robustly.

## [v2.22.43] — 2026-06-09
### Added
- **Editable Quiz Rewards (s1)**: Modified the Quiz Admin reward management system so administrators/moderators can edit and update existing reward parameters (tier requirement, title, description, and preview image). The backend updates the existing `QuizRewardItem` record and synchronizes changes to the associated community feed announcement post in real-time, eliminating redundant duplicate posts.
- **Moderator Quiz Gating & Access Fix (s2-s3)**: Expanded permission helper `isPastorOrAdmin` across all quiz administration API endpoints (`save`, `generate`, `publish`, `rewards`, `list`, `backfill`, and `latest-sunday`) to explicitly authorize users with the `"moderator"` role. This resolves the issue where moderators like Karen could not load, manage, or view the active quizzes and data.

## [v2.22.42] — 2026-06-09
### Added
- **Sermon Player Double Click/Tap Toggles Fullscreen**: Implemented double-click (desktop) and double-tap (mobile) detection on the custom sermon video player overlay interceptor. Tapping or clicking twice in quick succession (<300ms) will toggle fullscreen mode (or pseudo-fullscreen mode on PWAs/iOS Safari), whilst instantly reverting the asynchronous play/pause toggle event from the first tap to keep playback state uninterrupted.

## [v2.22.41] — 2026-06-09
### Changed
- **OG Default Image**: Replaced generated placeholder logo with a properly branded `og-default.png` (1200×630) using the real HGF cursive logo (`HGF-icon-v1.0.png`) on a navy blue gradient background.
- **Homepage Open Graph Tags**: Updated `app/layout.tsx` to include `og:image`, `og:title`, `og:description`, and `twitter:card` on the site root (`https://connect.houseofgrace.ph`) so sharing the homepage produces a complete, rich link preview card.

## [v2.22.40] — 2026-06-09

### Added
- **Public Post Share Page (`/p/[id]`)**: Created a dedicated public share route that bypasses authentication entirely, serving full Open Graph meta tags (title, description, image, URL, type) to social media crawlers (Facebook, Messenger, Twitter, WhatsApp, etc.). Human users hitting `/p/[id]` are immediately redirected to `/feed?post=ID`. This replaces the unreliable middleware crawler-bypass approach on `/feed?post=ID`.
- **Default OG Image (`/og-default.png`)**: Added a branded 1200×630px Open Graph fallback image used when a post has no attached photo.
### Changed
- **Share URL updated to `/p/[id]`**: The "Share" button on `PostCard` now copies/shares `https://connect.houseofgrace.ph/p/54` instead of `/feed?post=54`, ensuring proper link preview cards with image, title, and description on all platforms.
- **Middleware exclusion**: Added `p/` to the middleware matcher exclusion list so the share page is never intercepted by auth.
### Fixed
- **OG image missing on share cards**: The `/feed?post=ID` URL was being 307-redirected to `/login` for crawlers due to a race condition with the `auth()` wrapper, causing Facebook/Messenger to scrape only the generic site-level OG tags. The new `/p/[id]` route is fully public and crawler-accessible.

## [v2.22.39] — 2026-06-09
### Fixed
- **Image Lightbox Notch & Safe Area Clipping (s1)**: Wrapped the `ImageLightbox` rendering in a React Portal (`createPortal`) targeting `document.body` to prevent the fullscreen container from being clipped/rendered incorrectly inside nested parent lists and containers. Increased top safety margin to `calc(24px + env(safe-area-inset-top, 0px))` to ensure the close button (`✕`) does not overlap or hide behind the mobile PWA/Safari status bar.
- **Quiz Player Overlay Layout Z-Index & Stacking Context (s2)**: Swapped the local container rendering of `QuizPlayer` to a React Portal targeting `document.body`. This forces WebKit/Blink layout engines to draw the game player at the absolute document root, correctly bypassing parent scrolling container stacking contexts (like `-webkit-overflow-scrolling: touch`) and rendering the daily quiz screens entirely on top of the sticky top navigation header and bottom tab nav docks.

## [v2.22.37] — 2026-06-09
### Fixed
- **SSO Attendance App — "SSO initialization failed" Error**: The `sso_tokens` database table was missing from the production server (`hog_fellowship`), causing every click on the "Attendance App" or "Attendance Kiosk" menu links to return a 500 error. Ran a production MySQL migration to create the `sso_tokens` table with the correct schema (`token VARCHAR(255) PK`, `member_id INT`, `expires_at DATETIME`, `created_at DATETIME`), matching the Prisma schema. The SSO bridge (`/api/auth/sso/attendance`) can now generate and store short-lived tokens, and the legacy PHP bridge (`sso.php`) can validate them and start the `ATTENDANCE_SESSION`.
- **Share Order (Content Above URL)**: The Web Share API's `url` parameter is placed *before* the `text` by iOS/Android share sheets, so the link appeared at the top of the shared message. Fixed by embedding the URL at the bottom of the `text` field and omitting the `url` parameter, producing the correct order: post content first, then the link below.

## [v2.22.36] — 2026-06-09

### Fixed
- **Bloated Share URL**: Removed `text: post.content` from the `navigator.share()` call in `PostCard.tsx`. Passing the full post body as the `text` field caused iOS/Android share sheets to concatenate the entire post content with the URL, resulting in an extremely long share string. Now only the `title` and `url` are passed, producing a clean, short shareable link.

## [v2.22.35] — 2026-06-09

### Fixed
- **Quiz Player Overlay Stack Order**: Changed the quiz player overlay `zIndex` from `9000` to `11000` so that it renders completely on top of the main app navigation header (which floats at `zIndex` 9999), preventing status bar cutoff issues.

## [v2.22.34] — 2026-06-09
### Added
- **Post Image Lightbox Viewer**: Integrated a highly interactive zoomable image lightbox component (`ImageLightbox`) allowing users to tap on single post images, quiz rewards, and image arrays in the feed to zoom and pan.
- **Dynamic SEO Open Graph Headers**: Converted `/feed` to a Server Component (`FeedClient` wrapper) to generate dynamic Meta Open Graph tags (dynamic titles, descriptions, and absolute image paths) for shared post URLs like `/feed?post=[id]`.
- **Crawler Redirect Bypass**: Configured `middleware.ts` to allow social media crawler bots (Facebook, Messenger, Google, etc.) to query `/feed?post=[id]` without being redirected to `/login`, enabling link sharing previews.

## [v2.22.33] — 2026-06-09
### Changed
- **Sermon Quiz Generation Date Formatting**: Formatted the sermon date to a human-readable format (e.g., "June 7, 2026") in the AI quiz generator prompts so that generated captions are properly formatted.
### Fixed
- **Quiz Player Mobile Safe Area**: Added top padding of `calc(1rem + env(safe-area-inset-top, 0px))` to the QuizPlayer overlay to prevent status bar or notch overlaps in game pages.

## [v2.22.32] — 2026-06-09
### Added
- **SSO for Attendance App / Kiosk**:
  - Implemented secure single sign-on (SSO) between Next.js (`connect.houseofgrace.ph`) and the legacy PHP system (`app.houseofgrace.ph/attendance/`).
  - Added an `SsoToken` schema table to the database for registering short-lived, single-use credentials.
  - Implemented the Next.js API route `/api/auth/sso/attendance` to generate a token and redirect ushers.
  - Built the `sso.php` bridge script in the legacy PHP codebase to consume the token and start the corresponding `ATTENDANCE_SESSION`.
  - Updated all menu items, drop links, and dashboard action buttons to route through the SSO bridge.
### Fixed
- **Deep Linking for Prayer Notifications**:
  - Changed `PRAYER` post notification targets to deep link directly to `/prayer?highlight=[id]`.
  - Added a custom scrolling and glowing highlight pulsation animation on the targeted prayer card.
- **Mobile Responsive Enhancements**:
  - Prevented "Pray Now" action buttons from wrapping onto multiple lines on small screen widths.
  - Fixed hero carousel quiz titles from truncating by splitting the title and date and displaying them cleanly on separate lines.

## [v2.22.31] — 2026-06-09
### Added
- **Weekly Quiz Reward Announcement System**:
  - Implemented the pastor/admin interface in `app/(app)/quiz/admin/page.tsx` for announcing weekly rewards (e.g. statement t-shirts) linked to the active published quiz.
  - Added file upload component with visual image preview resolving to `/uploads/rewards/` using the Sharp-to-WebP backend processing pipeline.
  - Modified the Member Portal (`app/(app)/quiz/page.tsx`) to show "This Week's Prizes" dynamically and display custom unlocked reward details, titles, descriptions, and uploaded images for completed weeks.
  - Modified `/api/quiz/admin/list` endpoint to include `rewardItems` in the response, rendering announced rewards list under each quiz in the admin table.

## [v2.22.30] — 2026-06-09
### Added
- **Sermon Quiz Late Publication Auto-Backfill**:
  - Automatically backfills daily challenge feed posts (`QUIZ_DAILY`) and member notifications when a quiz week is published late (e.g., on a Tuesday or Wednesday).
  - Backfills all elapsed days from Day 2 (Tuesday) up to the current Manila quiz-relative weekday, while keeping future days locked.
  - Linked the Day 1 (Monday) question's `feedPostId` directly to the main `QUIZ_ANNOUNCEMENT` feed post.
  - Updated the day access check in `/api/quiz/question` and `/api/quiz/submit` to use Manila timezone quiz-relative weekday calculation and check for quiz week expiration, preventing early locking/unlocking discrepancies.

## [v2.22.29] — 2026-06-09
### Added
- **Prayer Request Integration & Deep Linking**:
  - Automatically create a matching database `PrayerRequest` record when submitting a post of type `PRAYER` via the feed creation page.
  - Added a distinct, rounded "🙏 Pray Now" CTA button on the feed `PostCard` for prayer posts, styled in light purple (`#f5f3ff`) to match the prayer wall design guidelines.
  - Clicking "Pray Now" deep-links the user directly to the Prayer Wall (`/prayer?pray=[prayerRequestId]`), which automatically fires the prayer commit form dialog.
  - Added a `GET` endpoint for individual prayer requests (`/api/prayer/[id]`) to dynamically fetch details if a deep-linked prayer request is not present on the first page.
  - Cascaded deletion between prayer posts on the community feed and prayer requests on the wall so deleting either deletes both.

## [v2.22.28] — 2026-06-09
### Fixed
- **AI Rewriter Quote Removal**: Added robust backend and frontend quote stripping filters to remove any surrounding double quotes, single quotes, or curly quote marks from the improved response. Appended formatting instructions to the editor system prompt to explicitly prevent wrapping responses in quotation marks, ensuring clean output across thoughts, testimonies, and prayer requests.

## [v2.22.27] — 2026-06-09
### Changed
- **Admin Dashboard Mobile Responsiveness**: Completed site-wide responsive enhancements across all remaining admin views. Integrated card switcher structures for data tables (StewardShop, Love Gift claims, SMS Logs, User Roles) and flex wrap layouts (Events, Testimonies, Ministries, Send SMS, Birthdays, settings) to ensure optimal usability on mobile displays (< 768px).

## [v2.22.26] — 2026-06-09
### Changed
- **Credentials Sharing Template Wording**: Updated the copied credentials share message template to clearly notify the user that their password was successfully reset, provide the temporary login credentials, and encourage them to change their temporary password and complete their profile details.
- **Admin Sidebar Auto-Collapse**: Added a responsive window-resize listener hook to the Admin Sidebar component (`AdminSidebar.tsx`) to automatically collapse the navigation sidebar to its compact, icon-only layout on mobile displays (viewport width < 768px).

## [v2.22.25] — 2026-06-09
### Added
- **Username Column**: Added a "Username" column in the Admin Members table directory, rendering user usernames in clean code-style badges.
- **Admin Password Reset**: Implemented a "Reset Pass" action under the Actions column allowing authorized ushers/moderators/admins to trigger secure password resets. The generated temporary credentials follow the format `Grace` + 5 random digits (e.g. `Grace12345`) and automatically generate usernames for members lacking one.
- **Temporary Credentials Sharing Modal**: Designed a glassmorphism credentials details dialog featuring single-click clipboard copy with animated success feedback.
- **Mobile Responsive Card Views**:
  - Refactored the Admin Members management view to switch dynamically to a self-contained card stack layout on mobile devices (`max-width: 767px`), packing status/role badges, join date, contact parameters, ministries, username, and all action buttons in a neat, phone-friendly block.
  - Added responsive CSS wrappers to the Pending Registrations review page (`/admin/review`), preventing action buttons from overflowing or squishing on narrower mobile displays.

## [v2.22.24] — 2026-06-09
### Fixed
- **Birthday Cron Job**: Registered the daily birthday auto-announcer script (`scripts/birthday-cron.mjs`) in the server's crontab to run daily at 11:00 PM UTC (7:00 AM Manila Time), resolving the issue where daily birthday greeting posts were not being published to the community feed.

## [v2.22.23] — 2026-06-09
### Fixed
- **Mobile Safe Area Header Notch Overlap**: Added `paddingTop: "calc(1rem + env(safe-area-inset-top, 0px))"` to the `/grace-blog/[id]` details page header style to prevent status bar cutoffs and ensure the back button is fully clickable.

## [v2.22.22] — 2026-06-09
### Changed
- **Thoughts Notification Rename**: Renamed the notification category label from "a reflection" to "a thought" for standard text posts, aligning with the "Thoughts" tab name.
- **Smart Deep Link Redirections**: Configured active post notifications to include a dynamic query parameter link (`/feed?post=ID`), which automatically scrolls the post into view and opens the comments drawer on click.

## [v2.22.21] — 2026-06-09
### Changed
- **Redirect Submit Prayer Request**: Changed the "+ Submit Prayer Request" button on the Prayer Wall (`/prayer`) to redirect to the new unified compose page (`/feed/create?tab=prayer`).
- **Remove Old Prayer Input**: Deleted the redundant old composer page at `app/(app)/prayer/new/page.tsx`.
- **Refine Testimony Tab Instructions**: Simplified the instruction text card under the Testimony composer tab to: "Share what God has done in your life! Feel free to write in Cebuano, Taglish, or English in your own words."
- **Hide Thoughts Reflection Tag**: Removed the "Reflection" tag label from rendering above normal text thoughts posts (`TEXT` type) in the community feed (`PostCard.tsx`).

## [v2.22.20] — 2026-06-09
### Added
- **My Prayer Requests View**: Created a private personal prayer requests tab (`/prayer?mine=true`) accessible via the Avatar dropdown menu. Enabled inline text editing and request deletion (using custom `ConfirmModal`). Added status toggle to mark personal requests as active or answered.
- **Avoid Bottom Dock Obscurity**: Implemented the global body-class rule `body.hgf-modal-open .hgf-bottom-dock { display: none !important; }` to hide the bottom navigation dock when any modal (`PrayCommitModal` or `ConfirmModal`) is open, preventing navigation controls from overlapping on mobile screens.

### Changed
- **Pray Hero Button Redirect**: Redirected the "🙏 Pray" spotlight action button inside the home `HeroCarousel` directly to the `/prayer` wall page.

## [v2.22.19] — 2026-06-09
### Changed
- **Ask for Prayer Shortcut**: Renamed the "Pray" shortcut to "Ask for Prayer" on the feed page and public landing page, and moved it right next to "Events".
- **Prayer Wall Dock Navigation**: Renamed the bottom navigation dock label from "Prayer" to "Prayer Wall".

## [v2.22.18] — 2026-06-09
### Added
- **Multiple Photos in Prayer Requests**: Enabled up to 21 photo attachments for Prayer Requests (aligning with the Testimony tab). Attached photos are uploaded to the post uploads endpoint (`/api/posts/upload`), persisted via the new `PostPhoto` relation schema, and rendered in a clean horizontal scroll list on their card inside the community feed.
- **Admin Testimonies Read Status Toggle**: Added a `readByAnnouncer` Boolean field to the database schema. Rendered a `Mark Read` (green) / `Read` (disabled grey) status button next to "Present" in `/admin/testimonies` dashboard panel, enabling ushers and admins to update and persist whether a testimony was read during the Sunday service.
- **Automated Testimony Translation & Categorization**: Removed manual "Process with AI" button on the client. Testimonies are now automatically parsed, translated, categorized, and tagged in the background on the backend `/api/testimonies` POST handler using Straico (gpt-4o-mini).

### Changed
- **Testimony Editor Refinement**: Renamed "Your Story (Bisaya / English)" to "Your Testimony" on the community feed create page. Enabled the standard "Make it better with AI" options (Cebuano/Taglish/English) to assist in editing styling before posting.
- **Registrations Module Naming Update**: Renamed the registrations sidebar link in the Admin Dashboard from "Registrations" to "Review" to serve as a shorter name for "Review New Registration", located next to the "Members" menu.
- **PWA Bottom Dock Layout Adjustments**: Corrected mobile notch space overlaps in `BottomDock.tsx` by setting the height to `calc(64px + env(safe-area-inset-bottom))`, removing the active page absolute dot indicator, and centering all navigation links.

## [v2.22.17] — 2026-06-09
### Added
- **Usher Admin Permissions**: Expanded the `usher` role permissions to allow access to exactly 7 allowed admin console modules: Members, Registrations (Review), Events, Testimonies, Ministries, StewardShop, and Birthdays.
- **Registrations Module Naming & Placement**: Renamed the "Review" admin page title to "Review New Registration" and modified the admin sidebar navigation to label it "Registrations", repositioning it right next to "Members".
- **Admin Access Control & API Safeguards**: Added server-side role validation checking to block ushers from `/admin/send-sms`, `/admin/sms`, `/admin/church-settings`, and `/admin/users`, while updating API routes (`/api/events/[id]`, `/api/ministries/[id]`, `/api/admin/stewardshop/listings`, `/api/admin/love-gifts`, `/api/members`) to authorize ushers for their permitted actions.

## [v2.22.16] — 2026-06-09
### Added
- **StewardShop L.O.V.E. Acronym Details Card**: Inserted a premium L.O.V.E. definition card explaining Livelihood, Opportunity, Value, and Empowerment on the "Share & Bless" page.
- **Birthday Celebrants Orbit Confetti & Emoji Background**: Integrated CSS falling confetti and floating birthday emojis animating dynamically inside the Orbit circle component (`BirthdayCircle`).
- **Birthday Celebrants Show-More Limiter**: Implemented a responsive collapsable view on the monthly celebrants feed card list. Limits initial display to 7, applying a smooth white/grey gradient overlay down to 10 items, complete with clean "View More" and "Show Less" toggle controls.
- **Chronological Birthday Sorting**: Modified feed parsing (`PostCard.tsx`) and cron triggers to sort the monthly celebrants list chronologically by birthDay (from day 1 to last of birthdays) instead of sorting by member database ID.

### Fixed
- **Quiz Hub Mobile Space Gap**: Resolved the layout bug causing a large white space above the cover photo and incorrect back button displacement on `/quiz/hub` on mobile devices.

## [v2.22.15] — 2026-06-08
### Added
- **Testimonies Submission Consolidation**: Consolidated the dedicated `/testimonies/create` page into the main community write page (`/feed/create?tab=testimony`). Changed the original route `/testimonies/create` to perform a server-side redirect to the unified feed compose tab.
- **Multiple Photo Testimony Uploads**: Added the optional multiple photo upload grid to the Testimony tab on the write/create page. It supports up to a maximum limit of 21 photos, with automatic selection bounds and file slicing.
- **Dedicated Testimony AI Processor**: Integrated the original Bisaya/English translation and tag analysis AI helper to the Testimony tab.

## [v2.22.14] — 2026-06-08
### Added
- **AI Account Recovery Chatbot (`/login/ai-help`)**: Re-engineered the account recovery page from a static wizard form into an interactive conversational chatbot (Grace AI Helper). Integrated simulated typing indicators, chat bubble history, context-aware input elements, multiple account selection cards, and OTP verification directly inline.
- **Forgot Password Link Centering**: Center-aligned the "Forgot password? Ask AI for help..." recovery link on the login page (`app/(public)/login/page.tsx`) to ensure wrapped lines center correctly.

## [v2.22.13] — 2026-06-08
### Added
- **StewardShop Private/Moderated Dashboard Indicators (s4)**: Added visual `PRIVATE` status badges and warning boxes showing the exact moderation reason on the seller's "My Listings" dashboard (`/stewardshop/my-listings`), ensuring users can easily identify flagged/private listings and take action.
- **StewardShop Moderation Notifications (s1-s2)**: Integrated database notification dispatching when a listing is moderated (flagged private or restored to public) or a seller's verification badge status is toggled, sending alert messages directly to the member's notification bell.
- **Event Creation Broadcast Notifications (s3)**: Added event broadcast logic to the event creation API endpoint (`/api/events`), sending a system-wide notification to all active church members' bells when a new official event is scheduled.

## [v2.22.12] — 2026-06-08
### Added
- **AI Account Recovery (`/login/ai-help`)**: Implemented step-by-step account recovery flow using first name, last name, birthdate, and optional mobile number. Generates high-priority SMS OTP, resets password to `"Godisgood"`, and transactionally merges duplicate accounts (moving posts, likes, comments, group memberships, and other data) without deleting user contributions.
- **StewardShop Admin Moderation**: Created a listing moderation dashboard at `/admin/stewardshop` allowing admins/pastors to flag inappropriate listings, toggle private mode, add custom moderation reason tags, and manage member verification badges directly.
- **Sermon Quiz Date Corrections & Backfill**: Database backfill shifting the weekly sermon quiz dates and system posts from May 31, 2026, to May 17, 2026.

## [v2.22.11] — 2026-06-08
### Changed
- **Landing Page Features (s1-s3)**: Aligned the "What's in the App" list items (icons, labels, and order) on the public landing page (`app/page.tsx`) with the updated `/feed` shortcuts. Added `StewardShop` with the handshake (`🤝`) icon and ordered sections correctly.
- **Birthday Control Button Label (s5)**: Renamed the manual trigger buttons in the Birthday Control Board (`BirthdayAdminClient.tsx`) from "Post Demo" to "Post to Feed" to make it clearer for administrators publishing greetings.

## [v2.22.10] — 2026-06-08
### Added
- **Official Church Page (/church)**: Created a Facebook Business-style organization hub for "House of Grace Fellowship" under `/church` featuring three tabs:
  - Wall: Displays official church events and daily/monthly birthday system posts (fetched via `?church=true` filter).
  - Birthdays: Embeds the monthly birthday orbit circle selector and member listings.
  - Events: Lists upcoming events and past events with search/type filters and pagination.

### Changed
- **Unified Redirects to Church Page**: Modified feed item click routing for `EVENT` posts, monthly birthdays, and daily birthdays to link to `/church` instead of `/birthdays` or member profile pages.

### Fixed
- **Event Post Deletion**: Adjusted delete permissions on `PostCard.tsx` to allow creators, admins, and moderators to delete `EVENT` posts in the community feed.

## [v2.22.9] — 2026-06-08
### Fixed
- **Prayer Placeholder (s1)**: Removed the verbose placeholder example ("E.g. Please pray...") from the textareas in both the main Composer feed (`app/(app)/feed/create/page.tsx`) and the dedicated Prayer Request page (`app/(app)/prayer/new/page.tsx`) to simplify and clean the interface.

## [v2.22.8] — 2026-06-08
### Changed
- **Birthday Circle Center Photo & Bottom Name Banner**: Redesigned the birthday orbit carousel (`BirthdayCircle.tsx`) to show the hovered/tapped celebrant's profile or cover photo framed in the center circle instead of their name, and added a clean name banner capsule below the carousel circles for the active profile name. Height adjusted from 220px to 240px for proper alignment.

## [v2.22.7] — 2026-06-08
### Added
- **Birthdate on Daily Birthday Posts (s1)**: Configured the sub-header metadata for daily birthday posts to show the celebrant's birthdate next to "Happy Birthday" accompanied by a birthday cake emoji (e.g. `· 🎂 June 30`). Deployed backward-compatible fallback parsing the post creation date for older legacy posts.

### Changed
- **StewardShop Branding and Icons (s2)**: Replaced the outdated "Market" label and `🛍️` icon on the Feed page shortcuts list with "StewardShop" and the handshake `🤝` icon to align with the app's bottom navigation bar theme. Renamed "Marketplace" to "StewardShop" with `🤝` icon on public navigation links and the user dashboard page.
- **Shortcuts Layout Order (s3)**: Reordered the scrollable shortcuts bar on the Feed page to place `Events`, `StewardShop`, `Directory`, and `Pray` next to `Write` in that exact sequence, keeping less-frequent shortcuts (`Grace Blog`, `Devo`, and `AI Helper`) at the end.

## [v2.22.6] — 2026-06-08
### Fixed
- **Post Deletion Handler**: Created the backend API endpoint `app/api/posts/[id]/route.ts` to process `DELETE` requests for posts, fixing the issue where clicking "Delete Post" on feed items failed to delete them.

### Changed
- **Demo Cooldown Removal**: Removed the 24-hour duplicate prevention filter from the admin demo trigger API (`/api/admin/birthdays/demo`), allowing immediate re-posting of individual/monthly celebrant greeting announcements for debugging, while keeping success notifications active.

## [v2.22.5] — 2026-06-08
### Added
- **Dedicated Public Birthdays Directory**: Created a public `/birthdays` page showing the animated rotating centerpiece and a structured monthly celebrants list.
- **Clickable Feed Grid & Mini Avatars**: Redesigned the monthly birthday post celebrants grid so each member is clickable (navigating to their profile wall), and displays their customized mini avatar (with coverPhoto fallback) and birth date.
- **Double Posting Prevention**: Implemented a 24-hour database cooldown check for both monthly and daily birthday demo posts to prevent accidental spamming from the control board.

### Changed
- **System Post Attribution**: Added birthday post types to `SYSTEM_POST_TYPES` to prevent them from showing up on the admin's personal profile wall.
- **System Redirect**: Configured system post headers ("House of Grace Fellowship") to redirect clicks to `/birthdays` instead of the administrator's personal profile.
- **Warm Greeting Wordings**: Updated birthday greeting templates to remove the clunky "brother/sister in Christ" phrasing, replacing it with a warmer "our dear [Name]" format.

## [v2.22.4] — 2026-06-08
### Added
- **Premium Monthly Celebrants Feed Layout**: Redesigned the monthly feed post to display a warm celebration caption, an HGF monthly encouragement verse, the rotating CSS-animated orbit circle, a structured list grid of celebrants displaying their names and specific birth dates, and a signature sign-off.
- **Image Fallback Strategy**: Configured the birthday layout to fall back to `coverPhoto` if a member has no `profilePicture` set, resolving the placeholder issue for members with missing profile photos.

## [v2.22.3] — 2026-06-08
### Added
- **Birthday Preview Dashboard**: Created `/admin/birthdays` page for admins, moderators, and ushers to preview upcoming daily and monthly birthday posts in advance.
- **Usher Access Control**: Restricted `usher` role users in `/admin` to only access the Birthdays preview page (automatically hiding other tabs and redirecting from the dashboard index).
- **Manual Demo Post Actions**: Added "Post Monthly Celebrants Now" and "Post Daily Greeting Now (Demo)" triggers, integrated with `/api/admin/birthdays/demo` to publish live birthday posts to the feed immediately.

## [v2.22.2] — 2026-06-08
### Added
- **Automated Birthday System**: Implemented automated monthly birthday circle announcements featuring rotating animated profile pictures, and daily personalized birthday greeting feed posts with Encouraging Scripture cards and warm greetings.
- **Birthday Check API & Cron**: Added `/api/birthdays/check` endpoint and daily schedule cron runner script (`scripts/birthday-cron.mjs`) executing at 7:00 AM Manila Time.

### Changed
- **Quiz Hub Header UI Layout**: Refactored Quiz Hub header (`app/(app)/quiz/hub/page.tsx`) to move title, subtitle, and brain logo avatar out of the cover banner onto a clean white background with the logo overlapping the bottom of the cover banner.

## [v2.22.1] — 2026-06-08
### Added
- **Quiz Cover Banner**: Added a high-quality photographic cover photo showing church members engaging with the mobile quiz app together, replacing the solid gradient header on the Quiz Hub page.

### Changed
- **Completed Day Modal UX**: Upgraded daily quiz completion popups to a premium layout, replacing raw text strings with styled React elements showing color-coded score status and AI feedback blocks.
- **Friendly Empty States & Error Modals**: Replaced generic robotic "Quiz is not active" error alert popups with encouraging, detailed instructions pointing users to the Quiz Hub.

### Fixed
- **Past Quizzes Score & Tier Display**: Fixed an issue where the past quizzes list on the Quiz Hub showed missing tiers ("Tier: ") and 0/7 scores for users without explicit QuizReward records. The backend history API now dynamically calculates scores and tiers based on correct submissions.
- **Info Alert Modal Buttons**: Removed the redundant and confusing "Cancel" button from informative dialogs on the quiz portal.

## [v2.22.0] — 2026-06-08
### Added
- **Quiz Auto-Archival System**: Added automatic lifecycle management for Quiz for Christ. Quizzes now transition from `published` to `completed` automatically when their week ends (Sunday 23:59:59 Manila time). The cron script (`quiz-cron.mjs`) calls a new `/api/quiz/auto-complete` endpoint before each daily post trigger.
- **Expired Week UI State**: When a quiz week has ended, the quiz page shows a "COMPLETED WEEK" badge (muted gray), an informational banner explaining the week is over, and "Missed" labels on unplayed days.
### Fixed
- **Day Access Regression Bug**: Fixed a critical bug where quiz day statuses used the current weekday (`getDayNumber()`) instead of calculating the day relative to the quiz's actual sermon date. This caused all days 2–7 to re-lock on the Monday after the quiz week ended, preventing any catch-up. The new `getQuizDayForDate()` utility calculates the correct day number based on elapsed days since the sermon date.
- **Quiz Stays Active Indefinitely**: Quizzes no longer show "ACTIVE QUIZ WEEK" after their week has ended. The status API now includes `isExpired` and `quizWeekStatus` flags for the client.
### Changed
- **Bell Icon Style**: Replaced the 3D gold bell emoji in the notification header with a flat-white SVG bell icon to match the unified header styling.
- **Stale Quiz Archived**: Manually transitioned the May 31, 2026 quiz ("Planted, Rooted, and Multiply") from `published` to `completed` in the production database since its week ended on June 7.

## [v2.21.7] — 2026-06-06
### Added
- **Styled Text Post Backgrounds (s2)**: Added Facebook-style styled text post backgrounds (Teal, Red, Mountain, Ocean). Users can toggle background themes in the post composer to center their text and display it using large, bold white typography.
- **Composer Emoji Picker (s2)**: Added an inline emoji panel to the composer allowing quick insertion of popular church/general emojis at the cursor position.
- **Scripture Sub-type Selectors (s2)**: Added category pills (Devotional, Bible Verse, Reflection) under the Thoughts tab that dynamically reveal scripture reference and verse text inputs.
### Changed
- **Streamlined Composer Navigation (s2)**: Consolidated the top post type selectors into three main tabs: Thoughts, Testimony, and Prayer.
### Fixed
- **Dropdown Menu Clipping (s1)**: Changed the main PostCard container's overflow from `hidden` to `visible` so absolute options dropdowns overlay outside the card borders on short posts.
- **Link Scraper Preview Retention (s3)**: Configured the composer's URL parser to retain the fetched link preview when the raw URL is manually deleted from the text editor. Previews are dismissed only when explicitly closed or when the text area is fully cleared.

## [v2.21.6] — 2026-06-06
### Fixed
- **Daily Quiz Cron Job Configuration**:
  - Fixed environment loading inside the standalone `quiz-cron.mjs` script by adding a fallback to `.env.production` in production.
  - Added the missing `CRON_SECRET` variable to production environment variables to enable successful authentication against the secure `/api/quiz/daily-post` endpoint.
  - Scheduled the cron task on the UTC server to run at `0 23 * * 1-6` to align with 7:00 AM Manila Time (Tue-Sun), ensuring Sunday's final quiz also gets posted automatically.

## [v2.21.5] — 2026-06-06
### Fixed
- **Profile Wall Loading Crash**: Fixed a database query crash on member profile walls where an invalid post type `QUIZ_WEEK` (which does not exist in the Prisma `PostType` enum) was included in the `notIn` filter. This validation error was causing the `/api/posts` endpoint to return a 500 error, resulting in the page showing "You haven't posted anything yet." for all users. Defining `SYSTEM_POST_TYPES` type-safely as `PostType[]` ensures only valid enums (`QUIZ_DAILY`, `QUIZ_ANNOUNCEMENT`, `EVENT`) are filtered, restoring the display of users' original posts (reflections, testimonies, etc.).

## [v2.21.4] — 2026-06-06
### Fixed
- **Profile Wall Showing System Posts**: Quiz For Christ posts (`QUIZ_DAILY`, `QUIZ_ANNOUNCEMENT`, `QUIZ_WEEK`) and Event posts were appearing on the quiz creator/publisher's personal profile wall because the `authorId` was set to the admin who published them. Added a `notIn` filter to exclude system/community post types from profile wall queries so only personal content (reflections, devotionals, testimonies, etc.) appears on member walls.

## [v2.21.3] — 2026-06-06
### Added
- **AI Assistant Message Timestamp Footnotes**: Added sent/replied timestamp footnotes directly below each message bubble in the AI Chat interface.
- **Enhanced History Button UI**: Upgraded the header clock icon to a premium glassmorphic button with a custom vector SVG icon and a clear "History" label.
- **Empty History State Guidance**: Added informative text within the empty history drawer explaining that active conversation turns are kept for 24 hours on the main screen before rolling over to the past History list.

## [v2.21.2] — 2026-06-06
### Fixed
- **Database Table Creation (`ai_usage`)**: Created the missing `ai_usage` table in the production MySQL database to store daily assistant query usage.
- **BigInt Casting Mismatches**: Wrapped raw MySQL query counts in `Number(...)` on both server routes to prevent BigInt arithmetic exceptions, resolving the `TypeError` crashes that forced both endpoints to fail and return fallbacks.

## [v2.21.1] — 2026-06-06
### Added
- **AI Rewrite Language Selector (s1)**: Implemented an interactive inline choice selector when clicking "Make it better with AI" inside the Testimony post composer. Users can choose to rewrite/polish their testimony in Bisaya, Taglish, or English.
- **AI Assistant Fetch Caching Fix (s2)**: Added dynamic server configuration (`force-dynamic`) and disabled browser/client-side query caching (`cache: "no-store"`) on the `usage-status` and `history` API routes. This resolves a bug where the browser cached initial empty states and failed to reload active conversations.

## [v2.21.0] — 2026-06-06
### Changed
- **Grace Notes to Grace Blog Rebranding**: Renamed "Grace Notes" / "Grace Note" to "Grace Blog" / "Blog Post" across all client pages, settings menus, and editor composers to make the feature's purpose clearer.
- **Grace Notes URL Renaming**: Updated public directory path to `/grace-blog` and detailed reader route to `/grace-blog/[id]`.
- **Dashboard Header Wording Update**: Redesigned the member blog dashboard description to state: "Your private reflection diary and public faith blog — sharing your personal walk of faith with the community." to clearly emphasize the personal blog utility.

## [v2.20.1] — 2026-06-06
### Fixed
- **AI Assistant Quota Reset**: Fixed the daily limit calculations to use the Manila timezone (`Asia/Manila` offset) instead of standard UTC. This prevents limits from resetting prematurely or resetting upon browser refreshes due to timezone date boundary mismatch.
- **Chat Conversation Persistence**: Configured page-load initialization to fetch and load the active conversation from the last 24 hours from the database automatically. This prevents active chat bubbles from resetting on refresh.
- **Chat History Archiving**: Restricted the sidebar history panel list to only return conversations older than 24 hours (archived logs), keeping the active conversation displayed on-screen.

## [v2.20.0] — 2026-06-05
### Added
- **Grace Notes Blog & Rich Text Editor**: Added a WordPress-style contentEditable WYSIWYG editor for writing Grace Notes, supporting formatting styles, links, image URLs, and raw HTML toggle.
- **Grace Notes Public Feeds & SEO Reader**: Built a public directory at `/grace-notes` and article reader at `/grace-notes/[id]` with server-side OpenGraph tags for search engines, supporting private, member-only, and public options.
- **Testimony Composer & AI Rewrite Assistant**: Implemented `✨ Make it better with AI` rewrite helper in the testimony tab to polish Cebuano/Bisaya/Taglish stories without losing the author's native dialect.
- **PWA Auto-Metadata Fetching & Embed Player**: Added link preview parser that fetches OpenGraph headers dynamically. Secure iframe players keep users inside the PWA when playing YouTube, Facebook, and Instagram links.
- **PWA Video Fullscreen Rotation**: Added custom pseudo-fullscreen fallback with 90-degree CSS rotations on mobile portrait viewports to fix iOS maximize bugs.
### Changed
- **Praise Option Renaming**: Renamed "Praise Report" to "Testimony" across all composer tabs, feed tags, notifications, and menus.
- **Modal Dialog Standardization**: Replaced native window `confirm` and `alert` dialogs with stylized `ConfirmModal` overlays to follow app safety guidelines.

## [v2.19.0] — 2026-06-05
### Added
- **Dynamic AI Church Knowledge Settings (s3)**: Added a settings panel at `/admin/church-settings` restricted to admin/moderator roles where leaders can modify basic church info (name, address, service times, prayer schedules, cell groups, volunteering, etc.).
- **Real-time AI Settings Gating (s3)**: Configured `app/api/ai/chat/route.ts` to fetch custom church configurations and upcoming event schedules directly from the MySQL database in real-time.
### Changed
- **Bottom Dock FAB Link & Icon (s1)**: Changed the center dock FAB button from "+Devo" (which pointed to `/devo/new` with `✝️` icon) to "Write" (pointing to `/feed/create` with the writing hand `✍️` icon).
- **AI Helper Icon Swap (s2)**: Replaced the AI Helper / AI Assistant icon from `✝️` (cross) to `💡` (lightbulb) globally across shortcuts, chat headers, suggestion chips, message avatars, and landing page highlights.
- **Shortcut Reordering (s4)**: Reordered the horizontal shortcuts list on the dashboard to place Events, Directory, and Market immediately next to Write.

## [v2.18.3] — 2026-06-05
### Fixed
- **Timezone Offset Bug**: Fixed `getDayNumber()` inside `lib/quiz-helpers.ts` to use `d.toLocaleDateString` for Philippine timezone offset calculations, avoiding fragile string-parsing in different system/node server locales.
- **Active Week "Past Quiz" Lockout**: Updated the status API `/api/quiz/status` to return `isActiveQuiz: boolean`. The client side now checks this flag instead of checking for a search param `quizId`, preventing active week quizzes from showing the locked lockout warning.
- **PWA Header Notch Overlap**: Padded the absolute back button in `app/(app)/quiz/hub/page.tsx` with `env(safe-area-inset-top)` to resolve status bar cutoffs.
### Added
- **Feed Infinite Scroll Auto-Loading**: Replaced the manual "Load More" pagination button with an automated `IntersectionObserver` trigger div at the bottom of the feed page. It fetches the next page automatically when scrolled to, displaying a custom spinner.

## [v2.18.2] — 2026-06-05
### Fixed
- **HeroCarousel Arrow Placement & Mobile Hiding**: Fixed inline style override so navigation arrows are properly hidden on mobile screen widths (where swipe works), resolving text overlapping issues and grouping buttons together.

## [v2.18.1] — 2026-06-05
### Changed
- **HeroCarousel Laptop Navigation**: Added glassmorphic left/right navigation arrow buttons (`‹` / `›`) to the dashboard header carousel, visible on desktop/laptop hover and hidden on mobile touch devices where touch gestures remain active.

## [v2.18.0] — 2026-06-05
### Added
- **In-Place Feed Gameplay**: Embeds `CleanYoutubePlayer` directly in `QUIZ_ANNOUNCEMENT` posts on the community feed instead of static thumbnails. Tapping "Start This Week's Quiz" or "Play Today's Challenge" on feed cards now opens the quiz player overlay directly in-place without page redirection.
- **HTML5 Fullscreen Toggle**: Added native fullscreen enter/exit controls (`⛶` / `🗗`) to the customized youtube player, expanding the study video to fill the screen while keeping custom controls functional.
- **Past Quizzes Hub**: Populated the "Past Quizzes" tab on the Quiz Hub page with clickable past weeks, routing users to `/quiz?quizId=ID` to view historical performance stats.
- **Friendly Progress Badges**: Replaced raw numeric `1/1` and `0/1` challenge checklist scores with positive styled status badges: `🏆 +1 Point` for correct answers and `💡 Learned` for completed incorrect ones.

## [v2.17.1] — 2026-06-05
### Added
- **Visual AI Progress Bar**: Added a simulated loading progress bar and dynamic stage footnotes to the Admin generation panel so admins see exactly what the AI pipeline is doing (formatting, translation, formatting quiz items, structuring explanations).
- **Deep-Linked Feed Challenges**: Added clickable "Play Today's Challenge" CTA buttons on daily quiz feed posts which route directly to the quiz portal and auto-open the corresponding day's challenge.
- **Admin Feed Post Backfill**: Created an admin backfill button and a secure `/api/quiz/admin/backfill` API route to post any past missing daily challenge posts to the community feed.
### Changed
- **Terminology Migration**: Migrated all quiz-related references to "Wallet" to "Points" (e.g. "Weekly Progress & Points") to align with non-monetary spiritual gamification.
### Fixed
- **Player Audio Toggle**: Fixed a casing typo in `CleanYoutubePlayer` mute audio controls where `player.unmute()` failed due to incorrect capitalization. It now correctly calls `unMute()`.

## [v2.17.0] — 2026-06-05
### Added
- **Database-Enforced Sunday Gating**: Updated the `SermonQuiz` schema to make `eventId` required and non-nullable, enforcing that every sermon quiz is strictly associated with a physical Sunday Service event.
- **Auto-linking Validation**: Replaced the manual Sermon Date picker on the Admin creation dashboard with auto-fetching of the most recent physical Sunday Service event. Added strict validations preventing quiz saving or publishing if no Sunday Service event is found.

## [v2.16.1] — 2026-06-04
### Fixed
- **Empty Sermon Date Guidance**: Fixed the Sunday Service gating status box showing a red database warning immediately upon opening the page before the admin has selected a sermon date. It now displays neutral guiding placeholder text.

## [v2.16.0] — 2026-06-04
### Added
- **7-Day Drip Schedule (Monday to Sunday)**: Upgraded the weekly sermon quiz from a 5-day cycle to a full 7-day cycle. Day 1 (Monday) starts immediately on publishing, and Days 2-7 (Tuesday to Sunday) post automatically at 7:00 AM Manila time via cron.
- **Physical Sunday Service Attendance Gating**: Integrated the quiz with the church's unified database. Quizzes now query and automatically link the most recent past Sunday Service event. Members must have an active attendance record for that physical service to join the quiz; otherwise, they are shown a warm, welcoming invitation to gather in person.
- **Locked Embed Player**: Created a custom `CleanYoutubePlayer` using the YouTube Iframe Player API. By disabling pointer events on the iframe and layering a custom play/pause/replay and seek control overlay, we prevent users from clicking outgoing YouTube/external links, keeping them 100% inside the app.
- **Admin Panel Event Link**: Displays the automatically matched physical Sunday Service event for the quiz week and re-added the optional YouTube video URL input.

## [v2.15.0] — 2026-06-04
### Added
- **Two-Phase "Smart Model Switching" Pipeline**: Implemented a systematic cost-saving algorithm for sermon quiz generation.
  - **Phase 1 (Formatting & Translation)**: Uses a low-cost model (`openai/gpt-4o-mini`) to clean up conversational filler words, translate Tagalog/Bisaya segments (~30% of preaching) to English, and produce a structured summary while strictly preserving pastor-specific illustrations, scriptures, names, and key terms.
  - **Phase 2 (Structured Quiz Generation)**: Sends the compact summary from Phase 1 to a smarter model (`openai/gpt-4o` or fallback) to build the final progressive 5-day quiz JSON, reducing overall token usage and API costs by 70–80%.
### Changed
- **Admin Form Simplification**: Removed the YouTube URL scraper box from the creation panel (due to persistent server-side bot-captcha blocking) and made the **Sermon Notes / Script / Transcript** text area the single required input field.
- **Removed Character Limits**: Removed the local transcript character limits so that users can paste full-length transcripts without truncation.

## [v2.14.1] — 2026-06-04
### Changed
- **Quiz for Christ Admin Improvements**: Removed the manual "Quiz Title" input field from the initial generation form. The title is now automatically generated by the AI from the sermon transcripts, and can be previewed/edited in the "Preview & Edit" section before saving or publishing.
- **System Version Pill**: Prepended the header version badge with "BETA" to display "BETA v2.14.1".
- **Modal Dialogs**: Replaced native browser `alert()` dialogs in the quiz admin panel with a custom inline `AlertModal` component to guarantee compatibility across mobile and PWA installations.

## [v2.14.0] — 2026-06-04
### Added
- **Quiz for Christ Gamification**: Added a weekly sermon-based drip quiz system integrated with the community feed.
  - **Admin Dashboard** (`app/(app)/quiz/admin/page.tsx`): AI-powered sermon quiz generator supporting YouTube transcript fetches and manual note fallbacks. Inline previewing, editing, saving draft, and publishing.
  - **Member Portal** (`app/(app)/quiz/page.tsx`): Interactive 5-day drip challenge (Tue–Sat) featuring: Balloon Pop (Multiple Choice), Fill the Blanks, In Your Own Words (AI-graded Essay), Verse Builder (Draggable scripture ordering), and Defend Your Faith (T/F + Explain).
  - **Brand Hub & Leaderboard** (`app/(app)/quiz/hub/page.tsx`): Brand landing page showcasing weekly and all-time standings along with past sermon quiz archives.
  - **Community Feed Integration** (`components/feed/PostCard.tsx`): Render quiz announcements and daily drip quizzes with custom "HGF Quiz For Christ" brand identities and quick-play CTA buttons.
  - **Spotlight Banner** (`components/feed/HeroCarousel.tsx`): Live quiz progress slide displayed in the dashboard header carousel.
  - **Server Cron Script** (`scripts/quiz-cron.mjs`): Standalone, zero-dependency node script to trigger daily quiz posts automatically.

## [v2.13.0] — 2026-05-20
### Added
- **TheWordTool — Sticky Toolbar**: File bar and formatting toolbar are now frozen/sticky at the top of the screen (like Excel's freeze panes). They stay visible while scrolling long scripts, so you never have to scroll back up to access tools. Includes iPhone notch safe-area support.
- **TheWordTool — Undo/Redo Buttons**: Added ↩ Undo and ↪ Redo buttons at the start of the toolbar. Works via browser's native undo stack (same as ⌘Z / ⌘⇧Z keyboard shortcuts).

## [v2.12.1] — 2026-05-20
### Fixed
- **TheWordTool — Import ETIMEDOUT**: Rewrote the import API to use Node.js native `https.get` with `family: 4` agent instead of `fetch()`. JustPaste.it has an IPv6 AAAA record that is unreachable from the DigitalOcean droplet — Node.js `fetch()` tries IPv6 first and hangs, while `curl` (which falls back to IPv4) works fine. Also added 15s timeout and redirect-following support.

## [v2.12.0] — 2026-05-20
### Added
- **TheWordTool — Import from JustPaste.it**: New "📥 Import" button in the file bar. Opens a modal where you can paste a JustPaste.it URL (full `justpaste.it/xxxxx` or short `jpst.it/xxxxx`). The tool fetches the content server-side via a new API route (`/api/thewordtool/import`), extracts the article text, and loads it directly into the editor — no copy-paste formatting issues.

### Fixed
- **TheWordTool — Paste formatting**: Rewrote the paste handler to collapse excessive blank lines. When pasting text from Notes, JustPaste.it, or other apps, consecutive newlines are collapsed so the text doesn't have huge gaps between every sentence. Single line breaks between content are preserved, but 3+ blank lines are reduced to a proper paragraph break.

## [v2.11.6] — 2026-05-13
### Fixed
- **TheWordTool — Scroll Centering**: Fixed the ▶▶ Next / double-tap advance scrolling too far, hiding text above the viewport. Replaced viewport-relative `getBoundingClientRect()` math with `offsetTop`-based calculation that correctly centers each paragraph in the visible area. Works reliably in both portrait and landscape orientations on tablets.

## [v2.11.5] — 2026-05-13
### Changed
- **TheWordTool — Tablet UX Enhancements**:
  - ▶▶ Next button is now dramatically larger and prominently styled (18–20px font, green glow, full-width on tablet/phone) so it's easy to press during live delivery
  - Double-tapping anywhere on the prompter screen now advances to the next paragraph (same as pressing ▶▶ Next), with a visual green ripple feedback
  - Auto-enters fullscreen when starting the prompter for distraction-free delivery
  - First-time users see a brief "Double-tap anywhere to go to next" hint that auto-dismisses after 3.5s
  - Mouse double-click also supported for desktop testing

## [v2.11.4] — 2026-05-02
### Fixed
- **Testimony AI Processing**: The `/api/ai/process-testimony` route was incorrectly calling the Google Gemini API (with a non-existent `GEMINI_API_KEY`) instead of using the project's Straico integration. Rewrote to use `api.straico.com/v1/prompt/completion` with `STRAICO_API_KEY` and `STRAICO_MODEL`, matching the pattern from the working caption and chat AI routes. Also added `force-dynamic` export and robust Straico response parsing with 3 fallback extraction paths.

## [v2.11.3] — 2026-04-29
### Fixed
- **TheWordTool**: Added `!important` to font-size, line-height, and background-color CSS declarations for `#prompter-scroll` children (`p`, `span`, `div`, `li`). This forces all text in the prompter view to display at the uniform, large size intended for presentation, overriding any inherited or inline styles from previously pasted rich text.

## [v2.11.2] — 2026-04-29
### Fixed
- **TheWordTool**: Added a paste event listener to the rich text editor to intercept pasted text and format it as plain text. This prevents external formatting (e.g. black text on a black background) from ruining the editor's default dark mode styling.

## [v2.11.1] — 2026-04-24
### Fixed
- Fixed missing "Share Testimony" link in the `UnifiedHeader` dropdown menu.

## [v2.11.0] — 2026-04-24
### Added
- **AI-Powered Testimony & Praise Report Module**
  - New database tables `testimonies` and `testimony_photos`
  - Member frontend at `/testimonies/create` for writing testimonies and uploading multiple optimized photos
  - Smart AI processing (Bisaya-to-English translation and auto-categorization via Gemini 1.5)
  - Admin/Announcer Dashboard at `/admin/testimonies` to filter testimonies by topic
  - Dedicated "Presentation View" optimized for Sunday service TV projection

## [v2.10.9] — 2026-04-03
### Added
- **TheWordTool: OG image & social sharing** — Scripture verse collage OG image (`og-thewordtool.png`) with full Open Graph and Twitter Card meta tags for rich link previews when shared on Messenger, Facebook, Twitter, etc.

## [v2.10.8] — 2026-04-03
### Added
- **TheWordTool: PWA support** — THE WORD can now be installed as a standalone app on tablets and phones via "Add to Home Screen". Includes:
  - PWA manifest (`thewordtool-manifest.json`) with dark theme, HGF icons, standalone display
  - Service worker (`thewordtool-sw.js`) with network-first caching for offline shell access
  - HGF favicon and apple-touch-icon for proper branding in browser tabs and home screen
  - Full Apple iOS PWA support meta tags (status bar, title, web-app-capable)

## [v2.10.7] — 2026-04-03
### Added
- **TheWordTool: Server File Manager** — Full-featured file manager modal with folder-based server storage for cross-device script sync (laptop → tablet). Features:
  - **Smart Save** (`⌘S`) — remembers save destination (local/server) per script title; first save prompts for choice, subsequent saves auto-route
  - **Save To Server** / **Save To Local** — explicit save buttons for manual override
  - **Open** — choice popup: open from local disk or browse server scripts
  - **Folder system** — create, rename, and delete folders on the server
  - **Password-locked folders** — set a password on any folder; only the person with the password can access scripts inside
  - **Server file browser** — dark-themed modal UI with breadcrumb nav, password prompt, and script management
- API routes: `app/api/thewordtool/route.ts` (script CRUD) and `app/api/thewordtool/folders/route.ts` (folder CRUD)
- `data/` directory excluded from deploy rsync (persists across deploys like `public/uploads/`)

## [v2.10.6] — 2026-04-03
### Added
- **Sister app documentation** — Added `§1b. Sister App` section to `.agents/docs/connect-hgf-reference.md` documenting that `app.houseofgrace.ph` (legacy PHP v1) lives on the same DigitalOcean droplet at `/var/www/hgf-legacy`. Also added sister app section to slim rules.
- **TheWordTool** (`public/thewordtool.html`) — Scripture delivery & timing teleprompter tool by Ryan Nantes Paco. Accessible at `connect.houseofgrace.ph/thewordtool.html`. Self-contained single-file HTML app with rich text editor, auto-scrolling prompter, session history, and timing features.

## [v2.10.5] — 2026-03-10
### Changed
- **Replaced all native `confirm()` dialogs with custom `ConfirmModal`** — native browser dialogs disappear instantly on PWA/mobile; new styled modal stays visible until user explicitly responds
  - Admin Events delete, Admin Members delete, Admin Review reject, Send SMS, StewardShop my-listings (remove/reactivate), StewardShop prospects (confirm sale, mark paid)
- Replaced `alert()` error feedback with inline error banners where applicable
### Added
- **`ConfirmModal` shared component** (`components/ConfirmModal.tsx`) — reusable confirmation modal with title, message, loading state, custom colors (red for destructive, teal for safe)
- **`.agents/rules/connect-hgf.md`** — comprehensive project-specific rules covering deployment, avoid patterns, Prisma gotchas, UI standards, troubleshooting flow

## [v2.10.4] — 2026-03-10
### Fixed
- **Admin events page crash** — `Application error: a client-side exception has occurred` on `/admin/events`. Root cause: Prisma returns `Date` objects for `eventDate`, `startTime`, `endTime`, etc., but Next.js App Router cannot serialize `Date` across the server→client boundary. Added `JSON.parse(JSON.stringify(...))` serialization before passing props to client components.
- Same fix applied to public `/events` page to prevent identical crash.

## [v2.10.3] — 2026-03-06
### Fixed
- Added `export const dynamic = "force-dynamic"` to all 6 StewardShop API routes
  - Fixes stale/empty data on Prospects, My Listings, My Shares, Love Gifts pages
  - Root cause: Next.js was aggressively caching GET responses
### Added
- Pull-to-Refresh gesture for the entire app
  - Drag down from the top of any page to trigger a hard reload
  - SVG refresh spinner with teal theme, resistance curve, and threshold-based activation
  - Works with overflow scroll containers (not just window scroll)

## [v2.10.2] — 2026-03-06
### Changed
- Rewrote `VersionGuard` from forced auto-reload to a polite update modal
  - Shows centered modal: "Application Update v2.10.1 → v2.10.2"
  - User can click "Update Now" (clears caches + reloads) or "Later" (dismisses for session)
  - Prevents interrupting users who are mid-typing or filling forms
- Improved Service Worker update lifecycle
  - Added visibility and `online` event listeners to pause/resume polling
  - Ensure reload happens only after new SW controls the page

## [v2.10.1] — 2026-03-06
### Added
- `GET /api/version` — returns current deployed version (force-dynamic, no-cache)
- `VersionGuard` component — proactive auto-refresh for PWA/webapp clients
  - Polls `/api/version` every 60s (pauses when tab not visible)
  - On mismatch: forces SW update → clears all caches → hard reload
  - `sessionStorage` loop protection (only reloads once per version)
  - Offline-safe (skips check when `navigator.onLine` is false)
  - Race condition guard (`isChecking` ref)

### Changed
- Root layout: added `suppressHydrationWarning`, `antialiased`, auth fault tolerance

## [v2.10.0] — 2026-03-05
### Added
- `PATCH /api/marketplace/love-gifts/{claimId}/received` — sharer confirms receipt
- Auto-feed celebration post on Love Gift received (MEMBERS_ONLY, linked to StewardShop)
- Thank You note prompt (optional textarea) → included in seller notification
- ReceiptModal with "Confirm Receipt" button on My Share Links
- Milestone badges (7 badges: First Share, First Prospect, First Love Gift, First Receipt, 5 Shares, 10 Prospects, 3 Love Gifts)
- Admin Love Gifts page (`/admin/stewardshop/love-gifts`) with summary stats grid + filter tabs + claims table
- `GET /api/admin/love-gifts` — admin-only endpoint with claim summaries
- Added "❤️ Love Gifts" Quick Action link on Admin Dashboard
- Notification #7: Receipt confirmed → seller (includes thank-you note if provided)

### Changed
- Replaced "Please confirm receipt (Session 3)" placeholder with real Confirm Receipt button
- Idempotency guard added to `/received` endpoint (already-received returns success instead of error)

## [v2.9.0] — 2026-03-05
### Added
- `POST /api/marketplace/love-gifts/claim` — sharer submits GCash or contact request
- `PATCH /api/marketplace/love-gifts/{claimId}/pay` — seller marks claim paid
- Request Love Gift modal with GCash + Contact Seller tabs
- Smart GCash auto-fill from member profile, auto-save on submit
- GCash validation (11 digits, starts with 09)
- Love Gift Wallet Summary on My Share Links (earned/pending/paid/sales)
- Winner banners for other sharers ("Karen won ₱X!")
- Sold state visuals on My Share Links (greyed photos, SOLD badge)
- Love Gift Claims section on Prospects page (GCash details + Mark as Paid)
- Rotating Bible verse quotes (diligence) on My Share Links
- Notification #4: GCash claim → seller ("Karen requests ₱X via GCash")
- Notification #5: Contact claim → seller ("Karen wants to discuss Love Gift")
- Notification #6: Mark as paid → sharer ("Seller sent ₱X! Confirm receipt")

### Changed
- Enhanced `GET /api/marketplace/shares/mine` with claim data, winner info, seller contact, wallet totals
- Enhanced `GET /api/marketplace/listings/{id}/prospects` with Love Gift claims for seller view

## [v2.8.0] — 2026-03-05
### Added
- Unified `POST /api/marketplace/listings/{id}/mark-sold` endpoint with `$transaction` safety
- Mark Sold modal with prospect radio selector and "Sold outside" option
- Love Gift auto-crediting to sharer when sale confirmed via prospect
- Notifications to winning sharer and other sharers on sale
- Sold state visuals: greyed-out cards, SOLD overlay, CTA hiding on public listing
- Rotating Bible verse quotes for honesty on My Listings page
- `love_gift_claims` table for tracking Love Gift claim lifecycle
- `gcash_name` and `gcash_mobile` fields on `members` table
- `sold_prospect_id` field on `marketplace_listings` for buyer tracking
- 5 new `NotificationType` enum values for Love Gift lifecycle
- Reactivation guard: blocks reactivating listings with credited Love Gifts
- Self-referral prevention: sellers can't credit themselves

### Changed
- Removed old `mark_sold` action from PATCH listings route (now unified endpoint)
- Sold listings now viewable (not 404) with sold overlay and "Browse StewardShop" CTA
- Reactivation now clears `soldProspectId` on success

## [v2.7.0] — 2026-03-03

### Added
- **Short link domain `hgfapp.link`** — Share links now use `hgfapp.link/s/{code}` instead of the full connect.houseofgrace.ph URL. Coupon code is hidden from the shared link. Direct access to `hgfapp.link` redirects to `houseofgrace.ph`.
- **`/s/[code]` redirect route** — Resolves share codes from `listing_shares`, records an impression, and 302 redirects to the listing page.
- **🫰 My Share Links** — New menu item in the sidebar dropdown below "My Listings".

### Changed
- **Coupon card text** — Renamed to "YOUR DISCOUNT CARD", updated instructions to "SCREENSHOT this! Show this discount card to the seller at purchase time."
- **Share CTA visibility** — "Share this listing" text now hidden for non-logged-in/public users.
- **Native share message** — No longer exposes coupon code in the shared text.

---

## [v2.6.0] — 2026-02-28

### Fixed
- **Admin events edit button broken** — Time fields from Prisma were parsed as UTC, causing wrong pre-fill values. Rewrote with robust `toHHMM()` helper using `Asia/Manila` timezone. Added try-catch error handling to save/delete operations.
- **Event posts deletable from feed** — EVENT-type posts no longer show "Delete Post" in the three-dot menu. Events can only be deleted from admin Events Management.

### Added
- **HeroCarousel cover photo** — Upcoming event slide now shows the event's cover photo as background with dark gradient overlay (`rgba(15,45,61,0.85)` → `rgba(26,90,118,0.75)`). Falls back to teal gradient when no photo. Decorative circles hidden when cover photo is active.

---

## [v2.5.9] — 2026-02-28

### Added
- **Event cover photo system** — `coverPhoto` column on events table, upload API, admin form with photo upload/preview/remove, auto-post to feed includes cover photo.
- **Enhanced event feed card** — EVENT posts render with styled card (gradient or cover photo bg), white text with shadow, "View Event →" CTA linking to event detail page.
- **Slick event detail page** — Compact header, full-width cover photo below header, OG meta tags with cover image.

### Fixed
- **My-shares API URL** — Hardcoded production URL, changed `/marketplace/` to `/stewardshop/` in share links.

---

## [v2.5.8] — 2026-02-28

### Fixed
- **Admin event cards** — Show cover photo thumbnail and View button.
- **Event menu shortcut** — Added clickable event feed cards linking to detail page.

---

## [v2.5.7] — 2026-02-28

### Fixed
- **Carousel auto-advance** — Reduced interval from 6s to 3s for snappier feel.

---

## [v2.5.6] — 2026-02-27

### Fixed
- **Broken listing photos** — The URL rename accidentally changed `/uploads/marketplace/` to `/uploads/stewardshop/` in 7 files. Reverted to `/uploads/marketplace/` (disk path unchanged).
- **Old URL redirect** — Added permanent 308 redirect from `/marketplace/*` → `/stewardshop/*` in `next.config.js` so old shared links and bookmarks still work.

---

## [v2.5.5] — 2026-02-27

### Changed
- **URL rename** — All `/marketplace` URL paths renamed to `/stewardshop`. Route directories, navigation links, share API links, and all internal references updated. API routes kept at `/api/marketplace/` (internal). Upload paths kept at `/uploads/marketplace/` (disk storage).

---

## [v2.5.4] — 2026-02-27

### Fixed
- **Share link URL** — Was generating `http://localhost:3000` links because `NEXT_PUBLIC_APP_URL` env var was set to localhost. Now hardcoded to production URL.
- **Love Gift badge position** — Moved from top-right to bottom-right on listing detail page (matching grid position).
- **Edit listing photos** — Photos were read-only. Now supports deleting individual photos (✕ button) and adding new ones (+ Add Photos). PATCH API updated to sync `photoPaths` array.

---

## [v2.5.3] — 2026-02-27

### Fixed
- **Unique view counting** — View count now increments only once per unique IP per listing per 24 hours (MD5-hashed IP stored in MarketplaceImpression).
- **Owner sees revealed discount** — CouponRevealCard was not gated by `!isOwner`. Stale localStorage entries from previous reveals are now auto-cleared when the owner views their own listing.

---

## [v2.5.2] — 2026-02-27

### Fixed
- **Marketplace grid** — Always shows original price only (no strikethrough, no DEAL badge). Love Gift badge moved to bottom-right and only visible to logged-in members.
- **Listing detail** — Love Gift badge, discount hint, reveal button, and share CTA all conditionally visible based on viewer type (owner/member/public) and referral state.
- **Self-referral guard** — Members clicking their own share link are treated as direct browse (no discount, no self-Love-Gift). Owner ref is always stripped.

---

## [v2.5.1] — 2026-02-27

### Fixed
- **Self-praying blocked** — Users can no longer pray for their own prayer request. API returns 403; prayer wall shows "✏️ Your Request" label instead of the Pray button.
- **Voice prayer audio not displaying** — Audio URL regex was too strict (`prayer_\d+_\d+`) and didn’t match actual filenames from the upload endpoint. Relaxed to `prayer_[\w]+`.

---

## [v2.5.0] — 2026-02-27

### Added
- **Prayer commitment system** — Clicking 🙏 Pray now opens a full commitment modal with encouraging text, optional text message, and voice recording (max 60s WebM). Members can truly commit to pray, not just click a counter.
- **Prayer detail page** (`/prayer/[id]`) — Shows the full prayer request, who prayed (with profile pictures, timestamps), playable voice messages, and a Pray button.
- **Prayer Warrior badges** — Auto-evaluated after each prayer: Level I (10+ prayers), Level II (50+ prayers + 5 voice), Level III (100+ prayers + 15 voice + 25 unique members). Self-prayers excluded from unique count.
- **Audio upload API** (`/api/prayer/upload-audio`) — Saves voice prayers to `/uploads/prayer_audio/`.
- **Prayer responses API** (`/api/prayer/[id]/responses`) — Lists who prayed with author info and audio URLs.

### Security (OpenCode Opus 4.6 review)
- Pray API: NaN guard, existence check, user status check, atomic transaction, audioUrl validation, message cap (500 chars), parallelized badge queries, self-prayer exclusion.

---

## [v2.4.1] — 2026-02-27

### Added
- **Dashboard hero carousel** — Welcome section is now a swipeable carousel with 3 dynamic slides: Welcome/verse (always), Upcoming Event (if available), Prayer Spotlight (if active requests exist). Auto-advances every 6s, dot indicators hidden when only 1 slide.
- **Schema: PrayerResponse.audioUrl** — New column for voice prayer messages.
- **Schema: MemberBadge** — New table for Prayer Warrior badge system (and future badges).

---

## [v2.4.0] — 2026-02-27

### Added
- **Events auto-post to Community Feed** — When an admin creates a new event, a feed post of type `EVENT` (📅) is automatically created with the event title, date, time, location, and description. Shows as "📅 Event" in the feed, not "Reflection".

---

## [v2.3.9] — 2026-02-27

### Fixed
- **Marketplace images broken site-wide** — All 6 marketplace pages used `next/image` `<Image fill>` for `/uploads/marketplace/` paths, causing broken images on the sell page, listing grid, detail carousel, edit page, my-listings, and my-shares. Replaced with plain `<img>` using absolute positioning.

---

## [v2.3.8] — 2026-02-27

### Fixed
- **Post type labels wrong** — Photo upload posts showed "✍️ Reflection" instead of "📷 Profile Photo" / "🖼️ Cover Photo". Added `PROFILE_PHOTO` and `COVER_PHOTO` entries to `PostCard` TYPE_LABELS.
- **Header avatar auto-refresh** — After uploading a new profile picture, the header now updates immediately (no logout required). Added `session.update()` call after upload and JWT callback re-fetches `profilePicture` from DB on update trigger. Reviewed by OpenCode Opus 4.6 — confirmed safe.

---

## [v2.3.7] — 2026-02-27

### Fixed
- **Photo uploads completely broken** — Prisma client on server was generated from old schema without `@map('file_name')` directives. Every `memberPhotoHistory` query failed with `column fileName does not exist`. Regenerated Prisma client on server.
- **Post images broken on wall feed** — `PostCard.tsx` double-prefixed `/uploads/` to `post.imageUrl` which already starts with `/uploads/`. Replaced `next/image` with plain `<img>` for upload paths.
- **Header avatar stale after photo upload** — JWT session stores profile picture at login time; `window.location.reload()` doesn't refresh the JWT token.

---

## [v2.3.6] — 2026-02-27

### Fixed — Critical caption save and version badge bugs (OpenCode Opus review)
- **Caption save appearing to fail silently** — 3 interrelated bugs found by Claude Opus 4.6:
  1. `PhotoPostViewer.tsx`: Caption state stored as scalar (`localCaption`) was reset to null on every photo swipe. Replaced with index-keyed map (`savedCaptions`) so captions persist across navigation.
  2. `photo/route.ts`: Upload handler created duplicate archive history rows (with `caption: null`) that shadowed existing captioned rows. Added `findFirst` guard.
  3. `photo-history/route.ts`: Restore handler had same duplicate archive bug. Same fix applied.
- **Version badge stuck at v2.3.0** — `service-worker.js` CACHE_NAME was hardcoded at `hgf-connect-v2.3.0`. Old SW cache served stale JS/HTML indefinitely. Bumped to v2.3.6 and added `prebuild` npm script to auto-sync SW version from `package.json` on every build.

---

## [v2.3.5] — 2026-02-27

### Fixed
- **Profile edit page: broken cover photo preview** — cover photo URL pointed to `/uploads/profile_pictures/` instead of `/uploads/cover_photos/`. This is why the cover photo thumbnail showed a broken image icon on the edit page while the profile page worked fine.
- **Profile edit page: replaced all `next/image` with plain `<img>`** — both profile photo and cover photo previews now use plain `<img>` tags for `/uploads/` paths.

---

## [v2.3.4] — 2026-02-27

### Fixed
- **Version badge now dynamic**: Was hardcoded as `v2.3.0` in both `AppHeader.tsx` and `PublicNav.tsx`. Now reads from `package.json` via `NEXT_PUBLIC_APP_VERSION` env var in `next.config.js` — auto-syncs with every bump.
- **Caption save for profile photos**: `member_photo_history.file_name` had `.jpeg` extension but `members.profile_picture` had `.jpg` — PATCH handler couldn’t find the matching row, so caption saves silently failed. Fixed all 31 rows to match the `members` table.

---

## [v2.3.3] — 2026-02-27

### Fixed
- **deploy.sh wiping uploads on every deploy (critical bug)**: `rsync --delete` was overwriting the server's `public/uploads/` with the local empty directory on every deploy, destroying all uploaded profile and cover photos. Added `--exclude public/uploads` to the rsync command. Also added `--exclude .next.prev` and `--exclude .next.failed` to protect server-only rollback snapshots.
- **Cover photos for all members**: Re-moved 22 `cover_*` files to `cover_photos/` after the root cause was identified. This time they will survive future deploys.

---

## [v2.3.2] — 2026-02-27

### Fixed
- **Cover photos (all members)**: Root cause found — `cover_photos/` directory was empty on live server. All cover files were still in `profile_pictures/`. Moved 22 `cover_*` files correctly via SSH. HTTP 200 verified for all members.
- **Member 2 cover photo restored**: `cover_2_1750684124.jpg` exists on server and DB value restored from NULL.

### Changed
- **Directory completeness score**: Profile photo now worth +5 pts, cover photo now worth +5 pts (previously +2 each). Rest of profile fields remain +1 each. Also added `ageGroup`, `joinDate`, and `ministries` to the scoring so more fields count toward completeness.
- **Directory page**: Replaced `next/image` `<Image>` with plain `<img>` for avatar photos (fixes potential 400 errors from Next.js image optimizer).

---

## [v2.3.1] — 2026-02-27

### Fixed
- **Cover photo folder**: Moved 22 `cover_*` files from `profile_pictures/` → `cover_photos/` on live server (files were uploaded to wrong directory, causing broken images site-wide)
- **DB filename extension mismatch**: All `profile_picture` and `cover_photo` DB values stored as `.webp` but actual files were `.jpg`/`.jpeg`/`.png`. Fixed all rows in `members` and `member_photo_history` tables via mysql CLI
- **Prisma client stale**: `memberPhotoHistory` model was missing from the generated Prisma client on server (causing 500 errors on `GET/PATCH /api/members/[id]/photo-history`). Fixed by running `prisma generate` via deploy.sh

---

## [v2.3.0] — 2026-02-24

### Added
- **Sharp WebP image pipeline**: All image uploads (profile photos, cover photos, marketplace listings) are now automatically converted to WebP using Sharp before saving. Input limit raised to 10 MB; output is compressed to <150 KB regardless of original size. No raw JPEGs ever reach the server disk again
- **Profile photo thumbnails**: At upload time, a 80×80 WebP thumbnail (`_thumb_`) is generated alongside the full 400×400 photo. Used in directory card grids — saves loading 400px images where only 80px is shown
- **`lib/processImage.ts`**: Shared Sharp utility centralising all compression logic. Any future feature involving image upload must route through this — enforced in `deploy.sh` release checklist (items 7 & 8)
- **Image migration script** (`scripts/migrate-images-to-webp.mjs`): One-time script with `--dry-run` mode that converted all existing server images to WebP, updated DB filenames, and deleted originals. Supports profile, cover, and marketplace photo types
- **nginx `Cache-Control: immutable`**: `/uploads/` now served directly by nginx (bypassing Node.js) with `public, max-age=2592000, immutable` — 30-day browser cache. Safe because filenames include timestamps — new upload = new URL = automatic cache-bust
- **Pinch-zoom disabled**: Added `maximumScale: 1, userScalable: false` to the viewport export — prevents accidental zoom that hides UI elements (same approach as GetSales PWA)

### Changed
- **All 33 existing server images migrated**: 34 MB of JPEGs → 4.4 MB WebP (-87% disk usage). Cover photos resized to 1200×400 (`fit: cover`), profile photos to 400×400, originals deleted
- **`/uploads/` served by nginx directly**: Removed from the Next.js proxy path — faster static file serving with proper cache headers
- **Member profile back/edit buttons redesigned**: Replaced large "← Directory" and "✏️ Edit" pill buttons overlaid on the cover photo with small 36px frosted-glass circle icons. Moved from `bottom` to `top` of cover so they are not hidden behind the avatar overlap
- **PWA icon background**: All 4 icon PNGs (180, 192, 512, maskable-512) had transparent corners composited to white. `manifest.json` `background_color` changed from `#4EB1CB` → `#ffffff` — iOS home screen icon now has correct white background

### Fixed
- **PublicNav version badge**: Was stuck at `v2.0.1` — now shows correct version (`v2.3.0`). Added to release checklist so both `AppHeader` and `PublicNav` are updated together on every release
- **Member profile back button hidden behind avatar**: Button was positioned at `bottom` of cover div, exactly where the avatar's `-44px` margin overlap hides it. Moved to `top: 0.875rem` — now always visible
- **Safe-area padding on PublicNav**: Added `paddingTop: env(safe-area-inset-top)` — nav bar no longer overlaps iPhone notch/island on Directory and Member Profile pages

---

## [v2.2.0] — 2026-02-23

### Added
- **PWA Install Modal**: Full-featured install prompt ported from MaskPro GetSales — handles iOS Safari (step-by-step guide), iOS Chrome (copy link to Safari), Android Chrome (native `beforeinstallprompt`), and desktop. Shows real HGF logo. 1-day dismiss cooldown + permanent "already installed" option
- **Staggered modal flow**: PWA install modal shows first (1.2s after login), then biometric enrollment modal (after PWA is handled). Only one modal visible at a time — never stacked
- **Usernameless biometric login (Passkeys)**: WebAuthn discoverable credentials — Face ID / Touch ID on login page requires no username. Device auto-discovers its own credential. Silent fallback if credential not found, error message only on deliberate cancel (`NotAllowedError`)
- **`beforeinstallprompt` capture**: `ServiceWorkerRegistration` now captures the browser install event globally so `PWAInstallModal` can trigger native Android/desktop install

### Changed
- **Login redirects to `/feed` directly** (was `/`) — AppLayout territory where modals fire immediately
- **`residentKey: "preferred"` → `"required"`** in WebAuthn registration — all new enrollments create discoverable credentials
- **Biometric button moved to top of login card** — prominent teal button, no username required
- Login page biometric button only appears if device has an enrolled credential (`hasAnyEnrolledDevice()` check)

### Fixed
- **App header safe area**: Added `paddingTop: env(safe-area-inset-top)` — header no longer overlaps iPhone status bar / notch
- **HGF icon white background**: Both app header and PWA modal now show the HGF logo inside a white rounded container — no dark border artifact
- **Version badge**: `AppHeader` now shows correct version (was hardcoded `v2.0.1`)

---

## [v2.1.1] — 2026-02-23


### Fixed
- **Biometric login**: `authorize()` in `lib/auth.ts` now handles the `biometricVerified` + `memberId` credentials path — previously returned `null` immediately (no password), causing "Sign-in failed after biometric" error

---

## [v2.1.0] — 2026-02-23

### Added
- **PWA**: Install HGF Connect to home screen on iOS & Android — standalone mode, offline fallback, service worker caching, 4 icon sizes, UpdateToast
- **Biometric Login (WebAuthn)**: Face ID (iPhone) / Fingerprint (Android) enrollment modal after first login, `webauthnService.ts` client helpers, EnrollTrigger in AppLayout
- **Submit Button UX**: Animated spinner on loading, button shakes on empty validation, animated error banner — applied to devo, prayer, journal, feed forms via reusable `SubmitButton` component
- **Deploy infrastructure**: `deploy.sh`, `ecosystem.config.js`, `CHANGELOG.md`

---

## [v2.0.1] — 2026-02-22

### Added — Data Migration & Live Deploy

#### Data Migration (Real Production Data)
- Imported full SQL backup (`hgfapp-353032350995.sql`) with all production members, events, attendance records, SMS logs, and ministries
- Copied 34 member profile pictures from old PHP app uploads to `public/uploads/profile_pictures/`
- Copied 15 Sunday Word PDF resources to `public/uploads/sunday_word/`

#### UI Changes
- Home page redesigned to match old PHP site (2-col layout, features card, sticky sidebar)
- Marketplace page updated with exact old-site content (Coming Soon, 3 feature cards, daily bible verse)
- `PublicNav` updated: HGF icon, v2.0.1 badge, old-site nav links (Home, Member Directory, Events, Marketplace, Resources)
- `/marketplace` route made public (no login required) — matches old site behavior

#### Infrastructure
- `next.config.ts` updated to serve uploads as static assets from `public/uploads/`
- First live deployment to DigitalOcean Droplet (159.65.15.225)

---

## [v2.0.0] — 2026-02-22


### Added — Initial Next.js 14 Rewrite

This is the complete greenfield rewrite of HGF Connect from PHP/Bootstrap to Next.js 14 (App Router) + TypeScript + Tailwind CSS v4.

#### Framework & Infrastructure
- Next.js 16 (App Router) with TypeScript
- Tailwind CSS v4 with HGF brand tokens (`--color-primary: #4EB1CB`)
- Prisma ORM v5 with MySQL 8 adapter
- NextAuth.js v5 (beta) with credentials provider and JWT strategy
- Self-hosted on DigitalOcean Droplet (Node.js 25, PM2, Nginx) — first deploy pending

#### Authentication
- `lib/auth.ts` — NextAuth v5 credentials provider (username OR email + bcrypt)
- `middleware.ts` — Role-based route protection (admin, moderator, usher, user, pending)
- `types/next-auth.d.ts` — Extended session types (role, status, firstName, lastName)
- JWT strategy: role, status, profilePicture in token

#### Data Layer
- `prisma/schema.prisma` — Complete schema mapping all legacy MySQL tables:
  - `members`, `events`, `attendance_records`, `ministries`, `member_ministries`
  - `member_status_history`, `sms_reminders`, `sms_logs`, `sms_batch_stats`
  - `custom_sms_batches`, `custom_sms_batch_recipients`, `app_logs`
  - All marketplace tables: `marketplace_listings`, `marketplace_listing_photos`, `marketplace_messages`, `marketplace_reports`
- `lib/db.ts` — Prisma client singleton (prevents hot-reload connection exhaustion)
- `lib/utils.ts` — Ported PHP helpers: `formatPhoneNumber`, `formatDate`, `formatDateTime`, `formatTime`, `getManilaTime`, `generateUsername`, `sanitizeOutput`, label maps

#### Public Pages (SSR with OG metadata)
- `/` — Home page: hero with live stats, feature grid, upcoming events preview, footer
- `/login` — Login form with NextAuth credentials
- `/register` — Registration form (status: pending, bcrypt password)
- `/events` — Event list (upcoming + past) with type icons and color coding
- `/event/[id]` — Event detail with dynamic OG metadata
- `/directory` — Member directory grid with avatar, type badge, ministry tags
- `/marketplace` — "Coming Soon" stub with feature preview
- `/resources` — Resource library placeholder

#### Authenticated Pages
- `/dashboard` — Member dashboard (pending status banner, profile info, quick links)

#### Admin Pages
- `/admin` — Dashboard with stats (active/pending members, events, SMS), audit log, quick actions

#### API Routes
- `POST /api/members` — Self-registration (generates username, bcrypt hashes password)
- `GET /api/members` — List with search/filter/pagination + privacy filtering for non-admins
- `GET/PATCH/DELETE /api/members/[id]` — CRUD (admin or self for edits)
- `GET /api/members/search` — Typeahead search
- `GET/POST /api/events` — Event list + create (admin/mod only)
- `GET/PATCH/DELETE /api/events/[id]` — Event CRUD
- `GET /api/events/current` — Current/next event for attendance kiosk
- `POST /api/attendance/record` — Record attendance (admin/mod/usher)
- `GET /api/attendance/stats` — Today/week/month counts

#### Layout Components
- `components/layout/PublicNav.tsx` — Sticky nav with session-aware links and role-based admin link
- `components/layout/AdminSidebar.tsx` — Collapsible sidebar with active state highlighting
- `app/admin/layout.tsx` — Admin layout with server-side role guard

---

*v1.x is the legacy PHP codebase at `app.houseofgrace.ph/`. v2.x is this Next.js rewrite.*
