// DC13_PalmMenu — the small menu in the palm (4 Dec, learner: "I could look into my palm and then see there the buttons
// … then I would look up and see the full menu … pull up and put down the menu when needed … see a hand").
// Done when: the DEMO Menu card brings a hand up with Home, the language, Sound and Menu on it; the card puts it down;
// Menu in the palm, and looking up from it, open the full menu and the hand goes; Sound and the language work from the
// palm; Home puts everything away; what is behind the hand stays quiet.
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {ScenarioConfig} from "Leaf.lspkg/Scenarios/scenario/ScenarioConfig"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {WbwMouseRay} from "./WbwMouseRay"
import {findEnabled, log, textOf, waitFor, WbwTester} from "./WbwLeafHelpers"

const BUTTONS = ["PalmHomeButton", "PalmLanguageButton", "PalmSoundButton", "PalmMenuButton"]

@component
export class DC13_PalmMenu extends Scenario {
  async run(_config: ScenarioConfig): Promise<void> {
    const t = new WbwTester()
    let mouse: WbwMouseRay | null = null
    try {
      await t.completeSetup()
      const m = t.main
      const up = async () => {
        await t.tap("MenuButton")
        await waitFor(() => m.palmOpen && t.hasEnabledInteractable("PalmMenuButton"), "the hand comes up", 3000)
        await sleep(400)
      }

      // ── up and down ──
      expect(m.palmOpen, "no hand until it is asked for").toBe(false)
      await up()
      expect(m.palmHandShown, "the preview draws a hand under the buttons").toBe(true)
      expect(m.menuOpen, "the full menu is not open yet").toBe(false)
      for (const b of BUTTONS) expect(t.hasEnabledInteractable(b), `${b} is on the palm`).toBe(true)
      expect(textOf("Label", findEnabled("PalmLanguageButton")), "the language being learned").toBe("Hungarian")
      expect(textOf("Label", findEnabled("MenuButton")), "the card now puts it down").toBe("Put down")
      const palm = findEnabled("PalmMenu")!.getTransform().getWorldPosition()
      const off = palm.sub(t.camPos())
      expect(off.length > 40 && off.length < 60, `at arm's length (${off.length.toFixed(0)} cm)`).toBe(true)
      const b0 = findEnabled("PalmHomeButton")!.getTransform().getWorldPosition().distance(palm)
      expect(b0 < 4, `the buttons sit in the palm (${b0.toFixed(1)} cm from its middle)`).toBe(true)
      // what is behind the hand stays quiet
      expect(t.learn.coverSource!(t.camPos().add(off.uniformScale(4))), "behind the palm").toBe(true)
      const beside = quat.angleAxis(Math.PI / 6, vec3.up()).multiplyVec3(off)
      expect(t.learn.coverSource!(t.camPos().add(beside.uniformScale(4))), "beside the hand").toBe(false)
      await t.tap("MenuButton")
      await waitFor(() => !m.palmOpen && !m.palmHandShown, "the card puts the hand down", 2000)
      expect(m.currentMode, "nothing else changed").toBe("learn")

      // ── Menu in the palm → the full menu ──
      await up()
      await t.tap("PalmMenuButton")
      await waitFor(() => m.menuOpen && !m.palmOpen, "Menu opens the full menu and the hand goes", 2000)
      await t.tap("MenuButton")
      await waitFor(() => !m.menuOpen, "the card puts the menu down")

      // ── looking up from the palm → the full menu ──
      await t.setHead(t.camPos(), 0, -25)
      await up()
      await t.setHead(t.camPos(), 0, -18)
      await sleep(700)
      expect(m.palmOpen && !m.menuOpen, "a small nod changes nothing").toBe(true)
      await t.setHead(t.camPos(), 0, -2)
      await waitFor(() => m.menuOpen && !m.palmOpen, "looking up opens the full menu", 3000)
      await t.tap("ModeMenuCloseButton")
      await waitFor(() => !m.menuOpen, "closed")
      await t.setHead(t.eyeAt(0, 0), 0, -15)

      // ── sound ──
      await up()
      await t.tap("PalmSoundButton")
      await waitFor(() => t.audio.muted && textOf("Label", findEnabled("PalmSoundButton")) === "Muted", "muted from the palm", 2000)
      expect(m.palmOpen, "the hand stays up").toBe(true)
      await t.tap("PalmSoundButton")
      await waitFor(() => !t.audio.muted && textOf("Label", findEnabled("PalmSoundButton")) === "Sound", "and on again", 2000)

      // ── the language ──
      await t.tap("PalmLanguageButton")
      await waitFor(() => m.languagesOpen && !m.palmOpen, "the languages", 2000)
      await t.tap("Language_fr")
      await waitFor(() => m.language === "fr" && !m.languagesOpen, "French is chosen")
      await up()
      expect(textOf("Label", findEnabled("PalmLanguageButton")), "the palm names it").toBe("French")
      await t.tap("PalmLanguageButton")
      await waitFor(() => m.languagesOpen, "the languages again")
      await t.tap("Language_hu")
      await waitFor(() => m.language === "hu", "back to Hungarian")

      // ── the cheese is behind the hand just now: pressing there means the hand ──
      await up()
      await t.tap("Learnable_sajt")
      await sleep(500)
      expect(!t.card.isVisible && m.palmOpen, "a press behind the hand opens nothing").toBe(true)

      // ── the card puts the hand down, a word card takes its place, and the hand takes the card's ──
      await t.tap("MenuButton")
      await waitFor(() => !m.palmOpen, "down", 2000)
      await sleep(400)
      await t.tap("Learnable_sajt")
      await waitFor(() => t.card.isVisible, "the word card", 3000)
      await up()
      expect(!t.card.isVisible, "one thing at a time: the card goes when the hand comes up").toBe(true)
      await t.tap("MenuButton")
      await sleep(500)
      await t.tap("Learnable_sajt")
      await waitFor(() => t.card.isVisible, "the word card again", 3000)
      await up()

      // ── Home ──
      await t.tap("PalmHomeButton")
      await waitFor(() => m.currentMode === "none" && !m.palmOpen && !m.panelOpen, "Home puts everything away", 3000)
      await t.pointHold("sajt")
      expect((textOf("NameLabelHu", findEnabled("NameLabel")) ?? "").toLowerCase(), "and pointing still answers").toBe("sajt")
      await t.pointRelease()
      // ── the same with the mouse's own ray ──
      const at = (n: string) => findEnabled(n)!.getTransform().getWorldPosition()
      mouse = new WbwMouseRay(() => t.camPos())
      await mouse.pointAt(at("MenuButton"))
      await mouse.click()
      await waitFor(() => m.palmOpen, "the mouse presses the DEMO card: the hand comes up", 3000)
      await sleep(400)
      await mouse.pointAt(at("PalmSoundButton"))
      await mouse.click()
      await waitFor(() => t.audio.muted, "the mouse presses Sound on the palm", 3000)
      await mouse.click()
      await waitFor(() => !t.audio.muted, "and again", 3000)
      await mouse.pointAt(at("PalmMenuButton"))
      await mouse.click()
      await waitFor(() => m.menuOpen && !m.palmOpen, "the mouse presses Menu on the palm", 3000)
      await sleep(500) // laid out
      await mouse.pointAt(at("LanguagesButton"))
      await mouse.click()
      await waitFor(() => m.languagesOpen, "the mouse presses the language in the full menu", 3000)
      log(`DC13 done (system menu registered: ${m.systemMenuReady})`)
    } finally {
      if (mouse) mouse.restore()
      t.restoreHead()
    }
  }
}
