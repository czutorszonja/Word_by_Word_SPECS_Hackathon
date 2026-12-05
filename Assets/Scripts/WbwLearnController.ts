// WbwLearnController.ts — "point to reveal" (always on) and the Learn mode markers.
// 3 Dec (learner: "it should work regardless… I can just walk around and point at anything, in any order"):
//       pointing, the label, the word card, Listen and Save work everywhere and in every mode, also before any mode
//       is picked. Learn and Use it live only add the discovery markers. What cannot be seen from here (behind a
//       wall, street things from indoors) answers nothing: WbwSightLines is asked for every label, card and marker.
// Owns: the 3–4 discovery markers ("Brackets", attached to the nearest learnable objects in view)
//       and the live highlight on the same objects; the ONE hover arbiter (WbwHoverArbiter, ticked
//       in LateUpdate) and what the hover label shows per mode; select (the object or its label)
//       → the steady word card, which plays the word once (selecting it again replays, the card
//       does not move); Listen again; Save (→ WbwSession; the card stays open); the card's
//       "How do I ask?" (→ onUseLive); closing the card on its close button, another select,
//       walk-away or a mode change.
// Expects: init(session, audio, hud, learnables, sight) from WbwMain; @input wordCard; nameLabel wired in
//          the scene or assigned by WbwMain before init() (without it there are no hover labels).
// Must NOT: own the saved-word list (WbwSession does), touch order or phrase state, play any sound
//           for pointing (hover, label and pointer dot are silent), build UI or hold colours itself
//           (marker tints are asked from WbwNameLabelUI.markerTint() at use time).
// Stable names: Brackets (child of each Learnable_<id>; hidden while that object's label shows).
import Event, {PublicApi} from "SpectaclesInteractionKit.lspkg/Utils/Event"
import {WbwWordCardUI} from "./WbwWordCardUI"
import {markerTint, WbwNameLabelUI} from "./WbwNameLabelUI"
import {WbwSightLines} from "./WbwSightLines"
import {WbwHoverArbiter, extendPointerReach} from "./WbwPointing"
import {canAsk} from "./WbwAskModel"
import {WbwAudioController} from "./WbwAudioController"
import {WbwHudUI} from "./WbwHudUI"
import {Learnable} from "./WbwCafeBuilder"
import {WbwSession} from "./WbwSession"
import {WORDS, earlierWordById, getWordLanguage, learnableWord, wordIdOf} from "./WbwVocab"
import {SILENT_WORDS} from "./WbwPlaceWords"
import {box, group, tint} from "./WbwGeo"
import {angleToDeg, camLook, camPos, flat, horizDist, placeFacingUser} from "./WbwSpatial"

/** Things much wider than they look: a tree's crown, the ground, a house front. */
const LOOSE = ["fa", "utca", "jarda", "fu", "osveny", "haz", "zebra"]

/** On the line between street and room: these answer from both sides. Everything else answers only on its own side. */
const THRESHOLD = ["ajto", "ablak", "nyitva", "zarva", "labtorlo", "kavezo"]

/** How far the hand / mouse ray reaches (cm): the street and park outside stand up to ~15 m away (SIK stops at 5 m). */
const POINTER_REACH_CM = 2500

/** How a learnable's Brackets are painted: Learn discovery marker · the open card's word · live highlight. */
type MarkerLook = "learn" | "focus" | "live"

interface Tracked {
  l: Learnable
  bracket: SceneObject | null // built when it is first needed
  look: MarkerLook // the look painted last, so the tint is only set again when it changes
}

@component
export class WbwLearnController extends BaseScriptComponent {
  @ui.label("WbwLearnController – point to reveal, discovery markers, word card, save")
  @ui.separator
  @ui.group_start("References")
  @input
  @hint("Word card UI module")
  wordCard!: WbwWordCardUI
  @input @allowUndefined @hint("Hover label UI module (WbwMain creates and assigns one when this is empty)") nameLabel: WbwNameLabelUI | undefined
  @ui.group_end
  @ui.group_start("Settings")
  @input
  @hint("How many learnable objects are bracketed at once (brief: 3–4)")
  @widget(new SliderWidget(1, 6, 1))
  maxBrackets: number = 4

