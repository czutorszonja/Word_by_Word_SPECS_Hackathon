// DC4_RepeatAndChange — proof 2 of the 1 Dec redesign: the help answers the learner's own requests,
// including changing what they want, and works with the sound off.
// Sound is switched off in the menu. The person greets: his line and its meaning are read under his face,
// with nothing to press (4 Dec, learner: the "Repeat?" button that made him say it again was not real life
// and was removed; the scenario keeps its id). The learner asks for an espresso, then changes their mind to
// a hot chocolate ("Inkább egy forró csokit kérek."): the demo person takes the change. Nothing waits for a
// clip, so all of it works muted.
// 3 Dec additions: before he speaks, How do I ask? on cucumber gives "Kérek uborkát a szendvicsembe." with
// one contextual action, "Without it" → "Uborka nélkül, kérem." (and back); asking for something else
// replaces the phrase. Mid-conversation the learner opens Learn, then comes back: the same question and
// order are still there, and help comes back. "Takeaway instead" under "Itt eszem." gives "Elvitelre,
// kérem.", and takeaway ends with "Jó étvágyat!" without any table question.
// Drives: real SIK triggers (menu SoundToggleButton, Learnable_uborka_friss / Learnable_presszo /
//         Learnable_forro_csoki, WordCardAskButton, PhraseAltButton, menu ModeLearnButton / ModeUseLiveButton,
//         SaidItButton in the corner).
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findEnabled, log, textOf, waitFor, WbwTester} from "./WbwLeafHelpers"

