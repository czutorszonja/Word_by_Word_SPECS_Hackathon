// DC6_Entrance — the arrival at the café door (learner's request, 2026-11-19).
// "I start outside, see the OPEN sign (nyitva), walk in, and when I look back I see CLOSED (zárva)."
// Checks: the café starts turned around the user, who stands outside facing the door; pointing at the
// sign from outside names NYITVA and selecting it opens the card with its clip; walking up to the door
// opens it; once inside the door closes again and pointing at the sign names ZÁRVA.
// Drives: real SIK triggers on SuggestLanguageButton, MenuButton → PalmHomeButton (puts the arrival offer away), the menu → ModeLearnButton, Learnable_nyitva, Learnable_zarva, WordCardCloseButton; pointer hover via
//         WbwTester.pointHold. Head moves with WbwTester.setHead (world yaw from yawToward).
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {findEnabled, log, textOf, waitFor, WbwTester} from "./WbwLeafHelpers"
import {WbwDoor} from "../../Scripts/WbwDoor"
import {CAFE_NAME} from "../../Scripts/WbwVocab"

const D2R = Math.PI / 180

@component
export class DC6_Entrance extends Scenario {
  async run(): Promise<void> {
    const t = new WbwTester()
    try {
      const m = t.main, cafe = m.cafe
      await t.startOutside()
      expect(cafe.startedOutside, "the café starts the user outside the entrance").toBe(true)

      const cafeT = cafe.getSceneObject().getTransform()
      const at = (x: number, z: number, h: number = 160) => cafeT.getWorldTransform().multiplyPoint(new vec3(x, h, z))
      const signPos = () => findEnabled("Sign")!.getTransform().getWorldPosition()
      const lookAt = async (eye: vec3, target: vec3) => {
        const d = target.sub(eye)
        await t.setHead(eye, t.yawToward(eye, target), Math.atan2(d.y, Math.hypot(d.x, d.z)) / D2R)
      }

      // ── outside: the door is straight ahead ──
      const cam = t.camPos(), look = t.cameraObject().getTransform().back
      const toSign = signPos().sub(cam)
      const ang = Math.acos((look.x * toSign.x + look.z * toSign.z) / (Math.hypot(look.x, look.z) * Math.hypot(toSign.x, toSign.z))) / D2R
      expect(ang < 25, `the door is ahead at the start (${ang.toFixed(0)}° off the view)`).toBe(true)
      const dist = Math.hypot(toSign.x, toSign.z)
      expect(dist > 250 && dist < 480, `standing outside, some steps from the door (${dist.toFixed(0)} cm)`).toBe(true)

      // ── nothing to start or confirm (4 Dec): the words, the DEMO cards and pointing are on; nothing is offered while the learner stands back ──
      expect(!m.panelOpen && !m.palmOpen && !t.card.isVisible, "nothing is open").toBe(true)
      expect(m.arrivalPhase, "waiting for the learner to walk up").toBe("walkIn")
      expect(t.hasEnabledInteractable("MenuButton"), "the DEMO Menu card").toBe(true)
      await sleep(1500)
      expect(m.suggestionVisible, "no offer while standing back from the door").toBe(false)
      expect(m.place, "still on the street").toBe("street")

      // ── toward the door: "Café detected · Kifli Kávézó. Need help here?" ──
      await lookAt(at(-715, 20), signPos())
      await waitFor(() => m.suggestionVisible && t.hasEnabledInteractable("SuggestLiveButton"), "the offer as the learner reaches the door", 4000)
      expect(m.toastTrigger, "brought up by the door").toBe("door")
      expect(textOf("SuggestPlace", m.suggestion!.getSceneObject()), "the offer names the café").toBe(CAFE_NAME)
      expect(textOf("SuggestTitle", m.suggestion!.getSceneObject()), "the question").toBe("Need help here?")
      expect(textOf("SuggestLead", m.suggestion!.getSceneObject()), "says what happened").toBe("Café detected")
      for (const b of ["SuggestLiveButton", "SuggestLaterButton", "SuggestPracticeButton", "SuggestLanguageButton"]) {
        expect(t.hasEnabledInteractable(b), `the offer has ${b}`).toBe(true)
      }
      // another language from the offer: it comes back afterwards
      await t.tap("SuggestLanguageButton")
      await waitFor(() => m.languagesOpen && !m.suggestionVisible, "the languages take its place")
      await t.tap("LanguagesCloseButton")
      await waitFor(() => !m.languagesOpen && m.suggestionVisible, "the offer is back")
      expect(textOf("FacadeName"), "the sign over the door names the café").toBe(CAFE_NAME.toUpperCase())
      await t.tap("MenuButton")
      await waitFor(() => m.palmOpen && !m.suggestionVisible, "the offer waits while the hand is up", 3000)
      await t.tap("PalmHomeButton")
      await waitFor(() => !m.palmOpen && m.arrivalPhase === "done", "Home is an answer too", 3000)
      await sleep(800)
      expect(!m.suggestionVisible && m.currentMode === "none" && t.hud.isVisible, "no offer, no mode, the Menu card stays").toBe(true)
      await t.switchModeViaMenu("ModeLearnButton", "learn")

      // ── NYITVA from the street ──
      await lookAt(at(-760, 20), signPos())
      const door = findEnabled("Door")!.getComponent(WbwDoor.getTypeName()) as WbwDoor
      expect(door !== null, "the door").toBe(true)
      await waitFor(() => door.isClosed, "the door is closed while the user stands back", 4000)
      await t.pointHold("nyitva")
      expect(textOf("NameLabelHu", findEnabled("NameLabel")), "the outside face names NYITVA").toBe("nyitva")
      expect(textOf("NameLabelEn", findEnabled("NameLabel")), "English: open").toBe("open")
      await t.pointRelease()
      await t.tap("Learnable_nyitva")
      await waitFor(() => t.card.isVisible && t.card.currentWordId === "nyitva", "word card for nyitva")
      await waitFor(() => t.audio.lastVoiceKey === "w_nyitva", "the card plays w_nyitva")
      await t.tap("WordCardCloseButton")
      await waitFor(() => !t.card.isVisible, "card closed")

      // ── walk up: the door opens ──
      await lookAt(at(-650, 20), signPos())
      await waitFor(() => door.isOpen, "the door swings open as the user comes close", 4000)

      // ── inside, looking back: the door has closed and the sign says ZÁRVA ──
      const inside = at(-400, 20)
      await t.setHead(inside, t.yawToward(inside, at(-553, 20)), 0)
      await waitFor(() => door.isClosed, "the door closes behind the user", 4000)
      await lookAt(inside, signPos())
      await t.pointHold("zarva")
      expect(textOf("NameLabelHu", findEnabled("NameLabel")), "the inside face names ZÁRVA").toBe("zárva")
      expect(textOf("NameLabelEn", findEnabled("NameLabel")), "English: closed").toBe("closed")
      await t.pointRelease()
      await t.tap("Learnable_zarva")
      await waitFor(() => t.card.isVisible && t.card.currentWordId === "zarva", "word card for zarva")
      await t.tap("WordCardCloseButton")
      await waitFor(() => !t.card.isVisible, "card closed")
      log("DC6 done")
    } finally {
      t.restoreHead()
    }
  }
}