  @input
  @hint("Half-angle (deg) of the 'in view' cone used to pick bracketed objects")
  @widget(new SliderWidget(15, 60, 1))
  viewConeDeg: number = 38

  @input
  @hint("Only objects closer than this are bracketed (cm)")
  @widget(new SliderWidget(100, 600, 10))
  maxDistanceCm: number = 300

  @input
  @hint("The word card hides when the user walks this far away (cm) — brief: ~1.5 m")
  @widget(new SliderWidget(50, 300, 10))
  walkAwayCm: number = 150

  @input
  @hint("Distance from the user at which the word card opens (cm) — brief: 60–80 cm")
  @widget(new SliderWidget(50, 90, 1))
  cardDistanceCm: number = 68

  @input
  @hint("Half width of the Specs view (deg) — the word card is kept fully inside it")
  @widget(new SliderWidget(10, 30, 0.5))
  viewHalfWidthDeg: number = 16

  @input
  @hint("Half height of the Specs view (deg)")
  @widget(new SliderWidget(10, 30, 0.5))
  viewHalfTallDeg: number = 18

  @input
  @hint("The word card stays above this angle below the gaze (deg) so it never covers the HUD strip")
  @widget(new SliderWidget(5, 19, 0.5))
  hudClearDeg: number = 11.5

  @input
  @hint("A new object must be pointed at this long before the hover label switches to it (s)")
  @widget(new SliderWidget(0, 0.5, 0.01))
  switchDwellSec: number = 0.12

  @input
  @hint("The hover label stays this long after nothing is pointed at (s)")
  @widget(new SliderWidget(0, 1.5, 0.05))
  exitGraceSec: number = 0.5
  @ui.group_end

  // ── readable state for tests ──
  /** True while the discovery markers are on (Learn, Use it live). Pointing itself is always on. */
  active: boolean = false
  /** Objects that must not answer right now, by key and word (a word being practised, the person being talked to). */
  quietSource: ((key: string, wordId: string) => boolean) | null = null
  /** Is this world point behind an open panel (menu, board, list…)? Such things do not answer either. */
  coverSource: ((p: vec3) => boolean) | null = null
  /** Word id on the open card ("" if none). */
  activeCardWordId: string = ""
  /** Object the open card belongs to ("" if none): its key, so a second chair still shows its own label. */
  activeCardKey: string = ""
  /** Hungarian word on the open card ("" if none). */
  activeCardWord: string = ""
  /** Ids of the 3–4 objects chosen for a discovery marker (the labelled one included; its own Brackets hide). */
  bracketedIds: string[] = []
  /** Ids of every learnable object in the café. */
  learnableIds: string[] = []
  /** Ids highlighted outside Learn mode (ingredients named by the offered phrases or the phrase helper). */
  highlightIds: string[] = []
  /** "learn" while a hover label is up, else "". */
  labelMode: string = ""
  /** "learn" once init() has run: pointing answers in every mode and before any is picked. */
  pointMode: string = "off"
  /** The word the hover label shows, as drawn ("" = none). */
  get labelText(): string { return this.nameLabel ? this.nameLabel.labelHu : "" }
  /** Pronunciation plays for the card that is open (1 right after it opens). */
  cardPlayCount: number = 0
  /** Raw: the learnable pointed at right now ("" = none). */
  get hoveredId(): string { return this.hover ? this.hover.hoveredId : "" }
  /** Debounced: the learnable the hover label shows ("" = hidden). */
  get labelForId(): string { return this.hover ? this.hover.labelForId : "" }
  /** True while a SIK ray visual is drawing (never in the Preview; SIK's hand ray on device). */
  get pointerRayVisible(): boolean { return this.hover ? this.hover.pointerRayVisible : false }
  /** True while the pointer dot is drawn on the pointed-at object (Preview mouse / LEAF pointer only). */
  get pointerDotVisible(): boolean { return !!this.nameLabel && this.nameLabel.pointerDotVisible }
  /** Word id on the open card ("" if none); same as activeCardWordId. */
  get cardWordId(): string { return this.activeCardWordId }

