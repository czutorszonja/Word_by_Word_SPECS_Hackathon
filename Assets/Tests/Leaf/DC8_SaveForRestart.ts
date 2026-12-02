// DC8_SaveForRestart — proof 3 of the 1 Dec redesign, part 1: "a saved word remains after restarting".
// Starts with no saved words, saves the pretzel (perec) in Learn, and checks it was written to the Lens's
// persistent storage. Run DC9_SavedAfterRestart next: LEAF restarts the Lens before every scenario, and
// DC9 checks the word is still saved.
// Drives: real SIK triggers on Learnable_perec, WordCardSaveButton, WordCardCloseButton.
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {log, WbwTester} from "./WbwLeafHelpers"
import {WbwSession} from "../../Scripts/WbwSession"

@component
export class DC8_SaveForRestart extends Scenario {
  async run(): Promise<void> {
    const t = new WbwTester() // starts with none saved
    try {
      await t.completeSetup()
      expect(t.main.savedCount, "nothing saved at the start").toBe(0)
      await t.learnAndSave("perec")
      expect(t.main.savedWords.join(","), "the pretzel is saved").toBe("perec")
      expect(WbwSession.load().join(","), "and written to the Lens's persistent storage").toBe("perec")
      log("DC8 done: now run DC9_SavedAfterRestart (LEAF restarts the Lens first)")
    } finally {
      t.restoreHead()
    }
  }
}
