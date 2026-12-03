// DC7_OutsideWords — words of the street and the park outside (learner's request, 2026-11-25).
// "When we are outside the café, before going in, we can look left and right and see some of the other
// words we learnt from different categories."
// 3 Dec: they answer like everything else, from the start and with no mode picked: pointing names the thing, selecting
// it opens its card and says the word; what stands behind something (the fountain, seen from the door) answers only
// from where it can be seen; NYITVA on the door answers from the street.
// Drives: real SIK triggers on SetupConfirmButton, Learnable_megallo, Learnable_pad, MenuButton → ModeLearnButton,
//         WordCardCloseButton; pointer hover via WbwTester.pointHold. Head moves with WbwTester.setHead.
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findEnabled, log, textOf, waitFor, WbwTester} from "./WbwLeafHelpers"
import {InteractionManager} from "SpectaclesInteractionKit.lspkg/Core/InteractionManager/InteractionManager"
import {InteractorInputType} from "SpectaclesInteractionKit.lspkg/Core/Interactor/Interactor"

@component
export class DC7_OutsideWords extends Scenario {
  async run(): Promise<void> {
    const t = new WbwTester()
    try {
      const m = t.main, cafe = m.cafe, learn = t.learn
      await t.startOutside()
      expect(cafe.startedOutside, "the café starts the user outside the entrance").toBe(true)

      const posOf = (id: string) => findEnabled(`Learnable_${id}`)!.getTransform().getWorldPosition()
      let start = t.camPos()
      const lookAt = async (target: vec3) => { await t.lookAt(start, target) }
      const label = () => [textOf("NameLabelHu", findEnabled("NameLabel")), textOf("NameLabelEn", findEnabled("NameLabel"))]

      // ── out here; no mode is picked yet ──
      expect(m.currentMode, "no mode yet").toBe("none")
      expect(learn.pointMode, "pointing is on").toBe("learn")
      // the hand / mouse ray reaches the street (SIK stops at 5 m; the shop signs stand ~12 m away)
      // (the learner's hands, mouse and phone; LEAF's own test pointer is a CustomController made later)
      let checked = 0
      const userInputs = InteractorInputType.BothHands | InteractorInputType.Mobile | InteractorInputType.Mouse
      for (const i of InteractionManager.getInstance().getInteractorsByType(userInputs)) {
        const reach = (i as unknown as {_maxRaycastDistance: number})._maxRaycastDistance
        if (typeof reach !== "number") continue
        expect(reach >= 2000, `interactor ${i.inputType} reaches 20 m+ (got ${reach} cm)`).toBe(true)
        checked++
      }
      expect(checked >= 2, `hand / mouse interactors checked (${checked})`).toBe(true)

      // ── left: the tram stop (Street) ──
      await lookAt(posOf("megallo"))
      await t.pointHold("megallo")
      expect(label().join(" / "), "the tram stop is named").toBe("megálló / stop")
      expect(learn.labelMode, "the same label as everywhere").toBe("learn")
      await t.pointRelease()
      await t.tap("Learnable_megallo")
      await waitFor(() => t.card.isVisible && t.card.currentWordId === "megallo" && t.audio.lastVoiceKey === "w_megallo", "a pinch opens its card and says megálló")
      expect(t.card.savedShown, "not saved yet: anyone can save it").toBe(false)
      await t.tap("WordCardCloseButton")
      await waitFor(() => !t.card.isVisible, "card closed")

      // ── the post office across the road (Street) ──
      await lookAt(posOf("posta"))
      await t.pointHold("posta")
      expect(label().join(" / "), "the post office is named").toBe("posta / post office")
      await t.pointRelease()

      // ── the sign on the door answers from the street ──
      await lookAt(posOf("nyitva"))
      await t.pointHold("nyitva")
      expect(label().join(" / "), "the sign on the door").toBe("nyitva / open")
      await t.pointRelease()

      // ── the park is round the corner: not from in front of the shop, but from where it is in sight ──
      start = t.at(-620, 20)
      await lookAt(posOf("szokokut"))
      expect(learn.canAnswer("szokokut"), "the fountain is behind the café's corner").toBe(false)
      start = t.at(-800, 520)
      await lookAt(posOf("szokokut"))
      await t.pointHold("szokokut")
      expect(label().join(" / "), "the fountain is named").toBe("szökőkút / fountain")
      await t.pointRelease()

      // ── Learn changes nothing about it: the bench's card, nothing to ask for ──
      await t.switchModeViaMenu("ModeLearnButton", "learn")
      await lookAt(posOf("pad"))
      await t.tap("Learnable_pad")
      await waitFor(() => t.card.isVisible && t.card.currentWordId === "pad", "word card for pad")
      await waitFor(() => t.audio.lastVoiceKey === "w_pad", "the card plays w_pad")
      expect(t.card.savedShown, "not saved yet: anyone can save it").toBe(false)
      expect(t.hasEnabledInteractable("WordCardAskButton"), "no How do I ask? for a park word").toBe(false)
      await t.tap("WordCardCloseButton")
      await waitFor(() => !t.card.isVisible, "card closed")
      expect(m.suggestionVisible, "standing out here, the café offers nothing").toBe(false)
      log("DC7 done")
    } finally {
      t.restoreHead()
    }
  }
}
