// WbwPracticeController.ts — Practice mode: match saved Hungarian words with their English.
// Owns: the round (which words, their card positions, selection, match judging, progress, completion), the
//       review pool (Mixed review by default; This visit; Earlier saved words), recording each match and
//       mistake in the review history, the one-word and empty states, keeping a paused round, and placing
//       the board upright just above the user's table when that table is in front of them, else in front of
//       the user (26 Nov: it opened over a table behind the learner, so "nothing opened").
//       3 Dec (implementation brief): rounds come from WbwReviewModel.pickRound — about two words saved this
//       visit and two saved earlier, earlier words that are due or were in mistakes first; 2–4 pairs, one
//       word = a short review of that word, none = a short explanation. Only real saved words: the demo's
//       street and park samples never fill a board. A correct match records a review (the word stays in the
//       collection and comes back later); a wrong pair records a mistake for both words (they come back
//       sooner); no punishing sound. A paused round keeps its words, positions and matched pairs; a pool
//       change applies to the next round once a pair of this one is matched; More words starts another.
//       4 Dec (less like a game): no pairs counter and no jingles; a match is confirmed by the word's own voice.
//       3 Dec (learner: "if I want to go in and sit down and practice, then that's what I should be able to do"):
//       with nothing saved yet a round of café starter words opens (never saved, nothing recorded); walking off with
//       a board open brings it along once the learner stands still again.
// Expects: init(session, audio, cafe, order) from WbwMain; @input board.
// Must NOT: own saved words or their history (WbwSession / WbwVocabStore), or build UI.
import {WbwPracticeBoardUI, PracticeLeft, PracticePick, PracticeRight} from "./WbwPracticeBoardUI"
import {WbwAudioController} from "./WbwAudioController"
import {WbwCafeBuilder} from "./WbwCafeBuilder"
import {WbwOrderController} from "./WbwOrderController"
import {WbwSession} from "./WbwSession"
import {learnableWord} from "./WbwVocab"
import {camLookFlat, camPos, flat, horizDist, inView, placeFacingUser} from "./WbwSpatial"
import {TABLES} from "./WbwVocab"
import {pickRound, POOL_LABEL, ReviewPool, RoundPick, shuffle} from "./WbwReviewModel"

/** Words to start with while nothing is saved: things that stand in the café. */
const STARTER = ["kave", "asztal", "szek", "ablak", "ajto", "noveny", "kenyer", "tej", "viz", "sajt"]
const STARTER_LABEL = "Starter words"
const STARTER_NOTE = "To practise your own: point at anything, then Save."
/** The board comes along when the learner is this far from it (cm) and has stood still this long (s). */
const FOLLOW_CM = 220, FOLLOW_STILL_SEC = 1

@component
export class WbwPracticeController extends BaseScriptComponent {
  @ui.label('<span style="color: #60A5FA;">WbwPracticeController – matching with saved words (review)</span>')
  @ui.separator
  @ui.group_start("References")
  @input @hint("Practice board UI module") board!: WbwPracticeBoardUI
  @ui.group_end
  @ui.group_start("Settings")
  @input
  @hint("Pairs per round when enough saved words exist (brief: 4)")
  @widget(new SliderWidget(2, 6, 1))
  pairsPerSet: number = 4

  @input
  @hint("Height of the board centre above the table top (cm)")
  @widget(new SliderWidget(10, 60, 1))
  boardAboveTableCm: number = 30

  @input
  @hint("If the user is farther than this from their table (cm), the board opens in front of them instead")
  @widget(new SliderWidget(100, 600, 10))
  nearTableCm: number = 250

  @input
  @hint("The board goes over the table only while the table is within this angle of where the user looks (deg); else in front of them")
  @widget(new SliderWidget(15, 90, 1))
  tableInViewDeg: number = 40

  @input
  @hint("Distance of the board from the user (cm), at the table and when it opens in front of them")
  @widget(new SliderWidget(40, 90, 1))
  boardDistanceCm: number = 65
  @ui.group_end