  private _onUseLive = new Event<string>()
  private _onCardClosed = new Event<void>()
  /** The word card was closed or replaced by nothing. */
  get onCardClosed(): PublicApi<void> { return this._onCardClosed.publicApi() }
  get cardOpen(): boolean { return this.wordCard ? this.wordCard.isVisible : false }
  /** "Use it live" on the word card was pressed; the argument is the card's word id. */
  get onUseLive(): PublicApi<string> { return this._onUseLive.publicApi() }

  private session!: WbwSession
  private audio!: WbwAudioController
  // kept for the unchanged init() signature (the card no longer flies to the Saved counter)
  private hud!: WbwHudUI
  private tracked: Tracked[] = []
  private hover: WbwHoverArbiter | null = null
  private sight: WbwSightLines | null = null
  private openedAt: vec3 = vec3.zero()
  private nextScan = 0

  init(session: WbwSession, audio: WbwAudioController, hud: WbwHudUI, learnables: Learnable[], sight: WbwSightLines): void {
    this.sight = sight
    this.session = session
    this.audio = audio
    this.hud = hud
    for (const l of learnables) {
      if (!learnableWord(l.id)) continue
      this.tracked.push({l: l, bracket: null, look: "learn"})
      this.learnableIds.push(l.id)
    }
    const reached = extendPointerReach(POINTER_REACH_CM)
    // The ONE hover arbiter: it holds the only hover / trigger subscriptions on the learnables.
    const hover = new WbwHoverArbiter(
      this.tracked.map((t) => ({
        id: t.l.id, interactable: t.l.interactable, size: t.l.size, seeThrough: t.l.seeThrough,
        loose: LOOSE.indexOf(t.l.wordId) >= 0, background: t.l.outsideOnly,
      })),
      {switchDwellSec: this.switchDwellSec, exitGraceSec: this.exitGraceSec},
    )
    this.hover = hover
    hover.setHoldSource(() => !!this.nameLabel && this.nameLabel.hovered) // the pointer on the label keeps it up
    hover.setSuppressSource(() => (this.wordCard.isVisible ? this.activeCardKey : "")) // the card already names it
    hover.setSightSource((id, hit) => this.seen(id, hit))
    hover.setLabelFilter((id) => !this.quiet(id))
    hover.onLabelChanged.add((c) => {
      if (c.id) this.showLabel(c.id, c.hit)
      else this.hideLabel()
    })
    hover.onSelected.add((s) => {
      const t = this.trackedById(s.id)
      if (t) this.select(t, s.hit)
    })
    this.pointMode = "learn"
    hover.setLabelsEnabled(this.pointMode !== "off" && !!this.nameLabel)
    this.wordCard.onPlay.add(() => this.playWord())
    this.wordCard.onSave.add(() => this.saveCurrent())
    this.wordCard.onClose.add(() => this.closeCard())
    this.wordCard.onUseLive.add(() => this.useLiveFromCard())
    if (this.nameLabel) {
      this.nameLabel.setObstacles(learnables.filter((l) => l.obstacle))
      this.nameLabel.shellDistance = (from, dir) => sight.distanceToShell(from, dir)
      this.nameLabel.onSelect.add((s) => { // selecting the label is selecting the object
        const t = this.trackedById(s.id)
        if (t) this.select(t, this.seen(s.id, null))
      })
    }
    this.createEvent("UpdateEvent").bind(() => this.tick())
    this.createEvent("LateUpdateEvent").bind(() => this.lateTick())
    this.createEvent("OnDestroyEvent").bind(() => {
      if (this.hover) this.hover.dispose()
    })
    print(`WbwLearn: tracking ${this.tracked.length} things with a word (${WORDS.length} ordering words in vocab); pointer reach ${POINTER_REACH_CM / 100} m on ${reached} interactors`)
  }

