# Acceptance checks: implementation brief of 3 December

The 3 December changes were written in a cloud session that cannot run Lens Studio. This page says, for
each acceptance check in the brief, what implements it and how it has been verified so far.

Kinds of verification:

- **Unit test:** `bash agent/tests/run.sh` (Node, no Lens Studio). 13 tests, all passing on 3 Dec.
- **Type check:** the scripts and LEAF scenarios were compiled with stand-in Lens typings. It found no new
  errors, but it cannot check Lens or package APIs.
- **LEAF, written:** a scenario exists and checks this, but it has **not been run** yet.
- **LEAF, passed 2 Dec:** passed in the preview before the 3 Dec changes. It needs running again.
- **Preview / glasses:** nobody has looked yet. Layouts, readability and feel can only be judged there.

| # | Check | What does it | Verified so far |
|---|---|---|---|
| 1 | Point before selecting | `WbwPointing`, `WbwNameLabelUI`, `WbwLearnController` (unchanged) | LEAF passed 2 Dec (`DC2_Learn`) |
| 2 | Saving is independent of ordering | `WbwLearnController.saveCurrent`, the barista only hears "Said it (demo)" | LEAF passed 2 Dec (`DC2`); LEAF written (`DC3`: nothing saved by ordering; `DC4`: nothing ordered by asking) |
| 3 | The selected item controls the phrase | `WbwAskModel.askPhrase` / `withoutPhrase`, `WbwOrderController.askFor` | LEAF written (`DC3` latte, `DC4` cucumber → espresso replaces it; DEMO olives → latte) |
| 4 | Coffee only; takeaway without a table | `WbwDemoBarista`, "Takeaway instead" under "Itt eszem." | LEAF written (`DC3` coffee only, `DC4` takeaway) |
| 5 | Context kept (repeat, lookups) | `WbwOrderController.resumeConversation`, `canStartOver`, `WbwMain.applyMode` | LEAF written (`DC4`: Repeat?, Learn and back) |
| 6 | Table choice is deliberate | `WbwOrderController.readTable` / `chooseTable`, `WbwTableCardUI` "Sit here" | LEAF written (`DC3`: 8 and 4 read, nothing chosen, Sit here on 8) |
| 7 | Voice and audio honest | Voice activity shows "You spoke" only; nothing waits for a clip; Practice ends a round on a timer | LEAF written (`DC4` muted) |
| 8 | Saved words survive a restart | `WbwVocabStore` in persistent storage | Unit test; LEAF written (`DC8` then `DC9`) |
| 9 | Mixed review contains both groups | `WbwReviewModel.pickRound` | Unit test; LEAF written (`DC9`, `DC10`, DEMO) |
| 10 | Older words work on their own | `pickRound` pools, empty-state actions | Unit test; LEAF written (`DC11`) |
| 11 | Correct words return | `recordCorrect`, words stay saved, "N words reviewed." | Unit test; LEAF written (`DC5`, `DC10`) |
| 12 | Small collections | 2–3 pairs, one-word review, empty states | Unit test; LEAF written (`DC9`, `DC11`) |
| 13 | Interruption keeps the round | `WbwPracticeController` keeps ids, positions, matched pairs; pool change waits | LEAF written (`DC9`, `DC10`, DEMO) |
| 14 | Review timing | `WbwSession.setTestClockOffsetDays` (a test clock; the device date is untouched) | Unit test; LEAF written (`DC10`) |
| 15 | Migration and test isolation | `VocabStore` migration from `wbw_saved_v1`; profiles; the user profile cannot be cleared | Unit test. The migration runs only on the wearer's own profile, so no LEAF scenario touches it on purpose |
| 16 | Readable interface | New: the pool row, the one-word and empty states, Sit here, the action under the phrase | **Not checked.** Needs the preview in the Specs view |
| 17 | Coherent demo | `DEMO_Prepare` then `DEMO_Video` | **Not run.** Timing unknown (target under 180 s) |

## Known limits (stated, not hidden)

- **Speech:** the microphone only notices *that* the learner spoke. In the preview, "Said it (demo)"
  stands in for the barista hearing them. Nothing judges what was said or how it was pronounced.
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
