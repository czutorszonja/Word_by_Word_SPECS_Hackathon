// DEMO_Video.ts — LEAF scenario "DEMO_Video". Not a test: plays the demo video hands-free, the way a person
// would live through it, under the voice-over pitch (devpost/voiceover-script.md), in under three minutes.
// 6 Dec re-time for Sonia's own pitch (devpost/voiceover-script.md; learner: "the street does not need a slower
// scene … the extra time can be in the café"). Each stretch is timed for her lines at a natural pace (~155 a minute):
//   PART A  she talks, the app is silent (pointing plays no sound) except two short GAPs
//     street    pitch 1-3: across the road from the café; over the crossing the car, then the bus stop (no bus
//               or tram in the street: the stop stands in) — brisk, then to the door
//     tocafe    the door: the pin "Kifli Kávézó · café" shows by itself (nothing is asked any more, 6 Dec); in
//     browse    pitch 3-4: a slow look along the glass case: the pastries' and the bread's labels one by one
//     palm      pitch 7, "Here's how it works": the palm menu with the language pair, held about 9 s
//     save      pitch 7: the cocoa roll is tapped (its card says "kakaós csiga", GAP 1) and saved (6 Dec, learner:
//               not the sandwich, "sandwich is sandwich in every language")
//     sandwich  pitch 6: the sandwich's card says its word; How do I ask? → "Egy szendvicset kérek.", heard
//     along     pitch 6, 8: up to the counter and to the barista ("Let me order a sandwich."). He has noticed
//               nobody yet (the demo's stand-in for him noticing is off until part B)
//   PART B  the app speaks, she is silent: greeting, the sandwich, "Mit kér bele?" (ham, cheese, tomato in one
//           phrase), "Itt fogyasztja vagy elvitelre?" → "Elvitelre, kérem.", "Jó étvágyat!"
//   PART C  she talks (the app's sound is muted in the editor)
//     sit       pitch 9: back from the counter, seated at table 8
//     practice  pitch 10, first half: the hand, Menu → Practice: Mixed review; all three pairs; the board closed
//     words     pitch 10, second half: Words saved → by date, by category (Park, not the café just seen), A to Z
//     close     pitch 11-12: a slow, quiet look across the café
// The earlier words are real: run DEMO_Prepare first (it saves the pretzel and the savoury scone in the
// separate "demo" profile, in an earlier Lens session). The wearer's own collection is never touched.
// Run DEMO_Prepare, then DEMO_Video, each ALONE (LeafIndex "Run at start"), Preview large, mouse off the
// Preview, Preview mic off. It hides the test tool's own overlay and prints, for timing the voice-over:
//   "DEMO beat <name> at <s> s"                  each beat
//   "QUIET <pitch section> at <s> s for <s> s"   a stretch where the app is silent and the voice-over talks
//   "GAP <name> at <s> s for <s> s"              a short pause in the voice-over (the app says something)
//   "AUDIO <clip> start <s> s, length <s> s"     every clip the Lens plays
// Test-only: camera moves are runtime-only and undone by the Lens reset LEAF performs before each scenario.
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {findEnabled, log, waitFor, WbwTester} from "./WbwLeafHelpers"
import {setTourPace, Tour} from "./StoryTour"
import {DEMO_EARLIER} from "./DEMO_Prepare"
import {EARLIER_WORDS} from "../../Scripts/WbwVocab"

const D2R = Math.PI / 180
/** Seconds of the whole video, as a guard: the beats print their times, the end says if it ran long. */
const TARGET_SEC = 178
/** The one café word saved in part A (6 Dec, learner: not the sandwich, it is "sandwich" in every language). */
const DEMO_NEW = ["kakaos_csiga"]
/** Things passed on the way to the café, in order (the first word of each list that exists and answers). */
const STREET = {car: ["auto"], bus: ["megallo", "busz", "villamos"]}
/** Pastries and bread looked at along the glass case before the sandwich (pitch 3-4), in order. */
const PASTRIES = [["perec"], ["pogacsa"], ["repatorta"], ["kenyer"], ["kakaos_csiga"]]
/** Fillings asked for after "Mit kér bele?", and the phrase each step shows. */
const FILLINGS = ["sonka", "sajt", "paradicsom"]
/** Things looked at at the counter before turning to the barista (pitch 6-8), in order of preference. */
const ALONG = [["kavegep"], ["csesze", "kavedaralo"]]

/** Seconds of each stretch (6 Dec): Sonia's lines at a natural ~155 words a minute fall into these scenes; with the
 *  order (about 33-39 s) the run is about 2:57. */