  setActive(on: boolean): void {
    this.active = on
    if (!on) {
      this.closeCard()
      this.bracketedIds = []
    } else {
      this.highlightIds = []
      this.nextScan = 0
    }
    this.applyBrackets()
  }

  /** Can this object be seen from where the learner stands? The visible point, or null (behind a wall or a panel). */
  private seen(key: string, hit: vec3 | null): vec3 | null {
    const t = this.trackedById(key)
    if (!t) return null
    const cam = camPos(), sight = this.sight
    if (!sight) return hit ?? t.l.so.getTransform().getWorldPosition()
    // street and room are two places: nothing of the one is named from the other
    if (t.l.outside === sight.isInside(cam) && THRESHOLD.indexOf(t.l.wordId) < 0) return null
    // the two faces of the sign on the door: each from its own side only
    if (t.l.wordId === "nyitva" || t.l.wordId === "zarva") {
      const x = t.l.so.getTransform().getInvertedWorldTransform().multiplyPoint(cam).x
      if ((t.l.wordId === "nyitva") !== (x < 0)) return null
    }
    const p = sight.visiblePoint(cam, t.l.so, t.l.size, hit)
    return p && !(this.coverSource && this.coverSource(p)) ? p : null
  }

  private quiet(key: string): boolean {
    // the café's guests stop the pointer but never answer (no label, no card): nobody is labelled (4 Dec)
    if (SILENT_WORDS.indexOf(wordIdOf(key)) >= 0) return true
    return !!this.quietSource && this.quietSource(key, wordIdOf(key))
  }

  /** Would pointing at this object show its word from here, now? (tests) */
  canAnswer(key: string): boolean {
    return !this.quiet(key) && this.seen(key, null) !== null
  }

  /** The language changed: a label that is up is re-shown in it, an open card closes. */
  refreshWords(): void {
    this.closeCard()
    if (this.hover) this.hover.refresh()
  }

  /** Seconds the pointer has rested on the object it points at now (0 = on nothing). */
  get hoverRestSec(): number {
    return this.hover && this.hover.hoveredId !== "" ? getTime() - this.hover.hoveredSince : 0
  }

  /** Soft highlight on these objects while the markers are off. */
  setHighlight(ids: string[]): void {
    this.highlightIds = ids.filter((id) => this.learnableIds.indexOf(id) >= 0)
    this.applyBrackets()
  }

  /** Programmatic select (same as pinching the object) — handy for tests. */
  selectById(id: string): boolean {
    const t = this.trackedById(id)
    if (!t) return false
    this.select(t, this.seen(id, null))
    return true
  }

  /** Test hook: act as a pointer resting on this learnable until clearPoint(). Silent, like any pointing. */
  pointAtById(id: string): boolean {
    return this.hover ? this.hover.pointAt(id) : false
  }

  /** Test hook: the pointer of pointAtById() leaves. */
  clearPoint(): void {
    if (this.hover) this.hover.clearPoint()
  }

  // ── pointing: the hover label (silent — nothing on this path may call this.audio) ──
  private showLabel(id: string, hit: vec3 | null): void {
    const t = this.trackedById(id), w = learnableWord(id)
    if (!t || !w) return
    if (this.nameLabel) {
      this.nameLabel.show({id: id, hu: w.hu, en: w.en, so: t.l.so, size: t.l.size, hit: hit}, {mode: "learn", card: this.cardObstacle()})
    }
    this.labelMode = this.pointMode
    this.applyBrackets()
  }

  private hideLabel(): void {
    if (this.nameLabel) this.nameLabel.hide()
    this.labelMode = ""
    this.applyBrackets()
  }

  /** The open word card as a box the label keeps clear of (null while no card is open). */
  private cardObstacle(): {pos: vec3; size: vec2} | null {
    if (!this.wordCard.isVisible) return null
    return {pos: this.wordCard.getSceneObject().getTransform().getWorldPosition(), size: this.wordCard.cardSize}
  }