  // ── readable state for tests ──
  active: boolean = false
  /** Pairs matched in the current round. */
  pairsMatched: number = 0
  /** Pairs in the current round (0 when no round). */
  pairsTotal: number = 0
  /** Word ids in the left (Hungarian) column, top to bottom. */
  leftIds: string[] = []
  /** Word ids in the right (English) column, top to bottom (shuffled). */
  rightIds: string[] = []
  /** Word ids already matched. */
  matchedIds: string[] = []
  /** Currently selected card, e.g. "hu:sonka" ("" if none). */
  selected: string = ""
  /** True when the current round is complete. */
  complete: boolean = false
  /** Wrong attempts in the current round. */
  wrongAttempts: number = 0
  /** Where the board was placed: "table" or "front". */
  placedAt: string = ""
  /** Table the board was placed above (0 if in front of the user). */
  boardTable: number = 0
  /** The pool the next round is taken from (the learner's choice; Mixed review by default). */
  pool: ReviewPool = "mixed"
  /** The pool the round on the board came from. */
  roundPool: ReviewPool = "mixed"
  /** The last pick (counts and reason), null before the first round. */
  lastPick: RoundPick | null = null
  /** Words of the current round first saved this visit / before it. */
  get visitIdsInRound(): string[] { return this.leftIds.filter((id) => this.session.isThisVisit(id)) }
  get earlierIdsInRound(): string[] { return this.leftIds.filter((id) => !this.session.isThisVisit(id)) }
  /** The one word shown in the one-word review ("" otherwise). */
  singleId: string = ""
  /** The round on the board is made of starter words (nothing is saved yet). */
  starter: boolean = false
  /** Ids in a wrong pair during this round (their match then does not count as a spaced review). */
  mistakeIds: string[] = []

  private session!: WbwSession
  private audio!: WbwAudioController
  private cafe!: WbwCafeBuilder
  private order!: WbwOrderController
  private lastSet: string[] = []
  private emptyAction: ReviewPool | "" = ""
  private _onCloseRequested: (() => void) | null = null

  init(session: WbwSession, audio: WbwAudioController, cafe: WbwCafeBuilder, order: WbwOrderController, onClose: () => void): void {
    this.session = session
    this.audio = audio
    this.cafe = cafe
    this.order = order
    this._onCloseRequested = onClose
    this.board.onCardPick.add((p) => this.onPick(p))
    this.board.onNewSet.add(() => this.newSet())
    this.board.onClose.add(() => { if (this._onCloseRequested) this._onCloseRequested() })
    this.board.onChangePool.add(() => this.toggleChoosing())
    this.board.onPickPool.add((p) => this.choosePool(p as ReviewPool))
    this.board.onListen.add(() => this.listenSingle())
    this.createEvent("UpdateEvent").bind(() => this.tickFollow())
    this.board.onAction.add(() => { if (this.emptyAction) this.choosePool(this.emptyAction) })
  }

  setActive(on: boolean): void {
    this.active = on
    if (on) {
      this.place()
      // 1 Dec: a round left half-done is still there when Practice opens again (same words, same places)
      if (this.canResume()) {
        this.render()
        if (this.pairsMatched >= this.pairsTotal) this.completeSet() // left right after the last match
      } else this.newSet()
    } else {
      this.board.hide()
      this.board.choosingPool = false
      if (this.selected) {
        const [side, id] = this.selected.split(":")
        this.board.setSelected(side as "hu" | "en", id, false)
      }
      this.selected = ""
    }
  }

  /** True while a round was started, is not complete, and its words are all still saved. */
  get paused(): boolean { return !this.active && this.canResume() }

  private canResume(): boolean {
    if (this.pairsTotal === 0 || this.complete || this.leftIds.length === 0) return false
    if (this.starter) return this.session.savedCount === 0
    return this.leftIds.every((id) => this.session.isSaved(id))
  }

  /** Start a new round from the chosen pool (or show the one-word / empty state). */
  newSet(): void {
    this.pairsMatched = 0
    this.matchedIds = []
    this.mistakeIds = []
    this.selected = ""
    this.complete = false
    this.wrongAttempts = 0
    this.singleId = ""
    this.emptyAction = ""
    this.board.choosingPool = false
    this.board.poolNote = ""
    // only real saved words with a word entry (the demo's street and park samples are never saved records)
    const records = this.session.records().filter((r) => !!learnableWord(r.id))
    const pick = pickRound(records, this.pool, this.session.visit, this.session.now(), this.lastSet, this.pairsPerSet)
    this.starter = pick.reason === "empty"
    if (this.starter) {
      const fresh = STARTER.filter((id) => this.lastSet.indexOf(id) < 0 && !!learnableWord(id))
      pick.ids = shuffle(fresh.length >= this.pairsPerSet ? fresh : STARTER).slice(0, this.pairsPerSet)
      this.board.poolNote = STARTER_NOTE
    }
    // two words that read the same in this language ("le café" the drink and the place) never share a board
    pick.ids = pick.ids.filter((id, i, a) => a.findIndex((x) => learnableWord(x)!.hu === learnableWord(id)!.hu) === i)
    this.lastPick = pick
    this.roundPool = this.pool
    this.leftIds = []
    this.rightIds = []
    this.pairsTotal = 0
    if (pick.ids.length === 1) {
      this.singleId = pick.ids[0]
      this.session.encounter(this.singleId)
    } else if (pick.ids.length >= 2) {
      this.lastSet = pick.ids.slice()
      // stable positions for the whole round, shuffled so the pairs never line up
      this.leftIds = shuffle(pick.ids)
      this.rightIds = shuffle(pick.ids)
      for (let i = 0; i < 6 && this.rightIds.some((id, k) => id === this.leftIds[k]) && pick.ids.length > 1; i++) {
        this.rightIds.push(this.rightIds.shift()!)
      }
      this.pairsTotal = pick.ids.length
    }
    print(`WbwPracticeController: new round (${POOL_LABEL[this.pool]}): ${pick.ids.join(", ") || "none"} — this visit ${pick.visitCount}, earlier ${pick.earlierCount}${pick.reason ? `, ${pick.reason}` : ""}`)
    this.render()
  }

