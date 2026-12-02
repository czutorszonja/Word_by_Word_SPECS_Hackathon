// DC8_SaveForRestart — "a saved word remains after restarting", part 1.
// Works in the isolated "test" vocabulary profile (3 Dec), never the wearer's own collection. Starts with no
// saved words, saves the pretzel (perec) in Learn, and checks it was written to the Lens's persistent
// storage with its history (first saved now, in this visit). Run DC9_SavedAfterRestart next: LEAF restarts
// the Lens before every scenario, so DC9 is a later visit.
// Drives: real SIK triggers on Learnable_perec, WordCardSaveButton, WordCardCloseButton.
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {log, WbwTester} from "./WbwLeafHelpers"
import {DEFAULT_PAIR, KeyValueStore, VocabStore} from "../../Scripts/WbwVocabStore"

@component
export class DC8_SaveForRestart extends Scenario {
  async run(): Promise<void> {
    const t = new WbwTester() // "test" profile, starts with none saved
    try {
      const s = t.main.getSession()
      expect(s.profile, "the test profile, not the wearer's collection").toBe("test")
      await t.completeSetup()
      expect(t.main.savedCount, "nothing saved at the start").toBe(0)
      await t.learnAndSave("perec")
      expect(t.main.savedWords.join(","), "the pretzel is saved").toBe("perec")
      // read the storage back with a fresh store object: what a restarted Lens would load
      const kv = global.persistentStorageSystem.store as unknown as KeyValueStore
      const stored = new VocabStore(kv, "test", DEFAULT_PAIR, s.visit, () => s.now())
      expect(stored.ids.join(","), "written to the Lens's persistent storage").toBe("perec")
      const r = stored.get("perec")!
      expect(r.historyKnown && r.firstSavedVisit === s.visit && r.firstSavedAt !== null, "with its history: saved now, in this visit").toBe(true)
      log(`DC8 done (visit ${s.visit}): now run DC9_SavedAfterRestart (LEAF restarts the Lens first)`)
    } finally {
      t.restoreHead()
    }
  }
}
