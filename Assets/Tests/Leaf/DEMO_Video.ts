// DEMO_Video.ts — LEAF scenario "DEMO_Video". Not a test: plays the demo video's shot list hands-free, the
// way a person would live through it, at a pace to talk over, in under three minutes.
// 3 Dec story (implementation brief: "I discover useful words at the counter, get help using them in an
// ordinary interaction, choose where to sit, and review a mixture of new and previously saved vocabulary
// while waiting"):
//   outside   on the street: the tram stop on the left is pointed at (its word is heard), a look to the right
//   offer     a few steps on the café is detected: "Need help here?" → Look around; Menu → Learn
//   discover  point at the ham and the olives (labels before any click), open each card, hear it, Save
//   use       How do I ask? on the olives: "Kérek olívabogyót a szendvicsembe."; then on the latte: the phrase
//             changes to "Egy tejeskávét kérek." (one phrase at a time, never a stale one)
//   order     look up at the barista: his greeting as a subtitle under his face, the latte phrase under it;
//             Repeat? → "Elnézést, megismételné?" → he says it again; the latte is asked for; "here or
//             takeaway?" gets help only after a pause ("Itt eszem.")
//   table     turn to the tables: table 4's number is read ("4 = négy"), then table 8's; "Sit here" on 8;
//             back to him: "A nyolcas asztalnál ülök."; "Jó étvágyat!"
//   practice  walk to table 8, sit, Menu → Practice: Mixed review with the two words just saved and two
//             saved on the earlier visit; two pairs matched
//   pause     the order arrives: the board is closed; reopened, the same round with its two pairs is back
//   finish    the last two pairs: "4 words reviewed."; close
// The earlier words are real: run DEMO_Prepare first (it saves the pretzel and the savoury scone in the
// separate "demo" profile, in an earlier Lens session). The wearer's own collection is never touched.
// The demo stand-ins (the clear "DEMO · Menu" and "DEMO · Said it" cards) stay low at the edge of the view.
// Run DEMO_Prepare, then DEMO_Video, each ALONE from the LEAF panel, Preview large, mouse off the Preview,
// Preview mic off. It hides the test tool's own overlay and prints "DEMO beat <name> at <s> s" for timing a
// voice-over.
// Test-only: camera moves are runtime-only and undone by the Lens reset LEAF performs before each scenario.
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {log, tableCard, waitFor, WbwTester} from "./WbwLeafHelpers"
import {setTourPace, Tour} from "./StoryTour"
import {DEMO_EARLIER} from "./DEMO_Prepare"

const D2R = Math.PI / 180
/** Seconds of the whole video, as a guard: the beats print their times, the end says if it ran long. */
const TARGET_SEC = 180
/** The two café words saved during the recording. */
const DEMO_NEW = ["sonka", "olivabogyo"]

/** Seconds each story moment is held still (0 = the video itself). SHOTS_Story sets it for the screenshots. */
let STORY_HOLD = 0
export function setStoryHold(s: number): void {
  STORY_HOLD = s
}

@component
export class DEMO_Video extends Scenario {
  private t0 = 0

