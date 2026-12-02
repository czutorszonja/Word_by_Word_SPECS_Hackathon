// DC9_SavedAfterRestart — "a saved word remains after restarting", part 2. Run it right after
// DC8_SaveForRestart: LEAF restarts the Lens before each scenario, so this is a later visit and the pretzel
// saved there must be loaded again here, with its original history (saved in an earlier visit).
// Also checks Practice on real saved words only (3 Dec): with one saved word it shows a one-word review
// (the word, its meaning, Listen); after saving the espresso, Mixed review has a two-pair round with one
// word from this visit and one from earlier; a half-done round is still there, cards in the same places,
// after leaving Practice and coming back. Works in the isolated "test" profile.
// Drives: real SIK triggers on the menu (WordsSavedButton → WordsViewCategory → WordsCategory_Café,
//         ModePracticeButton, ModeLearnButton), PracticeListenButton, Learnable_presszo + WordCardSaveButton,
//         PracticeHu_* / PracticeEn_*.
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findEnabled, log, waitFor, WbwTester} from "./WbwLeafHelpers"

@component
export class DC9_SavedAfterRestart extends Scenario {
  async run(): Promise<void> {
    const t = new WbwTester({keepSaved: true})
    try {
      const m = t.main, s = m.getSession()
      expect(m.savedWords.join(","), `only the pretzel saved before the restart (got '${m.savedWords.join(",")}'): run DC8 first`).toBe("perec")
      const r = s.record("perec")!
      expect(r.firstSavedVisit !== null && r.firstSavedVisit < s.visit, `saved in an earlier visit (${r.firstSavedVisit} < ${s.visit})`).toBe(true)
      expect(s.isThisVisit("perec"), "not counted as this visit's word").toBe(false)
      const firstSavedAt = r.firstSavedAt
      await t.completeSetup()

      // it shows in the saved words
      await t.tap("MenuButton")
      await waitFor(() => m.menuOpen, "menu")
      await t.tap("WordsSavedButton")
      await waitFor(() => m.wordListOpen, "saved words")
      await t.tap("WordsViewCategory")
      await t.tap("WordsCategory_Café")
      await waitFor(() => findEnabled("WordTile_perec") !== undefined, "the pretzel among the café words")
      await t.tap("WordsCloseButton")
      await waitFor(() => !m.wordListOpen, "saved words closed")

      // one saved word: a one-word review, no made-up pairs
      await t.switchModeViaMenu("ModePracticeButton", "practice")
      const p = t.practice, b = t.board
      await waitFor(() => b.state === "single" && p.singleId === "perec", "one saved word: a one-word review", 5000)
      await t.tap("PracticeListenButton")
      await waitFor(() => t.audio.lastVoiceKey === "w_perec", "Listen plays it")

      // saving it again (opening its card) keeps the original history
      await t.switchModeViaMenu("ModeLearnButton", "learn")
      await t.tap("Learnable_perec")
      await waitFor(() => t.card.isVisible && t.card.savedShown, "the pretzel's card shows it is saved")
      await t.tap("WordCardCloseButton")
      expect(s.record("perec")!.firstSavedAt, "first saved date unchanged").toBe(firstSavedAt)
      expect(m.savedCount, "no duplicate").toBe(1)

      // a new word this visit: Mixed review has one of each
      await t.learnAndSave("presszo")
      await t.switchModeViaMenu("ModePracticeButton", "practice")
      await waitFor(() => b.state === "board" && p.pairsTotal === 2, `a two-pair round (got ${p.pairsTotal})`, 5000)
      expect(p.roundPool, "Mixed review by default").toBe("mixed")
      expect(p.leftIds.slice().sort().join(","), "only the saved words").toBe("perec,presszo")
      expect(p.visitIdsInRound.join(",") + "|" + p.earlierIdsInRound.join(","), "one new, one earlier").toBe("presszo|perec")

      // match one pair, leave, come back: the same round, the same places, the pair still matched
      const left = p.leftIds.join(","), right = p.rightIds.join(",")
      const id = p.leftIds[0]
      await t.tap(`PracticeHu_${id}`)
      await t.tap(`PracticeEn_${id}`)
      await waitFor(() => p.pairsMatched === 1, "one pair matched")
      await t.switchModeViaMenu("ModeLearnButton", "learn")
      expect(p.paused, "the round is paused, not thrown away").toBe(true)
      await t.switchModeViaMenu("ModePracticeButton", "practice")
      await waitFor(() => b.state === "board" && p.pairsMatched === 1 && p.pairsTotal === 2, "the same round, one pair still matched", 5000)
      expect(p.leftIds.join(",") + "|" + p.rightIds.join(","), "cards in the same places").toBe(left + "|" + right)
      expect(b.progressText, "progress kept").toBe("1 / 2 pairs")
      log("DC9 done")
    } finally {
      t.main.getSession().clearSaved()
      t.restoreHead()
    }
  }
}
