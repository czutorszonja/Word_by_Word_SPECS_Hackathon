# Word by Word: brief for a second opinion

*Written 1 December 2026 for an outside reviewer (another AI assistant or a person). It describes what the app
does today, what the designer has asked for, what was tried, and why it still feels like a game. The ask is at
the end.*

---

## 1. What we want from you

Word by Word is a language-learning Lens for **Snap Spectacles** (see-through AR glasses). The designer keeps
saying the experience **feels like a game**, and wants it to feel like **useful, seamless help you would actually
wear in real life**. Several rounds of changes have not fixed that feeling.

Please read the current feature list (section 4) and the designer's feedback (section 5), then tell us:

1. **Why** it still feels like a game. Be specific about which features, flows or bits of UI cause that.
2. **What a real-life version** of this help would look and behave like on glasses, moment by moment, in a
   café. What would you remove, what would you keep, and what would you add?
3. **A concrete redesign** we could build and show in a short demo (under 3 minutes) within the constraints in
   section 3.

Be blunt. Cutting features is welcome.

---

## 2. The product in one paragraph

You wear the glasses in a place where people speak a language you are learning. The glasses put the word in that
language on the real thing you are looking at, let you hear it and keep it, help you use it when you talk to
someone there (ordering at a café counter), and let you go over the words later. The demo uses Hungarian (the
designer's own language, and one most people have never heard), explained in English. **It is meant to work for
any language pair**: an English speaker in Germany would get German. The idea behind it is vocabulary-first
learning, the way children learn: many words tied to real things and their sound, with grammar arriving through
real sentences.

---

## 3. Constraints (what the platform and the demo can and cannot do)

**Snap Spectacles (2024)**
- See-through, additive display: black is invisible, and bright colours glow over the real world.
- Narrow field of view, about 46° diagonal (roughly ±14° wide, less tall). Anything big or off-centre gets cut off.
- Input: a hand ray with a pinch to select, poke for near buttons, hand gestures (for example a raised open palm),
  a microphone and voice activity, and head and gaze direction. No keyboard.
- The world is real. Nothing in the café is drawn by the app except the help layer.

**The demo (built in Lens Studio's preview, not filmed on real glasses)**
- The café, the barista and the guests are a **3D stand-in** so the experience can be shown in the editor
  preview. On real glasses they would be real life. The product is only the layer of labels, cards and help on
  top.
- The preview has **no real microphone and no hand gestures**, so two on-screen **demo stand-ins** exist:
  - **"Menu (demo)"** stands in for raising your open hand to open the menu.
  - **"Said it (demo)"** stands in for the microphone noticing that you spoke.

  On real glasses these buttons would not exist. The designer wants them tiny, see-through and in a corner,
  never in front of the face. That change is in progress.
- The barista is **scripted**, with pre-recorded Hungarian voice clips (147 clips, Microsoft neural voices).
  There is no live speech recognition, translation or AI model in the demo. Any "listening" is voice-activity
  detection only: it knows *that* you spoke, not *what* you said.
- The demo video is recorded from an automated test run (LEAF) that moves the camera and clicks through the
  story like a person would.

---

## 4. What the app does today (feature by feature)

### 4.1 First launch: languages
- A panel, "Choose your languages": **I speak: English** and **I'm learning: Hungarian**, both pre-selected,
  then **Start**.
- A muted line: "Change them any time in the menu: Languages".

### 4.2 Outside the café: words from earlier outings
- You start on the pavement facing the café door. Its sign says **KIFLI KÁVÉZÓ**, and the door sign says
  *NYITVA* (open).
- The street and park around you contain things whose words were "saved on earlier outings" (a tram stop, the
  post office, a fountain, a bench and so on: 12 street and 12 park words).
- **Pointing** at one shows a small label (*megálló · stop*). A **pinch** says the word aloud. No card opens.

### 4.3 Arriving: the offer
- When you reach the door, one card appears: "Looks like you're at **Kifli Kávézó**. Want help ordering?" with
  **[Yes, help me order]** and **[Not now]**. A muted line says "Location is simulated in this demo".
- "Yes" starts the ordering help. "Not now" closes it, and nothing starts by itself.
- This card replaced an earlier "Café detected (demo)" note and a "What would you like to do here? Learn /
  Practice / Use it live" panel.

### 4.4 Learn (in the menu)
- Three or four things in view get soft corner brackets, so you know what has a word.
- **Point** at a thing and its name appears beside it, silently: the Hungarian word large, the English small.
- **Pinch** and a **word card** opens. It shows the word and its meaning, plays the pronunciation once, and has
  three buttons: **Listen**, **Save** and **Use it live →**.
- 36 café words: 15 sandwich ingredients on the counter, pastries, drinks on the chalk menu board, the door
  signs, and more.
- Words outside the café open a card that is already saved.

### 4.5 Use it live (ordering at the counter)
"Use it live" is the mode name in the menu and on the word card.

**Preparing a sentence before you reach the barista** (the phrase helper)
- A purple card floats in front of you, a little below eye level. It shows one reusable sentence:
  *Kérek **uborkát** a szendvicsembe.* ("I'd like cucumber in my sandwich").
- To change the sentence, you point at an ingredient. Its label offers **Use this word** (replace the
  ingredient) or **+ és** (add it with "and"), for example *Kérek szalámit és paradicsomot a szendvicsembe.*
- Buttons on the card: **Listen**, and a pattern switch **Kérek …** ("I'd like …") / **… nélkül** ("without
  …").
- The app builds the Hungarian grammar correctly (*uborka → uborkát*, "és", "nélkül").

**The conversation**
- When you face the barista for about a second, he greets you.
- Three exchanges:
  1. He says "Jó napot! Mit kér?" ("Hello, what would you like?"). Reply: "Egy szendvicset kérek." ("A
     sandwich, please.")
  2. He says "Mit kér bele?" ("What would you like in it?"). Reply: **the sentence you prepared**.
  3. He says "Hányas asztalnál ül?" ("Which table are you at?"). Reply: "A nyolcas asztalnál ülök." ("I'm at
     table eight.")

  Then "Jó étvágyat!" ("Enjoy your meal!") ends it. There is nothing to answer.
- The conversation sits in **one column just below the barista's face**, so looking at him shows all of it:
  - his words as a subtitle (Hungarian, with English underneath)
  - your reply
  - a small "Listening… / Heard you ✓" line
- **Help appears only if you hesitate.** After his question nothing shows at first. If you answer out loud, the
  conversation moves on. After 2 seconds of silence, one suggested reply appears under "You could say". Tapping
  it plays it, and you then say it yourself.
- **Table number:** the reply waits as "A … asztalnál ülök." with a gap. When you glance at an empty table's
  number card, the glasses read it ("8 = nyolc", with audio) and fill the gap.
- The words of the sentence you said are kept with your saved words, for practice.

### 4.6 Practice (in the menu)
- At your table: a board with four Hungarian words with pictures and their four English meanings, shuffled.
- Match the pairs. Each correct match turns green and plays the word. A wrong pair shows "Try again". Then
  "Szuper! All pairs matched."
- Today's words come first, and words from earlier outings fill up the set.

### 4.7 Saved words (in the menu)
- One step at a time: choose **By category**, **By date added** or **A to Z**, then a category (Café, Park,
  Street) or a time range (Most recent, Last 7 days, Last 30 days, All, with newest or oldest first), then the
  words.
- Six word tiles per page, each with a picture, the word and the meaning. Tap a tile to hear the word.

### 4.8 Languages (in the menu)
- The home screen shows **I speak: English** and **I'm learning: Hungarian · Magyar**.
- Tapping a row lists the languages (Magyar, Deutsch, Español, Français, Italiano) with a tick on the current
  one.
- Choosing one that isn't in the demo says "Deutsch is not in this demo yet. Its words and voices would come as
  a pack."

### 4.9 The menu
- Raising an open hand opens the menu next to your palm (in the preview: the **Menu (demo)** button).
- The menu holds Learn, Practice, Use it live, Words saved and Languages, plus a close button.

### 4.10 The barista and the café (stand-in)
- A rigged realistic barista (Microsoft Rocketbox avatar). He breathes and blinks, keeps eye contact, moves his
  mouth while speaking and nods when you answer.
- Seated guests, a street and park outside, and a door that opens as you approach.

### 4.11 Tests and the demo run
- LEAF integration tests, one per feature: DC1 menu, DC2 Learn, DC3 ordering, DC4 table number, DC5 Practice,
  DC6 entrance, DC7 outside words.
- TOUR_Story: the whole story as one check.
- **DEMO_Video**: a hands-free run of the whole visit for recording, about 2:20. It covers:
  1. setup outside and the street words
  2. the door and the offer
  3. building the sentence at the counter
  4. the three replies and the table glance
  5. sitting down for Practice, then Saved words and Languages

---

## 5. The designer's feedback so far (in order, with what changed)

| When | What the designer said | What was changed |
|---|---|---|
| 26 Nov | Saved words "all in one page, very overwhelming". | One step at a time: how to look, then category or range, then words. |
| 26 Nov | "Ready to order": "I am not ordering through my glasses… if it is a demo button, make it very obvious". | The button was removed. The barista now notices you when you face him. |
| 26 Nov | "What's your table number (turn around, tap an empty table's number)": "it's not a game… design this as AR… it is real life, it is not VR". | No instructions, arrow or chime. The table number is read by glancing at it. |
| 27 Nov | "This is not only Hungarian to English… if I'm an English speaker travelling to Germany I should be able to switch". | Languages screen added, and the README rewritten as language-general. |
| 28 Nov | "I keep looking down at the card when I am ordering; in real life I don't need to change where I'm looking." | The conversation moved into one column under the barista's face. |
| 28 Nov | The phrase card is "big but not well spaced". | Smaller, evenly padded card. |
| 28 Nov | "Too much talking and conversation." | Six exchanges cut to three. |
| 28 Nov | "It was not obvious that the Specs recognised I'm in a café… maybe a polite question: it looks like you are in X café, do you need help ordering?" | The "Looks like you're at Kifli Kávézó. Want help ordering?" card. |
| 28 Nov | "It feels like a game; I want it to be useful and seamless in real life." | Help appears only after a pause; no mode name while talking. |
| 30 Nov | "Why is there 'say it out loud' and 'said it'? If it's a demo button it should be clearly labelled and not right in front of me." | "Said it (demo)" moved to the corner, and the strip under the reply only says "Listening…". |
| 1 Dec | Demo buttons (Menu, Said it) "don't exist in the real app… they should never be in front of the person's face… small, see-through, in the corner". | In progress. |
| 1 Dec | "This is still very game-like… you're sort of crafting it word by word… I still see the buttons of Use it live and putting something together… this is actually not helpful if I'm wearing this and trying to communicate with a person… it feels exactly how it was a week ago." | **Not solved. This is why we're asking you.** |

---

## 6. The designer's principles (the rules any redesign must follow)

1. **Real life, not a game, not VR.** The café, the person and the table are real. The glasses only help.
   Nothing should send you around, score you or make you "complete" steps.
2. **Never make the person look away** from whom or what they are dealing with. Help belongs in the eye line,
   next to the person or the thing, not on the counter or in a corner panel.
3. **Little text, little talking.** Glanceable. One thing to read at a time.
4. **Useful and seamless.** It should be something you would actually want on your face while ordering. It
   helps when needed and stays quiet otherwise.
5. **Nothing starts by itself** without a light, polite ask, and it is easy to say no.
6. **Demo stand-ins are not product.** Buttons that only exist because the preview can't detect a raised hand
   or speech should be tiny, see-through and in a corner.
7. **Any language pair.** Hungarian is only the demo language.
8. **Learning comes from real things and real use**: words on real objects, with their sound, used in real
   exchanges.

---

## 7. Our own honest guess at why it still feels like a game

These are the coding agent's observations, offered as a starting point, not as answers:

- **The sentence is assembled by hand.** You point at ingredients and press "Use this word" or "+ és" to build a
  sentence, then press a pattern switch. That is a puzzle mechanic. In real life you would just want to know how
  to say what you want, immediately.
- **The conversation is a fixed script.** The barista asks exactly three questions in a set order, and the app
  knows the right answer to each. However the UI is dressed, the user is walking a predetermined path, which is
  how a game level works.
- **Modes are app-centric.** "Learn", "Use it live" and "Practice" are activities you choose, like game modes.
  Real help would respond to the situation, not to a mode switch. "Use it live →" on a word card makes this
  worse.
- **Cards with buttons everywhere.** Word card (Listen / Save / Use it live), phrase card (Listen / Kérek… /
  …nélkül), suggestion card, listening line, offer card, menu. Each one asks for a decision.
- **Practice is literally a matching game**, with "Try again" and "Szuper! All pairs matched."
- **The demo is choreographed.** The test camera glides from spot to spot and clicks exactly the right things,
  which reads as a playthrough.
- **The café is fake.** A 3D café makes everything look staged, which may amplify the game feeling no matter
  what the UI does. This cannot change in the preview, but the presentation could make clearer which part is
  real and which is the help layer.

---

## 8. Ideas we have considered but not built (for you to judge)

- **Order by intent, not by building.** Look or point at what you want (the salami, the tomato) and the full
  sentence appears ready to say, with no buttons. Or say it in your own language and get the target-language
  sentence.
- **Live subtitles only.** Show what the other person says, translated, next to their face. Show a suggested
  reply only if you get stuck, and nothing else.
- **No modes.** The glasses notice the situation (a café, a menu board, a counter) and offer one light help at
  the right moment. Learning happens as a side effect (words you used get kept), not as a separate activity.
- **Practice as quiet review**, not a game: words resurfacing on the real objects next time you see them, or a
  short "words from today" list while you wait.
- **A different demo framing.** Show the help layer over something that reads as real life (for example video
  of a real café), so the viewer judges the help, not a 3D level.

---

## 9. Where things are in the code (if you can read it)

- Repository: the Lens Studio project. Code is in `Assets/Scripts/`, and each file starts with a header saying
  what it owns.
- Product brief and done criteria: `devpost/design-brief.md`. History and problems: `devpost/build-log.md`.
  Overview: `README.md`.
- Key files:
  - `WbwMain.ts`: start-up, arrival, the menu
  - `WbwOrderController.ts`: the conversation
  - `WbwPhraseHelperModel.ts` / `WbwPhraseHelperUI.ts`: the sentence builder
  - `WbwLearnController.ts`: pointing and word cards
  - `WbwPracticeController.ts`: the matching game
  - `WbwSuggestionUI.ts`: the arrival offer
  - `WbwHudUI.ts`: the demo stand-ins
  - `WbwVocab.ts`: words, phrases and the barista's script
- The demo run: `Assets/Tests/Leaf/DEMO_Video.ts`.

## 10. The question, once more

Given the principles in section 6, the constraints in section 3 and the feedback in section 5, **how would you
make Word by Word feel like real-life help rather than a game?** Please give a moment-by-moment walkthrough of a
café visit as it should feel, the list of features to cut, keep and add, and how to show it in a demo under
3 minutes.

---

## 11. What changed after the second opinion (2 Dec)

The second opinion (ChatGPT) said the help should answer what the person actually wants to say, not walk them
through a fixed sandwich order. These changes were built on 2 Dec and tried in the preview on the designer's
laptop. The design brief (`devpost/design-brief.md`) now describes the app this way.

- **Pointing is the same everywhere.** Pointing at a thing shows its word in Learn and in Use it live. The word
  card has Listen, Save and, for anything you can ask for, **How do I ask?**. It replaced "Use it live →".
- **One phrase, not a sentence to build.** "How do I ask?" shows one phrase for that item, for example
  *"Egy tejeskávét kérek."* ("A latte, please."). It works for drinks, pastries, sandwich fillings and the
  table, with the grammar kept (*uborka → uborkát*). Changing your mind gives *"Inkább egy forró csokit
  kérek."* The pattern switch and the "Use this word" / "+ és" buttons are gone.
- **The scripted barista is separate from the help.** He only stands in for a real person. He reacts to what
  he hears: greeting → your request → here or takeaway → the table → "Jó étvágyat!". A coffee-only order never
  meets the sandwich questions. **Repeat?** on his subtitle shows *"Elnézést, megismételné?"* and he says his
  line again.
- **Help only after a pause, one phrase at a time.** His words show as a subtitle under his face. A reply
  appears under it only after a 2-second pause, or at once if you already asked how to ask for something.
- **The microphone only shows "You spoke".** It never pretends to understand, and it never moves the
  conversation on. In the preview "Said it (demo)" stands in for the barista hearing you.
- **Sound is optional.** The menu has a sound toggle. Every phrase is shown as text, and nothing waits for a
  clip.
- **Practice uses only saved words.** Two to four pairs. With fewer than two saved words it asks you to save
  another. A half-done set is still there when you come back.
- **Saved words are kept** in the Lens's persistent storage, so they survive closing and reopening the Lens.
- **The demo stand-ins are faint and in the corner.** "Menu (demo)" and "Said it (demo)" are one small row in
  the bottom-left corner, with no mode chip.

**Tests.** New: `DC3_CoffeeOnly` (a latte only, no sandwich questions), `DC4_RepeatAndChange` (sound off,
Repeat?, a change of mind) and `DC8_SaveForRestart` then `DC9_SavedAfterRestart` (a saved word survives a
restart; Practice with saved words only). Retired: `TOUR_Story` and the old DC3 / DC4. `DEMO_Video` was
rewritten for the new story. On 2 Dec DC1–DC4, DC8 and DC9 passed in the preview; DC5–DC7 and `DEMO_Video`
are still to run.

**Still open.** Whether this now feels like real help rather than a game is for the designer to judge after
watching the new demo run.
