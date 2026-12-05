// DEMO_Video.ts — LEAF scenario "DEMO_Video". Not a test: plays the demo video hands-free, the way a person
// would live through it, under the voice-over pitch (devpost/voiceover-script.md), in under three minutes.
// 5 Dec rebuild for the pitch in three parts (learner: "rebuild the DEMO_Video LEAF run so the picture matches
// what I'm saying … aim for the run to be about 2:50"):
//   PART A  the learner talks, the app is silent (pointing plays no sound) except two short GAPs
//     street    pitch 1-3 (learner, 5 Dec: "don't need to aimlessly look left and right on the street"): across
//               the road from the café, facing it; over the crossing, the car is pointed at, then the stop
//               (there is no bus or tram in the street: the stop stands in for "a bus"); on the café's pavement
//               the bicycle, then the "Nyitva" sign on the door
//     tocafe    pitch 4: to the door ("Ordering?" for a moment, ✕) and in, to the pastry case
//     counter   pitch 5: two pastries pointed at (labels only); the sandwich's card is opened (its word is heard:
//               GAP 1) and saved
//     along     pitch 6-8: How do I ask? on the sandwich: "Egy szendvicset kérek.", tapped and heard (GAP 2);
//               up to the counter, a couple of labels, then to the barista. He notices nobody yet (the demo's
//               stand-in for him noticing is off until part B): he never talks in part A
//   PART B  the app speaks, the learner is silent
//     order     he greets ("Jó napot! Mit kér?"); the sandwich phrase (heard in part A) is said, not played again;
//               "Mit kér bele?": the ham, the cheese and the tomato are pointed at and asked for, and
//               the one phrase grows into "Kérek sonkát, sajtot és paradicsomot a szendvicsembe."; "Itt fogyasztja
//               vagy elvitelre?": after a pause "Itt eszem." is offered, "Takeaway instead" gives "Elvitelre,
//               kérem."; "Jó étvágyat!", no table question. Every answer is heard (its card tapped) before
//               "Said it", so both voices are in the conversation
//   PART C  the learner talks (the app's sound is muted in the editor)
//     sit       pitch 9: back from the counter and to table 8, seated
//     practice  pitch 10, first half: the hand, Menu → Practice: Mixed review (today's sandwich and the earlier
//               visit's words); two pairs matched; the board closed
//     words     pitch 10, second half: Words saved → By date added (this week) → By category → Café → A to Z
//     close     pitch 11-12: a slow, quiet view across the café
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

const D2R = Math.PI / 180
/** Seconds of the whole video, as a guard: the beats print their times, the end says if it ran long. */
const TARGET_SEC = 178
/** The one café word saved in part A. */
const DEMO_NEW = ["szendvics"]
/** Things passed on the way to the café, in order (the first word of each list that exists and answers). */
const STREET = {car: ["auto"], bus: ["megallo", "busz", "villamos"], bike: ["bicikli"], sign: ["nyitva", "kavezo"]}
/** Pastries pointed at in the glass case before the sandwich (pitch 5). */
const PASTRIES = [["kakaos_csiga"], ["perec", "croissant"]]
/** Fillings asked for after "Mit kér bele?", and the phrase each step shows. */
const FILLINGS = ["sonka", "sajt", "paradicsom"]
/** Things looked at at the counter before turning to the barista (pitch 6-8), in order of preference. */
const ALONG = [["kavegep"], ["csesze", "kavedaralo"]]

/** Seconds of each voice-over stretch: the pitch's words at a calm 150 a minute (pitch 5 and pitch 6-8 each hold
 *  a 2 s gap for a word or phrase the app says). With the order (about 34 s) the run is about 2:50. */