const SEC = {street: 16, tocafe: 6, browse: 32, palm: 11, save: 11, sandwich: 9, along: 5, sit: 9, practice: 14, words: 12, close: 14}
/** When each stretch should end (s from the start): the 6 Dec run (176.3 s), the times the voice-over is laid on.
 *  7 Dec: a take recorded on a busy PC ran slow (195 s) and every later line came late; now a stretch that starts
 *  late holds still for less, so the run catches up wherever it has quiet time. */
const DUE: {[k in keyof typeof SEC]: number} = {street: 16.3, tocafe: 22.4, browse: 54.4, palm: 65.4, save: 76.4, sandwich: 85.4,
  along: 90.4, sit: 135.0, practice: 149.1, words: 162.2, close: 176.3}

/** Seconds each story moment is held still (0 = the video itself). SHOTS_Story sets it for the screenshots. */
let STORY_HOLD = 0
export function setStoryHold(s: number): void {
  STORY_HOLD = s
}

@component
export class DEMO_Video extends Scenario {
  private t0 = 0

  async run(): Promise<void> {
    const t = new WbwTester({profile: "demo", keepSaved: true})
    const tour = new Tour(t)
    const m = t.main, o = t.order, s = m.getSession()
    setTourPace(1.0) // the stretches below are timed in real seconds
    this.t0 = getTime()
    const unhookAudio = this.logAudio(t)
    try {
      // the earlier visit must exist (DEMO_Prepare), and today's word must not be saved yet
      const saved = s.saved
      const ready = DEMO_EARLIER.every((id) => saved.indexOf(id) >= 0 && !s.isThisVisit(id)) && DEMO_NEW.every((id) => saved.indexOf(id) < 0)
      if (!ready) throw new Error(`demo profile not prepared (saved: '${saved.join(",")}'): run DEMO_Prepare, then DEMO_Video`)
      await t.startOutside() // no start panel: it is simply on
      this.hideTestOverlay()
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
      /** Tap the phrase card on show: the Lens plays it (how to say it), then the learner says it. */
      const hearPhrase = async (id: string) => {
        await waitFor(() => !!o.phrase && o.phrase.id === id && t.hasEnabledInteractable(`PhraseCard_${id}`), `the phrase card ${id}`, 4000)
        await tour.tap(`PhraseCard_${id}`)
        await t.waitAudioIdle()
        await sleep(250)
      }
      /** A voice-over stretch: runs `body`, then holds still until `secs` have passed (says so if it ran over). */
      const stretch = async (name: string, secs: number, body: () => Promise<void>) => {
        const s0 = getTime()
        this.quiet(name, secs)
        await body()
        const key = name.split(":")[0] as keyof typeof SEC
        const due = DUE[key]
        // hold until the stretch's time on the voice-over's clock (less when the run is behind, so it catches up)
        const own = secs - (getTime() - s0)
        const left = due !== undefined ? due - (getTime() - this.t0) : own
        if (left > 0) await sleep(left * 1000)
        if (own < 0) log(`demo: '${name}' ran ${(-own).toFixed(1)} s over its ${secs} s`)
        if (due !== undefined && left <= 0) log(`demo: '${name}' ends ${(getTime() - this.t0 - due).toFixed(1)} s behind the voice-over`)
      }
      /** The nearest thing carrying one of these words that answers from here (one learnable per word list). */
      const thing = (ids: string[], from: vec3, outside?: boolean): string => {
        for (const w of ids) {
          const c = m.cafe.learnables
            .filter((l) => l.wordId === w && (outside === undefined || l.outside === outside) && l.so.isEnabledInHierarchy && t.learn.canAnswer(l.id))
            .sort((a, z) => a.so.getTransform().getWorldPosition().distance(from) - z.so.getTransform().getWorldPosition().distance(from))[0]
          if (c) return `Learnable_${c.id}`
        }
        return ""
      }
      /** Look at a thing, point at it (its label shows, silently), hold, let go. */
      const showLabel = async (name: string, lookSec: number, holdSec: number, dPitch: number = 2) => {
        if (!name || !findEnabled(name)) return
        await tour.glide({look: name, dPitch}, lookSec)
        await tour.point(name, holdSec)
        await tour.unpoint()
      }

      // ═══════════════ PART A: the learner talks; the app is silent ═══════════════
      // ════════ street (pitch 1-2): across the road, over to the café — brisk ════════
      // café-local street layout (5 Dec): the café's front wall at x -556 with the door at z 20, its pavement to
      // x -1050, the road x -1050 to -1650 (the car parked on it at z 380), the far pavement at x -1850; the stop
      // (z -620) is on the café's side. The walk crosses the road at z -150.
      this.mark("street")
      const door = W(-556, 20, 150)
      const mid = W(-1100, -150)
      const car = thing(STREET.car, mid), bus = thing(STREET.bus, mid)
      log(`demo: on the way ${[car, bus].map((n) => n || "(none)").join(", ")}`)
      /** Walk on while looking at a thing: turn to it on the way to (x1, z1), point at it (its label shows,
       *  silently) and keep it in view on to (x2, z2), then let go. Without the thing, just walk on. */
      const passBy = async (name: string, turnSec: number, x1: number, z1: number, x2: number, z2: number, holdSec: number, dPitch: number = 2) => {
        if (!name || !findEnabled(name)) {
          await tour.glide({at: W(x2, z2), look: door}, turnSec + holdSec)
          return
        }
        await tour.glide({at: W(x1, z1), look: name, dPitch}, turnSec)
        await tour.point(name, 0)
        log(`demo: pointing at ${name} at ${(getTime() - this.t0).toFixed(1)} s`)
        await tour.glide({at: W(x2, z2), look: name, dPitch}, holdSec)
        await tour.unpoint()
      }
      const eye0 = W(-1800, -150)
      const a0 = tour.aim(eye0, door)
      await tour.start(eye0, a0.yaw, a0.pitch) // on the far pavement, facing the café
      await this.shot("01-street")
      await stretch("street: pitch 1-2", SEC.street, async () => {
        await sleep(1200)
        await tour.glide({at: W(-1640, -150), look: door}, 3.0) // to the kerb, onto the road
        await passBy(car, 1.6, -1500, -146, -1360, -142, 2.0) // the car
        await passBy(bus, 1.6, -1250, -158, -1110, -172, 2.0) // the bus stop
        await this.shot("02-street-labels")
        await tour.glide({at: W(-820, -40), look: door}, 2.8) // over the pavement to the café
        await tour.glide({at: W(-760, 20), look: door}, 1.0)
      })

      // ════════ the door: the pin chip says where you are; nothing is asked (6 Dec) ════════
      this.mark("tocafe")
      await stretch("tocafe: pitch 2-3", SEC.tocafe, async () => {
        await go(-712, 20, -90, -2, 1.0)
        await waitFor(() => m.arrivalPhase === "done", "the café noticed at the door (the pin chip)", 6000)
        await this.shot("03-pin-chip")
        await go(-640, 20, -90, -2, 1.0) // the door swings open
        await go(-420, 14, -80, -8, 1.4)
        await tour.glide({at: W(-245, -15), look: W(-240, -127, 105)}, 1.8) // to the pastry case
      })
      // no mode is picked: pointing, the word card and Save answer in every mode; the barista notices nobody
      await waitFor(() => m.currentMode === "none" && !m.suggestionVisible && !m.panelOpen && !m.palmOpen && !o.active, "nothing on, nothing open: just looking", 2000)

      // ════════ a slow look along the glass case: the pastries' and the bread's labels (pitch 3-4) ════════
      this.mark("browse")
      await stretch("browse: pitch 3-4", SEC.browse, async () => {
        const here = t.camPos()
        for (const ids of PASTRIES) await showLabel(thing(ids, here, false), 1.6, 4.0, 3)
        await this.shot("04-pastry-labels")
      })

      // ════════ "Here's how it works": the palm menu with the language pair (6 Dec, learner) ════════
      // the hand comes up with the menu in its palm (the DEMO Menu card stands in for raising the hand): the pair
      // is chosen here, Hungarian and English in the demo, any two languages by design; then it goes down again
      this.mark("palm")
      await stretch("palm: pitch 7, the menu and the languages", SEC.palm, async () => {
        await tour.tap("MenuButton")
        await waitFor(() => m.palmOpen, "the palm menu", 3000)
        log(`demo: the palm menu up at ${(getTime() - this.t0).toFixed(1)} s`)
        await this.shot("04b-palm-menu")
        await sleep(8500)
        await tour.tap("MenuButton") // put down
        await waitFor(() => !m.palmOpen, "the palm menu down", 3000)
      })

      // ════════ the cocoa roll: tapped, heard and saved (pitch 5: "Tap it … save it") ════════
      this.mark("save")
      const roll = thing(["kakaos_csiga"], t.camPos(), false) || "Learnable_kakaos_csiga"
      await stretch("save: pitch 7, look and tap", SEC.save, async () => {
        await tour.glide({look: roll, dPitch: 3}, 0.8)
        await tour.point(roll, 0.6)
        this.gap("the cocoa roll's word", 2.0)
        await tour.tap(roll) // the card opens and says "kakaós csiga"
        await waitFor(() => t.card.isVisible && t.card.currentWordId === "kakaos_csiga", "the cocoa roll's card", 4000)
        await t.waitAudioIdle()
        await sleep(900)
        await tour.tap("WordCardSaveButton")
        await waitFor(() => t.card.savedShown, "the cocoa roll saved")
        await this.shot("05-saved")
        await sleep(1500)
        await tour.unpoint()
        await tour.tap("WordCardCloseButton")
        await waitFor(() => !t.card.isVisible, "the card closed", 3000)
      })

      // ════════ the sandwich: heard, and how to ask for it (pitch 6) ════════
      this.mark("sandwich")
      await stretch("sandwich: pitch 8", SEC.sandwich, async () => {
        await tour.glide({look: "Learnable_szendvics", dPitch: 3}, 0.9)
        await tour.point("Learnable_szendvics", 0.8) // its label
        this.gap("the sandwich's word", 2.0)
        await tour.tap("Learnable_szendvics") // the card opens and says "szendvics"
        await waitFor(() => t.card.isVisible && t.card.currentWordId === "szendvics", "the sandwich's card", 4000)
        await t.waitAudioIdle()
        await tour.unpoint()
        await waitFor(() => t.hasEnabledInteractable("WordCardAskButton"), "How do I ask? on the card", 3000)
        await tour.tap("WordCardAskButton") // Use it live with that thing: "Egy szendvicset kérek."
        await waitFor(() => m.currentMode === "live" && !!o.phrase && o.phrase.id === "ask_szendvics", "'Egy szendvicset kérek.'", 5000)
        await this.shot("06-how-to-ask")
        await sleep(500)
        this.gap("how to say it", 2.0)
        await hearPhrase("ask_szendvics")
      })

      // ════════ up to the counter, then to him (pitch 6, 8) ════════
      this.mark("along")
      const face = o.server.getSceneObject().getTransform().getWorldPosition().add(new vec3(0, o.server.heightCm - 12, 0))
      const lookAtHim = async (secs: number) => { await tour.glide({look: face}, secs) }
      await stretch("along: pitch 6, 8", SEC.along, async () => {
        await go(-20, 5, 10, -16, 2.4) // up to the counter, the phrase still there
        await lookAtHim(1.6) // "Let me order a sandwich."
      })
      if (o.lastServerLineId !== "") throw new Error(`the barista spoke in part A (${o.lastServerLineId})`)

      // ═══════════════ PART B: the order; the app speaks, the learner is silent ═══════════════
      this.mark("order")
      o.serverNotices = true // he notices once he is faced (the learner is in Use it live)
      await lookAtHim(0.5)
      await waitFor(() => o.lastServerLineId === "mit_ker", "the barista notices and greets", 6000)
      o.serverNotices = false
      await waitFor(() => !!o.phrase && o.phrase.id === "ask_szendvics" && o.waitingFor === "user", "the sandwich phrase under his greeting", 8000)
      await sleep(900) // his line, its meaning under it, and the answer under that
      await this.shot("07-he-greets")
      // 6 Dec (learner: "did I just click a button to order, like in a game?"): the reply is heard, in the learner's
      // voice, before the stand-in for him hearing it — as every other answer in the order
      await hearPhrase("ask_szendvics")
      await t.sayIt()
      await waitFor(() => o.lastServerLineId === "mit_ker_bele" && o.waitingFor === "user", "'Mit kér bele?'", 10000)
      // the fillings: each pointed at and asked for; the one phrase grows
      const asked: string[] = []
      for (const id of FILLINGS) {
        asked.push(id)
        const want = "ask_" + asked.join("_")
        // the fillings low in the view, the conversation strip clear above them (6 Dec: it follows the gaze)
        await tour.glide({look: `Learnable_${id}`, dPitch: 9}, 0.6)
        await tour.tap(`Learnable_${id}`)
        await waitFor(() => t.card.isVisible && t.card.currentWordId === id && t.hasEnabledInteractable("WordCardAskButton"), `${id}: the card`, 4000)
        await sleep(250)
        await tour.tap("WordCardAskButton")
        await waitFor(() => !!o.phrase && o.phrase.id === want, `the phrase now '${want}'`, 4000)
      }
      log(`demo: the phrase: ${o.phrase ? o.phrase.hu : "none"}`)
      await lookAtHim(0.7)
      await sleep(200)
      await this.shot("08-three-fillings")
      await hearPhrase("ask_" + FILLINGS.join("_"))
      await t.sayIt()
      await waitFor(() => o.lastServerLineId === "itt_vagy_elvitel" && o.waitingFor === "user", "'Itt fogyasztja vagy elvitelre?'", 10000)
      await waitFor(() => !!o.phrase && o.phrase.id === "itt_eszem", "after a pause: 'Itt eszem.'", 8000)
      await sleep(400)
      await tour.tap("PhraseAltButton") // Takeaway instead
      await waitFor(() => !!o.phrase && o.phrase.id === "elvitelre", "'Elvitelre, kérem.'", 3000)
      await this.shot("09-takeaway")
      await sleep(300)
      await hearPhrase("elvitelre")
      await t.sayIt()
      await waitFor(() => o.lastServerLineId === "jo_etvagyat" && o.waitingFor === "done", "'Jó étvágyat!' ends it", 12000)
      log(`demo: ordered ${o.barista.order.join(",")}, ${o.barista.where}; table question asked: ${o.answers.indexOf("nyolcas_asztal") >= 0}`)
      await sleep(500)

      // ═══════════════ PART C: the learner talks (the app is muted in the editor) ═══════════════
      // ════════ back from the counter, seated at table 8 (pitch 9) ════════
      this.mark("sit")
      // café-local layout (3 Dec): table 4 at (-250, 200), table 5 at (0, 200), table 8 at (-210, 400). Walk along the
      // open floor in front of the counter, up the wide aisle between tables 4 and 5 (x -125), then round to the chair.
      const t8 = cafeT.getInvertedWorldTransform().multiplyPoint(tour.posOf("Table_8"))
      const table = W(t8.x + 60, t8.z, t8.y + 105)
      const seat = W(t8.x - 41, t8.z - 41, t8.y + 120)
      await stretch("sit: pitch 9", SEC.sit, async () => {
        await go(-60, 60, 120, -8, 1.4, "left")
        await tour.glide({at: W(-125, 110), look: table}, 1.6, "inOut", "left")
        await tour.glide({at: W(-125, 300), look: table}, 2.0)
        await tour.glide({at: W(-240, 310), look: table}, 1.4)
        // seated a little round the table's corner, so the view goes to the front wall, not to other guests
        await tour.glide({at: seat, look: "TableNumberButton_8", dPitch: 8}, 1.8, "inOut", "left")
        await this.shot("10-seated")
      })

      // ════════ practice: Mixed review, two pairs, closed (pitch 10, first half) ════════
      this.mark("practice")
      await stretch("practice: pitch 10, first half", SEC.practice, async () => {
        await tour.glide({look: W(t8.x, t8.z, t8.y + 106)}, 0.7)
        await tour.pressMenu(1100) // the hand with its small menu, then the full menu
        await waitFor(() => m.menuOpen, "the full menu")
        await sleep(300)
        await tour.tap("ModePracticeButton")
        const p = t.practice, b = t.board
        await waitFor(() => p.active && b.state === "board" && p.pairsTotal >= 2, "a Mixed review", 5000)
        log(`demo: round ${p.leftIds.join(",")} — this visit ${p.visitIdsInRound.join(",")}, earlier ${p.earlierIdsInRound.join(",")}`)
        if (p.earlierIdsInRound.length === 0) log("demo: WARNING no earlier word in the round")
        await this.shot("11-practice")
        await sleep(1200)
        // 6 Dec: all of them (today's cocoa roll and the two earlier words); three take hardly longer than two
        const pairs = p.visitIdsInRound.concat(p.earlierIdsInRound)
        for (const id of pairs) {
          const n = p.pairsMatched
          await tour.tap(`PracticeHu_${id}`)
          await sleep(500)
          await tour.tap(`PracticeEn_${id}`)
          await waitFor(() => p.pairsMatched === n + 1, `pair ${id}`)
          await sleep(300)
        }
        await this.shot("12-two-pairs")
        await sleep(700)
        await tour.tap("PracticeCloseButton")
        await waitFor(() => !b.isVisible, "the board closed")
      })

      // ════════ the saved words: by date, by category (Café), A to Z (pitch 10, second half) ════════
      this.mark("words")
      await stretch("words: pitch 10, second half", SEC.words, async () => {
        await tour.pressMenu(800)
        await waitFor(() => m.menuOpen, "the full menu again")
        await sleep(300)
        await tour.tap("WordsSavedButton")
        await waitFor(() => m.wordListOpen && t.hasEnabledInteractable("WordsViewDate"), "Words saved: how to look", 4000)
        await sleep(300)
        await tour.tap("WordsViewDate")
        await waitFor(() => t.hasEnabledInteractable("WordsPeriod_week"), "by date added: how far back", 3000)
        await sleep(400)
        await tour.tap("WordsPeriod_week")
        await waitFor(() => t.hasEnabledInteractable("WordsOldestFirst"), "this week, newest first", 3000)
        await this.shot("13-by-date")
        await sleep(900)
        await tour.tap("WordsBackButton")
        await sleep(250)
        await tour.tap("WordsBackButton")
        await waitFor(() => t.hasEnabledInteractable("WordsViewCategory"), "back to how to look", 3000)
        await sleep(300)
        await tour.tap("WordsViewCategory")
        await waitFor(() => t.hasEnabledInteractable("WordsCategory_Park"), "by category", 3000)
        await sleep(400)
        // 6 Dec: a category the learner has not just seen (the newest words were the café's)
        await tour.tap("WordsCategory_Park")
        await waitFor(() => EARLIER_WORDS.some((e) => e.category === "Park" && t.hasEnabledInteractable(`WordTile_${e.id}`)), "the park words", 3000)
        await this.shot("14-cafe-words")
        await sleep(900)
        await tour.tap("WordsBackButton")
        await sleep(250)
        await tour.tap("WordsBackButton")
        await waitFor(() => t.hasEnabledInteractable("WordsViewAlpha"), "back to how to look", 3000)
        await sleep(300)
        await tour.tap("WordsViewAlpha")
        await waitFor(() => t.hasEnabledInteractable("WordsBackButton") && !t.hasEnabledInteractable("WordsViewAlpha"), "A to Z", 3000)
        await this.shot("15-a-to-z")
        await sleep(1500)
        await tour.tap("WordsCloseButton")
        await waitFor(() => !m.wordListOpen, "the viewer closes", 3000)
      })

      // ════════ close: a slow, quiet view across the café (pitch 11-12) ════════
      this.mark("close")
      await stretch("close: pitch 11-12", SEC.close, async () => {
        await tour.glide({look: W(60, 40, 150)}, 3.0) // across the room toward the counter
        await this.shot("16-the-cafe")
        await tour.glide({look: W(-90, 40, 150)}, 6.5, "inOut") // a very slow pan along it
        await tour.glide({look: W(-20, 120, 150)}, 4.5, "inOut") // and slowly back over the room
      })
      const total = getTime() - this.t0
      log(`DEMO done in ${total.toFixed(1)} s${total > TARGET_SEC ? ` (over ${TARGET_SEC} s: shorten the stretches)` : ""}; saved now: ${s.saved.join(",")}`)
    } finally {
      unhookAudio()
      await tour.unpoint()
      t.restoreHead()
    }
  }

