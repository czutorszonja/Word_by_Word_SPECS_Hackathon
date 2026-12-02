// DC9_SavedAfterRestart — proof 3 of the 1 Dec redesign, part 2. Run it right after DC8_SaveForRestart:
// LEAF restarts the Lens before each scenario, so the pretzel saved there must be loaded again here.
// Also checks Practice on saved words only (1 Dec): with one saved word it asks for a second; with two it
// offers a two-pair set; a half-done set is still there after leaving Practice and coming back.
// Drives: real SIK triggers on the menu (WordsSavedButton → WordsViewCategory → WordsCategory_Café,
//         ModePracticeButton, ModeLearnButton), Learnable_presszo + WordCardSaveButton, PracticeHu_* / PracticeEn_*.
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findEnabled, log, waitFor, WbwTester} from "./WbwLeafHelpers"

@component
export class DC9_SavedAfterRestart extends Scenario {
  async run(): Promise<void> {
    const t = new WbwTester({keepSaved: true})
    try {
      const m = t.main
      expect(m.savedWords.indexOf("perec") >= 0, `the pretzel saved before the restart is still saved (got '${m.savedWords.join(",")}')`).toBe(true)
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

      // Practice uses only saved words: one is not enough
      m.getSession().clearSaved()
      m.getSession().save("perec")
      await t.switchModeViaMenu("ModePracticeButton", "practice")
      await waitFor(() => t.board.state === "needWords", "one saved word: Practice asks for another", 5000)

      // two saved words: a two-pair set
      await t.switchModeViaMenu("ModeLearnButton", "learn")
      await t.learnAndSave("presszo")
      await t.switchModeViaMenu("ModePracticeButton", "practice")
      const p = t.practice
      await waitFor(() => t.board.state === "board" && p.pairsTotal === 2, `a two-pair set (got ${p.pairsTotal})`, 5000)
      expect(p.leftIds.slice().sort().join(","), "only the saved words").toBe("perec,presszo")

      // match one pair, leave, come back: the progress is kept
      const id = p.leftIds[0]
      await t.tap(`PracticeHu_${id}`)
      await t.tap(`PracticeEn_${id}`)
      await waitFor(() => p.pairsMatched === 1, "one pair matched")
      await t.switchModeViaMenu("ModeLearnButton", "learn")
      expect(p.paused, "the set is paused, not thrown away").toBe(true)
      await t.switchModeViaMenu("ModePracticeButton", "practice")
      await waitFor(() => t.board.state === "board" && p.pairsMatched === 1 && p.pairsTotal === 2, "the same set, one pair still matched", 5000)
      expect(t.board.progressText, "progress kept").toBe("1 / 2 pairs")
      log("DC9 done")
    } finally {
      t.main.getSession().clearSaved()
      t.restoreHead()
    }
  }
}