  private lateTick(): void {
    const hover = this.hover
    if (!hover) return
    hover.update() // SIK dispatched this frame's hover in its own update; show / switch / hide the label now
    if (!this.nameLabel) return
    this.nameLabel.setPointerDot(hover.pointerDotVisible ? hover.pointerDotPos : null, this.pointMode)
    if (hover.labelForId !== "" && hover.labelForId === hover.hoveredId) this.nameLabel.setHit(hover.hoveredHit)
  }

  private trackedById(id: string): Tracked | null {
    for (const t of this.tracked) if (t.l.id === id) return t
    return null
  }

  // ── selection & card ──
  private select(t: Tracked, hit: vec3 | null, silent: boolean = false): void {
    const w = learnableWord(t.l.id)
    if (!w || this.quiet(t.l.id)) return
    if (!silent) this.audio.playSfx("UiClick")
    // Selecting the object whose card is open replays the word; the card is not rebuilt or moved.
    if (this.wordCard.isVisible && this.activeCardKey === t.l.id) {
      this.speak(w.audio, "word")
      return
    }
    // "How do I ask?" only for things you can ask for (coffee, pastries, sandwich fillings, the table…): the phrase is
    // in the language the person here speaks, so someone learning another one gets it only while ordering
    const ask = (getWordLanguage() === "hu" || this.session.mode === "live") && !earlierWordById(w.id) && canAsk(w.id)
    this.wordCard.show({id: w.id, hu: w.hu, en: w.en, saved: this.session.isSaved(w.id), live: ask})
    // a saved word met again: its history notes the encounter (3 Dec); nothing is reset
    this.session.encounter(w.id)
    this.activeCardWordId = w.id
    this.activeCardKey = t.l.id
    this.activeCardWord = w.hu
    this.cardPlayCount = 0
    // The card opens once and then stays put (no head-follow). It sits just ABOVE the object so the
    // object stays visible, horizontally toward the object but kept fully inside the narrow view.
    const cam = camPos()
    // a big thing (a street, a sofa, a wall of shelves): the card goes by the spot that was pointed at
    const big = Math.max(t.l.size.x, t.l.size.y, t.l.size.z) > 120
    const objT = big && hit ? hit : t.l.so.getTransform().getWorldPosition()
    const halfObj = big && hit ? 6 : t.l.size.y / 2
    const look = camLook()
    const size = this.wordCard.cardSize
    const D = this.cardDistanceCm
    const halfWDeg = (Math.atan2(size.x / 2, D) * 180) / Math.PI
    const halfHDeg = (Math.atan2(size.y / 2, D) * 180) / Math.PI
    const maxYaw = Math.max(0, this.viewHalfWidthDeg - halfWDeg - 1)
    const maxPitch = Math.max(0, this.viewHalfTallDeg - halfHDeg - 1)
    const lookYaw = Math.atan2(look.x, -look.z), lookPitch = Math.asin(Math.max(-1, Math.min(1, look.y)))
    const to = objT.sub(cam).normalize()
    let yaw = Math.atan2(to.x, -to.z) - lookYaw
    while (yaw > Math.PI) yaw -= 2 * Math.PI
    while (yaw < -Math.PI) yaw += 2 * Math.PI
    // object's top edge, then the card's half height above it
    const objTopPitch = Math.asin(Math.max(-1, Math.min(1, objT.add(new vec3(0, halfObj + 1.5, 0)).sub(cam).normalize().y)))
    let pitch = objTopPitch + ((halfHDeg + 1) * Math.PI) / 180 - lookPitch
    const clampRad = (v: number, m: number) => Math.max(-(m * Math.PI) / 180, Math.min((m * Math.PI) / 180, v))
    yaw = clampRad(yaw, maxYaw)
    pitch = clampRad(pitch, maxPitch)
    // keep the card's bottom edge above the low HUD strip so the two never overlap
    const minPitch = ((-this.hudClearDeg + halfHDeg + 1) * Math.PI) / 180
    if (pitch < minPitch) pitch = minPitch
    const fy = lookYaw + yaw, fp = lookPitch + pitch
    const dir = new vec3(Math.sin(fy) * Math.cos(fp), Math.sin(fp), -Math.cos(fy) * Math.cos(fp))
    const pos = cam.add(dir.uniformScale(D))
    placeFacingUser(this.wordCard.getSceneObject(), pos)
    this.openedAt = cam
    if (!silent) this.speak(w.audio, "word") // back from How do I ask?: the card returns without saying it again
    this.applyBrackets()
    // a label that is up for ANOTHER word keeps clear of the new card (this word's own label is
    // hidden by the arbiter's suppress source in this frame's LateUpdate)
    if (this.nameLabel && this.labelForId !== "" && this.labelForId !== t.l.id) this.nameLabel.refresh({card: this.cardObstacle()})
  }