const SEC = {s1: 12.5, s2: 15, s3: 9, s4: 9, s5: 10.5, s68: 19, s9: 11, s10a: 13.5, s10b: 15.5, s1112: 21}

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
        const left = secs - (getTime() - s0)
        if (left > 0) await sleep(left * 1000)
        else log(`demo: '${name}' ran ${(-left).toFixed(1)} s over its ${secs} s`)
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
      // ════════ street (pitch 1-3): across the road from the café, then over to it ════════
      // café-local street layout (5 Dec): the café's front wall at x -556 with the door at z 20, its pavement to
      // x -1050, the road x -1050 to -1650 (the car parked on it at z 380), the far pavement at x -1850; the stop
      // (z -620) and the bicycle (z -470) are on the café's side. The walk crosses the road at z -150.
      this.mark("street")
      const door = W(-556, 20, 150)
      const mid = W(-1100, -150)
      const car = thing(STREET.car, mid), bus = thing(STREET.bus, mid), bike = thing(STREET.bike, mid), sign = thing(STREET.sign, W(-700, 20))
      log(`demo: on the way ${[car, bus, bike, sign].map((n) => n || "(none)").join(", ")}`)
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
      await stretch("pitch 1: who I am", SEC.s1, async () => {
        await sleep(2500)
        await tour.glide({at: W(-1660, -150), look: door}, 5.0) // to the kerb
      })
      await stretch("pitch 2: the way children learn", SEC.s2, async () => {
        await tour.glide({at: W(-1560, -150), look: door}, 2.3) // onto the road
        await passBy(car, 2.0, -1480, -146, -1340, -142, 3.4) // "that's a car"
        await passBy(bus, 2.0, -1240, -158, -1100, -172, 3.0) // "that's a bus": the stop
      })
      await this.shot("02-street-labels")
      await stretch("pitch 3: in London", SEC.s3, async () => {
        await passBy(bike, 1.4, -990, -160, -880, -110, 2.3)
        await passBy(sign, 1.2, -840, -60, -780, -10, 2.2, 0) // "Nyitva" on the café's door
      })

      // ════════ to the café (pitch 4) ════════
      this.mark("tocafe")
      await stretch("pitch 4: the words aren't there", SEC.s4, async () => {
        await go(-712, 20, -90, -2, 1.2)
        await waitFor(() => m.suggestionVisible && t.hasEnabledInteractable("SuggestLaterButton"), "the offer at the door", 8000)
        await this.shot("03-offer")
        await sleep(300) // the pin chip and "Ordering?", for a moment
        await tour.point("SuggestLaterButton", 0.4)
        await tour.tap("SuggestLaterButton") // ✕: not now
        await tour.unpoint()
        await go(-640, 20, -90, -2, 0.8) // the door swings open
        await go(-420, 14, -80, -8, 1.4)
        await tour.glide({at: W(-245, -15), look: W(-240, -127, 105)}, 1.8) // to the pastry case
      })
      // no mode is picked: pointing, the word card and Save answer in every mode; the barista notices nobody
      await waitFor(() => m.currentMode === "none" && !m.suggestionVisible && !m.panelOpen && !m.palmOpen && !o.active, "nothing on, nothing open: just looking", 2000)

      // ════════ at the pastry case: two labels, the sandwich heard and saved (pitch 5) ════════
      this.mark("counter")
      await stretch("pitch 5: how it works", SEC.s5, async () => {
        const here = t.camPos()
        for (const ids of PASTRIES) await showLabel(thing(ids, here, false), 0.6, 1.1, 3)
        await tour.glide({look: "Learnable_szendvics", dPitch: 3}, 0.6)
        await tour.point("Learnable_szendvics", 0.6)
        await this.shot("04-sandwich-label")
        this.gap("the sandwich's word", 2.0)
        await tour.tap("Learnable_szendvics") // the card opens and says "szendvics"
        await waitFor(() => t.card.isVisible && t.card.currentWordId === "szendvics", "the sandwich's card", 4000)
        await t.waitAudioIdle()
        await sleep(300)
        await tour.tap("WordCardSaveButton")
        await waitFor(() => t.card.savedShown, "the sandwich saved")
        await this.shot("05-sandwich-saved")
        await sleep(600)
        await tour.unpoint()
      })

      // ════════ how to ask for it, heard; up to the counter, then to him (pitch 6-8) ════════
      this.mark("along")
      const face = o.server.getSceneObject().getTransform().getWorldPosition().add(new vec3(0, o.server.heightCm - 12, 0))
      const lookAtHim = async (secs: number) => { await tour.glide({look: face}, secs) }
      await stretch("pitch 6-8: who it is for, why glasses", SEC.s68, async () => {
        await waitFor(() => t.hasEnabledInteractable("WordCardAskButton"), "How do I ask? on the card", 3000)
        await tour.tap("WordCardAskButton") // Use it live with that thing: "Egy szendvicset kérek."
        await waitFor(() => m.currentMode === "live" && !!o.phrase && o.phrase.id === "ask_szendvics", "'Egy szendvicset kérek.'", 5000)
        await this.shot("06-how-to-ask")
        await sleep(1600)
        this.gap("how to say it", 2.0)
        await hearPhrase("ask_szendvics")
        await go(-20, 5, 10, -16, 2.6) // up to the counter, the phrase still there
        const here = t.camPos()
        for (const ids of ALONG) await showLabel(thing(ids, here, false), 1.4, 1.6, 2)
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
      await t.sayIt() // heard at the pastry case: said now, not played again
      await waitFor(() => o.lastServerLineId === "mit_ker_bele" && o.waitingFor === "user", "'Mit kér bele?'", 10000)
      // the fillings: each pointed at and asked for; the one phrase grows
      const asked: string[] = []
      for (const id of FILLINGS) {
        asked.push(id)
        const want = "ask_" + asked.join("_")
        await tour.glide({look: `Learnable_${id}`, dPitch: 4}, 0.6)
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
      await stretch("pitch 9: what it does", SEC.s9, async () => {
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
      await stretch("pitch 10a: a quick round of matching", SEC.s10a, async () => {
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
        await sleep(2200)
        const pairs = p.visitIdsInRound.concat(p.earlierIdsInRound).slice(0, 2)
        for (const id of pairs) {
          const n = p.pairsMatched
          await tour.tap(`PracticeHu_${id}`)
          await sleep(500)
          await tour.tap(`PracticeEn_${id}`)
          await waitFor(() => p.pairsMatched === n + 1, `pair ${id}`)
          await sleep(700)
        }
        await this.shot("12-two-pairs")
        await sleep(700)
        await tour.tap("PracticeCloseButton")
        await waitFor(() => !b.isVisible, "the board closed")
      })

      // ════════ the saved words: by date, by category (Café), A to Z (pitch 10, second half) ════════
      this.mark("words")
      await stretch("pitch 10b: finding a word again", SEC.s10b, async () => {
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
        await sleep(1300)
        await tour.tap("WordsBackButton")
        await sleep(250)
        await tour.tap("WordsBackButton")
        await waitFor(() => t.hasEnabledInteractable("WordsViewCategory"), "back to how to look", 3000)
        await sleep(300)
        await tour.tap("WordsViewCategory")
        await waitFor(() => t.hasEnabledInteractable("WordsCategory_Café"), "by category", 3000)
        await sleep(400)
        await tour.tap("WordsCategory_Café")
        await waitFor(() => DEMO_EARLIER.concat(DEMO_NEW).some((id) => t.hasEnabledInteractable(`WordTile_${id}`)), "the café words", 3000)
        await this.shot("14-cafe-words")
        await sleep(1300)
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
      await stretch("pitch 11-12: next, and the close", SEC.s1112, async () => {
        await tour.glide({look: W(60, 40, 150)}, 3.0) // across the room toward the counter
        await this.shot("16-the-cafe")
        await tour.glide({look: W(-90, 40, 150)}, 10.0, "inOut") // a very slow pan along it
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
