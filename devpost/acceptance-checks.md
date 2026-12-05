# Acceptance checks: implementation brief of 3 December

The changes were written in a cloud session that cannot run Lens Studio, then run and looked at in the Lens
Studio preview on the laptop (2 Dec 2026, Specs 27 view, Plain Studio backdrop). This page says, for each
acceptance check in the brief, what implements it and how it has been verified so far.

## Preview run, 2 Dec (final code)

0 compile errors; the first start migrated 4 saved words ("history unknown").

| Scenario | Result | Time |
|---|---|---|
| DC1_ModeMenu | pass | 35.8 s |
| DC2_Learn | pass | 19.3 s |
| DC3_CoffeeOnly | pass | 27.9 s |
| DC4_RepeatAndChange | pass (after a test fix, see below) | 32.7 s |
| DC5_Practice | pass | 29.8 s |
| DC6_Entrance | pass | 12.0 s |
| DC7_OutsideWords | pass | 22.1 s |
| DC8_SaveForRestart | pass | 6.7 s |
| DC9_SavedAfterRestart (right after DC8) | pass | 17.2 s |
| DC10_MixedReview | pass | 22.6 s |
| DC11_SmallCollections | pass | 25.2 s |
| DEMO_Prepare | pass | 12.7 s |
| DEMO_Video (right after) | pass, **"DEMO done in 111.2 s"** (target under 180 s) | 111.2 s |

- The only failing check was in DC4, first run: *asking for cucumber Expected: "Kérek uborkát a szendvicsembe." -
  Received: "Kérek savanyú uborkát a szendvicsembe."* The test used `uborka`, which is the pickle; fresh
  cucumber is `uborka_friss`. The app was right, the test was fixed.
- The pictures in `development-timeline/2026-12-02_*_27_new-pieces_*` are from `SHOTS_Stage27`.

Kinds of verification:

- **Preview:** the LEAF scenario passed on 2 Dec on the final code.
- **Unit test:** `bash agent/tests/run.sh` (Node, no Lens Studio). 13 tests, all passing in the cloud session
  (not re-run on the laptop).
- **Seen:** looked at in the Specs view in the preview. Comfort, hand pointing and the real microphone still need glasses.

| # | Check | What does it | Verified so far |
|---|---|---|---|
| 1 | Point before selecting | `WbwPointing`, `WbwNameLabelUI`, `WbwLearnController` (unchanged) | Preview (`DC2`) |
| 2 | Saving is independent of ordering | `WbwLearnController.saveCurrent`, the barista only hears "Said it (demo)" | Preview (`DC2`, `DC3` nothing saved by ordering, `DC4` nothing ordered by asking) |
| 3 | The selected item controls the phrase | `WbwAskModel.askPhrase` / `withoutPhrase`, `WbwOrderController.askFor` | Preview (`DC3` latte; `DC4` cucumber, then espresso replaces it; DEMO olives, then latte) |
| 4 | Coffee only; takeaway without a table | `WbwDemoBarista`, "Takeaway instead" under "Itt eszem." | Preview (`DC3` coffee only, `DC4` takeaway) |
| 5 | Context kept (lookups, stepping away) | `WbwOrderController.resumeConversation`, `canStartOver`, `WbwMain.applyMode` | Preview (`DC4`: Learn and back; Repeat? was removed on 4 Dec, his subtitle is read instead) |
| 6 | Table choice is deliberate | `WbwOrderController.readTable` / `chooseTable`, `WbwTableCardUI` "Sit here" | Preview (`DC3`: 8 and 4 read, nothing chosen, Sit here on 8). Seen: the pop-up reads from the counter (~4 m) after it was made to grow with distance |
| 7 | Voice and audio honest | Voice activity shows "You spoke" only; nothing waits for a clip; Practice ends a round on a timer | Preview (`DC3`, `DC4`: the line and the microphone are on only while he listens; `DC4` muted). Seen |
| 8 | Saved words survive a restart | `WbwVocabStore` in persistent storage | Preview (`DC8` then `DC9`, a real Lens restart between them); unit test |
| 9 | Mixed review contains both groups | `WbwReviewModel.pickRound` | Preview (`DC9`, `DC10`, DEMO); unit test |
| 10 | Older words work on their own | `pickRound` pools, empty-state actions | Preview (`DC11`); unit test |
| 11 | Correct words return | `recordCorrect`, words stay saved, "N words reviewed." | Preview (`DC5`, `DC10`); unit test |
| 12 | Small collections | 2–3 pairs, one-word review, empty states | Preview (`DC9`, `DC11`); unit test |
| 13 | Interruption keeps the round | `WbwPracticeController` keeps ids, positions, matched pairs; pool change waits | Preview (`DC9`, `DC10`, DEMO) |
| 14 | Review timing | `WbwSession.setTestClockOffsetDays` (a test clock; the device date is untouched) | Preview (`DC10`); unit test |
| 15 | Migration and test isolation | `VocabStore` migration from `wbw_saved_v1`; profiles; the user profile cannot be cleared | Unit test; on the first start in the preview the log says the wearer's 4 saved words were migrated (history unknown); the collection itself was not inspected |
| 16 | Readable interface | New: the pool row, the one-word and empty states, Sit here, the action under the phrase | Seen, 2 Dec: strip, Sit here, the action under the phrase and the pool row fit the view after fixes (below). Not seen: the one-word and empty states (covered by `DC11` only) |
| 17 | Coherent demo | `DEMO_Prepare` then `DEMO_Video` | Preview: DEMO_Prepare then DEMO_Video, 111.2 s |