  /** Draw the current state (a round keeps its positions and matched pairs). */
  private render(): void {
    if (!this.active) return
    this.board.poolLabel = this.starter ? STARTER_LABEL : POOL_LABEL[this.roundPool]
    if (this.starter && !this.board.poolNote) this.board.poolNote = STARTER_NOTE
    this.board.poolId = this.pool
    const pick = this.lastPick
    if (this.pairsTotal >= 2) {
      if (this.complete) {
        this.board.showComplete(this.pairsTotal)
        return
      }
      const left: PracticeLeft[] = this.leftIds.map((id) => ({id: id, hu: learnableWord(id)!.hu}))
      const right: PracticeRight[] = this.rightIds.map((id) => ({id: id, en: learnableWord(id)!.en}))
      this.board.showSet(left, right)
      for (const id of this.matchedIds) this.board.markMatched(id)
      if (this.selected) {
        const [side, id] = this.selected.split(":")
        this.board.setSelected(side, id, true)
      }
      return
    }
    if (this.singleId) {
      const w = learnableWord(this.singleId)!
      this.board.showSingle(w.hu, w.en, "Save one more word to match pairs.")
      return
    }
    // nothing in this pool
    if (pick && pick.reason === "noEarlier") {
      this.emptyAction = pick.visitCount > 0 ? "visit" : ""
      this.board.showEmpty("No earlier saved words yet", "Words you save today are here next time.", this.emptyAction ? "Practise this visit's words" : "")
    } else if (pick && pick.reason === "noVisit") {
      this.emptyAction = pick.earlierCount > 0 ? "earlier" : ""
      this.board.showEmpty("No words saved this visit yet", "Point at anything, then Save.", this.emptyAction ? "Practise earlier words" : "")
    } else {
      this.emptyAction = ""
      this.board.showEmpty("No saved words yet", "Point at anything, then Save.", "")
    }
  }

  // ── the pool control ──
  private toggleChoosing(): void {
    this.audio.playSfx("UiClick")
    this.board.choosingPool = !this.board.choosingPool
    this.render()
  }

  /** The learner chose a pool. A round with matched pairs is not reshuffled: the choice applies next round. */
  choosePool(p: ReviewPool): void {
    if (p !== "mixed" && p !== "visit" && p !== "earlier") return
    this.audio.playSfx("UiClick")
    this.pool = p
    this.board.choosingPool = false
    const inProgress = this.pairsTotal >= 2 && !this.complete && this.pairsMatched > 0
    if (inProgress) {
      this.board.poolNote = p === this.roundPool ? "" : `Next round: ${POOL_LABEL[p]}`
      this.render()
      return
    }
    this.newSet()
  }

  private listenSingle(): void {
    const w = this.singleId ? learnableWord(this.singleId) : null
    if (w) this.audio.playVoice(w.audio)
  }

  /** Programmatic pick (same as pinching a card) — handy for tests. */
  pick(side: "hu" | "en", id: string): void {
    this.onPick({side: side, id: id})
  }

