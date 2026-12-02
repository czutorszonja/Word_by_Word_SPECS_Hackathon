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
| 5 | Context kept (repeat, lookups) | `WbwOrderController.resumeConversation`, `canStartOver`, `WbwMain.applyMode` | Preview (`DC4`: Repeat?, Learn and back) |
| 6 | Table choice is deliberate | `WbwOrderController.readTable` / `chooseTable`, `WbwTableCardUI` "Sit here" | Preview (`DC3`: 8 and 4 read, nothing chosen, Sit here on 8). Seen: the pop-up reads from the counter (~4 m) after it was made to grow with distance |
| 7 | Voice and audio honest | Voice activity shows "You spoke" only; nothing waits for a clip; Practice ends a round on a timer | Preview (`DC4` muted). Seen and open: "Listening…" shows before anyone is there to listen (see Known limits) |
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

## Layout problems the preview showed, and the fixes (2 Dec)

- The conversation strip (his subtitle with Repeat?, the phrase with its action, the listening line) ran off the
  bottom of the Specs view: "Takeaway instead" was not visible. It starts just under his face again (3.5°) and, when
  the stack is too tall, is scaled down evenly; the action sits beside a short phrase.
- Before he speaks, the phrase card's listening line was cut off when looking up at his face: the card moves up.
- "Sit here" was small from the counter: the pop-up grows with distance (up to 1.7×) and shrinks back near the table.
- The demo buttons lay over the subtitle: now in the real corner, and (learner, 2 Dec: "basically not even there for
  the human eye") practically invisible: no plate, outline or text, only a faint icon until pointed at.
- Practice (learner, 2 Dec): no pictures on the cards ("even a kid can match the symbol to the word"), and the whole
  board drawn at 70 % ("like having a screen in front of my face").

## Known limits (stated, not hidden)

- **Speech:** the microphone only notices *that* the learner spoke. In the preview, "Said it (demo)"
  stands in for the barista hearing them. Nothing judges what was said or how it was pronounced.
- **"Listening…" before he speaks:** the line shows under a phrase asked for in Use it live before the server has
  noticed the learner, and the preview has no microphone. To decide: hide it until somebody is listening.
- **Recognition:** the café's objects carry their words in advance. This shows the interaction, not the
  recognition of any food, place or conversation.
- **Visits:** one visit is one Lens session.
- **Review schedule:** about 1, 3, 7 and 14 days after a successful review, and due at once after a mistake.
  This is a starting heuristic, adjustable in `WbwReviewModel.DEFAULT_REVIEW`.
- **Restarts:** a paused practice round survives within a session, not a full Lens restart. The saved words
  and their review history do survive a restart.
- **Sample words:** the street and park words are a labelled demo sample. They are shown in Words saved
  and outside the café, but never used in Practice.
- **Languages:** only English → Hungarian has words. The store keeps each language pair separate, but
  that is not a second word pack.
