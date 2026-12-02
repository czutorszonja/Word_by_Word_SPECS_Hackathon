// DC3_CoffeeOnly — proof 1 of the 1 Dec redesign: "help with what I actually want to say, without
// following a fixed sandwich-order sequence."
// The learner wants only a latte. Before the person notices them, they point at the latte on the menu
// board and press "How do I ask?": one phrase, "Egy tejeskávét kérek." When the person greets, that phrase
// is the reply at once. Then his questions get help only after a pause: "Itt eszem." for here or takeaway,
// and the table reply, filled by reading table 8's number. "Jó étvágyat!" ends it. The sandwich questions
// never come up, and no sentence-building controls exist anywhere.
// Drives: real SIK triggers (menu → Use it live, Learnable_tejeskave, WordCardAskButton, SaidItButton in the
//         corner, TableNumberButton_8) and a head turn to face the person.
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {findEnabled, log, textOf, waitFor, WbwTester} from "./WbwLeafHelpers"

@component
export class DC3_CoffeeOnly extends Scenario {
  async run(): Promise<void> {
    const t = new WbwTester()
    try {
      await t.completeSetup()
      const m = t.main, o = t.order
      await t.switchModeViaMenu("ModeUseLiveButton", "live")
      await waitFor(() => o.waitingFor === "ready", "Use it live: the person has not noticed the learner yet")
      expect(o.phrase === null, "nothing is shown before anyone speaks or the learner asks").toBe(true)

      // pointing works as in Learn: the latte on the menu board names itself; the card asks how to ask
      await t.askFor("tejeskave")
      expect(o.phrase!.hu, "the one phrase to ask for a latte").toBe("Egy tejeskávét kérek.")
      expect(o.phrase!.en, "its meaning").toBe("A latte, please.")
      expect(o.phraseSource, "shown because the learner asked").toBe("ask")
      expect(o.saidItDue, "nobody is listening yet: no Said it (demo)").toBe(false)
      for (const gone of ["PhraseHelper", "UseThisWordButton", "AddWordButton", "PatternWantButton", "PatternWithoutButton"]) {
        expect(findEnabled(gone) === undefined, `no sentence-building control (${gone})`).toBe(true)
      }

      // the person notices the learner: their own phrase is the reply at once
      await t.startOrdering()
      await t.waitForLine("mit_ker")
      await t.waitForPhrase("ask_tejeskave", 4000)
      expect(o.offeredPhraseIds.join(","), "one phrase at a time").toBe("ask_tejeskave")
      expect(textOf("CaptionHu"), "his words as a subtitle").toBe("Jó napot! Mit kér?")
      await t.sayIt()

      // here or takeaway: nothing at first, one suggestion after a pause
      await t.waitForLine("itt_vagy_elvitel")
      expect(o.barista.order.join(","), "the demo person took a latte, nothing else").toBe("tejeskave")
      await sleep(400)
      expect(o.phrase === null && o.hesitating, "nothing shown while the learner may answer by themselves").toBe(true)
      await t.waitForPhrase("itt_eszem", 6000)
      expect(o.phraseSource, "a suggestion after hesitating").toBe("suggest")
      expect(o.phrase!.hu, "suggested reply").toBe("Itt eszem.")
      await t.sayIt()

      // the table: the reply waits with its gap until table 8's number is read
      await t.waitForLine("hanyas_asztal")
      await t.waitForPhrase("table_blank", 6000)
      expect(o.saidItDue, "a reply with a gap cannot be said").toBe(false)
      await t.tap("TableNumberButton_8")
      await t.waitForPhrase("nyolcas_asztal", 4000)
      expect(o.phrase!.hu, "the table reply").toBe("A nyolcas asztalnál ülök.")
      await t.sayIt()

      // done
      await t.waitForLine("jo_etvagyat")
      await waitFor(() => o.waitingFor === "done", "the conversation is over", 6000)
      expect(o.answers.join(","), "what the demo person heard").toBe("ask_tejeskave,itt_eszem,nyolcas_asztal")
      expect(o.orderStep, "four lines: greeting, here or takeaway, table, enjoy (no sandwich questions)").toBe(4)
      expect(o.phrase === null, "nothing left on screen").toBe(true)
      expect(m.savedCount, "ordering saves nothing by itself").toBe(0)
      log("DC3 done")
    } finally {
      t.restoreHead()
    }
  }
}