  private onPick(p: PracticePick): void {
    if (!this.active || this.complete || this.matchedIds.indexOf(p.id) >= 0) return
    // 5 Dec: a Hungarian card says its word when tapped; an English card just clicks. Every pair has one
    // Hungarian tap, so the word is heard once per pair and a match needs no sound of its own.
    const said = p.side === "hu" ? learnableWord(p.id) : null
    if (said) this.audio.playVoice(said.audio)
    else this.audio.playSfx("UiClick")
    if (!this.selected) {
      this.selected = `${p.side}:${p.id}`
      this.board.setSelected(p.side, p.id, true)
      this.board.setFeedback("", true)
      return
    }
    const [side, id] = this.selected.split(":")
    if (side === p.side) {
      // switch selection within the same column
      this.board.setSelected(side, id, false)
      this.selected = `${p.side}:${p.id}`
      this.board.setSelected(p.side, p.id, true)
      return
    }
    this.selected = ""
    if (id === p.id) {
      this.matchedIds.push(id)
      this.pairsMatched++
      this.board.markMatched(id)
      const w = learnableWord(id)!
      this.board.setFeedback(`${w.hu} = ${w.en}`, true)
      this.session.recordMatch(id, this.mistakeIds.indexOf(id) >= 0)
      // the word's own voice (from the Hungarian tap) is the confirmation: no success jingle (4 Dec)
      if (this.pairsMatched >= this.pairsTotal) {
        // after the word has been heard; never waits on the clip itself (sound off or a missing clip)
        const ev = this.createEvent("DelayedCallbackEvent") as DelayedCallbackEvent
        ev.bind(() => { if (this.pairsTotal > 0 && this.pairsMatched >= this.pairsTotal && this.active && !this.complete) this.completeSet() })
        ev.reset(Math.max(0.6, Math.min(2.5, this.audio.durationOf(w.audio))))
      }
    } else {
      this.wrongAttempts++
      this.board.setSelected(side, id, false)
      this.board.setSelected(p.side, p.id, false)
      // calm: a short line, no punishing sound; both words come back sooner
      this.board.setFeedback("Try again", false)
      for (const w of [id, p.id]) {
        if (this.mistakeIds.indexOf(w) < 0) this.mistakeIds.push(w)
        this.session.recordMistake(w)
      }
    }
  }

  private completeSet(): void {
    this.complete = true
    this.board.showComplete(this.pairsTotal)
  }

  /** Words on the board that are not matched yet: pointing at such a thing in the room would give the answer away. */
  isAsking(wordId: string): boolean {
    return this.active && this.pairsTotal > 0 && !this.complete && this.leftIds.indexOf(wordId) >= 0 && this.matchedIds.indexOf(wordId) < 0
  }

  /** The words or their language changed: what is on the board is no longer right. */
  refreshWords(): void {
    this.pairsTotal = 0
    this.lastSet = []
    if (this.active) this.newSet()
  }

  private stillFrom: vec3 = vec3.zero()
  private stillSince = 0
  /** Walked off with the board open: it comes along once the learner stands still. */
  private tickFollow(): void {
    if (!this.active || !this.board.isVisible) return
    const cam = camPos(), now = getTime()
    if (cam.distance(this.stillFrom) > 15) {
      this.stillFrom = cam
      this.stillSince = now
      return
    }
    if (now - this.stillSince < FOLLOW_STILL_SEC) return
    if (horizDist(cam, this.board.getSceneObject().getTransform().getWorldPosition()) > FOLLOW_CM) this.place()
  }

  private place(): void {
    const cam = camPos()
    let table = this.order ? this.order.chosenTable : 0
    let best = 1e9
    if (!table) {
      for (const t of TABLES) {
        if (!t.empty) continue
        const pos = this.cafe.getTablePosition(t.num)
        if (pos && horizDist(pos, cam) < best) { best = horizDist(pos, cam); table = t.num }
      }
    }
    const tp = table ? this.cafe.getTablePosition(table) : null
    // only over a table the user is facing: a board behind them looks like nothing opened
    const toTable = tp ? flat(tp.sub(cam)) : null
    const facing = !!toTable && (Math.acos(Math.max(-1, Math.min(1, toTable.dot(camLookFlat())))) * 180) / Math.PI <= this.tableInViewDeg
    const seen = !!tp && (!this.cafe.sight || !this.cafe.sight.segmentBlocked(cam, tp.add(new vec3(0, 76 + this.boardAboveTableCm, 0))))
    if (tp && facing && seen && horizDist(tp, cam) < this.nearTableCm) {
      // upright just above the table, shifted along the user's line so it sits boardDistanceCm away:
      // toward a user standing back from the table, or past the centre (at most 15 cm, still over the
      // top) when they sit close — seated at a small table they are only ~57 cm from its centre
      const toUser = flat(cam.sub(tp))
      const shift = Math.max(-15, Math.min(25, horizDist(tp, cam) - this.boardDistanceCm))
      const pos = tp.add(new vec3(0, 76 + this.boardAboveTableCm, 0)).add(toUser.uniformScale(shift))
      placeFacingUser(this.board.getSceneObject(), pos)
      this.placedAt = "table"
      this.boardTable = table
    } else {
      // a little above the gaze, clear of the low HUD; follows the gaze down to 45° (27 Nov: opened while
      // looking down at the counter, a 30° limit put the board above the gaze with its title at the top edge)
      placeFacingUser(this.board.getSceneObject(), inView(this.boardDistanceCm, 0, 0, 45)) // centred on the gaze: the whole board fits the view
      this.placedAt = "front"
      this.boardTable = 0
    }
  }
}