## Later on 2 Dec: after the learner looked at the pictures

| Scenario, final code | Result | Time |
|---|---|---|
| DC3_CoffeeOnly (now also: the line and microphone are off before he notices and after the goodbye) | pass | 32.3 s |
| DC4_RepeatAndChange (now also: Repeat? while he talks is kept, and is sayable only when his line ends) | pass | 48.7 s |
| DC5_Practice | pass | 52.9 s |
| DC10_MixedReview | pass | 25.4 s |
| DC11_SmallCollections | pass | 22.3 s |
| DEMO_Prepare, then DEMO_Video | pass, "DEMO done in 117.4 s" | 117.4 s |

- "Listening…" and the microphone are on only while he can hear the learner. Two code reviews also found that a
  table chosen mid-line turned them on early, and that "You spoke" could show with no phrase: both fixed.
- Practice "while talking to someone": the screenshot script had opened it at the counter. In the demo it opens at
  table 8, but that seat faced the guests of table 10, so the demo now sits round the corner of the table, facing the
  front wall.
- The pictures `development-timeline/2026-12-02_*_28_story_*` are from `SHOTS_Story` (DEMO_Video held at each moment).

## Practice waits during a conversation (2 Dec)

| Scenario, final code | Result | Time |
|---|---|---|
| DC1_ModeMenu | pass | 41.4 s |
| DC3_CoffeeOnly | pass | 29.4 s |
| DC4_RepeatAndChange (now also: mid-conversation the menu says "Practice words later" and Practice does not open; after the goodbye it does) | pass | 39.7 s |
| DC5_Practice | pass | 29.8 s |
| SHOTS_Stage27 (now also holds the menu in the middle of the conversation) | pass | 96.5 s |
| DEMO_Prepare, then DEMO_Video | pass, "DEMO done in 117.6 s" | 117.6 s |

- Seen in the Specs view: the dim tile (`development-timeline/2026-12-03_2027_29_practice-waits_menu-practice-waits.png`). The label
  first read "Practice after ordering"; `DC4` and `SHOTS_Stage27` were re-run after the rewording, the others were not.
- No scenario covers walking away (Practice allowed again at 300 cm) or the goodbye being said while the menu is open.

## 4 Dec: the palm menu, no start panel, Lens Studio 5.25.1

