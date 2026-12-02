---
status: approved
---

# Design brief: Word by Word

<!-- Filled in by plan-lens from the learner's interview. Use the learner's words. Mark any value they didn't choose as (default). -->

## The one spatial moment
I'm standing at the sandwich counter of a bakery-café. Three or four ingredients I could order, like ham, olives and pickles, have subtle brackets. I aim at the olives and pinch, and a card opens with a little drawing, "olives → olívabogyó", an example sentence, and my own voice saying the word. I save it. A minute later, when the server asks "Mit kér bele?", I answer with phrases built from the words I just collected ("Savanyú uborka nélkül, kérem"). Then I sit at a table and practise those same words in a matching game while I wait.

(2 Dec: the built app no longer builds the answer from collected words. When the server asks, the learner gets one ready phrase for what they want; see "Use it live" below.)

Audio is a generated Hungarian voice at first, with the learner's own recordings as a backup.

The idea behind it is vocabulary-first learning, the way children learn: lots of words, linked to real things and their sound, with grammar coming from example sentences and real exchanges. Inspired by the Hungarian *Napszótár* books (10 words a day, grouped by everyday topics), Krashen's comprehensible input, and Willis's lexical syllabus.

## Why it belongs on glasses
- Uses: **shares your view** (the word is on the thing you're looking at), **draws in the world** (labels and cards sit on the counter and tables), **leaves your body free** (you keep your eyes up and your hands low while ordering).
- Why it's better than the phone or laptop version: on a phone you'd have to look down, type or photograph the item, and break the conversation with the server. Here the word and its sound appear on the real object, and the phrase you need is in front of you while you talk, with a subtle pinch and no pointing or waving.

## Product or overlay
- Type: **overlay**. It responds to a real café and real objects. The practice game is a small product on top.
- What the real version would sense: location (the glasses know you're in a café, with permission) and the camera plus an AI model that picks out only food and drink you could order, not the tongs, glasses or containers. Later it could suggest context-aware words and phrases for any place: restaurant, bar, gym, shop.
- Stand-in for the preview: **the whole café is a virtual scene, and the café context and object identities are supplied in advance.**
  - As the learner reaches the café's door, one polite card asks "Looks like you're at **Kifli Kávézó**. Want help ordering?" with a muted "Location is simulated in this demo" (28 Nov, replacing the "📍 Café detected (demo)" toast: the learner could not tell the glasses had recognised a café). The sign over the door reads KIFLI KÁVÉZÓ.
  - Each learnable object carries its word, translation, illustration and audio ahead of time. Objects with no word attached (tongs, containers, glasses, cutlery) never highlight. This stands in for AI recognition.
  - The server is a scripted stand-in, kept separate from the help (2 Dec). On real glasses the person at the counter says whatever they say; the help never reads the demo script to decide what to show. It reacts to the line the server just said and to what the learner asks for.
  - Two small, faint buttons in the bottom-left corner stand in for what the preview cannot sense: "Menu (demo)" for raising an open hand, and "Said it (demo)" for the server hearing the learner. They are not product.

## Where things live
Real-world scale, centimeters. The user starts **outside the café entrance**, facing the door (added during the build at the learner's request; first planned as a start at the sandwich counter, which some tests still use).

- **Entrance (the arrival):** a wooden glass door in the left wall, right beside the pastry case. On the door's glass hangs a two-sided flip sign: **NYITVA** (open) faces the street and **ZÁRVA** (closed) faces the café, like a real shop's sign. Both sides are learnable words. The door swings open as the user comes close and closes behind them, so looking back from inside shows ZÁRVA. Outside: a strip of pavement, two planters and a green "KÁVÉZÓ" name board over the door; inside: a doormat. From the door the user walks along the counter: pastry case → sandwich counter → coffee station.

- **Setup panel (first launch):** "I speak: English. I want to learn: Hungarian." Floats about 70 cm in front at start, a little below eye level, about 40 × 25 cm (default). Only English → Hungarian works in the demo. A small muted line under the choices says "Change them any time in the menu: Languages" (27 Nov; it first said "More languages soon").
- **Café layout** (one room, first planned at about 6 × 6 m; made larger and more spacious during the build at the learner's request, with clear walking space and the lounge well away from the counter):
  - **Sandwich counter:** directly in front of the start position, about 100 cm away. Counter about 90 cm high (default). Ingredient containers are visible in a row along the counter top: ham, salami, roast chicken, cheese, meatball, lettuce, spinach, tomato, peppers, cucumber, olives, pickles, onion, mayonnaise, mustard, with bread loaves behind them (default bread, not selectable as a choice). Salami, roast chicken, peppers, cucumber and mustard were added during the build so the choices feel like a real sandwich bar.
  - **Pastry display:** to the left of the sandwich counter, same counter line: a glass pastry case with **clear** glass so every pastry is visible (wooden base, stone top, thin copper frame, a glass shelf): pretzels (perec), cocoa rolls (kakaós csiga), savoury scones (pogácsa) and croissants, and the carrot cake (répatorta) on top under a glass dome. Bread and sandwiches on a stand beside it. Learnable: kenyér, szendvics, perec, kakaós csiga, pogácsa, répatorta. (Clear glass and the dome were asked for by the learner: cakes must be covered.)
  - **Wall menu board:** a large chalkboard on the back wall above the counter: "MENÜ", drinks (tejeskávé 990 Ft, presszó 690 Ft, forró csoki 1090 Ft) and cakes and pastries (répatorta, perec, kakaós csiga, pogácsa) with prices. The three drink lines are learnable (pointing at the line reveals the word); the pastries are learned on the real items.
  - **Coffee station:** to the right of the sandwich counter and part of the **same counter run** (same green panels and marble top, no gap; bigger than first planned). Espresso machine with a grinder (kávédaráló) beside it and cups (csésze) warming on top, three milks along the front edge — oat milk (zabtej), almond milk (mandulatej) and a glass bottle of cow's milk (tej) — small and large cups, a coffee cup, water, takeaway cup stacks and a small plant. Inspired by the learner's three coffee-bar references (`devpost/references/README.md`).
  - **Server:** a realistic adult man standing behind the sandwich counter, facing the user, about 150 cm across the counter: a textured, rigged Microsoft Rocketbox avatar (MIT licence, see `licenses/`) in an ordinary white shirt and dark trousers. He breathes and shifts his weight, gestures and moves his mouth while he speaks, blinks, keeps eye contact with the learner and nods when they answer. When he speaks, his line plays as audio with a short caption in front of his chest, like a subtitle (Hungarian, with English underneath in smaller text). (Changed 2026-11-22: above his head it covered the menu board's text; beside his head it ran off the narrow view.) (Changed during the build: first a generated static figure, which looked like a cartoon; the seated diners get the same treatment next.)
  - **Seating area:** behind the user (they turn around to see it), about 2.5 to 4 m away. Six to eight small tables, each with a clear, large number card standing on it (about 15 × 10 cm, readable from about 3 m). Tables **4, 8 and 12 are empty**. The others (e.g. 2, 5, 7, 10 (default)) have seated virtual diners and can't be selected. No table 13.
- **Highlights (Learn and Use it live):** subtle brackets or a soft outline drawn around the object itself, staying attached to it as you walk. Only three or four of the nearest learnable objects in view are bracketed at a time.
- **Name label (point to reveal):** when the user points at an object (mouse hover in the preview), its Hungarian word and English meaning appear immediately in a small label floating close beside the object, with a discreet bracket or short connector, e.g. "uborka / cucumber". No click is needed and pointing plays no sound, so sweeping across the ingredients stays quiet. Pinching/clicking the object or its label opens the word card. Pointing works the same in Learn and in Use it live (2 Dec), so the learner can look something up mid-conversation. See the learner's storyboard: `devpost/references/07-interaction-storyboard.webp`.
- **Word card:** opens next to the object it's about, slightly toward the user, about 60 to 80 cm from the user, compact. Shows the Hungarian word (large) and the English word, plays the pronunciation once when it opens (the Listen button shows "Playing…" with a pulsing speaker meanwhile), and offers "Listen", "Save" (becomes "Saved ✓") and, for anything you can ask for (a drink, a pastry, a sandwich filling, the table), "How do I ask?". Words from earlier outings (street, park) open already saved and have no "How do I ask?". No mode chip and no status sentence on the card (25 Nov readability pass). Only one card is open at a time, and it stays steady while the user moves their hand or cursor to its controls. (2 Dec: "How do I ask?" replaced the generic "Use it live →" link. First planned with an illustration, an example sentence, ▶ and Save.)
- **The one phrase (Use it live, 2 Dec):** "How do I ask?" shows ONE phrase for that item, in correct Hungarian, with English underneath, e.g. "Egy tejeskávét kérek." / "A latte, please." A sandwich filling uses its form inside the sentence ("Kérek uborkát a szendvicsembe."; uborka → uborkát, szalámi → szalámit). If the learner asks for something else after ordering, the phrase becomes a change of mind: "Inkább egy forró csokit kérek." / "Actually, a hot chocolate." There is no sentence building: no pattern switch, no "and", nothing to assemble. In Learn, "How do I ask?" opens Use it live with that item; in Use it live it shows the phrase at once.
- **The conversation strip (Use it live):** the learner said "I keep looking down at the card when I am ordering; in real life I shouldn't need to change where I'm looking" (28 Nov). While the server talks, everything sits in one column in the line of sight to his face, about 80 cm away, its top just under his face (3.5°): his subtitle (Hungarian, English underneath, with a small "Repeat?" at its right), then at most one phrase, then a small listening line. One phrase at a time; his face stays clear above it. It re-places when the learner steps aside. The column never runs past the bottom of the view: when subtitle and phrase would not both fit, the subtitle (already heard and read) gives way to the phrase.
- **The phrase card:** one card with a small label above it that says why it is there: "To ask for it, say" (the learner asked), "You could say" (a suggestion after a pause) or "To ask them to repeat, say". A request shows a small picture of the item next to the Hungarian. Tapping the card plays it when there is a clip and sound is on; it never counts as an answer.
- **Practice board:** a compact panel floating upright just above the user's table, facing them, about 65 cm away (learner, 2026-11-22; first planned at 50 to 60 cm), about 45 × 30 cm (default); in front of the user if the table is not in front of them. Two to four pairs, only from words the learner saved (2 Dec): on the left the illustrated Hungarian words, on the right their English meanings, shuffled, with no illustrations. A progress line on top, e.g. "1 / 2 pairs". With fewer than two saved words it says "Save 1 more word first" with "Menu → Learn, then Save".
- **Mode menu:** "Current mode" with the mode's name at the top (changes as soon as another mode is picked), Learn / Practice / Use it live, then **Words saved** and **Languages** side by side in one row (27 Nov: five full-width rows ran off the bottom of the Specs view at 55 cm), and a **sound toggle** in the header next to close (2 Dec). It follows where the user looks while open and holds still while they point at it. On Specs it appears next to the raised hand.
- **Demo stand-ins (1 Dec, learner: "these buttons don't exist in the real app… never in front of the face… small, see-through, in the corner"):** "Menu (demo)" (for raising the hand) and, while a reply is due, "Said it (demo)" (for the server hearing the learner) are one small, faint row pinned to the bottom-left corner of the view, in every mode, with no mode chip.
- **Saved-words viewer (Words saved):** one step at a time (26 Nov, after the learner found the all-in-one page overwhelming). It opens on "Saved words" with three choices only: **By category**, **By date added**, **A to Z**. By category lists just the categories in alphabetical order (Café, Park, Street) with their word counts; picking one shows its words, A–Z. By date added lists just the time ranges (Most recent, Last 7 days, Last 30 days, All) with their counts; picking one shows its words with a Newest first / Oldest first switch. A to Z goes straight to every word in Hungarian alphabetical order. A word list shows up to six words (picture, the Hungarian word in bold, the meaning; "when" only by date) and a pager only when there is more than one page. Back steps one level up; close closes. Tapping a word plays it. The words the learner saves are kept in the Lens's persistent storage, so they are still there after closing and reopening the Lens (2 Dec). For the demo, 12 street words and 12 park words from "earlier outings" are shown next to them.
- **Languages (27 Nov, learner):** Word by Word is not a Hungarian app; Hungarian is the demo's language. "If I'm an English speaker and I'm travelling to Germany, I would be able to switch to German." The menu's Languages opens, one step at a time like the saved-words viewer, on **I speak: English** and **I'm learning: Hungarian · Magyar**, with "This demo includes English → Hungarian. Change them any time." Tapping a row lists the languages in two columns (English, Magyar, Deutsch, Español, Français, Italiano; native name over the English name), the current one ticked. A language without a word pack in the demo says so ("Deutsch is not in this demo yet. Its words and voices would come as a pack.") and does not switch. Same size and distance as the saved-words viewer (38 cm wide, about 80 cm away, following the gaze). Only the look is built; there is no second pack.
- **Viewers over Practice:** Words saved and Languages open about 80 cm away, behind a practice board at 65 cm, so the board tucks away while either is open and comes back when it closes (27 Nov).

## Look and feel of the café
The learner chose six reference photos, saved in `devpost/references/`. Open them before building the environment and match their mood: a warm, cosy, slightly retro European bakery-café.
- **Counters** (`02`, `03`, `04`): glossy **deep-green tiled** counter fronts (square or subway tiles) with light stone or steel tops. Pastries sit on wooden boards on top, and a glass display case holds cakes. The sandwich counter uses the same green tiles, with the ingredient containers in a glass-fronted row.
- **Walls** (`02`, `03`, `04`): whitewashed **brick** and warm **stone**, with **wooden shelves** holding bread baskets, coffee bags, jars and small plants, and a chalkboard menu.
- **Coffee area** (`05`, `06`): a **red espresso machine** as the eye-catcher, stacked white and orange cups, a pink-red neon **"COFFEE"** sign on white tiles, bar stools with tan leather seats, and a **black-and-white checkerboard floor** under the coffee bar.
- **Lighting** (`01`, `03`, `04`): warm, golden. **Opal globe pendants** over the counter, copper pendants and clusters of bare **Edison bulbs** over the seating.
- **Seating** (`01`, `03`): a mix of long **rustic wooden tables with tan leather chairs** and a lounge corner with **velvet sofas** (mustard and olive green), colourful cushions and low tables. Lots of hanging and potted plants, and big bright windows.
- Floors: wooden boards in the seating area, checkerboard at the coffee bar (default split).
- **Additive-display note:** on the glasses, dark colours look transparent. This virtual café stands in for a real one, so keep it readable in the preview: use the mid-to-light versions of these colours (a brighter green for the tiles, light walls, warm lights) and avoid large near-black areas such as the dark ceiling in `01`. All UI (cards, captions, menu) stays light and high-contrast on top.

## Panels and colour
Panels are compact and sized around their contents, so the café and the object being learned stay in view. They follow the approach that worked in the learner's earlier Small Wins project: a restrained translucent tint behind the content, strong light text, and buttons with clear outlines and visible states.

- **Hierarchy:** the word or phrase the learner needs is the largest text. The translation and supporting information come second, still comfortably readable. Instructions are short.
- **Headings:** the app name appears once at launch at most. Working panels use a functional heading: the word being learned, "Practice", or the phrase needed. The setup screen's heading is "Choose your languages"; the pair can be changed later from the menu's Languages, where languages without a pack in the demo are muted and say so when chosen.
- **Per mode:** Learn shows a few discreet object highlights and one compact word card. Practice shows a stable, readable matching board while seated, which may be larger because the learner has chosen an activity. Use it live shows the person's subtitle and at most one short phrase just under their face, so the person and the counter stay visible.
- **Interaction states:** idle, targeted, pressed and selected look different. Pointing at a control highlights it, a pinch (a click in the preview) selects it, and the result is confirmed: Save becomes "Saved" with a checkmark, and Listen shows that audio is playing. Unfamiliar icons keep a short label ("Listen", "Save"), and the whole button surface is selectable.

| Element | Colour treatment |
|---|---|
| Main text | Soft white or a similarly clear light tone |
| Current target or focus | Cyan accent or outline |
| Successful match or saved word | Green, paired with a checkmark or confirmation text |
| Incorrect match | Amber, paired with "Try again" |
| Panel background | The current mode's colour, translucent on large panels (about 80% opacity, the treatment that worked in Small Wins) and solid on small strips |

**Mode colours:** each mode has its own soft, muted, inviting colour identity in the interface, so the learner always knows where they are: **Learn is soft powder blue (about #B9CEDF), Use it live is soft lavender (about #CBBFE0), Practice is soft dusty rose-magenta (about #D5ADC5)**, refined for readability in the preview. Learn's colour covers object highlights, floating word labels and word cards; Use it live's covers the live interface and phrase help; Practice's covers the matching activity. No electric blue, intense purple or hot magenta. The colours apply only to the interface: walls, floors, furniture, food and people keep their natural materials. Panels and buttons are never grey, black or white, colour coverage stays restrained, and the mode name is shown at the top of the menu ("Current mode") so colour is not the only cue. Word by Word takes only Small Wins' accessibility ideas (opacity treatment, readable sizes, clear outlines, visible states, content-sized panels) and otherwise has its own look. (Updated during the build: a first pass used saturated cobalt, royal violet and magenta, which the learner found too bright.)

**Calm cards (readability rules, 25 Nov, after the learner found the cards overwhelming):** every card and panel has one thing to read first (the Hungarian, largest) and at most one supporting line (the English, never smaller than Body size); state shows on the control itself ("Playing…" on Listen, "Saved ✓" on Save), never as an extra sentence; the mode is named in one place, the menu's "Current mode", and the cards only wear its colour (1 Dec: the chip on the Menu button went when the stand-ins moved to the corner); at most three buttons in a row (3.8 cm or taller, 1.3 cm apart); no line wider than the view: an instruction that does not fit goes into the hint line, placed where it covers nothing the learner needs.

Accents are used sparingly and consistently, and colour is always paired with a readable label, icon or other visible state change. In the matching game, colour shows selection and feedback only; it never reveals the correct pairs before the learner works them out.

**Design intention:** the colour system is designed to make text readable, direct attention to the current target and distinguish interaction states. Consistent accents are paired with text and icons so that meaning does not depend on colour alone. The palette supports navigation and feedback; it is not presented as a proven method of improving vocabulary memory.

## Hands and input
- **Aim and pinch** for everything: the hand stays relaxed and low (by the waist or on the counter). The hand ray highlights whatever it lands on, and a small pinch selects it. No pointing, no waving, no dragging. Designed so the user doesn't look strange in public. In the preview, mouse click = pinch.
- Select a bracketed object → opens its word card. Listen plays the word. Save adds it to the saved words ("Saved ✓").
- "How do I ask?" on a word card → shows the one phrase to ask for that item. Showing or tapping a phrase never submits it, and never orders anything.
- "Repeat?" on the server's subtitle → shows "Elnézést, megismételné?" ("Sorry, could you say that again?").
- Looking up a word, saving it and ordering are separate actions: exploring or saving never orders, and ordering never saves a word.
- Select a table number card → shows "8 = nyolc" and plays the number (glancing at it does the same).
- Practice: select one card, then its translation.
- Open the mode menu: raise the hand on glasses. In the preview, click the "Menu (demo)" stand-in in the corner.
- Targets are big and highlight when aimed at.
- Voice: the learner says the phrase out loud to the real person. The microphone only notices that they spoke (voice activity) and shows "You spoke"; it never pretends to understand them and never moves the conversation on. In the preview "Said it (demo)" in the corner stands in for the server hearing them. (Changed during the build: first planned as pinch-only answers.)

## When things show
- **Setup panel:** shows at first launch; hides once the language pair is confirmed.
- **Arrival offer (28 Nov):** when the learner comes within about 1.7 m of the café door (or after 15 s outside; with the counter start, after a few steps), one card asks "Looks like you're at Kifli Kávézó. Want help ordering?" [Yes, help me order] → Use it live, where nothing shows until the learner asks or the server speaks; [Not now] → no mode, only the faint "Menu (demo)" in the corner. Nothing starts by itself, there is no toast, and the old Learn / Practice / Use it live tiles are gone (Learn and Practice are in the menu). (Before: a "Café detected (demo)" toast, then "What would you like to do here?" with the three modes; the learner found it game-like.)
- **Brackets (Learn and Use it live):** show on 3 to 4 nearby learnable objects in view. They stay quiet and never fill the view. Hidden in Practice mode.
- **Word card:** shows when an object is selected; hides when the user selects another object, presses "How do I ask?", or walks away (more than about 1.5 m (default)).
- **Server subtitle:** at the top of the conversation strip while his line plays and for a few seconds after (it gives way to the phrase when both would not fit under his face).
- **Help only after a pause (28 Nov, "too much talking"; 2 Dec):** after the server's question nothing shows, and nothing shows while the learner is speaking. After 2 seconds of silence ONE reply appears under "You could say". If the learner already asked how to ask for something before he spoke, that phrase is the reply at once. One phrase at a time, never a list.
- **Listening line:** under a phrase the learner can say, a small line shows "Listening…", "Hearing you…" while they talk, then "You spoke" (or "Mic off"). No coaching text and no button.
- **Said it (demo):** appears in the corner row only while a phrase can be said, and not for a reply with a gap (the table reply before a number was read).
- **Mode name:** not shown while talking to someone; it is only in the menu.
- **Table numbers:** always visible on the tables (they're part of the room). Selecting one shows its translation card for a few seconds.
- **Practice board:** shows when Practice is chosen; hides when closed or another mode is chosen. A half-done set is kept: leaving Practice and coming back shows the same set with the pairs already matched (2 Dec).
- **Mode menu:** shows when the hand is raised (or the stand-in button is clicked); hides after a choice.
- **Saved words / Languages:** open from the menu in its place; close with their own close button. The practice board hides behind them meanwhile.
- Nothing sends the learner around like a game (26 Nov): no chime, arrow or "turn around" instruction at the table question; in real life the learner knows where they sit, and the glasses read the table number they look at.

## Use it live: help with what you actually want to say
Use it live is real-life conversation help, not a game. It was redesigned on 26 Nov, on 28 Nov ("it feels like a game… too much talking… I keep looking down") and again on 2 Dec. On 1 Dec the learner said: "you're sort of crafting it word by word… this is actually not helpful if I'm wearing this and trying to communicate with a person", so an outside second opinion was asked (`devpost/second-opinion-brief.md`). It does not order for the learner and does not follow a fixed sandwich sequence. It does two things:
- **It helps with what the learner wants to say.** "How do I ask?" on anything they point at gives one phrase. Changing their mind gives "Inkább …". "Repeat?" gives "Elnézést, megismételné?".
- **It helps with what they are asked.** The person's words show as a subtitle under their face. If the learner hesitates, one reply appears.

**The scripted barista (demo only).** He starts talking when the learner walks up to the counter and faces him for about a second (on Specs a real barista would). He reacts to what he hears, not to a fixed list of steps:
1. "Jó napot! Mit kér?" ("Hello, what would you like?") → a request for any drink or pastry, e.g. "Egy tejeskávét kérek." A sandwich leads to "Mit kér bele?" ("What would you like in it?") → a filling, e.g. "Kérek uborkát a szendvicsembe."
2. "Itt fogyasztja vagy elvitelre?" ("For here or to take away?") → "Itt eszem." ("I'll eat here.") or "Elvitelre, kérem." ("Takeaway, please.")
3. Here → "Hányas asztalnál ül?" ("What's your table number?") → the reply "A … asztalnál ülök." waits with its gap ("I'm at table … (look at its number)"). The learner glances at their table's number (empty tables 4, 8 or 12; tapping it also works); the glasses read it ("8 = nyolc" with audio) and fill the gap: "A nyolcas asztalnál ülök."
4. "Jó étvágyat!" ("Enjoy your meal!") ends it, with nothing to answer. Takeaway goes straight to "Jó étvágyat!".

At any point "Elnézést, megismételné?" makes him say his last line again. Asking for something else after ordering changes the order ("Inkább egy forró csokit kérek.") and he asks "here or takeaway?" again. He hears the learner only through "Said it (demo)"; voice activity alone never counts as him understanding.

When the conversation is over, nothing tells the learner where to go next: it is their visit (26 Nov). Ordering saves no words; saving is the learner's choice on the word card.

## Audio
**Status:** every clip is now a generated Hungarian voice (Microsoft neural voices: Noémi for the learner's words and phrases, Tamás for the server, who is now a man), made with `agent/tts/make_hu_voice.py`. The learner listened and accepted them for the demo; they understand them clearly but they don't sound fully human, so the learner may replace them with their own recordings before submitting. Extra clips (object forms such as "sonkát" and "kérek") let the app play the filling phrases ("Kérek uborkát a szendvicsembe.").

**Sound is optional (2 Dec).** The menu's sound toggle turns all audio off. Every phrase is shown as text, a clip plays only when there is one and sound is on, and nothing waits for a clip to finish: a muted line still takes its length, so timing stays the same. "Elnézést, megismételné?" and the "Inkább …" phrases have no clip and are shown only.

41 Hungarian clips in the original list (it first said 43), plus the extra clips. The full list with exact file names is in `devpost/audio-recording-list.md`. Files go in `Assets/Audio/hu/`.
- **First choice: a generated Hungarian voice.** Before wiring audio, generate every clip ahead of time with a Hungarian (hu-HU) text-to-speech voice and save it as a file under **exactly those file names**. Use the Hungarian text from the list. Don't rely on live text-to-speech or an AI service inside the Lens; the demo must play pre-made files in the preview.
- Use one consistent voice for the user's words and phrases (`w_`, `n_`, `p_`) and, if available, a different voice for the server (`s_`) so the two are easy to tell apart (default).
- If no Hungarian voice can be generated, use placeholder sounds under the same names and say so.
- **Backup: the learner's own recordings.** The learner is a native speaker and will listen to the generated clips. Any clip that sounds wrong gets replaced by their own recording under the same file name, with no code change.
- Word files `w_*.wav`, numbers `n_*.wav`, the user's phrases `p_*.wav`, server lines `s_*.wav`.
- Word cards reuse a phrase as their example sentence; there's no separate example-sentence audio.

## Done criteria
Each one can be checked in Lens Studio's preview, and each has a LEAF scenario of the same name (2 Dec). Status on 2 Dec: DC1–DC4, DC8 and DC9 pass in the preview; DC5–DC7 and DEMO_Video are still to run after the redesign (see `devpost/build-log.md`).
1. **Mode menu (`DC1_ModeMenu`):** clicking "Menu (demo)" in the corner (for raising the hand) opens a menu with Learn, Practice and Use it live, Words saved, Languages and a sound toggle. I can pick any mode, see which one is active ("Current mode"), and reopen the menu to switch modes without losing my saved words. Words saved opens one step at a time (how to look, then a category or time range, then the words). Languages shows my pair, and a language without a pack says so and does not switch. Use it live has no sentence-building panel.
2. **Learn (`DC2_Learn`):** walking around the pastry display and sandwich counter, three or four learnable objects have subtle highlights that stay attached to them. Pointing at one (hovering in the preview) shows its Hungarian word and English meaning beside it, without a click and without sound. Clicking one (e.g. the olives) opens a compact card with "olívabogyó" and "olives" that plays the pronunciation once; "Listen" replays it, Save adds it to my saved words ("Saved ✓") without ordering anything, and "How do I ask?" is offered because olives can be asked for. Saved words stay saved when I move elsewhere or switch modes.
3. **Coffee only (`DC3_CoffeeOnly`):** I want only a latte. In Use it live nothing shows before anyone speaks or I ask. I point at the latte on the menu board and press "How do I ask?": one phrase, "Egy tejeskávét kérek." ("A latte, please."), and no sentence-building controls anywhere. I face the server; his "Jó napot! Mit kér?" shows as a subtitle under his face with my phrase right under it, one phrase at a time. I say it ("Said it (demo)"). After "Itt fogyasztja vagy elvitelre?" nothing shows while I may answer by myself; after a pause "Itt eszem." appears under "You could say". For "Hányas asztalnál ül?" the reply waits with its gap and cannot be said; when I look at table 8's number it becomes "A nyolcas asztalnál ülök.". "Jó étvágyat!" ends it after four lines, with no sandwich questions, nothing left on screen and no word saved by ordering.
4. **Repeat and change (`DC4_RepeatAndChange`):** with the sound switched off in the menu, the server greets me. "Repeat?" on his subtitle shows "Elnézést, megismételné?"; when I say it he says his line again. I ask for an espresso ("Egy presszót kérek."), then change my mind with a hot chocolate: the phrase is "Inkább egy forró csokit kérek.", he takes the change and asks "here or takeaway?" again. All of it works muted.
5. **Practice (`DC5_Practice`):** after saving four words, I choose Practice at my table and see, on an upright panel just above it, four illustrated Hungarian cards and four shuffled English cards, all from my saved words. I click one card and then its translation. Correct pairs turn green with checkmarks, play the word, become inactive and update "x / 4 pairs". Wrong pairs show "Try again" and become clickable again. After all four I see "Szuper! All pairs matched." and can start another set or close the board, then return to another mode through the menu.
6. **Entrance (`DC6_Entrance`):** I start outside the café facing its door. Pointing at the sign on the door shows "nyitva / open"; selecting it opens its card with the pronunciation. Walking up to the door opens it; once I am inside it closes, and looking back the sign reads "zárva / closed".
7. **Words outside (`DC7_OutsideWords`):** standing outside before going in (no mode picked yet), I can look left and right and point at things from earlier outings: the tram stop shows "megálló / stop", the post office across the road "posta / post office", the fountain in the park "szökőkút / fountain"; a pinch says the word, and café words stay quiet until I pick a mode. In Learn, a park word's card shows it is already saved and has no "How do I ask?".
8. **Saved before a restart (`DC8_SaveForRestart`):** starting with no saved words, I save the pretzel (perec) in Learn, and it is written to the Lens's persistent storage.
9. **Saved after a restart (`DC9_SavedAfterRestart`, run right after DC8):** after the Lens restarts, the pretzel is still in Words saved (Café). Practice uses only my saved words: with one saved word it asks me to save another; after I save the espresso it offers a two-pair set; when I leave a half-done set and come back, it is still there with my matched pair.

**The demo run (`DEMO_Video`, not a test):** the demo video's shot list, played hands-free in under three minutes: the languages and a street word outside; the offer at the door; saving a cocoa roll and the latte, then "How do I ask?" for the latte; the server's greeting with my phrase under it; "Repeat?" and him saying it again; the latte ordered, "here or takeaway?" with help after a pause, the table number read by a glance, "Jó étvágyat!"; a two-pair Practice at table 8 with the two words just saved; Words saved and Languages; standing up.

## Out of scope
- Real location or object recognition; the café context and object identities are scripted.
- Real speech recognition of the user speaking Hungarian. (The app only detects that the learner spoke.)
- AI-generated conversation; all server lines are scripted.
- Bread choice, toasting, paying, order-number announcements, "Anything else?".
- Word packs other than English → Hungarian. The Languages screen shows the pair is a setting and lists other languages, which say they are not in this demo yet.
- A review schedule across days (the spaced "same 50 words for a few days" schedule is a later feature). Saved words are kept across Lens restarts (2 Dec), but nothing yet decides which words come back when.
- Multiple environments (park, home); one café only.

## Risks and open questions
- **Scope is large** (setup, Learn, Use it live with the scripted barista, the table number, Practice, saved words, Languages). The learner chose to keep everything. If time runs short, **the table-number part is the first to skip in the video**, but it stays in the build.
- **Still game-like?** The 2 Dec redesign removed sentence building and the fixed sandwich sequence. Whether it now feels like real help is for the learner to judge once the new DEMO_Video has been run and watched.
- **Lifelike server:** the learner wants a real-feeling person, not just a bubble or a voice. A realistic, animated human is the hardest asset here. Expect a stylized character with simple idle motion; make it as lifelike as possible.
- **Not a game:** the first rebuild's people looked like game avatars. The learner wants the surroundings and people as realistic as possible, so nobody mistakes the demo for a game, and every diner should be a different person (no repeated characters).
- **Raise-hand menu:** a custom gesture that can't be tried in the preview. The faint corner stand-in carries the demo; the real gesture is "feel unproven".
- **Narrow view:** the sandwich counter has around 11 ingredients. Only 3 to 4 are bracketed at a time to avoid filling the view. On real glasses this needs checking.
- **Audio:** generated Hungarian voice first. Pronunciation quality (accents like ő, ű, gy, ny) is unknown until the learner listens. The learner's own recordings are the backup.
- **Pictures on phrase cards:** a request shows a small picture of the item next to the text. The learner will decide after seeing it whether to keep pictures or show words only.
- **Practice while waiting:** the learner notes this is shown in the same café for the demo. In real use you'd practise in a calmer moment, not mid-errand.
- **Feel unproven:** subtlety of aim-and-pinch in public, comfort over time, real hand tracking, whether a 2-second pause is the right moment for help.

## Build notes for CLAD
- **The café and its people are a stand-in for the real world, for the demo only.** On real Specs the learner stands in a real café with real staff and guests; only the learning layer (labels, word cards, phrase help, practice, saved words, audio) would be rendered. The 3D room, food and animated people exist so the preview video shows the situation convincingly. Judge the product on the learning experience; judge the 3D café only on whether it looks real enough not to distract. (Clarified by the learner 2026-11-22.)
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build any stand-in exactly as described above, and keep it obvious in the scene.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light and readable from where the user stands.
- Get the basic flow working first, then add detail. Use simple stand-in shapes for the café first, then dress it to match the reference photos in `devpost/references/`.
- Write LEAF scenarios for each done criterion, run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.

## Working rules (the learner's standing instructions)
Follow these on every build session; they were repeated because they were sometimes forgotten.
- **Screenshots and GitHub after every bigger piece of work.** Finish a part → take development-timeline screenshots into `devpost/development-timeline/` (file names `<date>_<time>_<stage>_<what it shows>.png`) and add the stage to its README table → commit → push to GitHub → only then start the next part. Never leave a finished part uncommitted or unpushed.
- **Walk around before calling it done.** Do a full walkaround in the preview from every angle the learner will see (outside the door, entrance, counter, pastry case, coffee station, menu board, seating, each table, back toward the counter), run every task in the checklist below, send the learner the screenshots, and ask honestly: is this what the learner asked for, given all earlier feedback? Then fix what isn't.
- **Voices are placeholders until the end.** Every clip the app can play must exist under its final file name in `Assets/Audio/hu/`, generated with the agreed Microsoft neural voices (Noémi for the learner's words and phrases, Tamás for the barista). The learner will replace them at the very end with more human recordings saved under the same names in the same folder. Keep `devpost/audio-recording-list.md` complete, including pre-saved words.
- **Natural colours** for the café and the people; the soft mode colours belong only to the interface panels.
- **Keep `devpost/build-log.md` up to date** at the end of every session: what was built, what went wrong and how it was solved, what is open. Chat sessions don't share history; this file does.

## Demo checklist (learner, 2026-11-21)
- Text is readable and every button is clickable.
- The café matches the style of the reference photos and looks like a real café: no oddly placed furniture or people, no cluttered corners and no empty-looking areas, and every item is easy to recognise at a glance.
- The flow works end to end: pointing (the mouse pointer stands in for the finger) shows the word in English and Hungarian; clicking plays it; I can save it, use it in a sentence, go to a table and sit down, bring up the menu to practise, and play the word-matching game; I can look back at my saved words sorted A–Z, by the time I saved them, or by category, and listen to each one.
- (2 Dec: "use it in a sentence" is now "How do I ask?", one ready phrase; Practice uses only the words I saved.)
- From this round of feedback: the barista wears a café apron (he looked like "a finance bro behind the bar"); the menu boards use hand-lettered but readable writing instead of a typed font; the phrase boxes are bigger with bigger writing. Not a priority: younger diners in clothes that suit the café's slightly bohemian style.

## After the build: judge it
This part is for you, after CLAD finishes.

1. **Does it work?** Ask your agent which LEAF tests passed and which done criteria have no test.
2. **Walk around it.** Open the preview in Interactive Preview. Use WASD to move, Q and E to go down and up, and right-drag (or hold Shift) to look around. Clicking acts as a pinch. Stand where a user would and look at the task.
3. **Ask the three questions.**
   - Does it use what I'm looking at?
   - Does it put something in my space, where it belongs?
   - Does it free my hands or let me keep my eyes up?
   - Would it be just as good on a phone? If so, what would make it need the glasses?
4. **Check comfort.**
   - Everything I need is in view while I do the task. Nothing sits at the edges, behind me, or stuck to my face.
   - Every control is within reach of someone standing there.
   - Text reads easily from where I stand. No dark UI disappearing.
   - Things show when needed and get out of the way.
5. **Label what you know.** Write "logic proven" next to anything the tests and preview show working, and "feel unproven" next to anything only real glasses could tell you (comfort over time, real hand tracking, real recognition).
6. **Fix with design notes, not code.** Tell your agent what to change in design terms, for example: "Move the step card 15 cm lower and next to the pan. Make the Next button twice as big. Re-run the tests." If a fix takes under a minute, like nudging a panel, do it yourself in the scene.
7. **Submit.** Record a video under 3 minutes of your Lens in the preview, public on YouTube. Make your repo public with your Lens Studio project and this `devpost/` folder. Details are on the hackathon site: https://learn-specs.devpost.com/resources
