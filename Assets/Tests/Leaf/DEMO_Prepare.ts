// DEMO_Prepare.ts — LEAF scenario "DEMO_Prepare". Not a test: run it once right before DEMO_Video.
// The demo shows practising words saved on an earlier visit. Instead of writing made-up history, this
// scenario IS that earlier visit: in the separate "demo" vocabulary profile (never the wearer's own
// collection) it clears the profile, confirms the languages (so the pair is remembered and DEMO_Video starts
// without the setup panel), and saves the pretzel (perec) and the savoury scone (pogácsa) through the real
// word card. LEAF restarts the Lens before the next scenario, so DEMO_Video is a later visit and these two
// are genuinely earlier saved words.
// Drives: real SIK triggers (setup, Not now, menu → Learn, Learnable_perec / _pogacsa + WordCardSaveButton).
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {log, WbwTester} from "./WbwLeafHelpers"

/** The words DEMO_Video expects from the earlier visit. */
export const DEMO_EARLIER = ["perec", "pogacsa"]

@component
export class DEMO_Prepare extends Scenario {
  async run(): Promise<void> {
    const t = new WbwTester({profile: "demo"}) // the demo profile, emptied
    try {
      await t.completeSetup()
      await t.switchModeViaMenu("ModeLearnButton", "learn")
      for (const id of DEMO_EARLIER) await t.learnAndSave(id)
      expect(t.main.savedWords.join(","), "the earlier visit's words").toBe(DEMO_EARLIER.join(","))
      log("DEMO_Prepare done: now run DEMO_Video (LEAF restarts the Lens first, so it is a later visit)")
    } finally {
      t.restoreHead()
    }
  }
}
