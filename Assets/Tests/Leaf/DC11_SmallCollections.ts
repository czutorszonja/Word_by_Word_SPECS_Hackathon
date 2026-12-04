// DC11_SmallCollections — Practice with few or no saved words (3 Dec implementation brief, checks 10 and 12).
// In the isolated "test" profile: with nothing saved Practice opens a round of starter words (named so, never
// saved) and says how to get one's own. With only earlier saved words (nothing saved today) Mixed review works and Earlier saved words
// works; This visit then says it has no words and offers "Practise earlier words". One word saved this
// visit gives a one-word review in This visit. With two words saved today and none earlier, Earlier saved
// words says so and offers "Practise this visit's words", which gives a two-pair round.
// Drives: real SIK triggers (menu → ModePracticeButton / ModeLearnButton, PracticeDoneButton,
//         PracticeChangePoolButton, PracticePool_*, PracticeActionButton, Learnable_* + WordCardSaveButton).
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {log, waitFor, WbwTester} from "./WbwLeafHelpers"

@component
export class DC11_SmallCollections extends Scenario {
  async run(): Promise<void> {
    const t = new WbwTester()
    try {
      await t.completeSetup()
      const m = t.main, s = m.getSession(), p = t.practice, b = t.board

      // nothing saved: a round of starter words, plainly named, and how to get one's own (3 Dec)
      await t.switchModeViaMenu("ModePracticeButton", "practice")
      await waitFor(() => b.state === "board" && p.starter && p.pairsTotal === 4, "a starter round", 5000)
      expect(b.poolLabel, "named").toBe("Starter words")
      expect(b.poolNote.indexOf("point at anything, then Save") > 0, "says how to get one's own words").toBe(true)
      await t.matchPair(p.leftIds[0])
      expect(m.savedCount, "practising saves nothing").toBe(0)
      await t.tap("PracticeCloseButton")
      await waitFor(() => m.currentMode === "learn", "closed, back to Learn")

      // only earlier saved words, none today: Mixed review still works
      t.seedEarlierWords(["perec", "pogacsa", "presszo"], 5)
      await t.switchModeViaMenu("ModePracticeButton", "practice")
      await waitFor(() => b.state === "board" && p.pairsTotal === 3, "three pairs from earlier words", 5000)
      expect(p.earlierIdsInRound.length, "all earlier").toBe(3)

      // This visit has nothing yet: say so and offer the earlier words
      await t.tap("PracticeChangePoolButton")
      await waitFor(() => t.hasEnabledInteractable("PracticePool_visit"), "pool choices")
      await t.tap("PracticePool_visit")
      await waitFor(() => b.state === "empty" && p.pool === "visit", "This visit: no words yet", 5000)
      expect(b.messageText, "says why").toBe("No words saved this visit yet")
      await t.tap("PracticeActionButton")
      await waitFor(() => b.state === "board" && p.roundPool === "earlier" && p.pairsTotal === 3, "Practise earlier words", 5000)

      // one word this visit: a one-word review in This visit
      await t.switchModeViaMenu("ModeLearnButton", "learn")
      await t.setHead(t.eyeAt(0, 0), 0, -15)
      await t.learnAndSave("sonka")
      await t.switchModeViaMenu("ModePracticeButton", "practice")
      await waitFor(() => b.state === "board", "the earlier round is back", 5000)
      await t.tap("PracticeChangePoolButton")
      await waitFor(() => t.hasEnabledInteractable("PracticePool_visit"), "pool choices")
      await t.tap("PracticePool_visit")
      await waitFor(() => b.state === "single" && p.singleId === "sonka", "a one-word review", 5000)
      expect(t.hasEnabledInteractable("PracticeListenButton"), "with Listen").toBe(true)

      // two words today, none earlier: Earlier saved words says so and offers this visit's words
      s.clearSaved()
      await t.switchModeViaMenu("ModeLearnButton", "learn")
      for (const id of ["sonka", "sajt"]) await t.learnAndSave(id)
      await t.switchModeViaMenu("ModePracticeButton", "practice")
      await waitFor(() => b.state === "board" && p.pairsTotal === 2, "two pairs from this visit", 5000)
      await t.tap("PracticeChangePoolButton")
      await waitFor(() => t.hasEnabledInteractable("PracticePool_earlier"), "pool choices")
      await t.tap("PracticePool_earlier")
      await waitFor(() => b.state === "empty", "Earlier saved words: none yet", 5000)
      expect(b.messageText, "says why").toBe("No earlier saved words yet")
      await t.tap("PracticeActionButton")
      await waitFor(() => b.state === "board" && p.roundPool === "visit" && p.pairsTotal === 2, "Practise this visit's words", 5000)
      log("DC11 done")
    } finally {
      t.main.getSession().clearSaved()
      t.restoreHead()
    }
  }
}
