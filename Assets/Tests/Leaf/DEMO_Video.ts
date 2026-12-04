// DEMO_Video.ts — LEAF scenario "DEMO_Video". Not a test: plays the demo video hands-free, the way a person
// would live through it, at a pace to talk over, in under three minutes. It is the whole video: it opens with
// a quiet look along the street for the opening line and ends on a quiet view of the café for the closing
// line, so the recording needs no extra footage.
// 4 Dec showcase (learner: "showcase everything that this app can do under 3 minutes"):
//   outside   a quiet look along the street (the opening line); the tram stop is pointed at (its word is
//             heard); on to the café
//   offer     a few steps on the café is detected: the pin chip "Kifli Kávézó · café", the nudge "Ordering?" → ✕; in
//             through the door to the counter, no mode picked (pointing answers in every mode)
//   discover  point at the ham and the olives (labels before any click), open each card, hear it, Save
//   use       How do I ask? on the olives: "Kérek olívabogyót a szendvicsembe."; then on the latte: the phrase
//             changes to "Egy tejeskávét kérek." (one phrase at a time, never a stale one)
//   order     look up at the barista: his greeting as a subtitle under his face, its meaning under it, and
//             the latte phrase under that (nothing to press to understand him: it is read); the latte is
//             asked for; "here or takeaway?" gets help only after a pause ("Itt eszem."). Each answer is
//             heard (the phrase card is tapped) before "Said it", so the conversation has both voices
//   table     turn to the tables: table 8's number is read ("8 = nyolc"), Sit here; back to him:
//             "A nyolcas asztalnál ülök."; "Jó étvágyat!"
//   practice  walk to table 8, sit, the hand comes up with its small menu, Menu → Practice: Mixed review with
//             the two words just saved and two saved on the earlier visit; the two new words are matched
//   arrives   the order arrives: the board is simply closed (4 Dec, learner: a few words while waiting, not
//             a round to finish)
//   words     Menu → Words saved → By date added → this week, newest first, then oldest first; back to
//             By category → Café: today's words and the earlier visit's
//   languages the hand: Home, then the language: the five languages; French; the cup on the table answers
//             in French ("la tasse") and is heard in French
//   close     a quiet view of the café (the closing line)
// The earlier words are real: run DEMO_Prepare first (it saves the pretzel and the savoury scone in the
// separate "demo" profile, in an earlier Lens session). The wearer's own collection is never touched, and
// nothing is saved in French (DEMO_Prepare only empties the Hungarian pair).
// The demo stand-ins (the clear "DEMO · Menu" and "DEMO · Said it" cards) stay low at the edge of the view.
// Run DEMO_Prepare, then DEMO_Video, each ALONE (LeafIndex "Run at start"), Preview large, mouse off the
// Preview, Preview mic off. It hides the test tool's own overlay and prints, for timing a voice-over:
//   "DEMO beat <name> at <s> s"                  each story beat
//   "AUDIO <clip> start <s> s, length <s> s"      every clip the Lens plays (word, phrase, barista, number)
//   "QUIET <name> at <s> s for <s> s"             the holds left for the voice-over
// Test-only: camera moves are runtime-only and undone by the Lens reset LEAF performs before each scenario.
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {log, tableCard, waitFor, WbwTester} from "./WbwLeafHelpers"
import {setTourPace, Tour} from "./StoryTour"
import {DEMO_EARLIER} from "./DEMO_Prepare"