  /** "Listen again" on the card. */
  private playWord(): void {
    const w = learnableWord(this.activeCardWordId)
    if (w) this.speak(w.audio, "word")
  }

  /** Play a clip and show "Playing pronunciation" on the card until it ends. */
  private speak(key: string, kind: string): void {
    const shownId = this.activeCardWordId
    if (kind === "word") this.cardPlayCount++
    this.wordCard.setPlaying(kind)
    this.audio.playVoice(key, () => {
      if (this.wordCard.currentWordId === shownId && this.wordCard.playing === kind) this.wordCard.setPlaying("")
    })
  }

  /** Save keeps the card open ("Saved" on its control). It never orders and never fills the phrase. */
  private saveCurrent(): void {
    const id = this.activeCardWordId
    if (!id) return
    this.session.save(id)
    this.audio.playSfx("UiClick")
    this.wordCard.setSaved()
  }

  /** The thing whose card "How do I ask?" was pressed on ("" = none): the phrase's back arrow returns to it. */
  askedFromKey: string = ""
  /** Its word id (the phrase shows the back arrow only for a phrase asked for this word). */
  askedFromWordId: string = ""
  /** True if the card How do I ask? came from can be opened again (the thing is still there to answer). */
  get canReopenAsked(): boolean {
    const t = this.askedFromKey ? this.trackedById(this.askedFromKey) : null
    return !!t && !this.quiet(t.l.id)
  }
  /** The phrase's back arrow (5 Dec): the word card it was asked from opens again, quietly, with Save and
   *  Listen as before. */
  reopenAskedCard(): boolean {
    const t = this.askedFromKey ? this.trackedById(this.askedFromKey) : null
    if (!t || this.quiet(t.l.id)) return false
    this.select(t, null, true)
    return this.wordCard.isVisible
  }

  /** Close the word card (its X, walking away, a mode change, a list or menu taking its place). */
  closeCard(): void {
    const wasOpen = this.wordCard.isVisible
    if (wasOpen) this.wordCard.hide()
    this.activeCardWordId = ""
    this.activeCardKey = ""
    this.activeCardWord = ""
    this.applyBrackets()
    if (wasOpen && this.nameLabel) this.nameLabel.refresh({card: null})
    if (wasOpen) this._onCardClosed.invoke()
  }

  /** "How do I ask?" on the card: close it and hand the word to WbwMain (the help shows how to ask for it). */
  private useLiveFromCard(): void {
    const id = this.activeCardWordId
    this.askedFromKey = this.activeCardKey
    this.askedFromWordId = id
    this.closeCard()
    this._onUseLive.invoke(id)
  }

