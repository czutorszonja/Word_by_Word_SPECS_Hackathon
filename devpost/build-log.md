# Build log: Word by Word

The project's memory across chat sessions. Each session starts without the earlier conversations, so this file
records what was built, what went wrong, how it was solved, and what is still open. Read it together with
`design-brief.md` (what the product is, the learner's rules and the demo checklist), `development-timeline/README.md`
(screenshots per stage) and `git log` (every commit message says what changed and why).

**Update this file at the end of every working session.**

## The project in one paragraph

Word by Word is a Snap Specs Lens (Lens Studio 5.23, TypeScript, SIK + UI Kit, LEAF tests) for learning Hungarian
words where you use them. In the demo you stand in a Budapest bakery-café, point at things to see the Hungarian
and English word, tap to hear it, save it, reuse it in a sentence while ordering from the barista, choose a table
by its number, review saved words by matching them with their meanings, and browse saved words by category, A–Z or date. On real
glasses the café and the people would be real life; the 3D café exists only for the preview demo. The product
is the learning layer.

## Timeline (stages match `development-timeline/`)

| Date | Stage | What happened |
|---|---|---|
| 11-17 | — | Project created for round 2, Devpost skill pack added |
| 11-18 | 01–05 | Design brief approved; first build in stand-in boxes with LEAF tests; panels reworked for readability (see-through "hole" fixed); placeholder tones replaced by Hungarian neural voices |
| 11-19 | 06–09 | Phase A mode colours (later softened); Phase B bigger café and varied people, Plain Studio preview backdrop; Phase C point-to-reveal, word card, reusable phrase helper, "say it"; Phase D story tour; re-layout (coffee bar service-only, window bar); Menu (demo) button, saved-words viewer; counter details, entrance with NYITVA/ZÁRVA, wall menu board, 13 new words |
| 11-20 | 12–15 | Visual audit fixes; realistic foods; details (brick, windows, lamps, plants); the barista replaced by a realistic rigged adult (Microsoft Rocketbox) |
| 11-21 | 16 | Five realistic seated guests, barista apron, hand-lettered chalk font, bigger phrase boxes, full walkaround and fixes (saved words fit the view, listen icons, Menu chip no longer covers panels); recording list completed |
| 11-22 | — | Younger guests (F07, F08, M09) built and seat-tested in Blender; brief clarified (café = demo stand-in) |
| 11-22 | 17 | Younger guests seated, hidden old people and 10 unused model files deleted; first whole-café screenshot set (dollhouse overviews, four inside corners, every walkaround spot); street windows show the café inside; gallery + shelves on the bare wall behind tables 8–12; caption as a subtitle under the barista's face, Menu button low-left (mode chip in Use it live), practice board at 65 cm; F11's boots off the table base; LEAF DC1–DC6 and TOUR_Story pass with no soft-check failures |
| 11-24 | 18 | Visual build timeline (`devpost/timeline/index.html`); a first try at coherent window views (six generated photos, rejected by the learner the same day) |
| 11-24 | 19 | One real street outside: a 360° street panorama (Poly Haven, CC0) around the café, windows as real openings; DC6 passes |
| 11-24 | 20 | The learner found that street too dark and not fitting; swapped for a sunny Palermo square (Piazza Bologni), turned so the window bar looks across the square |
| 11-24 | 21 | Photos still stood out next to the 3D café: replaced by a simple 3D street and park of our own, with things from the Street and Park word lists to spot outside; DC6 passes |
| 11-25 | 21 | The outside things became pointable words from earlier outings (review before going in; saved cards in Learn); new test DC7; DC2/3/6/7 pass. Timeline page: the three outside trials merged into one card |
| 11-26 | 23 | Learner feedback after trying it: saved words became one step at a time (how to look → category / time range → words); Practice opened behind the learner (now in view, and earlier-outing words always make a set); outside words could not be pointed at (SIK's 5 m ray, now 25 m); Use it live redesigned as real-life help (no Ready to order, the server notices you, "You could say" replies, table number read by looking, no coach hint / arrow / chime). Evening run in the preview: DC1–DC7 and TOUR_Story pass with no soft-check failures (DC7's reach check fixed, DC5 now also checks Practice opening in front); the server no longer greets while you look down at the counter |
| 11-25 | 22 | Calmer cards: every card and panel cut down to one thing to read (word card, phrase panel, labels, speak strip, table caption, saved words); the mode is named once, on the Menu chip; DC1–DC7 and the tour pass |
| 11-27 | 23 | After the permission dialog was answered: one package the agent's tool had added broke compiling and was moved out of the project; DC3 and the tour pass with the server-notice change; the real mouse labels the post office (~14 m) and opens the tram stop's card (~6.6 m). Stage-23 screenshots (saved-words steps, "You could say", the table reply with its blank and filled, "8 = nyolc", Practice in front, an outside label in Learn) reviewed against the Specs UI sizes: the Menu chip is kept inside the view, the saved words open at 80 cm with a margin, Practice follows a downward gaze. DC1–DC7 and the tour pass; timeline stage 19 on the page |
| 11-27 | 24 | Word by Word is not a Hungarian app (learner): a Languages screen in the menu (I speak English / I'm learning Hungarian · Magyar; other languages listed and say they are not in this demo yet), Words saved and Languages share one menu row so it fits the view, the setup note points to Languages. DEMO_Video: a hands-free demo run to record, 172 s, tuned in the preview (path to table 8, the ending, pauses). Found while recording: "Köszönöm!" wrapped, the practice board covered the viewers. DC1–DC7, TOUR_Story and DEMO_Video pass |
| 12-02 | 26 | Second opinion (ChatGPT) on why it still felt like a game: help with what you actually want to say, no fixed sandwich sequence. Pointing works the same in Learn and Use it live (Listen, Save); the word card's "Use it live →" became "How do I ask?" for any drink, pastry, filling or the table (WbwAskModel, grammar kept); no sentence-building controls; the scripted barista split out (WbwDemoBarista) and reacting to what was asked, with Repeat? and changing your mind; one phrase at a time under the person's face; voice activity only shows "You spoke", never understanding; a sound toggle, and nothing waits for a clip; Practice uses only saved words, 2–4 pairs, keeps progress when paused; saved words kept in persistent storage. New tests DC3_CoffeeOnly, DC4_RepeatAndChange, DC8/DC9 (restart); TOUR_Story and the old DC3/DC4/SHOTS_Stage23/25 retired; DEMO_Video rewritten. Preview run 2 Dec: DC3_CoffeeOnly, DC4_RepeatAndChange (sound off), DC8 then DC9 (the pretzel still saved after the Lens restarted; Practice 1 word → asks for another, 2 words → two pairs, progress kept after leaving), DC1 and DC2 pass. Lens Studio stopped responding at 05:30 while DC5 was starting (screen lock?); DC5–DC7 and DEMO_Video still to run |
| 12-03 | 27 | Implementation brief (saved vocabulary and review, flexible conversation), written in a cloud session without Lens Studio. Saved words became records with history, per language pair (WbwVocabStore: first saved, visit, last met, reviews, mistakes, next review; versioned, the 1 Dec id list migrated with history "unknown", never cleared); a visit = one Lens session; tests and the demo run use their own profiles ("test", "demo"), so they never touch the wearer's words. Review logic (WbwReviewModel): about 1/3/7/14 days after a successful review, due at once after a mistake, no extra step for a second match in the same visit. Practice: Mixed review (2 new + 2 earlier) / This visit / Earlier saved words ("Mixed review · Change"), 2–4 pairs, a one-word review, empty states with one next action, "4 words reviewed.", no punishing sound, a pool change waits for the next round, New round in the header. Use it live: coming back after Learn/Practice/the menu shows his last question and phrase again (a cut-off line is said again), re-selecting it never restarts a conversation; reading a table number no longer chooses it ("Sit here" on the pop-up does, free/taken labels); "Takeaway instead" and "Without it" as one small action under the phrase; no dead end when he takes nothing from a phrase. The language pair is remembered (setup panel only on the first start). Saved-words viewer: real dates, "date unknown", street/park words tagged "demo sample". Tests: DC3/DC4/DC5/DC8/DC9 updated, DC10_MixedReview, DC11_SmallCollections, DEMO_Prepare (the demo's earlier visit, saved for real) and DEMO_Video rewritten; 13 unit tests for the store and review logic pass (`bash agent/tests/run.sh`). Run on the laptop on 2 Dec: see the next row |
| 12-02 | 27 | Preview run on the laptop: 0 compile errors, 4 saved words migrated; DC1–DC11, DEMO_Prepare and DEMO_Video (111.2 s) pass. One test fix (DC4 used the pickle id for cucumber). Screenshots (`SHOTS_Stage27`) showed the conversation strip running off the bottom of the view, the demo row lying on the subtitle and a "Sit here" too small from the counter: all fixed. The learner, while it ran: the demo buttons must be practically invisible, no pictures on the matching cards, a smaller practice board: done |
| 12-02 | 28 | Listening… and the microphone are on only while he listens; practice board at 85 %; the demo sits facing the wall at table 8, not the guests; story screenshots (`SHOTS_Story`) and the timeline page rebuilt around one visit. DC3, DC4, DC5, DC10, DC11 and DEMO_Video (117.4 s) pass |
| 12-02 | 29 | Practice waits while a conversation is going on (the menu tile says "Practice words later"); lifted at the goodbye or when the learner walks away. DC1, DC3, DC4, DC5 and DEMO_Video (117.6 s) pass |
| 11-28 | 25 | The learner watched DEMO_Video: "I keep looking down at the card when I am ordering… too much talking… it wasn't obvious the Specs recognised a café… it feels like a game". The café visit redesigned: at the door "Looks like you're at Kifli Kávézó. Want help ordering?" (no toast, no mode tiles; the sign says KIFLI KÁVÉZÓ); three replies; the whole conversation in one strip under the server's face; help only after a 2 s pause; the sentence's words kept for Practice; no mode name while talking. Tuned in the preview so his face and the strip fit the Specs view together; the prep card floats above the ingredients. Tests and DEMO_Video rewritten (138.1 s); DC1–DC7, TOUR_Story and DEMO_Video pass |

## Problems we ran into and how they were solved

### Lens Studio itself
- **Freezes and crashes.** The laptop's RTX 3050 has 4 GB of graphics memory. Running several Blender renders while
  Lens Studio was open overloaded it: the NVIDIA driver logged "Graphics FECS Exception" errors at exactly those
  times (21 Nov 14:52–15:37, 22 Nov 02:57–03:01), Lens Studio hung (21 Nov 14:22) and crashed itself (21 Nov 14:29,
  fail-fast 0xc0000409). **Rule now: no Blender GPU renders while Lens Studio is open.** Lens Studio does use the
  NVIDIA card (checked in its log and in Windows graphics settings).
- **Preview stops ticking** when the Lens Studio window is minimized or the PC is locked: no prints, LEAF says
  "Failed to get scenario list after 600 attempts", screenshots time out. Restore the window first.
- **The preview resets about every 50 minutes** when Lens Studio refreshes the sign-in token; a LEAF run or a
  recording in progress is cut off. Start long runs right after a refresh.
- **Long "Not responding" periods after imports**: Lens Studio compresses new textures for minutes. Wait it out;
  import big models one at a time.
- **The preview backdrop falls back to the garden/patio "VirtualHands" scene** after a restart; switch it back to
  `PreviewStudio/Plain Studio`.
- **Lens Studio's tools for the agent connect only at session start**, and Lens Studio rewrites `.mcp.json` with
  a fresh key every launch. If it was closed when a chat session started, open it and start a new session.
  (`.mcp.json` is git-ignored; it holds a key.)
- **Never call Lens Studio over HTTP** (curl etc.): only its tools. One such attempt was blocked on 21 Nov.
- **Any editor change or recompile resets the preview, and the café re-anchors around wherever the preview camera
  is at that moment** (22 Nov: a recompile while the camera was up at a 25 m overview put the café in the air;
  the next screenshots were black). Reset the preview camera (`MovePreviewCamera reset`) before editing or
  recompiling, and re-read the `Cafe` transform before placing the camera by coordinates (café-local (x, z, h)
  -> world = cafePos + (z, h, -x) with the usual 90° turn).
- **The preview keeps running while Lens Studio is minimized** (22 Nov), but a window capture of a minimized
  window is a 391×61 strip. The story-tour screenshots were taken by a small watcher script that restores the
  window without focus, captures 1.8 s after each `beat` line in the log and minimizes it again.
- **Material changes made through the editor API are not always written to the `.mat` file** (24 Nov): the
  panorama materials showed the new texture in the preview while the files still pointed at deleted textures, so a
  restart would have lost it. After changing a material's texture by code, check the `.mat` file's `baseTex` id.
- **LEAF runs outlast the tool's time limit**: `run_leaf_scenario` reports a timeout but the scenario keeps
  running; read PASSED/FAILED from the log.
- **The Scene panel camera cannot be steered by the agent** (no editor API; desktop control was declined), so
  the wide views are dollhouse cutaways from the preview with the ceiling switched off for the shot.
- **The agent's PreviewInteractTool installs packages and can stall Lens Studio** (26 Nov): its first call
  installed `AiPreviewAgentInteract`, `Icons` and `Motion` into `Packages/`, reset the Lens, and the Icons
  package opened a "Loading Icon Atlas — requesting filesystem access (Trust and Load / Block)" window behind
  the minimized main window. Asset import and TypeScript compiling waited on it, so the preview stayed
  "not compiled" until someone answered it. Avoid PreviewInteractTool here; drive interactions through LEAF
  (the `WbwTester` helpers) or `InjectPreviewGesture`. These packages are not committed. 27 Nov: the learner
  chose Trust and Load; then `AiPreviewAgentInteract` broke compiling (27 errors: it imports
  `InteractionKit.lspkg/…` and `UIKit.lspkg/…`, names this project doesn't have; ours are
  `SpectaclesInteractionKit` / `SpectaclesUIKit`), so it was moved out of the repo to
  `C:\LensProjects\_wbw-removed-packages\` (with its `.meta`), not deleted. Compiling has 0 errors again.
- **Window captures land ~4 s after the request** when Lens Studio is minimized (the capture script restores it
  first), so short-lived things (the 4 s "8 = nyolc" popup) can be gone. The screenshot scenario keeps such
  things up longer; the log may print a line twice, so the capture watcher skips names it has already taken.
- **IconSelector reuses an asset with the same name** (27 Nov): asked for Material "translate", it returned SIK's
  own `translate.png` cursor (a move-arrows icon inside the package) and wrote no file. The glyph was drawn as an
  SVG and converted with ConvertSvgToTexture into `Assets/Icons/translate.png` (white, 512 px, like the others).
  An `.svg` written straight into `Assets/` is not picked up; it has to be imported through the Editor API
  (`importExternalFileAsync`) first.
- **`requireAsset` needs a literal path:** a helper that passed the path in a variable inside try/catch always
  returned null, so the Languages button first showed no icon.
- **A new @input keeps its first value** (28 Nov): when Lens Studio first compiles a new input it stores the
  default on the scene's component, and later changes to the default in code are ignored (the tuned strip drop,
  gap and prep lift had no effect at all; two runs gave identical frames). Tuned inputs were renamed so the new
  values apply (`stripBelowFaceDeg`, `stripSpacingCm`, `prepAboveGazeDeg`, `prepLowestDeg`, `prepHighestDeg`).
- **Editing a script while a LEAF scenario runs resets the preview** (Lens Studio recompiles on save), killing
  the run with no PASSED/FAILED. Edit Assets only between runs; files outside `Assets/` (docs) are safe.
- Smaller ones: an ES_ASSERT crash when many TypeScript files were reimported at once; creating materials by
  code failed ("Value is not a native object"), so materials are made by copying `.mat` files with new IDs (this
  leaves harmless "duplicate id" log warnings on reimport); Lens Studio signed out overnight once.

### The café
- **Toy-like generated props and people** (text-to-3D): foods regenerated with realistic prompts; every
  ingredient checked to sit in exactly one container (some meshes came with their own container, giving a pan in a
  pan); nothing floating; the barista first faced away from the customer.
- **Menu hit boxes rendered black**: hidden after sizing the colliders.
- **Repeated details** (same window view five times, same plant six times, flat globe lamps, mismatched brick over
  the door): fixed with a different photo per window, varied plants, glass globes, matching brick.
- **From the street the windows were black** (22 Nov, first facade shot): the outside glass was a near-black
  material, which reads as a hole and turns see-through on the additive display. Each street window now shows a
  view into the café captured from inside that window, with a faint sky reflection.
- **Every window showed a different place and season** (learner, 24 Nov): bare autumn trees, a summer park, the
  Danube from high up, photos with their own window frames. Replaced by six generated views from one shared
  description (Budapest, sunny late-spring morning, cream and ochre 19th-century buildings, plane trees): a leafy
  square on the window-bar side (windows 1–3), a tram street on the door side (windows 4–5 and the view through
  the door), each from its own angle, cropped free of baked-in frames and café tables. The generator only makes
  768×1344 portrait images, so one wide photo sliced per window was not possible. The view through the door was
  also enlarged and lowered so the far pavement, trees and tram sit at ground level behind the door.
- **...and six coherent photos were still six unrelated pictures** (learner, 24 Nov; the tram looked as if it would
  drive into the café). Final solution: one real 360° panorama of a Central European street corner in summer
  (Poly Haven "Zawiszy Czarnego", CC0, downloaded with the learner's OK, 8192×4096 tonemapped JPG) on a band of
  radius 20 m around the café (`WbwPanorama.ts`, latitudes +55°…−70°, two 4096 px halves, unlit, render order −100).
  The five window photos became real openings: depth-only panes (`Wbw_WindowOpening`, render order −50) drawn
  after the panorama and before the walls, so the wall behind each window is skipped and the panorama shows.
  Every window and the door now look at the same place from their own position; the door backdrop is gone; outside,
  the start point stands in a real street instead of a black void. The street-facing glass seen from outside was
  recaptured so it shows the current interior.
- **That street was too dark and did not fit** (learner, 24 Nov). Swapped for Poly Haven "Piazza Bologni"
  (sunny Palermo old-town square, cream and ochre facades, a café terrace, an olive tree; CC0, downloaded with the
  learner's OK), brightened a little when cut (gamma 0.85, ×1.08) so it sits with the bright café. Turned
  (headingOffsetDeg −60) so the window-bar side looks across the open square rather than at a close ground floor.
- **Any photo stands out next to the 3D café** (learner, 24 Nov: "it stands out from the rest, pls just build
  something simple"). Replaced the panorama with a small 3D street built by `agent/staging/eec_build_outside.ts`
  (idempotent, rebuilds `Cafe/Outside`): houses as boxes with generated cream/ochre facade textures, limestone
  pavement, asphalt road with lane marks and a zebra crossing, a painted muted lawn, and eight generated models
  (tram stop, traffic light, bicycle, car, bench, flower bed, fountain, tree). It also serves the story: outside,
  before going in, the learner can look left and right and see words from earlier outings (Street: megálló, lámpa,
  bicikli, autó, utca, járda, posta, gyógyszertár, bolt; Park: fa, pad, szökőkút, virág, fű, ösvény). The sky band
  (`WbwPanorama`) now carries a plain blue-to-pale gradient. Pitfalls: the generated models are centred on their
  origin (half sunk into the ground), so the builder lifts each one by its own mesh box (`mesh.info.aabbMin`);
  the café and car models came out chunky (car scaled to 350 cm); the lawn texture needed mipmaps on, or it
  shimmered; one long box per pavement stretches its texture, so keep slab-textured boxes short. The street-facing
  glass seen from outside was recaptured again. Lens Studio froze for ~10 minutes right after the build (it came
  back by itself at the hourly sign-in refresh), and once came back with `WbwPanorama` unbound until a forced
  recompile.
- **Words outside** (learner, 25 Nov: "make them words"). 15 things outside are `Learnable_<id>` objects for words
  saved on earlier outings (`WbwVocab.learnableWord` falls back to `EARLIER_WORDS`; ordering, practice and the saved
  list are untouched). With no mode picked (outside, before going in, or after "Later") pointing is a quiet
  review: only these words show a label and a pinch says the word (`pointMode "review"`, a label filter in the
  hover arbiter); in Learn their card shows "Saved ✓" without Use it live. Three snags: (1) the collider size came
  from the world bounding box but sits in the object's own axes, so with the café turned 90° a long object (road,
  bench) got length and depth swapped — now converted; (2) the label is placed just in front of its object, so a
  fountain 10 m away had its label hidden by nearer trees — labels now stay within 2.5 m (sized for that
  distance, so they look the same); (3) the café's own corner hides the park from the start spot, so the learner
  takes a few steps along the pavement to see it.
- **An empty-looking wall** (22 Nov, whole-café review): the 11 m wall behind tables 8–12 was bare brick. Added a
  gallery of three framed prints (generated: Chain Bridge photo, coffee-plant botanical, tram watercolour; the
  tram's destination board has made-up lettering, small at frame size) and two different wall shelves.

- **Cards were overwhelming** (learner, 25 Nov: "improve the cards' readability and how much information is in one card").
  Audit of every panel from the story-tour captures, then one rule set (in the design brief, "Calm cards"): one thing to
  read first, at most one supporting line, no status sentences (state shows on the control), the mode named in one
  place (the Menu chip), nothing wider than the view. The worst offenders were the word card (seven elements), the
  phrase panel (chip + heading + three small lines + four buttons) and the table caption (a 72-character line, about
  112 cm wide at the server's distance, wider than the view). Moving its instruction into a hint first put the hint
  over the caption (both sit low in the view while facing the server), so that hint now sits high in the view.

- **Learner test, 26 Nov.** (1) *Saved words overwhelming:* category / date / A–Z buttons, jump buttons and words
  were all on one page → the viewer now shows one step at a time (three ways in → categories A–Z or time ranges →
  the words; Back steps up). (2) *Practice "did not open":* the log showed the board was built three times
  (05:55), but over the nearest empty table even when it was behind the learner → it now goes over a table only
  when the learner faces it (within 40°), else in front of them; sets also fill up with earlier-outing words, so
  "save 4 words first" never blocks it. (3) *Outside words not pointable in Learn:* SIK's hand / mouse ray stops
  at 5 m (`BaseInteractor._maxRaycastDistance`, not an input) while the street things stand 6–15 m away; DC7 had
  only used the test pointer hook → `extendPointerReach(2500)` raises the target providers' `maxRayDistance` at
  start (DC7 now checks it). (4) *Use it live too game-like:* "Ready to order" (you don't order through glasses),
  "Turn around and tap an empty table's number", the chime and arrow → the server notices you at the counter,
  replies are "You could say" suggestions, the table reply waits with a blank and the number you look at fills
  it, nothing tells you where to go afterwards. Research notes: live-subtitle glasses keep eye contact with the
  speaker (Google's AR translation prototype, captioning glasses); AR café-ordering studies label real objects
  and ground practice in the surroundings — the redesign keeps the help next to the person and the things.
  The PC had to restart mid-session (Lens Studio closed), so this was type-checked with Lens Studio's own
  compiler (`lensifyts tsc-only`) but not yet run in the preview.
  *First preview run (26 Nov evening):* DC1, DC2, DC3, DC4, DC5, DC6 and TOUR_Story passed on the first try;
  DC7 failed on its own new check: it also measured LEAF's test pointer (a CustomController interactor created
  after the app had raised the reach), which still had SIK's 5 m. The app was right (log: "pointer reach 25 m on
  4 interactors"), so DC7 now checks only the hand, mouse and phone interactors. DC5 gained a check that, turned
  away from every table, the board opens straight ahead 45–90 cm away. *The server greeted mid-sentence:* his
  "notice" compared only the flat direction, so standing at the counter looking *down* at the ingredients counted
  as facing him (the tour had to hold him back by code while the phrase was built). He now notices only when the
  learner looks up at his face (3D angle) and not while they are pointing at something; DC3 checks 2.5 s of
  looking down. *27 Nov:* DC3 and TOUR_Story pass with it (U1: he waits while the phrase is built; U6: he greets
  once you look up). Real-mouse check (`InjectPreviewGesture` through SIK's mouse interactor, not test hooks):
  aimed at the post office sign ~14 m away, the mouse brings up "posta / post office"; a click on the tram stop
  (~6.6 m) opens its card, already "Saved ✓". The fountain (~16 m) is hidden behind the café wall from the start
  spot (it is "a few steps along"); there the ray passed through the wall and labelled a park tree behind it, since
  the stand-in café's walls do not block pointing. On the glasses the walls are real, so this was left as it is.

### The people
- **The generated people looked like toddler cartoons.** Replaced with Microsoft Rocketbox avatars (MIT licence,
  downloads approved by the learner): built in Blender (`agent/staging/rb_build_glb.py`), animated in the Lens by
  `WbwHumanRig` (idle/talk clips, nod, eye contact, blinks, mouth shapes) and `WbwDiner` (seated guests, glances,
  a chatting pair). Licences and credits in `licenses/`.
- **Seating them was the hard part.** Rocketbox's seated clips put feet through the pedestal table's base plate
  and hands above or into the table. Each guest was tuned with `rb_seat_test.py` (forward, lift, chair height,
  sideways shift) and several needed their legs re-posed; the chair has to move and turn with the guest. Our own
  test rig first had a bug (it overwrote the models' built-in offset: the chair sank into the floor and the person
  faced away).
- **Two guests at one small table collided under it** (legs crossing, a shoe sticking out). Solved by pairing two
  people whose legs angle to their own right so they sit diagonally (`rb_pair_test.py`).
- Known leftovers: hair-card edges look ragged in close-ups; long hair/ponytails move as one stiff piece in the
  leaning talk gesture. Not visible at normal viewing distance. (22 Nov: the shoes were checked low down at every
  table; only F11's boots stood on the base plate: she moved 10 cm sideways and 2 cm back, hands still on the
  table. Hair was left alone: the hair cards use alpha-to-coverage inside the imported models, and editing those
  embedded materials means unpacking the models, risky for little gain.)
- The learner's later feedback: the barista looked like "a finance bro" → canvas apron added; guests should be
  younger and suit the bohemian café → F07, F08, M09, seated on 22 Nov; the hidden old figures and their model
  files were deleted (learner-approved).

### The interface
- Panels with a see-through hole, colours too bright (cobalt/violet/magenta → soft powder blue, lavender,
  dusty rose), the phrase boxes hard to read at counter distance (enlarged twice), the saved-words viewer wider
  than the view (cut off), no visible way to listen to saved words (speaker icon added), the Menu (demo) chip
  covering the phrase box and the viewer's Back button (moved/hidden), "játszótér" shown with a toy-car icon.
- 22 Nov tour review: one shared upper-left spot for the Menu button covered the word card's word ("ıborka"),
  the practice board's title and the menu board's drinks → low-left in Learn/Practice (as the brief says), mid-left
  with a "Use it live" chip in Use it live, rising over the apron while looking down so it never hides "Kérek …".
  The barista's caption floated over the menu board → beside his head it ran off the narrow view → now a subtitle
  in front of his chest. The practice board could only move toward a seated user (57 cm) → it may now sit up to
  15 cm past the table centre, 65 cm away.
- 27 Nov stage-23 screenshot review (against the Specs UI sizes in the realistic-lens-scenes skill): the Menu
  (demo) chip's left edge (hand icon) was cut off in every mode. The scene stores its own offset (-15 cm at 60 cm,
  but the view only reaches ~15.5 cm there), so the code now keeps the whole chip 14.5° in from the edge; in Use it
  live it rises a little so it stays clear of the server's caption, and that rise and the look-down rise never add
  up (together they pushed it to the top edge). The saved-words viewer (38 cm) filled the whole view width at
  72 cm → it opens at 80 cm and keeps a margin (text slightly smaller, still readable). Practice opened while
  looking down at the counter put its title at the top edge (the board followed the gaze only to 30° down) → 45°.
  The "You could say" replies lie on the counter tray by design, so the shots look down at the tray as the learner
  does.
- 27 Nov stage-24 review (Languages and the demo run): with a fifth full-width row (Languages) the menu ran off
  the bottom of the view at 55 cm → Words saved and Languages share one row. The Languages home note broke
  "English → / Hungarian." across lines → reworded so the pair stays on one line; the English tile read "English /
  English · in this demo" → "In this demo". "Köszönöm!" wrapped its "!" onto a second line: the card width estimate
  takes 5 % off for long phrases (narrow letters average out), which a short word with wide letters doesn't get →
  short words get 10 % more. The finished practice board (65 cm) covered Words saved and Languages (80 cm) → it
  tucks away while either is open.
- 28 Nov stage-25 review (the café-visit redesign, judged in the Specs view while facing the barista): the first
  strip (top 9° under his face, subtitle + reply + say-it) ran off the bottom: the full sentence card is ~14 cm
  tall, the room under his face ~15 cm. Fixes: in the strip the sentence shows compact (no Listen / pattern
  buttons: prepared, now said); his question shows alone, and the reply takes the subtitle's place when all three
  would not fit; the top sits 3.5° under his face with 0.5 cm gaps. The prep card was placed once (at the door,
  where Yes was pressed) and then out of view at the counter → it follows the gaze gently, ~10° above it, between
  12° and 30° below eye level: over the ingredients and their labels, never on them (on the glasses a ray must
  reach the label's Use this word), under his face when looking up. Its extra 9 cm drop had put it right on the
  gaze. The Menu chip still rose when looking down (to clear the old counter phrase) and when clamped at the edge
  (to clear the old chest caption): both rises pushed it onto the new cards, so both are gone. When his greeting
  started, the full prep card was still up for a moment, so the fit rule hid his subtitle (DC3 caught it): the card
  now goes first.

### Process
- **The demo run (DEMO_Video, 27 Nov).** The guessed walk to table 8 went straight through table 2's right-hand
  chair, next to a seated guest, then faced a wall corner. The café layout (row 1 at z 220, row 2 at z 410, table
  8's one chair at x −250) was read from the running scene, and the walk now goes along the open floor in front of
  the counter and up the aisle between tables 2 and 4, eyes on table 8. The fountain glance stared at the café
  wall (the fountain is behind it from the pavement), so it was left out. The ending forced a right turn and spun
  270° in under two seconds → the short way. LEAF makes its overlay (`LeafDebugUICamera`) on its first log line, so
  the run hides it again at every beat. Timing: 200.8 s → 172.1 s, from shorter pauses, the tour's moves at 0.85
  of TOUR_Story's pace and no fountain. Runs differ by up to ~4 s, and capturing the window every few seconds
  slows the preview a little (178.7 s), so record without the frame capture running.
- **The demo run, 28 Nov (stage 25).** New story: setup and a street word outside, the offer at the door → Yes,
  the sentence built by pointing at the counter, the conversation under the barista's face (his greeting, a pause,
  ONE suggestion said; the prepared sentence; table 8 read by a glance; "Jó étvágyat!"), Practice at table 8 with
  the words just used, Learn from the seat (the menu board's tejeskávé, saved), Words saved, Languages, standing
  up. The tour helper's answerTurn looks down at the card before tapping it; the demo now points at the reply with
  the head still on him. 138.1 s without frame capture. Beats: outside 0.0 s, arrive 13.9, prepare 27.3, order 42.1, table 58.2, practice 76.8, learn 106.0, words 115.6, languages 125.0, end 134.0, done 138.1 s.
- Screenshots and commits were sometimes forgotten → now written into the design brief's "Working rules".
- Parallel helper agents sped up model building but caused the GPU overload above; they now run only while
  Lens Studio is closed.

## Screenshots of the space (index of `development-timeline/`)

File names start with date_time_stage. The preview shows the Specs field of view, so every shot is a slice of the room; there is no single whole-café image yet. Some files appear under two areas. Stage 16 (21 Nov) still shows the older guests at tables 5 and 10; the younger guests replace them next.

**Outside, entrance and door** (7)
- `2026-11-20_1017_12_fixes_door-from-inside-zarva.png`
- `2026-11-20_1017_12_fixes_entrance-outside.png`
- `2026-11-20_1125_14_details_door-lintel-inside.png`
- `2026-11-20_1125_14_details_entrance-planters.png`
- `2026-11-20_1125_14_details_entrance-wall-inside.png`
- `2026-11-21_1720_16_walkaround_door-zarva-from-inside.png`
- `2026-11-21_1720_16_walkaround_setup-at-the-door.png`

**Whole room and overviews** (9)
- `2026-11-18_1806_01_first-build-stand-in-shapes_counter-overview.png`
- `2026-11-18_2130_03_realistic-rebuild_shell-overview.png`
- `2026-11-19_0452_07_phase-b_room-overview.png`
- `2026-11-19_1338_07_phase-b_cut-line-fixed_start-view.png`
- `2026-11-19_1407_08_phase-d_tour_P7_cafe-view-end.png`
- `2026-11-19_1417_08_phase-d_tour_P7_cafe-view-end.png`
- `2026-11-21_1720_16_walkaround_back-to-counter-overview.png`
- `2026-11-21_1720_16_walkaround_seating-with-guests.png`
- `2026-11-21_1720_16_walkaround_table-10-from-the-aisle.png`

**Sandwich counter and ingredients** (14)
- `2026-11-18_1843_02_basic-flow_phrase-cards-on-counter.png`
- `2026-11-18_1850_03_realistic-rebuild_counter-ingredients.png`
- `2026-11-18_1917_03_realistic-rebuild_ordering-on-counter.png`
- `2026-11-18_2119_03_realistic-rebuild_containers-fixed.png`
- `2026-11-18_2130_03_realistic-rebuild_final_counter.png`
- `2026-11-18_2131_03_realistic-rebuild_final_ordering-on-counter.png`
- `2026-11-18_2238_05_ui-rework_phrase-prompt-on-counter.png`
- `2026-11-18_2309_05_ui-rework_live-compact_looking-at-counter.png`
- `2026-11-19_0006_06_phase-a_new-ingredients-counter.png`
- `2026-11-19_0451_07_phase-b_counter-from-start.png`
- `2026-11-20_1017_12_fixes_counter-containers.png`
- `2026-11-20_1100_13_foods_counter-pans.png`
- `2026-11-20_1205_15_people_barista-front-counter-distance.png`
- `2026-11-20_1205_15_people_barista-wide-counter.png`

**Barista** (15)
- `2026-11-18_1917_03_realistic-rebuild_server-close-up.png`
- `2026-11-18_2131_03_realistic-rebuild_final_server.png`
- `2026-11-18_2308_05_ui-rework_live-compact_looking-at-server.png`
- `2026-11-19_0036_07_phase-b_before_server-cartoon.png`
- `2026-11-19_0055_07_phase-b_rejected_barista-attempt1.png`
- `2026-11-19_0211_07_phase-b_rejected_barista-attempt2_smeared-face.png`
- `2026-11-19_0447_07_phase-b_faces-evidence_old-barista_4k-2k-1k-texture.png`
- `2026-11-19_0452_07_phase-b_cut-line-fixed_final-barista.png`
- `2026-11-19_0452_07_phase-b_faces-closeup_server.png`
- `2026-11-20_1205_15_people_barista-front-counter-distance.png`
- `2026-11-20_1205_15_people_barista-nod.png`
- `2026-11-20_1205_15_people_barista-talking.png`
- `2026-11-20_1205_15_people_barista-three-quarter.png`
- `2026-11-20_1205_15_people_barista-wide-counter.png`
- `2026-11-21_1720_16_walkaround_menu-board-chalk-font-barista-apron.png`

**Pastry case** (2)
- `2026-11-20_1017_12_fixes_pastry-case.png`
- `2026-11-20_1100_13_foods_pastry-case.png`

**Coffee station / coffee bar** (5)
- `2026-11-18_1902_03_realistic-rebuild_coffee-bar.png`
- `2026-11-18_2130_03_realistic-rebuild_final_coffee-bar.png`
- `2026-11-19_1432_09_relayout_coffee-bar-service-only.png`
- `2026-11-20_1017_12_fixes_coffee-station.png`
- `2026-11-21_1720_16_walkaround_coffee-station.png`

**Menu board, chalkboard, neon** (3)
- `2026-11-18_2127_03_realistic-rebuild_neon-chalkboard.png`
- `2026-11-20_1017_12_fixes_menu-board.png`
- `2026-11-21_1720_16_walkaround_menu-board-chalk-font-barista-apron.png`

**Seating, tables and guests** (24)
- `2026-11-18_1806_01_first-build-stand-in-shapes_seating.png`
- `2026-11-18_1839_03_realistic-rebuild_in-progress_seating-diners.png`
- `2026-11-18_1910_03_realistic-rebuild_seating-diners.png`
- `2026-11-18_2123_03_realistic-rebuild_diners-fixed.png`
- `2026-11-18_2131_03_realistic-rebuild_final_seating.png`
- `2026-11-19_0037_07_phase-b_before_diners-cartoon.png`
- `2026-11-19_0212_07_phase-b_rejected_diners-caricature.png`
- `2026-11-19_0447_07_phase-b_faces-evidence_new-diners-models.png`
- `2026-11-19_0451_07_phase-b_seating.png`
- `2026-11-19_0452_07_phase-b_faces-closeup_table2.png`
- `2026-11-19_0452_07_phase-b_faces-closeup_table5.png`
- `2026-11-19_0452_07_phase-b_faces-closeup_table7.png`
- `2026-11-19_0453_07_phase-b_faces-closeup_table10.png`
- `2026-11-19_1406_08_phase-d_tour_U14_table-8-nyolc.png`
- `2026-11-19_1416_08_phase-d_tour_U14_table-8-nyolc.png`
- `2026-11-19_1432_09_relayout_window-bar-seating.png`
- `2026-11-21_1720_16_walkaround_seating-with-guests.png`
- `2026-11-21_1720_16_walkaround_table-10-close.png`
- `2026-11-21_1720_16_walkaround_table-10-friends-chatting.png`
- `2026-11-21_1720_16_walkaround_table-10-from-the-aisle.png`
- `2026-11-21_1720_16_walkaround_table-2-guest.png`
- `2026-11-21_1720_16_walkaround_table-5-guest.png`
- `2026-11-21_1720_16_walkaround_table-7-guest.png`
- `2026-11-21_1720_16_walkaround_window-bar-and-guest.png`

**Lounge and window bar** (6)
- `2026-11-18_1911_03_realistic-rebuild_lounge.png`
- `2026-11-18_2131_03_realistic-rebuild_final_lounge.png`
- `2026-11-19_0451_07_phase-b_lounge.png`
- `2026-11-19_1432_09_relayout_window-bar-seating.png`
- `2026-11-21_1720_16_walkaround_lounge.png`
- `2026-11-21_1720_16_walkaround_window-bar-and-guest.png`

**Walls, windows, lamps, plants** (13)
- `2026-11-19_0128_07_phase-b_backdrop-before.png`
- `2026-11-19_0132_07_phase-b_backdrop-plain-studio.png`
- `2026-11-19_0427_07_phase-b_cut-line-before.png`
- `2026-11-19_0428_07_phase-b_cut-line-toprail-hidden.png`
- `2026-11-19_0429_07_phase-b_cut-line-fixed.png`
- `2026-11-19_0451_07_phase-b_walls-fixed.png`
- `2026-11-19_0452_07_phase-b_cut-line-fixed_final-barista.png`
- `2026-11-19_1338_07_phase-b_cut-line-fixed_start-view.png`
- `2026-11-20_1125_14_details_door-lintel-inside.png`
- `2026-11-20_1125_14_details_entrance-planters.png`
- `2026-11-20_1125_14_details_entrance-wall-inside.png`
- `2026-11-20_1125_14_details_globe-lamps.png`
- `2026-11-20_1125_14_details_right-wall-windows.png`

**Interface: setup, word card, labels** (21)
- `2026-11-18_1841_02_basic-flow_setup-panel.png`
- `2026-11-18_1842_02_basic-flow_word-card-olives.png`
- `2026-11-18_2235_05_ui-rework_word-card.png`
- `2026-11-18_2236_05_ui-rework_hover-vs-pressed.png`
- `2026-11-18_2240_05_ui-rework_setup-languages.png`
- `2026-11-19_0004_06_phase-a_setup-languages.png`
- `2026-11-19_0007_06_phase-a_learn-cobalt.png`
- `2026-11-19_0158_07_phase-b_soft-colours_learn.png`
- `2026-11-19_1404_08_phase-d_tour_A4_arrival-suggestion.png`
- `2026-11-19_1404_08_phase-d_tour_L1_look-around-markers.png`
- `2026-11-19_1404_08_phase-d_tour_L3_point-to-reveal-uborka.png`
- `2026-11-19_1404_08_phase-d_tour_L5_select-to-listen-card.png`
- `2026-11-19_1404_08_phase-d_tour_L8_save-saved-check.png`
- `2026-11-19_1414_08_phase-d_tour_A4_arrival-suggestion.png`
- `2026-11-19_1414_08_phase-d_tour_L1_look-around-markers.png`
- `2026-11-19_1414_08_phase-d_tour_L3_point-to-reveal-uborka.png`
- `2026-11-19_1414_08_phase-d_tour_L5_select-to-listen-card.png`
- `2026-11-19_1414_08_phase-d_tour_L8_save-saved-check.png`
- `2026-11-21_1720_16_walkaround_saved-words-listen-icons.png`
- `2026-11-21_1720_16_walkaround_setup-at-the-door.png`
- `2026-11-21_1720_16_walkaround_word-card.png`

**Interface: ordering (Use it live)** (19)
- `2026-11-18_1842_02_basic-flow_word-card-olives.png`
- `2026-11-18_1843_02_basic-flow_phrase-cards-on-counter.png`
- `2026-11-18_1917_03_realistic-rebuild_ordering-on-counter.png`
- `2026-11-18_2131_03_realistic-rebuild_final_ordering-on-counter.png`
- `2026-11-18_2238_05_ui-rework_phrase-prompt-on-counter.png`
- `2026-11-18_2308_05_ui-rework_live-compact_looking-at-server.png`
- `2026-11-18_2309_05_ui-rework_live-compact_looking-at-counter.png`
- `2026-11-19_0009_06_phase-a_live-violet.png`
- `2026-11-19_0201_07_phase-b_soft-colours_live.png`
- `2026-11-19_1405_08_phase-d_tour_U1_use-it-live-phrase-helper.png`
- `2026-11-19_1405_08_phase-d_tour_U3_use-this-word-szalami.png`
- `2026-11-19_1405_08_phase-d_tour_U4_add-es-combined-phrase.png`
- `2026-11-19_1405_08_phase-d_tour_U8_step2-say-it.png`
- `2026-11-19_1414_08_phase-d_tour_U1_use-it-live-phrase-helper.png`
- `2026-11-19_1415_08_phase-d_tour_U3_use-this-word-szalami.png`
- `2026-11-19_1415_08_phase-d_tour_U4_add-es-combined-phrase.png`
- `2026-11-19_1415_08_phase-d_tour_U8_step2-say-it.png`
- `2026-11-21_1720_16_walkaround_phrase-card-bigger.png`
- `2026-11-21_1720_16_walkaround_phrase-helper-bigger.png`

**Interface: practice** (9)
- `2026-11-18_1846_02_basic-flow_practice-board.png`
- `2026-11-18_2240_05_ui-rework_practice-board.png`
- `2026-11-19_0012_06_phase-a_practice-magenta.png`
- `2026-11-19_0203_07_phase-b_soft-colours_practice.png`
- `2026-11-19_1406_08_phase-d_tour_P5_practice-matching.png`
- `2026-11-19_1407_08_phase-d_tour_P6_practice-complete.png`
- `2026-11-19_1416_08_phase-d_tour_P5_practice-matching.png`
- `2026-11-19_1416_08_phase-d_tour_P6_practice-complete.png`
- `2026-11-21_1720_16_walkaround_practice-board.png`

**Interface: saved words** (1)
- `2026-11-21_1720_16_walkaround_saved-words-listen-icons.png`

**Tests (LEAF)** (2)
- `2026-11-18_2158_04_leaf-tests_results-panel.png`
- `2026-11-18_2205_04_leaf-tests_all-5-passed-rerun.png`

**Other** (5)
- `2026-11-18_1806_01_first-build-stand-in-shapes_lens-studio.png`
- `2026-11-18_1919_03_realistic-rebuild_paused-checkpoint.png`
- `2026-11-18_2218_05_ui-rework_before-panel-hole.png`
- `2026-11-18_2226_05_ui-rework_panel-hole-fixed.png`
- `2026-11-19_0447_07_phase-b_faces-evidence_new-head-reference-image.png`

**Whole café (stage 17, 22 Nov)**: `*_17_whole-cafe_*` has dollhouse overviews from three corners (ceiling hidden),
the four inside corners, the street facade, the door with NYITVA, just inside, counter wide/close, pastry case, coffee
station, menu board, seating from the counter, tables 2/5/7/10, the gallery wall, both new shelves, window bar, lounge,
back to the counter, ZÁRVA from inside. `*_17_tour_*`: 18 frames of the story tour after the placement fixes.
Not covered: a true Scene-panel wide shot (its camera can't be steered by the agent).

**After the learner tried it (stage 23, 27 Nov)**: `*_23_saved-words_*` is the Menu and the saved words one step at
a time (how to look, categories, a category's words, time ranges, last 7 days, A to Z, the menu in Practice);
`*_23_real-life-help_*` is an outside label in Learn (posta), "You could say" at steps 1 and 4, the table question,
"A … asztalnál ülök." with its blank (at the counter and turned to the tables), table 8 read by looking, the filled
reply and Practice opening in front. Taken by `SHOTS_MenuWords` and `SHOTS_Stage23` after the review fixes.

**Languages and the demo run (stage 24, 27 Nov)**: `*_24_languages_*` is the setup panel's new note, the menu with
Words saved and Languages in one row, the Languages home, the I'm-learning and I-speak lists, and "Deutsch is not
in this demo yet" (taken by `SHOTS_Stage24`); `*_24_demo-video_*` is six frames of `DEMO_Video`: the tram stop
word and the suggestion outside, walking in, the sentence ready at the counter, table 8 read by a glance, Practice
seated at table 8, and the Deutsch note.

**The café-visit redesign (stage 25, 28 Nov)**: `*_25_cafe-visit_*` is the KIFLI KÁVÉZÓ sign, the offer at the
door, the sentence card above the ingredients (empty and built), the server speaking (his subtitle under his face),
the one suggestion after a pause, the learner's own sentence in the strip, the table reply with its blank, table
8 read and the filled reply (taken by
`SHOTS_Stage25`); `*_25_demo-video_*` is frames of the new `DEMO_Video`.

## Reflection notes for the demo (progress, easy, hard, what happened)

Use these when presenting. Picture pairs are in `development-timeline/` (search the file name).

**Progress you can show (before → after)**
- Café: stand-in boxes (`01_first-build-stand-in-shapes_counter-overview`) → realistic rebuild
  (`03_realistic-rebuild_final_counter`) → audited details (`14_details_*`) → full walkaround (`16_walkaround_back-to-counter-overview`).
- People: cartoon barista and diners (`07_phase-b_before_server-cartoon`, `07_phase-b_before_diners-cartoon`,
  `07_phase-b_rejected_*`) → realistic barista (`15_people_barista-*`) → apron and real seated guests (`16_walkaround_*`).
- Interface: first panels with a see-through hole (`05_ui-rework_before-panel-hole`) → bright mode colours
  (`06_phase-a_*`) → soft colours (`07_phase-b_soft-colours_*`) → bigger, readable phrase boxes (`16_walkaround_phrase-*`).
- Flow: the story tour from arrival to practice (`08_phase-d_tour_*`), all LEAF tests passing (`04_leaf-tests_*`).

**What was easy (or easier than expected)**
- The learning logic itself: point → word → listen → save → reuse in a sentence → practise worked early and stayed
  stable; LEAF tests caught regressions every time the scene changed.
- Generated Hungarian voices: one script made all 145 clips under stable names, so swapping in human recordings
  later needs no code change.
- Once a pipeline existed (Rocketbox → Blender → Lens), adding more people was mostly mechanical.

**What was hard**
- Making it look real, not like a game: generated 3D props and people looked toy-like; every area needed several
  rounds (containers, floating items, repeated details, faces).
- People: faces that are comfortable to look at needed real scanned/rigged avatars; seating them believably at a
  small pedestal table (hands on the table, feet clear of the base, two people not colliding) took the most tuning.
- Readability on a narrow see-through display: panels and phrase boxes had to be enlarged repeatedly, and floating
  buttons kept covering other panels.
- Tool stability: Lens Studio froze or crashed under GPU load, paused when minimized, and reset its preview every
  ~50 minutes; long automated test runs had to be timed around that.

**What happened / lessons**
- Design decisions changed with feedback: pinch-only answers became saying it out loud; phrase cards moved onto the
  counter; colours were softened; the café grew (entrance, menu board, coffee station); people were replaced twice.
- Running many helper agents in parallel was fast but overloaded the laptop's graphics card and crashed Lens Studio:
  heavy rendering now happens only while Lens Studio is closed.
- Screenshots and commits were sometimes forgotten until they became written rules in the design brief.
- Chat sessions don't share history; this build log is the shared memory.
- Clarified late: the café and people only stand in for real life in the demo; the product is the learning layer.

## Open items (as of 22 Nov, end of the stage-17 session)
**Next:**
1. The learner looks through the stage-17 screenshots (whole café first) and says what still feels off.
2. The longest caption ("Hányas asztalnál ül?" + "What's your table number? (Turn around: tap an empty table's
   number.)") spans the whole view width at counter distance: readable, but it touches both edges; shorten the
   English or let it wrap.
3. "Duplicate id" warnings: the older hand-made materials no longer warn; the five materials added on 22 Nov
   (Wbw_WindowInterior4/5, Wbw_Art*) report a duplicate of their own id on reimport (the same harmless
   self-duplicate). Check after the next Lens Studio restart whether it is gone.

**Polish (small, optional):**
4. Hair-card edges look ragged up close; long hair/ponytails are stiff in the talk lean (needs Blender, with Lens
   Studio closed).
5. The tram watercolour's destination board has made-up lettering (generated image); regenerate if it bothers.
6. From the street the café is a single-storey box between taller houses (24 Nov: the black sky is gone; a sky
   gradient and a simple 3D street now surround it; on 25 Nov its things became pointable words from earlier
   outings).

**Packages the agent's tool added (27 Nov):** the "Loading Icon Atlas" dialog was answered with Trust and Load.
Installed by PreviewInteractTool on 26 Nov:
- `Packages/Icons.lspkg`, `Packages/Motion.lspkg` (+ `.meta`) and `Plugins/0e1758e5-…/b7e4c1a9-…/IconAtlas/` were
  kept and committed (8b7d1d0, 7300fa7). Nothing in the app uses them.
- `Packages/AiPreviewAgentInteract.lspkg` (+ `.meta`) broke compiling and was moved (not deleted) to
  `C:\LensProjects\_wbw-removed-packages\`. Delete it there, or put it back only together with the kits it expects.
- The project file and `Assets/Scene.scene` were not changed by them.

**Stage 23 is done** (27 Nov): the server-notice change, the real-mouse check outside, the screenshots, the review
fixes, timeline stage 19 on the page and the artifact (version 8). Small things the review left:
- When the Menu is open, the Menu (demo) chip sits behind it, and over an open practice board the see-through menu
  lets the board's words show through. Both are readable; hiding the chip would break "a second press closes the
  menu" (DC1), so it was left.
- The "8 = nyolc" popup is small from the counter (~4 m away), but it is readable.
- In the preview the stand-in café's walls do not block pointing (a park tree behind the wall could be labelled).
  This doesn't matter on the glasses.

**Stage 24 is done** (27 Nov): the Languages screen, the five-tile menu, DEMO_Video (172 s), the review fixes and
the screenshots. Beats in the run without capture: outside 0.0 s, street 9.4, arrive 15.0, learn 27.2, prepare
44.7, order 57.0, table 90.9, practice 117.8, words 148.5, languages 158.5, end 168.0, done 172.1 s.
To record: run DEMO_Video alone from the LEAF panel, Preview large, mouse off the Preview, Preview mic off, and
stop at "DEMO done" (the camera then jumps back to the start pose).

**Stage 25 is done** (28 Nov): the café-visit redesign verified and tuned in the preview, the tests and the
demo run rewritten (138.1 s), DC1–DC7, TOUR_Story and DEMO_Video passing. Left as is: the hesitation is a fixed
2 s; the strip is placed toward his face, so a learner who looks far off to the side sees it at the edge; the
TOUR still looks down at the reply cards before tapping them (a test, not the recording).

**Said it (demo), 30 Nov:** the learner asked why "Say it out loud" and a Said it button sat in front of them. Now
the strip under the reply is a small listening line only, and "Said it (demo)" sits in the corner chip above
"Menu (demo)" while a reply is due (the chip grows upward, its bottom-left corner stays). Checked facing the
barista at steps 1 and 2: the chip stays inside the view and clear of the strip, the line is readable; DC3, DC4,
TOUR_Story pass (1 Dec). DEMO_Video could not run: Lens Studio stopped responding as it started (after five days
open; "pending message cap (256) reached" in the log), so it needs a restart before the demo is run again.

**Before submitting:**
7. The learner records more human voice clips, same file names (`audio-recording-list.md`, 145 clips).
8. Record the demo video (DEMO_Video, about 138.1 s) right after a sign-in refresh (every ~50 min; the log says "Next OAuth
   token refresh"), make the repo public, submit.

**Stage 27, run on the laptop (2 Dec): done.** Results and times per scenario are in `acceptance-checks.md`.
- *DC4 failed first:* "asking for cucumber Expected: Kérek uborkát a szendvicsembe. Received: Kérek savanyú uborkát a
  szendvicsembe." `uborka` is the pickle, cucumber is `uborka_friss`; the test was wrong.
- *The redesign of 2 Dec had gone back to the strip's old 9° start and lost the fit rule of stage 25*, and the
  subtitle had grown by Repeat? and the phrase by its action (~24 cm tall; ~20 cm of view below his face). Now it
  starts 3.5° under his face and scales down evenly when too tall (0.75 at least); nothing is hidden. The inputs
  were renamed (`stripTopDeg`, `stripSpaceCm`, `stripLowestDeg`) because a new input keeps its first value.
- *The corner row was placed for a 13° half-height; the Specs view's is about 18°.* Locked to the corner now (with
  easing it drifted across the middle on every head turn), no plate, outline or text; the icon is 12 % opaque until
  pointed at. The "faint" outline was bright white because a UIKit visual ignores alpha until `visual.transparencyEnabled = true` (found 3 Dec; this line used to say its border always ignores alpha).
- *A LEAF tap on Menu failed once* at the instant the corner pair was rebuilt to add Said it (demo): finish the turn first.
- *Lens Studio* had been open since 26 Nov and was signed out; it stayed responsive for the whole run. The capture window
  is 3838×2038 now, so the preview crop is x 1966–3286, y 381–1889.
- *The timeline page* (`devpost/timeline/`) was condensed on 2 Dec: 21 stages and 108 pictures became 11 and 38 (learner: "the information is repeating
  itself"). Only changes you can see or use stay; every original is still in `development-timeline/`.
**Stage 28, later on 2 Dec (learner's notes on the pictures): done.**
- *"Yes, hide it":* the Listening line and the microphone are on only while he can hear the learner (`someoneListening`
  in `WbwOrderController`, which Said it (demo) uses too). A phrase asked for while he talks is kept and becomes sayable
  when his line ends. Choosing a table mid-line no longer lets him be answered early. "You spoke" needs a visible line.
- *"Can maybe be on a bigger card":* the practice board is drawn at 85 % (was 70 %).
- *"I am doing the word matching while talking to someone … is it a bug":* `SHOTS_Stage27` had opened Practice at the
  counter; the demo opens it at table 8. But the demo's seat there faced the guests at table 10, so it now sits round
  the table's corner, facing the front wall. The menu still opened Practice anywhere: see stage 29.
- *"Follow the story on the screenshots":* `SHOTS_Story` plays DEMO_Video and holds each moment (`_28_story_` pictures).
  The timeline page is now 8 building stages and one visit in 6 steps (14 stages, 44 pictures); two pictures whose
  captions were not true of them were replaced.
- *A LEAF run was cancelled* by starting the next one too early: the preview was slow, so wait for PASSED or FAILED.
Left open: four rare orders of events in the conversation (listed in `acceptance-checks.md`); the one-word and empty
states of Practice were tested (DC11) but not looked at; `run.sh` unit tests were not re-run on the laptop.

**Stage 29, 2 Dec (learner: "Yes, make it wait"): done.**
- `inConversation` in `WbwOrderController`: from the greeting to the end of the goodbye, while the learner is near him
  (260 cm, let go at 300 cm so a swaying head does not flip it). `WbwMain.selectMode` refuses Practice meanwhile, and
  the menu tile is dim, not pressable and reads "Practice words later"; it comes back while the menu is open.
- *"Too specific to this one type of situation":* it first read "Practice after ordering". The picture was retaken
  on 3 Dec after a restart (Lens Studio, open since 26 Nov, froze on the first retake). It is on the timeline page, stage 12 (45 pictures).
- *UIKit:* a toggle button paints itself in its default state on start whatever `inactive` says, so `inactive` is set
  again 0.02 s later (found by code review, seen fixed in the picture).
- Not done: a Practice round opened far away stays open if the learner then walks up to him.

**Stage 30, 3–4 Dec (learner: "it's not a game"; then, after trying the real Specs, the menu on the palm; then "less
like a quest that I start, more like something actually useful"): done.**
- *Not a game, in any order (3 Dec, commit b9f3f65):* pointing at anything in sight names it and says it, from the first
  frame, in any mode or none; street and park words never answer from inside; five languages; a roomier café; quiet
  DEMO cards; a gentle "Café detected · Need help here?" at the door.
- *Lens Studio 5.25.1 (4 Dec).* The learner installed it and the project opened in it. What changed: the preview tools
  now default to a hidden "Headless Preview" (pass `previewName: "Preview 1"`), the LEAF panel is not installed (so
  `LeafIndex` got a "Run at start" field that starts one scenario in the editor only; it is cleared before saving), and
  after the upgrade Lens Studio re-compressed every texture for about 1.5 hours (EtcConvertor). That, plus five stray
  `find /` searches started by helper agents, made the preview so slow that the learner's clicks on the start panel
  were lost. The searches were stopped and the compressor set to idle priority; real mouse clicks were then checked
  to work. Lens Studio also rewrote some project files itself (`.gitattributes`, `.gitignore`, script `.meta` files,
  the packages); those are committed apart from the work.
- *No start panel (4 Dec):* "I'm unable to even click on it … something that looks too much like a game." Nothing has
  to be started: the Lens opens in the pair used last, and the language is changed from the palm or the full menu.
  Recognising the language by itself was left as a later idea ("we don't need to overcomplicate this").
- *The menu on the palm (4 Dec).* On the Specs the learner saw the system's menu "basically right in my palm … then I
  would look up and see the full menu", and asked for the same: "pull up and put down the menu … see a hand, it is on
  the hand". `WbwPalmMenuUI`: four round buttons in the palm (Home, the language, Sound, Menu); looking up from the
  palm, or Menu, opens the full menu where the learner looks. In the preview the DEMO Menu card (or M) raises a drawn
  left hand (made from a picture generated in Lens Studio, cut out, "DEMO hand" under it) and then reads "Put down".
  On the glasses `WbwRaiseHand` finds an open, flat palm facing the eyes and looked at, and `WbwSystemMenu` registers
  the Lens with the system's own palm menu (SystemMenuModule); when that works the Lens leaves the palm to the system.
  Neither can be tried in the preview. The registration answers in the preview ("states known: true").
- *Review (22 findings, each checked twice), fixed:* the hand detection (strict open-palm check, a looser angle while held,
  no flicker while a button is being pressed, the menu not popping up again before the hand drops); Home also answers
  the arrival offer; no offer while the hand is up; the drawn hand comes up where the learner looks, even looking
  down, and swallows presses so nothing behind it is pressed; a word card closes when the hand comes up; buttons do
  nothing while the hand is going down; the system menu handler is attached before it counts as ready; leftover
  setup-panel wording in code and tests.
- *Looked at, every area (23 walkaround views):* the NYITVA sign read as dim green on grey-brown from the street → light
  cream letters (`WbwSignageUI`). Two badly aimed views (tables 4, 8, 12 and the window bar) were re-aimed. The dark
  green shape outside a window is the mound at the foot of a park tree. Nothing else needed fixing.
- *Tests:* DC1–DC13, the walkaround, DEMO_Prepare + DEMO_Video (147.4 s) and the 18 unit tests pass (see
  `acceptance-checks.md`).
Left open: the palm menu and the system palm menu on the real glasses; the root `README.md` still describes the
start panel (not edited in this session).

**Stage 31, 4 Dec (learner: "it still shows the starting panel, like I detected you are here, do you need help? … I don't
want to completely remove it, but make it a bit less decision in one place … a pin and the location, café detected, and
under on a separate panel something like do you need help ordering?"): done.**
- *The arrival, split in two.* A pin chip, *Kifli Kávézó · café*, a little above the line of sight, fades after 6 s
  (`WbwToastUI`, now sized to its words so the pin sits next to them). Under it, on its own small card, one offer:
  *"Ordering? I can show you what to say."* with **Help me order** and a quiet ✕ (`WbwSuggestionUI`), gone by itself
  after 12 s. Practice and the language left the card: they are in the palm. Whoever already has a mode on gets only
  the pin. The learner's other idea, live translation of what people say with suggested replies, was set aside
  (they found it "not realistic or helpful" themselves; it would also need speech recognition this build does not have).
- *README:* rewritten for five languages, no setup, the palm menu and the new arrival; the honest audit's corrections:
  no microphone is wired in this build ("Said it (demo)" stands in, on glasses too), the DEMO cards show on glasses
  too, the system palm menu opens the full menu (the four buttons are the fallback), on Specs the stand-in café is a
  full-size walk-through (about 7.6 m to start outside), Practice with nothing saved opens Starter words, and it has
  been tested in the preview only.
- *Audit (4 Dec, before submitting):* close to ready, not yet. Main gaps: `main` is 13 commits behind this branch, the
  README pictures from 2 Dec, and a few game-like touches left (the menu's "Current mode" line and colours, the
  Practice counter and match sounds).
- *Tests:* DC1–DC13 and DEMO_Prepare + DEMO_Video (129.4 s) pass (see `acceptance-checks.md`).
- *Picture:* `development-timeline/2026-12-04_0748_31_arrival_pin-chip-and-ordering-nudge.png`, timeline page stage 16.

**Stage 32, 4 Dec (learner: "do the game-like cuts next … I want to record the demo tomorrow, so pls make sure it is
well done"): done.**
- *Game-like touches cut.* The menu's "Current mode" line and its "on" mark are gone; the modes keep their own colours
  (the learner: "i think we can keep them in separate colours"). Icons: Learn a signpost, Practice a refresh arrow, Use it
  live speech bubbles (it was a café cup, "not always accurate"). Practice: no "x / 4 pairs" counter, no success
  jingles (the word itself is still said), "New round" became "More words", and a matched pair dims quietly in its own
  shape and can no longer be pressed, instead of turning green. No pop when the palm comes up; Save clicks like any
  other button; the "how to begin" hint in Use it live is gone. The line under the café's name reads *Pékség · Kávé*
  (bakery · coffee), like a real sign, instead of the app's name.
- *The other guests are silent.* Pointing at a person no longer names them. Taking them out of the pointable things
  made the pointer name the chair behind them and labels draw over them (found in review), so they stay in the
  pointer's way but say nothing (`SILENT_WORDS` in `WbwPlaceWords`).
- *The Practice board.* Its note ran off the panel (the learner's screenshot). Widening it made "the board too big,
  and the buttons on it too small", so: the board back at 85 %, bigger cards (4.8 cm tall, 1.55 cm apart), the note
  wraps to two lines, labels centred, the board centred where the learner looks. Checked in the preview.
- *Text that could leave its panel (learner: "check for the same kind of issue in all the panels").* An audit of every
  panel in all five languages found three: saved-word tiles (more room for the word; one full-width column only when
  a word would not fit half the width; checked in French, where "le gâteau aux carottes" fits at full size), the pin
  chip (shrinks a little rather than run out), and the reply card with its gap (now measured at the size it is drawn).
- *Tests:* DC1–DC13 and DEMO_Prepare + DEMO_Video (124.5 s) pass. DC5 now checks that a matched card cannot be pressed
  (it used to tap it and expect nothing to happen). Every demo beat was looked at in the preview. The unit tests were
  not re-run: no TypeScript compiler on this laptop, and the store and review code did not change.
- *Recording:* `recording-sheet.md`: preview settings, how to start the run without the LEAF panel, beat times, and an
  intro and a close to read over it.

**Stage 33, 4 Dec, late evening (learner: "make a full sort of like test run of the story … under 3 minutes … help me
write the script"): done.**
- *The showcase run.* `DEMO_Video` was rewritten, modelled on the Small Wins demo, as one visit that runs hands-free in
  about 2 min 42 s: a quiet look down the street and the tram stop's word, the pin and one offer at the door, ham and
  olives pointed at and saved, How do I ask? on the olives and then the latte, the barista read with the meaning under
  his words, each answer heard and then "said", help after a pause, table 8 and Sit here, two new words matched at the
  table while waiting, the saved words by date and by category, the palm menu, French, and a quiet view of the café.
  It leaves timed quiet gaps for a voice-over and logs `DEMO beat`, `AUDIO <clip> start …` (every sound the Lens
  plays, by wrapping `playVoice`/`playSfx` for the run) and `QUIET <name> …`, so the voice-over can be fitted to a take.
- *The voice-over.* `voiceover-script.md`: a pitch in 19 short lines, each on a cue, never over the Lens's own voices or
  over a sentence that has just appeared to be read, with what each line stands on so nothing is overclaimed.
  `recording-sheet.md` has the new timeline.
- *What made it feel like a game (the learner, after watching the first take):* "when I'm ordering from the barista and
  then I click on a button … it replays … That's a nonsense … when they talk, then I can obviously see what they said
  and see the translation … I don't need to click on a button". The **Repeat?** button on the subtitle is gone from the
  app (caption, order controller, ask model, scripted barista); his subtitle and its meaning are simply read. And
  matching all the pairs, leaving and reopening the board was not how a learner would use it: the demo now matches two
  new words "while I'm waiting" and closes the board when the order arrives, then shows the saved words newest first,
  oldest first and by category. The wrong-pair "Try again" moment was dropped from the demo too.
- *One picture style (learner: "some of them are colorful, playful emojis, and some of them are this white sort of
  symbols … make sure that the rest, like tree and flower, then also using a similar style").* The street, park and
  café place words and the earlier-outing samples used white Material symbols. A check of every word found 57 such
  words; each got its own flat-cartoon drawing in the existing style (256 px, brown outline, soft fills;
  `agent/staging/draw_illustrations_3.py`, drawn with Blender's bundled Python and numpy, no GPU render). Every word
  now takes its picture by its own id, `WbwWordIcons.ts` was deleted, and white symbols are left only on buttons and
  controls. The croissant first looked like buns and the zebra crossing like stairs; both were redrawn.
- *The DEMO hand* is now a woman's hand; checked in the preview that the four buttons sit on the palm.
- *Problems and fixes.* The first take ran 195 s; the beats were tightened to 159–174 s (runs vary by about 10 %).
  Table 8's number was said twice (the look and the tap both read it); the look is held off during that turn. DC4
  failed after Repeat? went, because the listening line needs a phrase and Repeat? had supplied one; the test now
  waits for the "Itt eszem." reply. The drawing script first skipped every picture (an empty "only" argument meant
  "only the word ''").
- *Tests:* DC1–DC13, DEMO_Prepare + DEMO_Video (161.6 s) and SHOTS_Story pass (see `acceptance-checks.md`).
- *Open:* the learner is recording more natural voices; when they are on GitHub, pull them, run DEMO_Prepare and
  DEMO_Video again and re-time the voice-over and the recording sheet.

**Stage 34, 5 Dec (learner: "the voice to GitHub now … if you see the changes, just pull … triple check how it
feels now. Does it still have the game elements that I pointed out before? … the person I'm interacting with is
repeating itself. Like this is not realistic … read through the entire conversation history … point out anything
that you think I would be unhappy with").**
- *The new voices.* The learner pushed Hungarian clips made with Telnyx voice clones (Szonja for the learner, Levente
  for the barista). Pulled; Lens Studio reloaded all 189 changed files by itself (same names, no code change), and
  the run's `AUDIO` lengths matched the new files. The clips are longer, so the demo's gap after the first saved word
  was widened (1.2 s) and the voice-over and recording sheet re-timed. README credits updated.
- *The audit.* Every user message in every session was mined and checked against the code and the live preview by
  parallel agents, with skeptics trying to refute each finding. What the learner would have been unhappy with, and
  the fixes:
  - The barista repeated himself: coming back after looking away made him say his line again; 4 s after the goodbye
    he greeted "Jó napot! Mit kér?" again; after a change of order he re-asked "here or takeaway?" even when it was
    answered. Now his last line is only shown again (a reply he had not started yet is said, once), he stays quiet
    after the goodbye until the learner asks for something new, and a change goes on with the open question.
  - Sounds nobody asked for: a pop on arriving (removed), and a glance at a table said its number (now only a tap
    does). A tap that should speak but didn't: a Hungarian practice card now says its word.
  - Things that looked like game controls or replay buttons: the speaker icon beside his subtitle (removed); the
    arrival's café-cup icon became speech bubbles.
  - Text and pictures: "Actually, i'd like …" (capital I kept); the croissant phrase card had no picture; a card
    without a picture kept empty space; 10 pictures did not read as their word (sandwich drawn as a burger, coffee
    machine like a toaster, small/large as grey blocks, pickles = fresh cucumber, counter, pharmacy as a symbol tile,
    zebra crossing, pavement, café = shop): redrawn in the same style (`agent/staging/draw_illustrations_4.py`).
  - Sizes: palm buttons 3.3 cm (were 2.9) and 0.7 cm apart, arrival buttons 3.8 cm, the phrase ✕ 3.4 cm, menu gaps
    1.1 cm, the two corner DEMO cards 0.9 cm apart; the pager's Previous got its arrow, and page buttons that can't
    be used fade.
  - Leftovers of Repeat: the unused clip and five unused jingles left the audio table; the design brief no longer
    describes "Elnézést, megismételné?".
  - The demo's camera whipped round (a 180° turn in 1.4 s): head turns are now never faster than about 60°/s.
- *Tests:* DC1, DC3, DC4, DC5, DC6, DC10, DC11, DC12, DC13 and DEMO_Prepare + DEMO_Video (159.9 s) pass (see
  `acceptance-checks.md`). The voice-over and recording sheet follow the 159.9 s run.
- *Left for the learner:* the voice-over is not yet in their own words (a cloud session is rewriting it); the README
  has no demo-video link or copyright line yet; `n_10.wav` still seems to be the old voice; "Try again" in amber and
  the demo samples' invented "yesterday" dates were kept on purpose and are open to change.

**Stage 35, 5 Dec (learner: "rebuild the DEMO_Video LEAF run so the picture matches what I'm saying … aim for the
run to be about 2:50"; then "when i click on a word, and then i click on how do i use, i cannot easily go back to
the 'main' menu of the word to save it"; then "at the beginning don't need to aimlessly look left and right on the
street … walking towards the café, and then go in, check out some of the pastries, click on the sandwitch, how do
i order, hear it, go up and order a sandwitch").**
- *The pitch run.* `DEMO_Video` rebuilt for the new voice-over (a pitch in three parts, PR #1). Part A (the learner
  talks, 0:00-1:15): across the road from the café, over the road while the car's and the bus stop's labels show
  (there is no bus in the street: the stop stands in), the bicycle and the door's "Nyitva" sign, "Ordering?" closed,
  two pastry labels, the sandwich's card heard and saved, How do I ask? heard, up to the counter. The barista
  cannot notice anyone until part B (the run throws if he spoke). Part B (the app speaks, 1:15-1:48): greeting,
  the sandwich said, "Mit kér bele?" answered with ham, cheese and tomato in one phrase, "Elvitelre, kérem.",
  "Jó étvágyat!", no table question. Part C (the learner talks, app muted in the edit, 1:48-2:49): seated at
  table 8, Mixed review with two pairs matched, Words saved by date, by category (Café) and A to Z, a slow view
  across the café. Every stretch is timed for its lines at 150 words a minute and prints `QUIET`; the two short
  app sounds in part A print `GAP`. 169.4 s.
- *Several fillings in one phrase.* Asking for a second and third filling while he waits for "Mit kér bele?" now
  grows the one phrase ("Kérek sonkát, sajtot és paradicsomot a szendvicsembe.", built by the phrase helper's
  grammar, up to four), and the scripted barista takes all of them (`WbwAskModel.fillingsPhrase`,
  `WbwOrderController.askFor`, `WbwDemoBarista.hear`). The barista's behaviour is otherwise unchanged.
- *Back to the word.* A phrase opened with How do I ask? from a word card has a back arrow on its left; it closes
  the phrase and reopens that word's card silently, so the word can still be saved (`WbwPhraseChoicesUI`,
  `WbwOrderController.backToCard`, `WbwLearnController.reopenAskedCard`). `DC4` checks it.
- *Tests:* DC3, DC4, DC12, DEMO_Prepare + DEMO_Video (169.4 s) pass. The voice-over script has the times next to
  each section; the recording sheet describes the new run and the editing (part C muted).

**Stage 36, 7 Dec (learner: the suggestions are "too much for the eye to understand which one is important";
"the translation right where it happens … above him, maybe on the right side … a specific symbol"; "it needs to
be waiting for the barista to finish the sentence"; "the subtitles … are there for too long"; "the suggestion
panels … look bigger than the translation panels"; and a final video that shows the Scene, not only the Preview).**
- *Conversation layout.* His subtitle stays under his face and fades `captionLingerSec` (4 s) after each line.
  The suggested reply hangs above his head on the right, kept inside the view, with a speech-bubble symbol
  (`forum.png`) before its prompt; its words use the subtitle's size, it is drawn at 0.88 of the subtitle's scale
  and has no picture while talking, so it never looks bigger. A reply asked for while he is still speaking waits
  until his line ends. "Listening…" moved to the top-left corner (`WbwOrderController.placeReply`,
  `WbwPhraseChoicesUI`).
- *Recording problems and fixes.* (1) Takes ran 30-50 s slow: three extra, empty Lens Studio copies had been
  started by the computer-use "open app" call (one per call) and used about half the CPU. Ended them; never use
  open_application for Lens Studio, bring its window forward instead. (2) Even after a restart, the order and the
  practice part run long (each tap in the preview takes almost a second), so the raw take is about 208 s.
  (3) A small Claude window sat over the preview in one take; minimize it before recording.
- *How the final video is made* (scratchpad scripts, not in the repo): ffmpeg `ddagrab` records the whole screen
  (GPU, light on the preview) while Demo 2 runs; the first 3 s are the whole Lens Studio window; until the palm
  menu (0:54) the Scene panel is shown beside the Preview as a slow "drone" flyover made from sharp Scene panel
  shots (the Scene camera cannot be flown smoothly from outside); then the Preview alone. The take is re-timed
  piece by piece onto the voice-over schedule (beats and the barista's lines land on Sonnia's guide; the gaps
  between his lines and the saved-words browsing play up to about 2x), and the app sound is rebuilt from the
  `AUDIO` log lines and the clips, so voices are never sped up. Result: 2:56.3,
  `devpost/demo-preview/WordByWord_demo_final.mp4` (plus a copy with part C muted; videos not committed).
- *The drone, flown for real (v2).* Learner: start high up, zoom in and come down, follow the street to the café
  door, then the Preview alone; "not a slideshow", and not starting so far out that the block is a tiny spot.
  The Scene camera *can* be flown smoothly after all: a script sends Windows mouse input straight into the Scene
  view (right-drag orbits, Alt + right-drag dollies), using absolute cursor positions (relative moves get pointer
  acceleration) and one continuous right-button drag made of eased segments: swoop, dive along the street, drift
  over the road, on to the café corner, turn to face the door, push in to the glass. Lessons: reset the view to a
  fixed start first (Reset to Home, then Zoom to Selection on `DoorGlass`; with nothing selected the flight goes
  wrong); the mouse wheel is unreliable; Windows sleeps in 15.6 ms steps unless `timeBeginPeriod(1)` is set; the
  Claude window must be minimized or the input lands on it; the Scene view redraws at only 6-10 fps, so the flight
  is recorded at a third of the speed and played back 3x with motion interpolation. Result: the Scene flies down
  beside the Preview from 0:03 to the door at about 0:20, then the Preview takes over (2:56.3,
  `devpost/demo-preview/WordByWord_demo_final_v2.mp4`, not committed). Joint visualization and the counters were
  hidden for the take and turned back on afterwards.
- *Voice-over opening.* Line 2 is now "I built it in Lens Studio. This street and café stand in for the real
  world you'd see through the glasses." The LA pop-up moved to line 13, with the note that on real glasses the
  café and people would be real.
- *Voice-over with Telnyx.* Sonnia's recording fell through, so the 14 lines (with the guide's small trims) were
  made with Telnyx text-to-speech (an Ultra voice the learner chose; the key lives in a user environment variable,
  never in the repo). One clip per line, placed at its start time. `voice_settings.voice_speed` had no effect, so
  the pace was eased with short `<break>` pauses between sentences and a 5% slow-down (pitch kept) on the lines
  with room; every line ends inside its slot. Mix: app sound low in part A, full in part B (no voice), muted from
  2:06; about -16 LUFS overall. `devpost/demo-preview/WordByWord_demo_final_v2_voiceover.mp4` (not committed).
- *The narration, redone (v4).* Learner: the first Telnyx voice was "lethargic": long pauses, big breaths, drawn-out
  word endings, almost whispering; "more like a sales pitch". The voice is a clone of Sonia's own voice, and a clone
  keeps the pacing of its source recording, so the speed setting (`telnyx.voice_speed`, found in the OpenAPI spec)
  had no effect. What helped: the `happy` emotion (`telnyx.emotion`), no `<break>` tags, and long pauses
  shortened afterwards. A first fix cut each line short at its pauses and clipped soft word endings. So part A and
  part C were then generated as **one continuous take each** (more context, more natural intonation) and split only
  at real pauses between sentences. Telnyx speech-to-text (segment timings, `distil-whisper`) finds the line
  boundaries and checks every line's words (three cuts first landed on a comma pause and were moved to the sentence end).
  Learner's other notes, all fixed: the voice talked over the app's own words ("Tap it to hear how it's pronounced"
  while "szendvics" played), so the voice now stops for each app sound and each instruction lands on its demo
  action; the palm menu hold looked stuck, so the L.A. story now plays over it; and she did not learn to build at
  the L.A. pop-up: she got her pair there and asked for feedback, and the palm menu came from that. A
  five-reviewer check of every line against frame strips (plus a verifier) found more: lines describing screens
  that were not up yet (the saved-words sorts, "the café and the people" over lists), an overclaim ("works with any
  two languages", now "built for any two languages"), a phrase that sounded AI-written ("It doesn't just
  teach"), 4-5 s silences over a still picture, and 4 s of silence after "Thank you for watching". Final lines and
  times: `voiceover-script.md`, "The final narration".
