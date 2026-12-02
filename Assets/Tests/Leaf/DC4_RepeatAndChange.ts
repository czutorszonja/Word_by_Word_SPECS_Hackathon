// DC4_RepeatAndChange — proof 2 of the 1 Dec redesign: the help answers the learner's own requests,
// including asking for repetition and changing what they want, and works with the sound off.
// Sound is switched off in the menu. The person greets; the learner presses "Repeat?" on his subtitle and
// gets one phrase, "Elnézést, megismételné?"; when it is said he says his line again. The learner asks for
// an espresso, then changes their mind to a hot chocolate ("Inkább egy forró csokit kérek."): the demo
// person takes the change. Nothing waits for a clip, so all of it works muted.
// Drives: real SIK triggers (menu SoundToggleButton, CaptionRepeatButton, Learnable_presszo /
//         Learnable_forro_csoki, WordCardAskButton, SaidItButton in the corner).
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {log, waitFor, WbwTester} from "./WbwLeafHelpers"

@component
export class DC4_RepeatAndChange extends Scenario {
  async run(): Promise<void> {
    const t = new WbwTester()
    const a = t.audio
    try {
      await t.completeSetup()
      const o = t.order

      // sound off in the menu
      await t.tap("MenuButton")
      await waitFor(() => t.main.menuOpen && t.hasEnabledInteractable("SoundToggleButton"), "menu with the sound toggle")
      await t.tap("SoundToggleButton")
      await waitFor(() => a.muted, "sound is off")
      await t.tap("ModeUseLiveButton")
      await waitFor(() => t.main.currentMode === "live", "Use it live")

      // the greeting, then "Repeat?"
      await t.startOrdering()
      await t.waitForLine("mit_ker")
      const lines0 = o.orderStep
      await waitFor(() => t.hasEnabledInteractable("CaptionRepeatButton"), "Repeat? on the subtitle")
      await t.tap("CaptionRepeatButton")
      await t.waitForPhrase("repeat")
      expect(o.phrase!.hu, "how to ask him to repeat").toBe("Elnézést, megismételné?")
      expect(o.phraseSource, "shown because the learner asked").toBe("repeat")
      await t.sayIt()
      await waitFor(() => o.barista.repeats === 1 && o.orderStep === lines0 + 1, "he says it again", 6000)
      await t.waitForLine("mit_ker")

      // an espresso…
      await t.askFor("presszo")
      expect(o.phrase!.hu, "asking for an espresso").toBe("Egy presszót kérek.")
      await t.sayIt()
      await t.waitForLine("itt_vagy_elvitel")
      expect(o.barista.order.join(","), "espresso ordered").toBe("presszo")

      // …no, a hot chocolate
      const lines1 = o.orderStep
      await t.askFor("forro_csoki")
      expect(o.phrase!.id, "a change of mind").toBe("change_forro_csoki")
      expect(o.phrase!.hu, "the changed request").toBe("Inkább egy forró csokit kérek.")
      await t.sayIt()
      await waitFor(() => o.orderStep === lines1 + 1 && o.waitingFor !== "server", "he takes the change", 6000)
      expect(o.lastServerLineId, "and asks again: here or takeaway?").toBe("itt_vagy_elvitel")
      expect(o.barista.order.join(","), "the order is now a hot chocolate").toBe("forro_csoki")
      expect(a.muted, "all of it with the sound off").toBe(true)
      log("DC4 done")
    } finally {
      a.setMuted(false)
      t.restoreHead()
    }
  }
}