@component
export class DC4_RepeatAndChange extends Scenario {
  async run(): Promise<void> {
    const t = new WbwTester()
    const a = t.audio
    try {
      await t.completeSetup()
      const o = t.order

      // sound off in the menu
      await t.pressMenu()
      await waitFor(() => t.main.menuOpen && t.hasEnabledInteractable("SoundToggleButton"), "menu with the sound toggle")
      await t.tap("SoundToggleButton")
      await waitFor(() => a.muted, "sound is off")
      await t.tap("ModeUseLiveButton")
      await waitFor(() => t.main.currentMode === "live", "Use it live")

      // a filling: one phrase, with "Without it" as its one contextual action (no grammar controls)
      await waitFor(() => o.waitingFor === "ready", "Use it live, before he speaks")
      await t.askFor("uborka_friss")
      expect(o.phrase!.hu, "asking for cucumber").toBe("Kérek uborkát a szendvicsembe.")
      expect(o.altLabel, "one contextual action").toBe("Without it")
      await t.tap("PhraseAltButton")
      await t.waitForPhrase("without_uborka_friss", 3000)
      expect(o.phrase!.hu, "without it").toBe("Uborka nélkül, kérem.")
      expect(o.altLabel, "and back").toBe("With it")
      await t.tap("PhraseAltButton")
      await t.waitForPhrase("ask_uborka_friss", 3000)
      // 5 Dec (learner: "a button to go backwards"): the phrase goes back to the word's card, to save it
      expect(o.phrases.hasBack, "a phrase asked from the card has a back arrow").toBe(true)
      await t.tap("PhraseBackButton")
      await waitFor(() => t.card.isVisible && t.card.currentWordId === "uborka_friss" && !o.phrase, "back on the cucumber's card", 3000)
      await waitFor(() => t.hasEnabledInteractable("WordCardSaveButton"), "Save is there", 3000)
      await waitFor(() => t.hasEnabledInteractable("WordCardAskButton"), "and How do I ask? again", 3000)
      await t.tap("WordCardAskButton")
      await t.waitForPhrase("ask_uborka_friss", 3000)
      // choosing something else replaces the phrase (no stale sentence)
      await t.askFor("presszo")
      expect(o.offeredPhraseIds.join(","), "only the new phrase").toBe("ask_presszo")
      expect(o.barista.order.length, "nothing ordered by asking how to ask").toBe(0)

      // the greeting: read under his face, its meaning underneath, nothing to press
      await t.startOrdering()
      expect(o.waitingFor, "he is still greeting").toBe("server")
      expect(o.speakPrompt!.isVisible, "he is greeting: no Listening line").toBe(false)
      await t.waitForLine("mit_ker")
      expect(o.speakPrompt!.isVisible, "he is listening now").toBe(true)
      expect(t.caption.currentHu.length > 0 && t.caption.currentEn.length > 0, "his line and its meaning").toBe(true)
      expect(!!findEnabled("CaptionHu") && !!findEnabled("CaptionEn"), "both on the subtitle").toBe(true)
      expect(findEnabled("CaptionRepeatButton") === undefined, "no Repeat button on the subtitle").toBe(true)
      expect(o.phrase!.id, "the prepared espresso is the reply at once").toBe("ask_presszo")

      // an espresso…
      await t.askFor("presszo")
      expect(o.phrase!.hu, "asking for an espresso").toBe("Egy presszót kérek.")
      await t.sayIt()
      // while he still talks he is not listening yet
      await waitFor(() => o.lastServerLineId === "itt_vagy_elvitel" && o.waitingFor === "server", "he asks: here or takeaway?", 6000)
      expect(o.speakPrompt!.isVisible, "he is talking: no Listening line").toBe(false)
      expect(o.vad!.listening, "he is talking: the microphone waits for nothing").toBe(false)
      await t.waitForLine("itt_vagy_elvitel")
      await t.waitForPhrase("itt_eszem", 8000) // help after a pause: a phrase to say
      expect(o.speakPrompt!.isVisible, "his line ended and there is a phrase: now he listens").toBe(true)
      expect(o.vad!.listening, "his line ended: the microphone too").toBe(true)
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

      // look something up mid-conversation: Learn, then back — the conversation is not restarted
      await t.switchModeViaMenu("ModeLearnButton", "learn")
      expect(o.active, "the conversation is paused").toBe(false)
      await t.switchModeViaMenu("ModeUseLiveButton", "live")
      await waitFor(() => o.resumeCount === 1, "the conversation picked up again")
      expect(o.lastServerLineId, "the same question").toBe("itt_vagy_elvitel")
      expect(o.barista.order.join(","), "the same order").toBe("forro_csoki")
      await waitFor(() => textOf("CaptionHu") === "Itt fogyasztja vagy elvitelre?", "his question shows again")

      // Practice waits while the conversation is going on (no board in front of the person)
      expect(o.inConversation, "in a conversation").toBe(true)
      await t.pressMenu()
      await waitFor(() => t.main.menuOpen && textOf("Label", findEnabled("ModePracticeButton")) === "Practice words later", "Practice waits in the menu")
      t.main.selectMode("practice")
      expect(t.main.currentMode, "Practice does not open now").toBe("live")
      await t.tap("ModeMenuCloseButton")
      await waitFor(() => !t.main.menuOpen, "menu closed")

      // takeaway: no table question
      await t.waitForPhrase("itt_eszem", 8000)
      expect(o.altLabel, "the other answer is one tap away").toBe("Takeaway instead")
      await t.tap("PhraseAltButton")
      await t.waitForPhrase("elvitelre", 3000)
      expect(o.phrase!.hu, "takeaway").toBe("Elvitelre, kérem.")
      await t.sayIt()
      await t.waitForLine("jo_etvagyat")
      expect(o.barista.where, "takeaway").toBe("takeaway")
      expect(o.chosenTable, "no table was needed").toBe(0)
      expect(o.answers.indexOf("nyolcas_asztal") < 0 && o.lastServerLineId === "jo_etvagyat", "no table question").toBe(true)
      expect(a.muted, "all of it with the sound off").toBe(true)

      // the goodbye is said: Practice is there again
      await waitFor(() => o.waitingFor === "done" && !o.inConversation, "the conversation is over", 8000)
      await t.pressMenu()
      await waitFor(() => t.main.menuOpen && textOf("Label", findEnabled("ModePracticeButton")) === "Practice", "Practice may be picked again")
      await t.tap("ModePracticeButton")
      await waitFor(() => t.main.currentMode === "practice", "Practice opens")
      log("DC4 done")
    } finally {
      a.setMuted(false)
      t.restoreHead()
    }
  }
}