const D2R = Math.PI / 180
/** Seconds of the whole video, as a guard: the beats print their times, the end says if it ran long. */
const TARGET_SEC = 178
/** The two café words saved during the recording. */
const DEMO_NEW = ["sonka", "olivabogyo"]
/** Seconds held still at the start (the opening line) and at the end (the closing line). */
const OPENING_SEC = 4.0
const CLOSING_SEC = 13.5
/** Things near table 8 that answer in French at the end, in order of preference. */
const FRENCH_FIRST = ["csesze", "asztal", "noveny"]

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
    setTourPace(0.85)
    this.t0 = getTime()
    let restorePopups: () => void = () => {}
    let restoreLook: () => void = () => {}
    const unhookAudio = this.logAudio(t)
    try {
      // the earlier visit must exist (DEMO_Prepare), and today's words must not be saved yet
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

      // ════════ outside: a quiet look along the street, the tram stop, a look right, on to the door ════════
      this.mark("outside")
      await tour.start(t.camPos(), 8, -4)
      await this.shot("01-outside")
      this.quiet("opening line", OPENING_SEC)
      await tour.glide({yaw: -6, pitch: -3}, OPENING_SEC / 0.85, "inOut") // a slow look along the street
      await tour.glide({look: "Learnable_megallo"}, 1.5)
      await tour.point("Learnable_megallo", 1.0)
      await tour.tap("Learnable_megallo")
      await waitFor(() => t.card.isVisible && t.card.currentWordId === "megallo", "the tram stop's card", 4000)
      await t.waitAudioIdle()
      await sleep(500)
      await tour.unpoint()
      await tour.tap("WordCardCloseButton")
      const s0 = cafeT.getInvertedWorldTransform().multiplyPoint(t.camPos())
      await go(s0.x, s0.z, -90, -2, 1.4) // to the café
      await go(-712, 20, -90, -2, 1.8)

      // ════════ offer: the pin chip and "Ordering?"; ✕; in to the counter ════════
      this.mark("offer")
      await waitFor(() => m.suggestionVisible && t.hasEnabledInteractable("SuggestLaterButton"), "the offer at the door", 8000)
      await tour.glide({look: "SuggestionPanel", dPitch: 0}, 0.8)
      await this.shot("02-offer-at-the-door")
      await sleep(1800) // the pin chip "Kifli Kávézó · café" and, under it, "Ordering? I can show you what to say."
      await tour.point("SuggestLaterButton", 0.8)
      await tour.tap("SuggestLaterButton") // ✕: not yet, look around first
      await tour.unpoint()
      await go(-640, 20, -90, -2, 1.6) // the door swings open
      await go(-420, 22, -90, -4, 2.2)
      await this.shot("03-inside")
      await go(-150, 30, -40, -10, 2.4)
      await go(0, 0, 0, -18, 1.6)
      await sleep(700) // a look along the counter
      // no mode is picked: pointing, the word card, Save and How do I ask? answer in every mode (WbwMain.applyMode)
      await waitFor(() => m.currentMode === "none" && !m.suggestionVisible && !m.panelOpen && !m.palmOpen, "nothing on, nothing open: just looking", 2000)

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
        if (id === DEMO_NEW[0]) {
          // room for one voice-over sentence between the two words (5 Dec, after the new voices made this gap 6 s)
          this.quiet("after the first saved word", 1.2)
          await sleep(1200)
        }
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
      this.quiet("one phrase for the thing in view", 2.2)
      await sleep(2200)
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
      this.quiet("the phrase follows the eyes", 2.2)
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
      this.quiet("his words and their meaning, read", 3.4)
      await sleep(3400) // his line, its meaning under it, and my answer under that
      await this.shot("09-he-greets-you")
      await hearPhrase("ask_tejeskave")
      await t.sayIt()
      await waitFor(() => o.lastServerLineId === "itt_vagy_elvitel" && o.waitingFor === "user", "'Itt fogyasztja vagy elvitelre?'", 10000)
      this.quiet("help only after a pause", 2.0)
      await waitFor(() => !!o.phrase && o.phrase.id === "itt_eszem", "after a pause: 'Itt eszem.'", 8000)
      await sleep(500)
      await this.shot("10-here-or-takeaway")
      await hearPhrase("itt_eszem")
      await t.sayIt()

      // ════════ choose a table: reading a number, then choosing it ════════
      this.mark("table")
      await waitFor(() => o.lastServerLineId === "hanyas_asztal" && o.waitingFor !== "server", "'Hányas asztalnál ül?'", 12000)
      await sleep(600)
      const lookSec = o.tableLookSec
      const popup8 = tableCard(8).popupSeconds
      restorePopups = () => { tableCard(8).popupSeconds = popup8 }
      restoreLook = () => { o.tableLookSec = lookSec }
      if (STORY_HOLD > 0) tableCard(8).popupSeconds = 30 // outlast the hold
      o.tableLookSec = 60 // the turn sweeps past other tables; read only once the head rests on one
      this.quiet("turning to the tables", 2.6)
      await go(0, 0, 180, -8, 2.0, "left")
      await tour.glide({look: "TableNumberButton_8"}, 1.0)
      await tour.tap("TableNumberButton_8")
      await waitFor(() => tableCard(8).offersChoice, "table 8 read, with Sit here", 3000)
      await sleep(1700)
      await this.shot("12-table-8-sit-here")
      await tour.point(`TableChooseButton_8`, 0.6)
      await tour.tap("TableChooseButton_8")
      await waitFor(() => o.chosenTable === 8, "table 8 chosen", 3000)
      restorePopups()
      await tour.unpoint()
      await sleep(400)
      await lookAtHim(1.8)
      restoreLook() // only now: resting on table 8 after choosing it would read it again
      await waitFor(() => !!o.phrase && o.phrase.id === "nyolcas_asztal", "'A nyolcas asztalnál ülök.'", 6000)
      await sleep(500)
      await this.shot("13-table-reply")
      await hearPhrase("nyolcas_asztal")
      await t.sayIt()
      await waitFor(() => o.waitingFor === "done", "'Jó étvágyat!' ends it", 12000)
      await sleep(1000)

      // ════════ practise while waiting: Mixed review ════════
      this.mark("practice")
      // café-local layout (3 Dec): table 4 at (-250, 200), table 5 at (0, 200), table 8 at (-210, 400). Walk along the
      // open floor in front of the counter, up the wide aisle between tables 4 and 5 (x -125), then round to the chair.
      const t8 = cafeT.getInvertedWorldTransform().multiplyPoint(tour.posOf("Table_8"))
      const table = W(t8.x + 60, t8.z, t8.y + 105)
      this.quiet("the walk to table 8", 8.5)
      await go(-60, 60, 120, -8, 1.0, "left")
      await tour.glide({at: W(-125, 110), look: table}, 1.5, "inOut", "left")
      await tour.glide({at: W(-125, 300), look: table}, 1.8)
      await tour.glide({at: W(-240, 310), look: table}, 1.2)
      // seated a little round the table's corner, so the view goes to the front wall and its shelf: straight across
      // from the chair it ran into the guests at table 10, and the board looked like it was in front of people being
      // talked to (2 Dec, learner)
      const seat = W(t8.x - 41, t8.z - 41, t8.y + 120)
      await tour.glide({at: seat, look: "TableNumberButton_8", dPitch: 8}, 1.6, "inOut", "left")
      await sleep(700) // the learner's own table: 8
      await this.shot("14-seated-at-table-8")
      const tableTop = W(t8.x, t8.z, t8.y + 106)
      await tour.glide({look: tableTop}, 0.7)
      await tour.pressMenu(1300) // the hand with its small menu (Home, language, sound, Menu), then the full menu
      await waitFor(() => m.menuOpen, "the full menu")
      await sleep(400)
      await tour.tap("ModePracticeButton")
      const p = t.practice, b = t.board
      await waitFor(() => p.active && b.state === "board" && p.pairsTotal === 4, "a four-pair Mixed review", 5000)
      log(`demo: round ${p.leftIds.join(",")} — this visit ${p.visitIdsInRound.join(",")}, earlier ${p.earlierIdsInRound.join(",")}`)
      if (p.visitIdsInRound.length !== 2 || p.earlierIdsInRound.length !== 2) log("demo: WARNING the round is not two new + two earlier")
      await this.shot("15-practice-starts")
      this.quiet("Mixed review on the board", 3.0)
      await sleep(3000) // "Mixed review": two words from today, two from an earlier visit
      const order = p.visitIdsInRound.slice(0, 2) // the words just learned
      const matchOne = async (id: string) => {
        const n = p.pairsMatched
        await tour.tap(`PracticeHu_${id}`)
        await sleep(450)
        await tour.tap(`PracticeEn_${id}`)
        await waitFor(() => p.pairsMatched === n + 1, `pair ${id}`)
        await t.waitAudioIdle()
        await sleep(300)
      }
      for (const id of order) await matchOne(id)
      await this.shot("16-two-pairs-matched")
      await sleep(900)

      // ════════ the order arrives: the board is simply closed ════════
      this.mark("arrives")
      await tour.tap("PracticeCloseButton")
      await waitFor(() => !b.isVisible, "the view clears")
      await this.shot("17-order-arrives")
      this.quiet("the order arrives", 2.2)
      await sleep(2200)

      // ════════ the saved words: by date added (newest, oldest), then by category ════════
      this.mark("words")
      await tour.pressMenu(900)
      await waitFor(() => m.menuOpen, "the full menu again")
      await sleep(500)
      await tour.tap("WordsSavedButton")
      await waitFor(() => m.wordListOpen && t.hasEnabledInteractable("WordsViewDate"), "Words saved: how to look", 4000)
      this.quiet("the saved words", 12.0)
      await sleep(800)
      await tour.tap("WordsViewDate")
      await waitFor(() => t.hasEnabledInteractable("WordsPeriod_week"), "by date added: how far back", 3000)
      await sleep(900)
      await tour.tap("WordsPeriod_week")
      await waitFor(() => t.hasEnabledInteractable("WordsOldestFirst"), "this week, newest first", 3000)
      await this.shot("19-saved-newest-first")
      await sleep(1500)
      await tour.tap("WordsOldestFirst")
      await waitFor(() => t.hasEnabledInteractable("WordsNewestFirst"), "oldest first", 3000)
      await sleep(1300)
      await tour.tap("WordsBackButton")
      await sleep(300)
      await tour.tap("WordsBackButton")
      await waitFor(() => t.hasEnabledInteractable("WordsViewCategory"), "back to how to look", 3000)
      await sleep(400)
      await tour.tap("WordsViewCategory")
      await waitFor(() => t.hasEnabledInteractable("WordsCategory_Café"), "by category: Café, Park, Street", 3000)
      await sleep(900)
      await tour.tap("WordsCategory_Café")
      const cafeWords = DEMO_EARLIER.concat(DEMO_NEW)
      await waitFor(() => cafeWords.some((id) => t.hasEnabledInteractable(`WordTile_${id}`)), "the café words", 3000)
      await this.shot("19b-saved-cafe-words")
      await sleep(1500)
      await tour.tap("WordsCloseButton")
      await waitFor(() => !m.wordListOpen, "the viewer closes", 3000)
      await sleep(400)

      // ════════ the hand: Home, then another language ════════
      this.mark("languages")
      await tour.tap("MenuButton") // the hand comes up: Home, the language, Sound, Menu
      await waitFor(() => m.palmOpen && t.hasEnabledInteractable("PalmHomeButton"), "the hand with Home", 3000)
      await this.shot("20-the-hand")
      await sleep(1000)
      await tour.tap("PalmHomeButton") // back to just looking (practice had returned to the conversation help)
      await waitFor(() => m.currentMode === "none" && !m.palmOpen, "Home: just looking", 3000)
      await sleep(500)
      await tour.tap("MenuButton")
      await waitFor(() => m.palmOpen && t.hasEnabledInteractable("PalmLanguageButton"), "the hand with the language", 3000)
      await sleep(700)
      await tour.tap("PalmLanguageButton")
      await waitFor(() => m.languagesOpen && t.hasEnabledInteractable("Language_fr"), "the five languages", 3000)
      await this.shot("21-five-languages")
      this.quiet("five languages", 1.8)
      await sleep(1800)
      await tour.tap("Language_fr")
      await waitFor(() => m.language === "fr" && !m.languagesOpen, "French", 3000)
      await sleep(1000) // "Words are now in French"
      const t8w = tour.posOf("Table_8")
      const near = (ids: string[], not: string = "") => {
        for (const w of ids) {
          const c = m.cafe.learnables
            .filter((l) => l.wordId === w && l.id !== not && !l.outside && t.learn.canAnswer(l.id) && l.so.isEnabledInHierarchy)
            .sort((a, z) => a.so.getTransform().getWorldPosition().distance(t8w) - z.so.getTransform().getWorldPosition().distance(t8w))[0]
          if (c && c.so.getTransform().getWorldPosition().distance(t8w) < 260) return c
        }
        return null
      }
      const first = near(FRENCH_FIRST)
      if (first) {
        const name = `Learnable_${first.id}`
        log(`demo: in French: ${first.id}`)
        await tour.glide({look: name, dPitch: 2}, 1.1)
        await tour.point(name, 1.5) // its label, now in French
        await tour.tap(name)
        await waitFor(() => t.card.isVisible, "the card in French", 4000)
        await this.shot("22-in-french")
        await t.waitAudioIdle()
        await sleep(900)
        await tour.unpoint()
        await tour.tap("WordCardCloseButton")
        await sleep(300)
      } else log("demo: WARNING nothing near table 8 answers in French")

      // ════════ close: a quiet view of the café ════════
      this.mark("close")
      await tour.glide({look: W(0, 40, 150)}, 1.6) // across the room to the counter
      this.quiet("closing line", CLOSING_SEC)
      await sleep(CLOSING_SEC * 1000)
      const total = getTime() - this.t0
      log(`DEMO done in ${total.toFixed(1)} s${total > TARGET_SEC ? ` (over ${TARGET_SEC} s: shorten the sleeps)` : ""}; saved now: ${s.saved.join(",")}`)
    } finally {
      unhookAudio()
      restorePopups()
      restoreLook()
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

  /** A hold left for the voice-over: printed with its start and length. */
  private quiet(name: string, secs: number): void {
    log(`QUIET ${name} at ${(getTime() - this.t0).toFixed(1)} s for ${secs.toFixed(1)} s`)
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
