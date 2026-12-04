// DC3_CoffeeOnly — proof 1 of the 1 Dec redesign: "help with what I actually want to say, without
// following a fixed sandwich-order sequence."
// The learner wants only a latte. Before the person notices them, they point at the latte on the menu
// board and press "How do I ask?": one phrase, "Egy tejeskávét kérek." When the person greets, that phrase
// is the reply at once. Then his questions get help only after a pause: "Itt eszem." for here or takeaway,
// and the table reply. 3 Dec: reading a table number only translates it (table 8, then table 4: nothing is
// chosen); "Sit here" on table 8's pop-up chooses it, and only then the reply fills in. "Jó étvágyat!" ends
// it. The sandwich questions never come up, and no sentence-building controls exist anywhere.
// Drives: real SIK triggers (menu → Use it live, Learnable_tejeskave, WordCardAskButton, SaidItButton in the
//         corner, TableNumberButton_8 / _4, TableChooseButton_8) and a head turn to face the person.
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {findEnabled, log, tableCard, textOf, waitFor, WbwTester} from "./WbwLeafHelpers"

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
      expect(o.speakPrompt!.isVisible, "nobody is listening yet: no Listening line").toBe(false)
      expect(o.vad!.listening, "nobody is listening yet: the microphone waits for nothing").toBe(false)
      for (const gone of ["PhraseHelper", "UseThisWordButton", "AddWordButton", "PatternWantButton", "PatternWithoutButton"]) {
        expect(findEnabled(gone) === undefined, `no sentence-building control (${gone})`).toBe(true)
      }

      // the person notices the learner: their own phrase is the reply at once
      await t.startOrdering()
      await t.waitForLine("mit_ker")
      await t.waitForPhrase("ask_tejeskave", 4000)
      expect(o.offeredPhraseIds.join(","), "one phrase at a time").toBe("ask_tejeskave")
      expect(textOf("CaptionHu"), "his words as a subtitle").toBe("Jó napot! Mit kér?")
      expect(o.speakPrompt!.isVisible, "he is listening now: the line shows").toBe(true)
      expect(o.vad!.listening, "he is listening now: the microphone too").toBe(true)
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

      // the table: the reply waits with its gap until a table is chosen
      await t.waitForLine("hanyas_asztal")
      await t.waitForPhrase("table_blank", 6000)
      expect(o.saidItDue, "a reply with a gap cannot be said").toBe(false)
      // reading a number translates it; it does not choose the table
      await t.tap("TableNumberButton_8")
      await waitFor(() => o.inspectedTable === 8 && tableCard(8).offersChoice, "table 8 read: '8 = nyolc' with Sit here")
      expect(tableCard(8).popupText, "the number translated").toBe("8 = nyolc")
      expect(o.chosenTable, "reading a number does not choose the table").toBe(0)
      expect(!!o.phrase && o.phrase.id === "table_blank", "the reply still waits with its gap").toBe(true)
      // another table can be looked at too
      await t.tap("TableNumberButton_4")
      await waitFor(() => o.inspectedTable === 4 && tableCard(4).popupText === "4 = négy", "table 4 read")
      expect(o.chosenTable, "still nothing chosen").toBe(0)
      // choosing is its own action
      await t.tap("TableNumberButton_8")
      await waitFor(() => tableCard(8).offersChoice, "table 8 offers Sit here again")
      await t.tap("TableChooseButton_8")
      await waitFor(() => o.chosenTable === 8 && tableCard(8).isMine, "Sit here chooses table 8")
      await t.waitForPhrase("nyolcas_asztal", 4000)
      expect(o.phrase!.hu, "the table reply").toBe("A nyolcas asztalnál ülök.")
      await t.sayIt()

      // done
      await t.waitForLine("jo_etvagyat")
      await waitFor(() => o.waitingFor === "done", "the conversation is over", 6000)
      expect(o.answers.join(","), "what the demo person heard").toBe("ask_tejeskave,itt_eszem,nyolcas_asztal")
      expect(o.orderStep, "four lines: greeting, here or takeaway, table, enjoy (no sandwich questions)").toBe(4)
      expect(o.phrase === null, "nothing left on screen").toBe(true)
      expect(o.someoneListening || o.speakPrompt!.isVisible, "he is gone: nobody listens").toBe(false)
      expect(m.savedCount, "ordering saves nothing by itself").toBe(0)
      log("DC3 done")
    } finally {
      t.restoreHead()
    }
  }
}