All scenarios on the final code, in Lens Studio 5.25.1 (the LEAF panel is not installed in 5.25.1, so each was started
by `LeafIndex`'s "Run at start" field, which is cleared again and only works in the editor):

| Scenario | Result | Time |
|---|---|---|
| DC1_ModeMenu (the menu now comes from the palm: DEMO card → hand → Menu) | pass | 43.3 s |
| DC2_Learn | pass | 27.7 s |
| DC3_CoffeeOnly | pass | 29.2 s |
| DC4_RepeatAndChange | pass | 45.6 s |
| DC5_Practice | pass | 35.4 s |
| DC6_Entrance (now also: nothing to start; Home on the palm puts the arrival offer away) | pass | 14.6 s |
| DC7_OutsideWords | pass | 9.4 s |
| DC8_SaveForRestart | pass | 6.1 s |
| DC9_SavedAfterRestart (right after DC8) | pass | 30.5 s |
| DC10_MixedReview | pass | 27.2 s |
| DC11_SmallCollections | pass | 41.0 s |
| DC12_AnyOrder (now also: no offer while the hand is up, it comes once it goes down) | pass | 126.3 s |
| DC13_PalmMenu (new: up and down, Menu, looking up, Sound, the language, Home, nothing pressed through the hand, one thing at a time, and the same with the mouse's own ray) | pass | 29.2 s |
| SHOTS_Walkaround (23 views, looked at one by one) | pass | 191.2 s |
| DEMO_Prepare, then DEMO_Video | pass, "DEMO done in 147.4 s" | 147.4 s |

- Unit tests: 18 of 18 pass.
- Seen in the Specs view: the hand with its four buttons and the full menu opened from it
  (`development-timeline/2026-12-04_0713_30_palm-menu_hand-with-small-menu.png`, `…_0714_30_palm-menu_full-menu-from-the-palm.png`).
- Not tested: the real palm on the glasses (hand tracking) and the system palm menu (it registers in the preview,
  "states known: true", but the preview has no system menu to open).

## 4 Dec, later: the arrival as a pin chip and one "Ordering?" offer

All scenarios after the change, in Lens Studio 5.25.1 (started by `LeafIndex`'s "Run at start", cleared afterwards):

| Scenario | Result | Time |
|---|---|---|
| DC1_ModeMenu | pass | 38.4 s |
| DC2_Learn | pass | 24.5 s |
| DC3_CoffeeOnly | pass | 26.2 s |
| DC4_RepeatAndChange | pass | 38.6 s |
| DC5_Practice | pass | 27.0 s |
| DC6_Entrance (now: the pin chip names the place, sits above the card and goes by itself; the card asks only "Ordering?" with Help me order and ✕; no Practice or language on it) | pass | 24.2 s |
| DC7_OutsideWords | pass | 6.8 s |
| DC8_SaveForRestart | pass | 5.5 s |
| DC9_SavedAfterRestart (right after DC8) | pass | 22.8 s |
| DC10_MixedReview | pass | 23.5 s |
| DC11_SmallCollections | pass | 28.8 s |
| DC12_AnyOrder | pass | 107.0 s |
| DC13_PalmMenu | pass | 30.5 s |
| DEMO_Prepare, then DEMO_Video | pass | 7.8 s, 129.4 s |

- Seen in the Specs view: the pin and the card under it
  (`development-timeline/2026-12-04_0748_31_arrival_pin-chip-and-ordering-nudge.png`). The first look showed the pin
  far from its words (the chip was sized from a wide estimate); fixed and looked at again.
- Not re-run: SHOTS_Walkaround (no arrival change in its views) and the unit tests (no change to the store or review).

## 4 Dec, evening: the game-like cuts, silent guests, Practice sizing and text fit

All scenarios after the change, in Lens Studio 5.25.1 (started by `LeafIndex`'s "Run at start", cleared afterwards):

| Scenario | Result | Time |
|---|---|---|
| DC1_ModeMenu (no "Current mode" line) | pass | 41.7 s |
| DC2_Learn (Save plays one ordinary click) | pass | 27.3 s |
| DC3_CoffeeOnly | pass | 27.2 s |
| DC4_RepeatAndChange | pass | 40.9 s |
| DC5_Practice (no counter, no jingles, "More words"; a matched card is muted and can no longer be pressed) | pass | 27.7 s |
| DC6_Entrance | pass | 17.2 s |
| DC7_OutsideWords | pass | 6.8 s |
| DC8_SaveForRestart | pass | 5.8 s |
| DC9_SavedAfterRestart (right after DC8) | pass | 23.8 s |
| DC10_MixedReview | pass | 24.8 s |
| DC11_SmallCollections | pass | 31.2 s |
| DC12_AnyOrder (the other guests are no longer among the names) | pass | 119.8 s |
| DC13_PalmMenu | pass | 30.5 s |
| DEMO_Prepare, then DEMO_Video | pass | 8.5 s, 124.5 s |

- Looked at in the preview: the Practice board (fits the view, cards easy to read and press, matched pairs dimmed in
  their own shape), the saved-words viewer in French (long words fit at full size), and every beat of the demo run.
- Not re-run: the unit tests (no TypeScript compiler on this laptop; no change to the store or review code).

## 4 Dec, late evening: no Repeat, the showcase demo run, one picture style

After the learner watched the demo: the subtitle's Repeat? button is gone (his words and their meaning are simply
read), the demo matches two new words while waiting and closes the board, shows the saved words by date and by
category, and ends in French; and every word picture is now one flat-cartoon style (57 new drawings replaced the
white symbols). All scenarios, in Lens Studio 5.25.1 (started by `LeafIndex`'s "Run at start", cleared afterwards):

| Scenario | Result | Time |
|---|---|---|
| DC1_ModeMenu | pass | 35.8 s |
| DC2_Learn | pass | 24.9 s |
| DC3_CoffeeOnly | pass | 39.4 s |
| DC4_RepeatAndChange (id kept; now checks the subtitle shows his words and meaning and has no button, and that the reply is offered after "here or takeaway?") | pass (after a test fix, see below) | 54.9 s |
| DC5_Practice | pass | 25.4 s |
| DC6_Entrance | pass | 16.1 s |
| DC7_OutsideWords | pass | 6.1 s |
| DC8_SaveForRestart | pass | 5.0 s |
| DC9_SavedAfterRestart (right after DC8) | pass | 25.8 s |
| DC10_MixedReview | pass | 20.8 s |
| DC11_SmallCollections | pass | 25.6 s |
| DC12_AnyOrder | pass | 100.1 s |
| DC13_PalmMenu | pass | 26.0 s |
| DEMO_Prepare, then DEMO_Video (the showcase run) | pass | 13.0 s, 161.6 s |
| DEMO_Prepare, then SHOTS_Story (the same story held for screenshots) | pass | 7.9 s, 295.7 s |

- DC4 first failed at "his line ended: now he listens": the listening line needs a phrase on screen, and before this
  change the Repeat? phrase had been that phrase. The test now waits for the "Itt eszem." reply first. The app
  behaves as designed: nothing shows while the learner may answer by themself.
- DEMO_Video runs between about 159 and 174 s depending on the machine's speed; it stays under three minutes.
- Looked at in the preview: the woman's DEMO hand with the buttons on its palm, the subtitle without a button, the
  saved words newest first and by category with the new pictures, and French at the end.
- Not re-run: the unit tests (no change to the store or review code).

## 5 Dec: the new voices, and an audit against all of the learner's feedback

The Hungarian clips were replaced with the Telnyx voice clones (Lens Studio reloaded all of them by itself). An
audit compared every piece of the learner's feedback across all sessions with the app. Fixed: the barista never says
a line twice (coming back after looking away shows his last line, without replaying it; no second "Jó napot!" a few
seconds after the goodbye; no re-asking "here or takeaway?" once it was answered); no pop sound on arriving; a
glance at a table shows its number silently, a tap says it; a Hungarian practice card says its word when tapped;
no speaker icon on the subtitle (it looked like a replay button); speech bubbles on "Help me order"; the croissant
phrase card has its picture, and a card without one keeps no empty space; "Actually, I'd like…" keeps its capital
I; bigger palm buttons (3.3 cm, 0.7 cm apart), taller arrival buttons (3.8 cm), a bigger ✕ on the phrase card
(3.4 cm), wider menu gaps (1.1 cm at 55 cm), the corner DEMO cards 0.9 cm apart; the saved-words pager's Previous
has its arrow and both page buttons fade when they can't be used; unused clips (the Repeat line, the jingles)
dropped from the audio table; 10 unclear pictures redrawn (sandwich, coffee machine, small, large, pickles,
counter, pharmacy, zebra crossing, pavement, café). The demo's head turns are never faster than about 60°/s.

| Scenario | Result | Time |
|---|---|---|
| DC1_ModeMenu | pass | 42.5 s |
| DC3_CoffeeOnly | pass | 29.2 s |
| DC4_RepeatAndChange | pass | 41.4 s |
| DC5_Practice | pass | 29.2 s |
| DC6_Entrance | pass | 18.6 s |
| DC10_MixedReview | pass | 25.3 s |
| DC11_SmallCollections | pass | 31.5 s |
| DC12_AnyOrder | pass | 122.6 s |
| DC13_PalmMenu | pass | 31.1 s |
| DEMO_Prepare, then DEMO_Video | pass | 7.8 s, 159.9 s |

- Not re-run: DC2 and DC7–DC9 (none of their code changed).

## 5 Dec, later: the pitch run, several fillings in one phrase, back to the word

`DEMO_Video` follows the new voice-over in three parts (see `voiceover-script.md` for the times). Asking for a
second and third filling after "Mit kér bele?" grows one phrase, and the barista takes all of them. A phrase
opened from a word card has a back arrow to that card (`DC4` taps it, finds Save and How do I ask? on the card, and asks again).

| Scenario | Result | Time |
|---|---|---|
| DC3_CoffeeOnly | pass | 26.6 s |
| DC4_RepeatAndChange (now also: the back arrow) | pass | 35.7 s |
| DC12_AnyOrder | pass | 113.1 s |
| DEMO_Prepare, then DEMO_Video | pass | 8.1 s, 169.4 s |

- Not re-run: the other DC scenarios (their code did not change).

## Layout problems the preview showed, and the fixes (2 Dec)

- The conversation strip (his subtitle with Repeat?, the phrase with its action, the listening line) ran off the
  bottom of the Specs view: "Takeaway instead" was not visible. It starts just under his face again (3.5°) and, when
  the stack is too tall, is scaled down evenly; the action sits beside a short phrase.
- Before he speaks, the phrase card's listening line was cut off when looking up at his face: the card moves up.
- "Sit here" was small from the counter: the pop-up grows with distance (up to 1.7×) and shrinks back near the table.
- The demo buttons lay over the subtitle: now in the real corner, and (learner, 2 Dec: "basically not even there for
  the human eye") practically invisible: no plate, outline or text, only a faint icon until pointed at.
- Practice (learner, 2 Dec): no pictures on the cards ("even a kid can match the symbol to the word"), and the whole
  board drawn smaller: 70 % first ("like having a screen in front of my face"), then 85 % ("can maybe be on a bigger card").

## Known limits (stated, not hidden)

- **Speech:** the microphone only notices *that* the learner spoke. In the preview, "Said it (demo)"
  stands in for the barista hearing them. Nothing judges what was said or how it was pronounced.
- **Rare orders of events in the conversation (found by code review on 2 Dec, not fixed):** a phrase asked for in the moment he is about to speak, or kept while Use it live is left mid-line, is
  dropped; a table chosen in Learn while the table question is paused comes back as the blank reply.
- **Recognition:** the café's objects carry their words in advance. This shows the interaction, not the
  recognition of any food, place or conversation.
- **Visits:** one visit is one Lens session.
- **Review schedule:** about 1, 3, 7 and 14 days after a successful review, and due at once after a mistake.
  This is a starting heuristic, adjustable in `WbwReviewModel.DEFAULT_REVIEW`.
- **Restarts:** a paused practice round survives within a session, not a full Lens restart. The saved words
  and their review history do survive a restart.
- **Sample words:** the street and park words are a labelled demo sample. They are shown in Words saved
  and outside the café, but never used in Practice.
- **Languages:** the words can be learned in five languages (Hungarian, German, Spanish, French, Italian), all from English; the conversation at the counter is Hungarian only. The store keeps each language pair separate.