  async run(): Promise<void> {
    const t = new WbwTester({profile: "demo", keepSaved: true, keepSetup: true})
    const tour = new Tour(t)
    const m = t.main, o = t.order, s = m.getSession()
    setTourPace(0.85)
    this.t0 = getTime()
    let restorePopups: () => void = () => {}
    try {
      // the earlier visit must exist (DEMO_Prepare), and today's words must not be saved yet
      const saved = s.saved
      const ready = DEMO_EARLIER.every((id) => saved.indexOf(id) >= 0 && !s.isThisVisit(id)) && DEMO_NEW.every((id) => saved.indexOf(id) < 0)
      if (!ready) throw new Error(`demo profile not prepared (saved: '${saved.join(",")}'): run DEMO_Prepare, then DEMO_Video`)
      // the pair is remembered, so no setup panel; if it shows anyway (not remembered), go through it quickly
      await waitFor(() => m.arrivalPhase === "walkIn" || (m.setupPanel.isVisible && t.hasEnabledInteractable("SetupConfirmButton")), "start", 15000)
      t.quietMouse()
      t.quietMic()
      this.hideTestOverlay()
      if (m.setupPanel.isVisible) {
        log("demo: the language pair was not remembered; confirming it")
        await t.tap("SetupConfirmButton")
        await waitFor(() => m.setupComplete, "setup complete")
      }
      const cafeT = m.cafe.getSceneObject().getTransform()
      /** Café-local point (x, z, height above the café floor) in world space: the café is turned
       *  around the user for the outside start, so every pose goes through its transform. */
      const W = (x: number, z: number, h: number = 160): vec3 => cafeT.getWorldTransform().multiplyPoint(new vec3(x, h, z))
      /** Café-local direction (yaw 0 = toward the counter, +90 = to the left) from a café-local eye. */
      const ahead = (x: number, z: number, h: number, yaw: number, pitch: number): vec3 => {
        const r = 300
        return W(x - Math.sin(yaw * D2R) * r, z - Math.cos(yaw * D2R) * r, h + Math.tan(pitch * D2R) * r)
      }
      /** Walk / turn to a café-local eye, looking along a café-local yaw and pitch. */
      const go = async (x: number, z: number, yaw: number, pitch: number, secs: number, turn?: "left" | "right", h: number = 160) => {
        await tour.glide({at: W(x, z, h), look: ahead(x, z, h, yaw, pitch)}, secs, "inOut", turn)
      }

      // ════════ outside: a look left (the tram stop), a look right, then on to the door ════════
      this.mark("outside")
      await tour.start(t.camPos(), 0, -4)
      await sleep(900)
      await this.shot("01-outside")
      await tour.glide({look: "Learnable_megallo"}, 1.5)
      await tour.point("Learnable_megallo", 1.0)
      await tour.tap("Learnable_megallo")
      await waitFor(() => t.card.isVisible && t.card.currentWordId === "megallo", "the tram stop's card", 4000)
      await t.waitAudioIdle()
      await sleep(500)
      await tour.unpoint()
      await tour.tap("WordCardCloseButton")
      const s0 = cafeT.getInvertedWorldTransform().multiplyPoint(t.camPos())
      await go(s0.x, s0.z, -140, -2, 1.9) // the other way along the street
      await sleep(500)
      await go(s0.x, s0.z, -90, -2, 1.1) // and to the café
      await go(-712, 20, -90, -2, 1.8)

      // ════════ offer: the café is detected; Look around; Menu → Learn ════════
      this.mark("offer")
      await waitFor(() => m.suggestionVisible && t.hasEnabledInteractable("SuggestLaterButton"), "the offer at the door", 8000)
      await tour.glide({look: "SuggestionPanel", dPitch: 0}, 0.8)
      await this.shot("02-offer-at-the-door")
      await sleep(1800) // "Café detected · Kifli Kávézó. Need help here?"
      await tour.point("SuggestLaterButton", 0.8)
      await tour.tap("SuggestLaterButton") // not yet: look around first
      await tour.unpoint()
      await go(-640, 20, -90, -2, 1.6) // the door swings open
      await go(-420, 22, -90, -4, 2.2)
      await this.shot("03-inside")
      await go(-150, 30, -40, -10, 2.4)
      await go(0, 0, 0, -18, 1.6)
      await tour.tap("MenuButton")
      await waitFor(() => m.menuOpen, "the menu: Learn, Use it live, Practice")
      await sleep(1600)
      await tour.tap("ModeLearnButton")
      await waitFor(() => m.currentMode === "learn", "Learn")

      // ════════ discover: point, open, hear, save ════════
      this.mark("discover")
      for (const id of DEMO_NEW) {
        await tour.glide({look: `Learnable_${id}`, dPitch: 4}, 1.0)
        await tour.point(`Learnable_${id}`, 1.6) // the label first, silent
        if (id === DEMO_NEW[0]) await this.shot("04-point-ham")
        await tour.tap(`Learnable_${id}`)
        await waitFor(() => t.card.isVisible && t.card.currentWordId === id, `${id}: the card`, 4000)
        await t.waitAudioIdle()
        await sleep(500)
        await tour.tap("WordCardSaveButton")
        await waitFor(() => t.card.savedShown, `${id} saved`)
        await this.shot(id === DEMO_NEW[0] ? "05-ham-saved" : "06-olives-saved")
        await sleep(700)
        await tour.unpoint()
        if (id !== "olivabogyo") {
          await tour.tap("WordCardCloseButton")
          await sleep(300)
        }
      }

      // ════════ use: How do I ask? for the olives, then the latte ════════
      this.mark("use")
      await tour.tap("WordCardAskButton") // on the olives' card: Use it live with that thing
      await waitFor(() => m.currentMode === "live" && !!o.phrase && o.phrase.id === "ask_olivabogyo", "'Kérek olívabogyót a szendvicsembe.'", 5000)
      await sleep(2600)
      await this.shot("07-how-do-i-ask-olives")
      await tour.glide({look: "Learnable_tejeskave", dPitch: 0}, 1.4) // the menu board
      await tour.point("Learnable_tejeskave", 1.0)
      await tour.tap("Learnable_tejeskave")
      await waitFor(() => t.card.isVisible && t.card.currentWordId === "tejeskave", "the latte's card", 4000)
      await t.waitAudioIdle()
      await this.shot("08-latte-on-the-menu-board")
      await tour.unpoint()
      await tour.tap("WordCardAskButton")
      await waitFor(() => !!o.phrase && o.phrase.id === "ask_tejeskave", "the phrase changes: 'Egy tejeskávét kérek.'", 4000)
      await sleep(2200)

      // ════════ the order: everything under his face ════════
      this.mark("order")
      const face = o.server.getSceneObject().getTransform().getWorldPosition().add(new vec3(0, o.server.heightCm - 12, 0))
      const lookAtHim = async (secs: number) => { await tour.glide({look: face}, secs) }
      await lookAtHim(1.0)
      o.serverNotices = true
      await waitFor(() => o.lastServerLineId === "mit_ker", "the barista notices and greets", 6000)
      o.serverNotices = false
      await waitFor(() => !!o.phrase && o.phrase.id === "ask_tejeskave" && o.waitingFor === "user", "the latte phrase under his greeting", 8000)
      await sleep(1400)
      await this.shot("09-he-greets-you")
      await tour.tap("CaptionRepeatButton") // didn't catch it
      await waitFor(() => !!o.phrase && o.phrase.id === "repeat", "'Elnézést, megismételné?'", 3000)
      await sleep(1600)
      await t.sayIt()
      await waitFor(() => o.barista.repeats === 1 && o.lastServerLineId === "mit_ker" && o.waitingFor === "user", "he says it again", 8000)
      await waitFor(() => !!o.phrase && o.phrase.id === "ask_tejeskave", "the latte phrase again", 3000)
      await sleep(1200)
      await t.sayIt()
      await waitFor(() => o.lastServerLineId === "itt_vagy_elvitel" && o.waitingFor === "user", "'Itt fogyasztja vagy elvitelre?'", 10000)
      await waitFor(() => !!o.phrase && o.phrase.id === "itt_eszem", "after a pause: 'Itt eszem.'", 8000)
      await sleep(1400)
      await this.shot("10-here-or-takeaway")
      await t.sayIt()

      // ════════ choose a table: reading a number is not choosing ════════
      this.mark("table")
      await waitFor(() => o.lastServerLineId === "hanyas_asztal" && o.waitingFor !== "server", "'Hányas asztalnál ül?'", 12000)
      await sleep(1000)
      const lookSec = o.tableLookSec
      const popups = [4, 8].map((n) => tableCard(n).popupSeconds)
      restorePopups = () => [4, 8].forEach((n, i) => { tableCard(n).popupSeconds = popups[i] })
      if (STORY_HOLD > 0) for (const n of [4, 8]) tableCard(n).popupSeconds = 30 // outlast the hold
      o.tableLookSec = 60 // the turn sweeps past other tables; read only once the head rests on one
      await go(0, 0, 180, -8, 2.0, "left")
      await tour.glide({look: "TableNumberButton_4"}, 0.9)
      await tour.tap("TableNumberButton_4")
      await waitFor(() => tableCard(4).popupText === "4 = négy", "table 4 read: '4 = négy'", 3000)
      await sleep(1500)
      await this.shot("11-table-4-negy")
      await tour.glide({look: "TableNumberButton_8"}, 0.9)
      await tour.tap("TableNumberButton_8")
      await waitFor(() => tableCard(8).offersChoice, "table 8 read, with Sit here", 3000)
      o.tableLookSec = lookSec
      await sleep(1200)
      await this.shot("12-table-8-sit-here")
      await tour.point(`TableChooseButton_8`, 0.6)
      await tour.tap("TableChooseButton_8")
      await waitFor(() => o.chosenTable === 8, "table 8 chosen", 3000)
      restorePopups()
      if (STORY_HOLD > 0) tableCard(4).hideTranslation() // its longer hold would outlast the choice
      await tour.unpoint()
      await sleep(600)
      await lookAtHim(2.0)
      await waitFor(() => !!o.phrase && o.phrase.id === "nyolcas_asztal", "'A nyolcas asztalnál ülök.'", 6000)
      await sleep(1300)
      await this.shot("13-table-reply")
      await t.sayIt()
      await waitFor(() => o.waitingFor === "done", "'Jó étvágyat!' ends it", 12000)
      await sleep(1400)

      // ════════ practise while waiting: Mixed review ════════
      this.mark("practice")
      // café-local layout (3 Dec): table 4 at (-250, 200), table 5 at (0, 200), table 8 at (-210, 400). Walk along the
      // open floor in front of the counter, up the wide aisle between tables 4 and 5 (x -125), then round to the chair.
      const t8 = cafeT.getInvertedWorldTransform().multiplyPoint(tour.posOf("Table_8"))
      const table = W(t8.x + 60, t8.z, t8.y + 105)
      await go(-60, 60, 120, -8, 1.0, "left")
      await tour.glide({at: W(-125, 110), look: table}, 1.5, "inOut", "left")
      await tour.glide({at: W(-125, 300), look: table}, 1.8)
      await tour.glide({at: W(-240, 310), look: table}, 1.2)
      // seated a little round the table's corner, so the view goes to the front wall and its shelf: straight across
      // from the chair it ran into the guests at table 10, and the board looked like it was in front of people being
      // talked to (2 Dec, learner)
      const seat = W(t8.x - 41, t8.z - 41, t8.y + 120)
      await tour.glide({at: seat, look: "TableNumberButton_8", dPitch: 8}, 1.6, "inOut", "left")
      await sleep(900) // the learner's own table: 8
      await this.shot("14-seated-at-table-8")
      await tour.glide({look: W(t8.x, t8.z, t8.y + 106)}, 0.7)
      await tour.tap("MenuButton")
      await sleep(800)
      await tour.tap("ModePracticeButton")
      const p = t.practice, b = t.board
      await waitFor(() => p.active && b.state === "board" && p.pairsTotal === 4, "a four-pair Mixed review", 5000)
      log(`demo: round ${p.leftIds.join(",")} — this visit ${p.visitIdsInRound.join(",")}, earlier ${p.earlierIdsInRound.join(",")}`)
      if (p.visitIdsInRound.length !== 2 || p.earlierIdsInRound.length !== 2) log("demo: WARNING the round is not two new + two earlier")
      await this.shot("15-practice-starts")
      await sleep(2200) // "Mixed review": two words from today, two from an earlier visit
      const order = [p.visitIdsInRound[0], p.earlierIdsInRound[0], p.visitIdsInRound[1], p.earlierIdsInRound[1]].filter((x) => !!x)
      const matchOne = async (id: string) => {
        const n = p.pairsMatched
        await tour.tap(`PracticeHu_${id}`)
        await sleep(450)
        await tour.tap(`PracticeEn_${id}`)
        await waitFor(() => p.pairsMatched === n + 1, `pair ${id}`)
        await t.waitAudioIdle()
        await sleep(300)
      }
      await matchOne(order[0])
      await matchOne(order[1])
      await this.shot("16-two-pairs-matched")

      // ════════ the order arrives: close; reopen: the same round ════════
      this.mark("pause")
      const layout = p.leftIds.join(",") + "|" + p.rightIds.join(",")
      await tour.tap("PracticeCloseButton")
      await waitFor(() => !b.isVisible, "the view clears")
      await this.shot("17-order-arrives")
      await sleep(2600)
      await tour.tap("MenuButton")
      await sleep(700)
      await tour.tap("ModePracticeButton")
      await waitFor(() => b.state === "board" && p.pairsMatched === 2, "the same round, two pairs still matched", 5000)
      if (p.leftIds.join(",") + "|" + p.rightIds.join(",") !== layout) log("demo: WARNING the cards moved")
      await sleep(1600)

      // ════════ finish ════════
      this.mark("finish")
      for (const id of order.slice(2)) await matchOne(id)
      await waitFor(() => p.complete, "'4 words reviewed.'", 8000)
      await this.shot("18-four-words-reviewed")
      await sleep(2200)
      await tour.tap("PracticeDoneButton")
      await sleep(1200)
      const total = getTime() - this.t0
      log(`DEMO done in ${total.toFixed(1)} s${total > TARGET_SEC ? ` (over ${TARGET_SEC} s: shorten the sleeps)` : ""}; saved now: ${s.saved.join(",")}`)
    } finally {
      restorePopups()
      await tour.unpoint()
      t.restoreHead()
    }
  }

  /** A story moment worth a picture: held still for SHOTS_Story, nothing at all in the video. */
  private async shot(name: string): Promise<void> {
    if (STORY_HOLD <= 0) return
    this.hideTestOverlay()
    log(`SHOT:${name}`)
    await sleep(STORY_HOLD * 1000)
  }

  /** Prints how far into the video each beat starts, for timing the voice-over. */
  private mark(beat: string): void {
    log(`DEMO beat ${beat} at ${(getTime() - this.t0).toFixed(1)} s`)
    this.hideTestOverlay() // LEAF makes its overlay on its first log line, which can come after the start
  }

  /** LEAF's own status overlay (Leaf.lspkg Utils/common/Logger.ts makes "LeafDebugUICamera") would show in the recording. */
  private hideTestOverlay(): void {
    for (const name of ["LeafDebugUICamera"]) {
      const so = findSceneObjectByName(name)
      if (so) so.enabled = false
    }
  }
}