  // ── brackets ──
  private makeBracket(l: Learnable): SceneObject {
    const root = group(l.so, "Brackets")
    const w = l.size.x / 2 + 1.5, h = l.size.y / 2 + 1.5
    const arm = Math.max(2.5, Math.min(w, h) * 0.45), th = 0.45
    const c = markerTint("learn")
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      box(root, `H_${sx}_${sy}`, new vec3(sx * (w - arm / 2), sy * h, 0), new vec3(arm, th, th), c, {unlit: true})
      box(root, `V_${sx}_${sy}`, new vec3(sx * w, sy * (h - arm / 2), 0), new vec3(th, arm, th), c, {unlit: true})
    }
    root.enabled = false
    return root
  }

  /**
   * The only writer of Brackets.enabled, tint and scale; call it after anything it reads has changed.
   * A learnable's Brackets show when its id is in the current set (Learn: the discovery markers in
   * bracketedIds; otherwise the live highlight in highlightIds) and it is NOT the object the hover label
   * names: that one carries the label's own bracket, so an object never shows two.
   * Look: Learn markers in the Learn tint, the open card's word in the focus colour and slightly larger,
   * the live highlight in the Use it live tint. The tint is asked from the UI module when the look
   * changes (at use time, never kept in a field).
   */
  private applyBrackets(): void {
    const set = this.active ? this.bracketedIds : this.highlightIds
    const labelled = this.labelForId
    const cardId = this.active && this.wordCard.isVisible ? this.activeCardKey : ""
    let turnedOn = false
    for (const t of this.tracked) {
      const id = t.l.id
      const look: MarkerLook = !this.active ? "live" : id === cardId ? "focus" : "learn"
      const on = set.indexOf(id) >= 0 && id !== labelled
      if (!t.bracket) {
        if (!on) continue
        t.bracket = this.makeBracket(t.l)
      }
      if (look !== t.look) {
        t.look = look
        tint(t.bracket, markerTint(look), true)
        const s = look === "focus" ? 1.08 : 1
        t.bracket.getTransform().setLocalScale(new vec3(s, s, s))
      }
      if (on && !t.bracket.enabled) turnedOn = true
      t.bracket.enabled = on
    }
    // a marker that was hidden missed the per-frame facing: put it right before it is drawn
    if (turnedOn) this.faceBrackets(camPos())
  }

  private tick(): void {
    const cam = camPos()
    if (this.active || this.highlightIds.length > 0) this.faceBrackets(cam)
    // walk-away hides the card
    if (this.wordCard.isVisible && this.activeCardWordId && horizDist(cam, this.openedAt) > this.walkAwayCm) this.closeCard()
    if (this.active) this.scan(cam)
  }

  private faceBrackets(cam: vec3): void {
    // brackets face the user and stay attached (children of the object)
    for (const t of this.tracked) {
      if (!t.bracket || !t.bracket.enabled) continue
      const bt = t.bracket.getTransform()
      const p = bt.getWorldPosition()
      const d = flat(cam.sub(p))
      bt.setWorldRotation(quat.fromEulerAngles(0, Math.atan2(d.x, d.z), 0))
      bt.setWorldPosition(t.l.so.getTransform().getWorldPosition().add(d.uniformScale(t.l.size.z / 2 + 0.5)))
    }
  }

  private scan(cam: vec3): void {
    // rescan the nearest objects in view a few times per second
    const now = getTime()
    if (now < this.nextScan) return
    this.nextScan = now + 0.2
    const look = flat(camLook())
    const cands: {t: Tracked; d: number}[] = []
    const inside = !!this.sight && this.sight.isInside(cam)
    for (const t of this.tracked) {
      if (!t.l.marker || (this.sight && t.l.outside === inside)) continue // markers only on this side of the wall
      const p = t.l.so.getTransform().getWorldPosition()
      const to = p.sub(cam)
      const dist = to.length
      if (dist > this.maxDistanceCm) continue
      // horizontal angle against the view direction + a loose vertical limit, so objects
      // on a counter below eye level count as "in view" when the user faces them
      const yaw = (Math.acos(Math.max(-1, Math.min(1, flat(to).dot(look)))) * 180) / Math.PI
      const pitch = (Math.atan2(-to.y, Math.sqrt(to.x * to.x + to.z * to.z)) * 180) / Math.PI
      if (yaw > this.viewConeDeg || pitch > 65 || angleToDeg(p) > 80) continue
      if (this.quiet(t.l.id) || this.seen(t.l.id, null) === null) continue
      cands.push({t: t, d: dist})
    }
    cands.sort((a, b) => a.d - b.d)
    this.bracketedIds = cands.slice(0, this.maxBrackets).map((c) => c.t.l.id)
    // only the chosen 3–4 show; pointing no longer adds a marker (the hover label draws its own bracket)
    this.applyBrackets()
  }
}
