// SHOTS_Stage27 — not a done-criterion test: holds the new pieces of stage 27 still for the development-timeline
// screenshots and for judging them in the Specs view: the one contextual action under the phrase ("Without it",
// "Takeaway instead"), the "Sit here" pop-up read from the counter (about 4 m) and at table distance, and the
// Practice pool row with its three choices. Works in the isolated "test" profile, like the DC scenarios.
// Prints "SHOT:<name>" at the start of each hold.
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {log, tableCard, waitFor, WbwTester} from "./WbwLeafHelpers"

const HOLD_S = 7

@component
export class SHOTS_Stage27 extends Scenario {
  async run(): Promise<void> {
    const t = new WbwTester()
    const hold = async (name: string) => {
      const ov = findSceneObjectByName("LeafDebugUICamera") // LEAF's own overlay, not part of the app
      if (ov) ov.enabled = false
      log(`SHOT:${name}`)
      await sleep(HOLD_S * 1000)
    }
    try {
      await t.completeSetup()
      const m = t.main, o = t.order, p = t.practice, b = t.board
      const eye = t.eyeAt(0, 0)
      const server = o.server.getSceneObject().getTransform().getWorldPosition()
      const face = server.add(new vec3(0, o.server.heightCm - 12, 0))

      // ── the action under the phrase, before he speaks ──
      await t.switchModeViaMenu("ModeUseLiveButton", "live")
      await waitFor(() => o.waitingFor === "ready", "Use it live, before he speaks")
      await t.lookAt(eye, face)
      await t.askFor("uborka_friss")
      await t.waitAudioIdle()
      await sleep(800)
      await hold("phrase-action-without-it")

      // ── the action under "Itt eszem.", in the conversation ──
      await t.startOrdering()
      await t.lookAt(eye, face)
      await t.waitForLine("mit_ker")
      await t.askFor("presszo")
      await t.sayIt()
      await t.waitForLine("itt_vagy_elvitel")
      await t.waitForPhrase("itt_eszem", 8000)
      await sleep(800)
      await hold("phrase-action-takeaway-instead")

      // ── the menu in the middle of the conversation: Practice waits ──
      await t.tap("MenuButton")
      await waitFor(() => m.menuOpen, "menu open")
      await hold("menu-practice-waits")
      await t.tap("ModeMenuCloseButton")
      await waitFor(() => !m.menuOpen, "menu closed")
      await t.waitForPhrase("itt_eszem", 8000)
      await t.sayIt()

      // ── "Sit here" on table 8's pop-up: from the counter, then at table distance ──
      await t.waitForLine("hanyas_asztal")
      log(`strip scale with 'Itt eszem.' and its action: ${o.surfaceScale.toFixed(2)}`)
      const c8 = tableCard(8), popup = c8.popupSeconds
      c8.popupSeconds = 30 // the window capture lands ~4 s after its SHOT line
      const card = c8.getSceneObject().getTransform().getWorldPosition()
      await t.lookAt(eye, card)
      await t.tap("TableNumberButton_8")
      await waitFor(() => c8.offersChoice, "table 8 read, with Sit here")
      await sleep(600)
      await hold("sit-here-from-the-counter")
      const dir = eye.sub(card)
      const flat = new vec3(dir.x, 0, dir.z).normalize()
      await t.lookAt(card.add(flat.uniformScale(150)).add(new vec3(0, 60, 0)), card)
      await hold("sit-here-at-the-table")
      c8.popupSeconds = popup
      await t.lookAt(eye, card)
      await t.tap("TableChooseButton_8")
      await waitFor(() => o.chosenTable === 8, "table 8 chosen")
      await t.lookAt(eye, face)
      await t.waitForPhrase("nyolcas_asztal", 6000)
      await t.sayIt()
      await waitFor(() => o.waitingFor === "done", "the conversation is over", 12000)
      await sleep(1500) // the corner row rebuilds without Said it (demo)

      // ── Practice: the pool row, then its three choices ──
      t.seedEarlierWords(["pogacsa", "presszo", "tejeskave"], 3)
      await t.switchModeViaMenu("ModeLearnButton", "learn")
      for (const id of ["sonka", "sajt"]) await t.learnAndSave(id)
      await t.setHead(eye, 0, -6)
      await t.switchModeViaMenu("ModePracticeButton", "practice")
      await waitFor(() => b.state === "board" && p.pairsTotal === 4, "a four-pair round", 5000)
      await sleep(1200)
      await hold("practice-pool-row")
      await t.tap("PracticeChangePoolButton")
      await waitFor(() => t.hasEnabledInteractable("PracticePool_earlier"), "the three pool choices")
      await sleep(600)
      await hold("practice-pool-choices")
      await t.tap("PracticePool_earlier")
      await waitFor(() => p.pool === "earlier" && b.state === "board", "Earlier saved words chosen for the next round")
      await sleep(600)
      await hold("practice-pool-earlier-chosen")
      log("SHOTS done")
    } finally {
      t.main.getSession().clearSaved()
      t.restoreHead()
    }
  }
}