  /** Prints every clip the Lens plays, with its start and length, on the same clock as the beats. The
   *  controllers call playVoice / playSfx through the audio instance, so an own property wraps them;
   *  the returned function removes it again (back to the class's methods). */
  private logAudio(t: WbwTester): () => void {
    const a = t.audio as any
    const pv = a.playVoice, ps = a.playSfx
    const at = () => (getTime() - this.t0).toFixed(2)
    a.playVoice = (key: string, onDone?: () => void) => {
      log(`AUDIO ${key} start ${at()} s, length ${t.audio.durationOf(key).toFixed(2)} s`)
      return pv.call(a, key, onDone)
    }
    a.playSfx = (key: string) => {
      log(`SFX ${key} at ${at()} s`)
      return ps.call(a, key)
    }
    return () => {
      delete a.playVoice
      delete a.playSfx
    }
  }

  /** A stretch where the app is silent and the voice-over talks: printed with its start and length. */
  private quiet(name: string, secs: number): void {
    log(`QUIET ${name} at ${(getTime() - this.t0).toFixed(1)} s for ${secs.toFixed(1)} s`)
  }

  /** A short pause in the voice-over while the app says something. */
  private gap(name: string, secs: number): void {
    log(`GAP ${name} at ${(getTime() - this.t0).toFixed(1)} s for ${secs.toFixed(1)} s`)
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
