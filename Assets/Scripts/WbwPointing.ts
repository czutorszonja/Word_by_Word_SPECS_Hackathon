// WbwPointing.ts — "point to reveal": the ONE silent hover arbiter + SIK ray-visual helpers (non-UI).
// Owns (WbwHoverArbiter, a plain class, NOT a @component — WbwLearnController creates and ticks it):
//   - the ONLY hover/trigger subscriptions on the Learnable_<id> Interactables (Specs hand ray, Preview
//     mouse hover without a click, LEAF interactors: all arrive as Interactable.onInteractorHoverEnter/Exit),
//   - per-interactor hover tracking: hoveredId follows the interactor that most recently ENTERED a learnable,
//     so a stale Preview mouse or the other hand is never a fallback,
//   - the anti-flicker label choice (labelForId), evaluated when the owner calls update() from its LateUpdate,
//   - Target-phase select forwarding (onSelected),
//   - 3 Dec: what the pointer really means: SIK's ray passes through walls (they have no Interactable), so every
//     frame the hit is asked about its line of sight (setSightSource) and a thing that cannot be seen is nothing;
//     a pane of glass or a tree's wide box gives way to what is seen through it. Presses go through the same check,
//   - the Preview-only mouse-ray cleanup (only SIK's mouse ray VISUAL is switched off: hover, click and the
//     Mouse interactor itself keep working) and the measured pointerRayVisible signal,
//   - WHERE the small Preview / LEAF pointer dot goes (pointerDotVisible, pointerDotPos): the hit point on the
//     pointed-at learnable. This class only decides and locates it; WbwNameLabelUI.setPointerDot() draws the
//     PointerDot object. Never on device and never for a hand: SIK draws its own cursor and ray there.
// No label placement here: WbwNameLabelUI places itself from the object's world box and re-places on head
//   moves. No custom ray either: there is no PointerRay object anywhere in the Lens.
// Must NOT: play audio or SFX (pointing is silent: there is no audio import here on purpose), import
//   WbwSharedUI, create UI or any SceneObject, open cards, change the phrase, or move anything.
//
// ONE ARBITER ONLY. WbwLearnController creates exactly one WbwHoverArbiter in init() and keeps NO
// onHoverEnter / onHoverExit / onTriggerEnd subscription of its own on learnables. Never add a second
// LateUpdate arbiter, and never let a second code path call nameLabel.show() / hide().
//
// Owner wiring: WbwLearnController.init(), which WbwMain calls in OnStart after cafe.build(), where SIK
// subscriptions belong. Its LateUpdate calls hover.update(); its OnDestroy calls hover.dispose().
// One bracket: the hover bracket is WbwNameLabelUI's NameLabelBracket. While a label shows for an object
//   (id === labelForId) WbwLearnController, the only writer of Brackets.enabled, keeps that object's own
//   "Brackets" set hidden and restores it when the label leaves. This class never touches a bracket.
//
// APIs used (all verified in the sources):
//   SIK Interactable.onInteractorHoverEnter / onInteractorHoverExit / onTriggerEnd — Interactable.ts:92/:107/:127
//     (per-interactor, fired for every interactor even when another already hovers — InteractableEventHandler.ts:92-117)
//   Interactable.targetingVisual + enum TargetingVisual {None, Cursor, Ray} — Interactable.ts:16-20, :281
//   InteractorEvent.propagationPhase / .interactor — InteractorEvent.ts:35-66; Target phase — EventDispatcher.ts:94-106
//   Interactor.currentInteractable / .inputType — Interactor.ts:8-18, :66 (LEAF keeps it in sync:
//     Leaf BaseLeafInteractor.ts:395)
//   Interactor.targetHitInfo (InteractableHitInfo.hit: RayCastHit, world .position) / .targetHitPosition —
//     Interactor.ts:105/:107, TargetProvider.ts:7-24, StudioLib.d.ts RayCastHit.position. A LEAF interactor
//     has no ray cast: its targetHitInfo is null and its targetHitPosition is the target's own world
//     position (Leaf BaseLeafInteractor.ts:437-466), i.e. the centre of the learnable, not its surface.
//   InteractorRayVisual._interactor / .cursor (public), OnDisableEvent hides the ray — InteractorRayVisual.ts:23,
//     :29, :55-58; RAY_VISIBILITY_THRESHOLD — :12; InteractorCursor.rayAlpha getter — InteractorCursor.ts:149
//   CursorController adds one InteractorRayVisual per interactor in its onStart — CursorController.ts:29-42
//   Lens: getTime() (StudioLib.d.ts:9), isNull (:60), SceneObject.getComponents (:12870),
//         ScriptScene.getRootObjectsCount/getRootObject (:13068/:13072), DeviceInfoSystem.isEditor() (:13607).
import {Interactable, TargetingVisual} from "SpectaclesInteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
import {Interactor, InteractorInputType} from "SpectaclesInteractionKit.lspkg/Core/Interactor/Interactor"
import {InteractorEvent} from "SpectaclesInteractionKit.lspkg/Core/Interactor/InteractorEvent"
import {
  InteractorRayVisual,
  RAY_VISIBILITY_THRESHOLD,
} from "SpectaclesInteractionKit.lspkg/Components/Interaction/InteractorRayVisual/InteractorRayVisual"
import Event, {PublicApi} from "SpectaclesInteractionKit.lspkg/Utils/Event"
import {entryPoint} from "./WbwSightLines"
import {InteractionManager} from "SpectaclesInteractionKit.lspkg/Core/InteractionManager/InteractionManager"

/** Anything with a stable id and a SIK Interactable — WbwCafeBuilder's `Learnable` fits as is. */
export interface PointerTarget {
  id: string
  interactable: Interactable
  /** Hit box (cm, the object's own axes). */
  size?: vec3
  /** Glass: a thing behind it on the same ray answers instead. */
  seeThrough?: boolean
  /** Its box is much wider than the thing (a tree's crown, the ground): a smaller thing on the same ray answers instead. */
  loose?: boolean
  /** Never answers through glass or a loose box (ground, house fronts). */
  background?: boolean
}

export interface HoverArbiterOptions {
  /** Seconds a NEW object must stay pointed at before the label switches to it (mouse / LEAF). */
  switchDwellSec: number
  /** Same, for the Specs hand ray (it jitters more than the mouse). */
  handSwitchDwellSec: number
  /** Seconds the label stays after nothing is pointed at (bridges gaps between pans, time to reach the label). */
  exitGraceSec: number
  /** After a deliberate hide (select, card opened, clearFocus) the next first label waits this long. */
  reacquireSec: number
  /** Learnables show no SIK cursor/ray in the Preview (bracket + label + dot are the feedback) and SIK's hand ray on Specs. */
  quietLearnableCursor: boolean
  /** Preview only: switch off SIK's mouse ray band (the Mouse InteractorRayVisual). Hover and click keep working. */
  hidePreviewMouseRay: boolean
  /** Preview only: offer a small pointer dot at the hit point on the pointed-at learnable (mouse, LEAF pointer,
   *  pointAt() test hook). Never on device and never for a hand: SIK's own cursor is enough there. */
  previewPointerDot: boolean
}

export const DEFAULT_HOVER_OPTIONS: HoverArbiterOptions = {
  switchDwellSec: 0.12,
  handSwitchDwellSec: 0.15,
  exitGraceSec: 0.5,
  reacquireSec: 0.35,
  quietLearnableCursor: true,
  hidePreviewMouseRay: true,
  previewPointerDot: true,
}

export interface LabelChange {
  /** Learnable id the label should now show ("" = hide). */
  id: string
  /** Id it showed before ("" = none; equal to id on a refresh). */
  previousId: string
  /** Input of the interactor that produced it (hand / mouse / CustomController = LEAF; None = pin or test hook). */
  inputType: InteractorInputType
  /** true: same id, re-sent by refresh() so the owner re-styles it (mode switch, live slots changed). */
  refresh: boolean
  /** Where the pointer (or the line of sight) meets the object; null when nothing points at it. */
  hit: vec3 | null
}

export interface PointerSelect {
  id: string
  inputType: InteractorInputType
  hit: vec3 | null
}

const HAND_INPUT = InteractorInputType.LeftHand | InteractorInputType.RightHand
/** Hover key of the test hook pointAt() (and of events that arrive without an interactor). */
const SYNTHETIC = "synthetic"
/** Where a tree's crown begins (share of its box's height), and how near its trunk a line of sight still means it (cm). */
const CROWN_FROM = 0.28, TRUNK_CM = 30
/** When to look for SIK's ray visuals (s after construction): CursorController creates them in its own onStart. */
const RAY_SCAN_AT = [0.05, 0.5, 1.5, 3.0]
/** After that, look again this often (self-heals a late CursorController; the walk covers the whole scene). */
const RAY_SCAN_EVERY_SEC = 5.0

type HoverKey = Interactor | string

export class WbwHoverArbiter {
  readonly options: HoverArbiterOptions

  // ── readable state (WbwLearnController mirrors hoveredId / labelForId / pointerRayVisible as getters) ──
  /** The learnable the most recently entering interactor points at AND that can be seen from here ("" = none). */
  hoveredId: string = ""
  /** The nearest learnable on that pointer's ray, seen or not (debugging; walls do not stop SIK's ray). */
  rawHoveredId: string = ""
  /** Where the pointer meets hoveredId (null = nothing). */
  hoveredHit: vec3 | null = null
  /** When hoveredId last changed (s). */
  hoveredSince: number = 0
  /** Debounced: the learnable the hover label shows ("" = hidden). onLabelChanged fires when it changes. */
  labelForId: string = ""
  /** Every learnable some interactor points at right now (debugging; hoveredId is the one that counts). */
  hoverStackIds: string[] = []
  /** Input type of the interactor hoveredId comes from (None = nothing, pin or test hook). */
  activeInput: InteractorInputType = InteractorInputType.None
  /** Labels are offered only while true (Learn and Use it live). */
  labelsEnabled: boolean = false
  /** Learnable whose label is suppressed now (the word on the open card), from the suppress source. */
  suppressedId: string = ""
  /** True while the hold source (the pointer is on the label) keeps the label from switching or hiding. */
  holding: boolean = false
  /** Live pinch pin: this id's label stays up until pinnedUntil while nothing else is pointed at. */
  pinnedId: string = ""
  pinnedUntil: number = 0
  /** True while any SIK InteractorRayVisual is drawing a ray (component on, cursor rayAlpha above threshold).
   *  Preview: must stay false (mouse ray visual off, learnables TargetingVisual.None). Specs: true while SIK's
   *  hand ray shows on a learnable (intended), so tests assert it only when isEditor(). */
  pointerRayVisible: boolean = false
  /** InteractorRayVisual components found by the last scan (0 = CursorController has not run yet). */
  rayVisualsFound: number = 0
  /** Mouse InteractorRayVisual components this arbiter has switched off so far (Preview only). */
  mouseRayVisualsHidden: number = 0
  /** Number of label changes so far (flicker checks). */
  labelChanges: number = 0
  /** Number of Target-phase selects forwarded so far. */
  selectCount: number = 0
  /** A pointer dot should be drawn this frame: Preview only, labels on, a learnable is pointed at, and the
   *  pointer is not a hand. It follows hoveredId (not labelForId), so it also shows on the open card's word,
   *  whose label is suppressed. The owner forwards it to WbwNameLabelUI.setPointerDot() every LateUpdate. */
  pointerDotVisible: boolean = false
  /** World hit point for that dot (null when !pointerDotVisible). For a pointer without a ray cast (LEAF,
   *  pointAt()) this is the learnable's own position; the view moves it onto the visible surface. */
  pointerDotPos: vec3 | null = null

  private _onLabelChanged = new Event<LabelChange>()
  private _onSelected = new Event<PointerSelect>()
  /** labelForId changed (debounced), or refresh(). Never accompanied by audio. */
  get onLabelChanged(): PublicApi<LabelChange> { return this._onLabelChanged.publicApi() }
  /** Pinch / click released on a learnable (Target phase). The owner decides what it means per mode. */
  get onSelected(): PublicApi<PointerSelect> { return this._onSelected.publicApi() }

  private byId: Map<string, Interactable> = new Map()
  private targetOf: Map<HoverKey, string> = new Map()
  private inputOf: Map<HoverKey, InteractorInputType> = new Map()
  private activeKey: HoverKey | null = null
  private holdSource: (() => boolean) | null = null
  private suppressSource: (() => string) | null = null
  private labelFilter: ((id: string) => boolean) | null = null
  private sightSource: ((id: string, hit: vec3 | null) => vec3 | null) | null = null
  private targets: Map<string, PointerTarget> = new Map()
  private idOf: Map<Interactable, string> = new Map()
  private candId = ""
  private candSince = 0
  private lostAt = -1
  private forcedHideAt = -1000
  private readonly editor: boolean
  private readonly startedAt: number
  private scanIndex = 0
  private nextScanAt: number
  private rayVisuals: InteractorRayVisual[] = []
  private unsubs: (() => void)[] = []

  /**
   * Subscribes to every learnable at once. Construct it in OnStart (SIK subscriptions belong there), after
   * WbwCafeBuilder.build() created the Interactables. Nothing happens until the owner calls update().
   */
  constructor(targets: PointerTarget[], options?: Partial<HoverArbiterOptions>) {
    const o: HoverArbiterOptions = {...DEFAULT_HOVER_OPTIONS}
    if (options) {
      for (const k of Object.keys(options) as (keyof HoverArbiterOptions)[]) {
        const v = options[k]
        if (v !== undefined && v !== null) (o as unknown as Record<string, unknown>)[k] = v
      }
    }
    this.options = o
    this.editor = global.deviceInfoSystem.isEditor()
    this.startedAt = getTime()
    this.nextScanAt = this.startedAt + RAY_SCAN_AT[0]
    for (const t of targets) {
      const it = t.interactable
      if (!it || isNull(it) || this.byId.has(t.id)) continue
      this.byId.set(t.id, it)
      this.targets.set(t.id, t)
      this.idOf.set(it, t.id)
      // Visual only (InteractableScoring skips None for the cursor blend; targeting is unchanged).
      if (o.quietLearnableCursor) it.targetingVisual = this.editor ? TargetingVisual.None : TargetingVisual.Ray
      this.unsubs.push(it.onInteractorHoverEnter.add((e: InteractorEvent) => this.onEnter(t.id, e)))
      this.unsubs.push(it.onInteractorHoverExit.add((e: InteractorEvent) => this.onExit(t.id, e)))
      this.unsubs.push(it.onTriggerEnd.add((e: InteractorEvent) => this.onTriggerEnd(t.id, e)))
    }
    print(`WbwPointing: one hover arbiter on ${this.byId.size} learnables (silent)`)
  }

  /** Unsubscribe from every learnable (owner's OnDestroyEvent). */
  dispose(): void {
    for (const u of this.unsubs) u()
    this.unsubs = []
    this.targetOf.clear()
    this.inputOf.clear()
    this.activeKey = null
    this.clearPointerDot()
  }

  /** Offer labels (Learn / Use it live) or not (Practice / none). Turning off hides at once and drops a pin
   *  and the pointer dot. */
  setLabelsEnabled(on: boolean): void {
    this.labelsEnabled = on
    if (!on) {
      this.pinnedId = ""
      this.clearPointerDot()
      this.setLabel("", true)
    }
  }

  /** Re-send onLabelChanged for the label already up, so the owner re-shows it in the current style
   *  (call after a Learn ↔ Use it live switch and when the live phrase slots change). No-op when hidden. */
  refresh(): void {
    if (this.labelForId === "") return
    this._onLabelChanged.invoke({id: this.labelForId, previousId: this.labelForId, inputType: this.activeInput, refresh: true,
                                 hit: this.labelForId === this.hoveredId ? this.hoveredHit : null})
  }

  /** While this returns true the label never switches or hides (e.g. the pointer is on the label or its buttons). */
  setHoldSource(fn: (() => boolean) | null): void {
    this.holdSource = fn
  }

  /** Returns the learnable whose label must not show (the word on the open card; "" = none). Read every
   *  update(): a label for that id is hidden at once (no grace), and it counts as a deliberate hide. */
  setSuppressSource(fn: (() => string) | null): void {
    this.suppressSource = fn
  }

  /** Can this object be seen from here? Returns the visible point (the hit itself when there is one), null = hidden. */
  setSightSource(fn: ((id: string, hit: vec3 | null) => vec3 | null) | null): void {
    this.sightSource = fn
  }

  /** Which learnables may answer at all right now (null = every one). Read every update(): a label up
   *  for an id that no longer passes goes at once; the pointer dot and presses follow the same rule. */
  setLabelFilter(fn: ((id: string) => boolean) | null): void {
    this.labelFilter = fn
  }

  /** Live pinch: keep this id's label up for `seconds` while nothing else is pointed at. */
  pin(id: string, seconds: number): void {
    if (!this.byId.has(id)) return
    this.pinnedId = id
    this.pinnedUntil = getTime() + Math.max(0, seconds)
  }

  /** Hide the label now (deliberate: the next first label waits reacquireSec). The pointer picks the next one. */
  clearFocus(): void {
    this.pinnedId = ""
    this.setLabel("", true)
  }

  /** True while any interactor points at this learnable. */
  isHovered(id: string): boolean {
    return this.hoverStackIds.indexOf(id) >= 0
  }

  /** Test hook (learn.pointAtById): act as a pointer on this learnable until clearPoint(). */
  pointAt(id: string): boolean {
    if (!this.byId.has(id)) return false
    this.targetOf.set(SYNTHETIC, id)
    this.inputOf.set(SYNTHETIC, InteractorInputType.None)
    this.activeKey = SYNTHETIC
    this.recompute()
    return true
  }

  /** Test hook (learn.clearPoint): the synthetic pointer leaves. */
  clearPoint(): void {
    if (this.targetOf.delete(SYNTHETIC)) this.recompute()
  }

  // ── SIK events (Target phase only: ignore events bubbling up from descendants) ──
  private onEnter(id: string, e: InteractorEvent): void {
    if (e.propagationPhase !== "Target") return
    const key: HoverKey = e.interactor ? e.interactor : SYNTHETIC
    this.targetOf.set(key, id)
    this.inputOf.set(key, e.interactor ? e.interactor.inputType : InteractorInputType.None)
    this.activeKey = key // the interactor that moved most recently is the one the learner uses
    this.recompute()
  }

  private onExit(id: string, e: InteractorEvent): void {
    if (e.propagationPhase !== "Target") return
    const key: HoverKey = e.interactor ? e.interactor : SYNTHETIC
    if (this.targetOf.get(key) === id) this.targetOf.delete(key)
    this.recompute()
  }

  private onTriggerEnd(id: string, e: InteractorEvent): void {
    if (e.propagationPhase !== "Target") return
    const r = this.resolve(id, e.interactor ? e.interactor : null)
    if (r.id === "") return // behind a wall, or not answering now: a press on it is nothing either
    this.selectCount++
    this._onSelected.invoke({id: r.id, inputType: e.interactor ? e.interactor.inputType : InteractorInputType.None, hit: r.hit})
  }

  // ── what a pointer really means ──
  private see(id: string, hit: vec3 | null): vec3 | null {
    if (!this.sightSource) return hit ?? this.ownPosition(id)
    try {
      return this.sightSource(id, hit)
    } catch (err) {
      return hit ?? this.ownPosition(id)
    }
  }

  private ownPosition(id: string): vec3 | null {
    const it = this.byId.get(id)
    return it && !isNull(it) ? it.getTransform().getWorldPosition() : null
  }

  /** The ray hit of this interactor on this learnable (null: no ray cast, e.g. LEAF or the test hook). */
  private rayHit(key: HoverKey | null, id: string): vec3 | null {
    if (key === null || typeof key === "string" || isNull(key)) return null
    try {
      if (key.currentInteractable !== this.byId.get(id)) return null
      const info = key.targetHitInfo
      return info && info.hit ? info.hit.position : null
    } catch (err) {
      return null
    }
  }

  private resolve(raw: string, key: HoverKey | null): {id: string; hit: vec3 | null} {
    const none = {id: "", hit: null}
    if (raw === "") return none
    const t = this.targets.get(raw)
    const seen = this.see(raw, this.rayHit(key, raw))
    const ok = seen !== null && this.passes(raw)
    const giveWay = !ok || (!!t && (!!t.seeThrough || !!t.loose))
    if (giveWay && key !== null && typeof key !== "string" && !isNull(key)) {
      const alt = this.throughGlass(raw, t, key, ok)
      if (alt) return alt
    }
    return ok ? {id: raw, hit: seen} : none
  }

  /** Something smaller on the same ray that can be seen: the bench behind the tree's box, the car behind the pane. */
  private throughGlass(raw: string, t: PointerTarget | undefined, key: Interactor, rawOk: boolean): {id: string; hit: vec3 | null} | null {
    try {
      const from = key.startPoint, dir = key.direction, list = key.hoveredInteractables
      if (!from || !dir || !list || !t) return null
      // a hidden thing only gives way when it is glass or a loose box: behind a wall there is nothing to see
      if (!rawOk && !t.seeThrough && !t.loose) return null
      const far = from.add(dir.normalize().uniformScale(6000))
      const side = (s?: vec3) => (s ? Math.max(s.x, s.y, s.z) : 0)
      let best: {id: string; hit: vec3 | null} | null = null
      let bestScore = 1e9
      for (const it of list) {
        const id = this.idOf.get(it)
        if (id === undefined || id === raw) continue
        const c = this.targets.get(id)
        if (!c || !c.size || c.seeThrough || c.loose || c.background) continue
        if (t.loose && side(c.size) >= side(t.size)) continue
        const ct = it.getTransform(), rot = ct.getWorldRotation(), inv = rot.invert(), centre = ct.getWorldPosition()
        const entry = entryPoint(inv.multiplyVec3(from.sub(centre)), inv.multiplyVec3(far.sub(centre)), vec3.zero(), c.size.uniformScale(0.5))
        if (!entry) continue
        const p = centre.add(rot.multiplyVec3(entry))
        if (!this.passes(id) || this.see(id, p) === null) continue
        const to = centre.sub(from)
        const miss = Math.acos(Math.max(-1, Math.min(1, to.normalize().dot(dir.normalize()))))
        const score = miss / Math.max(0.002, Math.atan2(side(c.size) / 2, to.length))
        if (score < bestScore) {
          bestScore = score
          best = {id: id, hit: p}
        }
      }
      return best ?? (rawOk && t.loose && !t.background ? this.underCrown(raw, t, from, dir.normalize(), list) : null)
    } catch (err) {
      return null
    }
  }

  /** A tree's box reaches down to the ground all around its trunk: looking down past the trunk, under the crown, means
   *  the path or the lawn there. */
  private underCrown(raw: string, t: PointerTarget, from: vec3, dir: vec3, list: Interactable[]): {id: string; hit: vec3 | null} | null {
    const tree = this.byId.get(raw)
    if (!tree || !t.size || dir.y >= -0.02) return null
    const c = tree.getTransform().getWorldPosition(), h = t.size.y / 2
    const far = from.add(dir.uniformScale(6000))
    const inv = tree.getTransform().getWorldRotation().invert()
    const enter = entryPoint(inv.multiplyVec3(from.sub(c)), inv.multiplyVec3(far.sub(c)), vec3.zero(), t.size.uniformScale(0.5))
    const enterY = enter ? c.add(tree.getTransform().getWorldRotation().multiplyVec3(enter)).y : from.y
    if (enterY > c.y - h + CROWN_FROM * t.size.y) return null // the crown itself
    let best: {id: string; hit: vec3 | null} | null = null
    let bestD = 1e9
    for (const it of list) {
      const id = this.idOf.get(it)
      const g = id === undefined ? undefined : this.targets.get(id)
      if (id === undefined || !g || !g.size || !g.background) continue
      const gt = it.getTransform(), rot = gt.getWorldRotation(), ginv = rot.invert(), gc = gt.getWorldPosition()
      const e = entryPoint(ginv.multiplyVec3(from.sub(gc)), ginv.multiplyVec3(far.sub(gc)), vec3.zero(), g.size.uniformScale(0.5))
      if (!e) continue
      const p = gc.add(rot.multiplyVec3(e)), d = p.distance(from)
      if (d >= bestD || !this.passes(id) || this.see(id, p) === null) continue
      bestD = d
      best = {id: id, hit: p}
    }
    if (!best || !best.hit) return null
    // does the line touch the trunk before it meets the ground?
    const dx = best.hit.x - from.x, dz = best.hit.z - from.z, len2 = dx * dx + dz * dz
    const k = len2 < 1 ? 0 : Math.max(0, Math.min(1, ((c.x - from.x) * dx + (c.z - from.z) * dz) / len2))
    return Math.hypot(from.x + dx * k - c.x, from.z + dz * k - c.z) > TRUNK_CM ? best : null
  }

  /** hoveredId follows ONLY the active interactor: when it points at nothing, hoveredId is "" even if a stale
   *  mouse ray or the other hand still rests on some learnable (they never send an exit). */
  private recompute(): void {
    const id = this.activeKey !== null ? this.targetOf.get(this.activeKey) : undefined
    this.rawHoveredId = id ?? ""
    const r = this.resolve(this.rawHoveredId, this.activeKey)
    if (r.id !== this.hoveredId) this.hoveredSince = getTime()
    this.hoveredId = r.id
    this.hoveredHit = r.hit
    this.activeInput = id !== undefined && this.activeKey !== null
      ? (this.inputOf.get(this.activeKey) ?? InteractorInputType.None)
      : InteractorInputType.None
    const ids: string[] = []
    this.targetOf.forEach((v) => {
      if (ids.indexOf(v) < 0) ids.push(v)
    })
    this.hoverStackIds = ids
  }

  // ── arbiter: owner calls this from its LateUpdateEvent (SIK dispatched this frame's hover in its own
  //    UpdateEvent). Show at once, switch after a dwell, hide after a grace, never inside a SIK exit callback. ──
  update(): void {
    const now = getTime()
    this.pruneStale()
    this.recompute() // the same hit can come into view (or leave it) without any new SIK event
    this.updateRays(now)
    const hold = this.readHold()
    this.holding = hold
    const suppressed = this.readSuppressed()
    this.suppressedId = suppressed
    // The open card already names this word: its label goes at once (no grace) — a deliberate hide.
    if (suppressed !== "" && this.labelForId === suppressed) this.setLabel("", true)
    if (this.labelForId !== "" && (!this.passes(this.labelForId)
      || (this.labelForId !== this.hoveredId && !hold && this.see(this.labelForId, null) === null))) this.setLabel("", true)
    let want = this.hoveredId
    if (want === "" && this.pinnedId !== "" && now < this.pinnedUntil) want = this.pinnedId // live pinch pin
    if (!this.labelsEnabled || (want !== "" && want === suppressed) || (want !== "" && !this.passes(want))) want = ""
    if (want !== "" && want !== this.labelForId) {
      if (this.candId !== want) {
        this.candId = want
        this.candSince = now
      }
      if (!hold && now - this.candSince >= this.dwellFor(want)) this.setLabel(want, false)
    } else {
      this.candId = ""
    }
    if (want === "" && this.labelForId !== "" && !hold) {
      if (this.lostAt < 0) this.lostAt = now
      if (now - this.lostAt >= this.options.exitGraceSec) this.setLabel("", false)
    } else {
      this.lostAt = -1
    }
    this.updatePointerDot()
  }

  private dwellFor(id: string): number {
    if (this.labelForId !== "") {
      const input = this.hoveredId === id ? this.activeInput : InteractorInputType.None
      return (input & HAND_INPUT) !== 0 ? this.options.handSwitchDwellSec : this.options.switchDwellSec
    }
    // First label after none: at once — unless a label was hidden on purpose moments ago (select through the
    // label, card opened, clearFocus). The pointer has not moved, so it now hits whatever sat behind that
    // label; it must stay there reacquireSec before that neighbour's label appears beside the new card.
    return this.candSince - this.forcedHideAt < this.options.reacquireSec ? this.options.reacquireSec : 0
  }

  private readHold(): boolean {
    if (!this.holdSource) return false
    try {
      return !!this.holdSource()
    } catch (err) {
      return false
    }
  }

  private passes(id: string): boolean {
    if (!this.labelFilter) return true
    try {
      return !!this.labelFilter(id)
    } catch (err) {
      return true
    }
  }

  private readSuppressed(): string {
    if (!this.suppressSource) return ""
    try {
      return this.suppressSource() || ""
    } catch (err) {
      return ""
    }
  }

  /** Self-heal: drop entries whose Interactable is gone or disabled, or whose interactor no longer targets
   *  it (missed exit: interactor disabled, hand lost tracking). The LEAF interactor keeps currentInteractable
   *  in sync too, and two LEAF interactors sharing the CustomController bit do not confuse this check. */
  private pruneStale(): void {
    if (this.targetOf.size === 0) return
    let changed = false
    for (const [key, id] of Array.from(this.targetOf.entries())) {
      const it = this.byId.get(id)
      let stale = !it || isNull(it) || !it.enabled || !it.getSceneObject().isEnabledInHierarchy
      if (!stale && typeof key !== "string") stale = isNull(key) || key.currentInteractable !== it
      if (stale) {
        this.targetOf.delete(key)
        changed = true
      }
    }
    if (changed) this.recompute()
  }

  private setLabel(id: string, deliberate: boolean): void {
    if (id === this.labelForId) return
    if (id === "" && deliberate) this.forcedHideAt = getTime()
    const prev = this.labelForId
    this.labelForId = id
    this.candId = ""
    this.lostAt = -1
    this.labelChanges++
    const input = id !== "" && id === this.hoveredId ? this.activeInput : InteractorInputType.None
    const hit = id === "" ? null : id === this.hoveredId ? this.hoveredHit : this.see(id, null)
    this._onLabelChanged.invoke({id: id, previousId: prev, inputType: input, refresh: false, hit: hit})
  }

  // ── pointer dot (Preview / LEAF only): decided and located here at the end of every update(), drawn by
  //    WbwNameLabelUI. Silent, like everything on the pointing path. ──
  private updatePointerDot(): void {
    const on = this.editor && this.options.previewPointerDot && this.labelsEnabled && this.hoveredId !== ""
      && this.passes(this.hoveredId) && (this.activeInput & HAND_INPUT) === 0
    const pos = on ? (this.hoveredId !== this.rawHoveredId ? this.hoveredHit : this.hitPoint(this.activeKey, this.hoveredId)) : null
    this.pointerDotVisible = pos !== null
    this.pointerDotPos = pos
  }

  private clearPointerDot(): void {
    this.pointerDotVisible = false
    this.pointerDotPos = null
  }

  /** Where the pointer meets the hovered learnable: the interactor's ray hit (Preview mouse), else its target
   *  position, else (test hook, or an interactor that reports nothing) the learnable's own world position. */
  private hitPoint(key: HoverKey | null, id: string): vec3 | null {
    let p: vec3 | null = null
    if (key !== null && typeof key !== "string" && !isNull(key)) {
      try {
        const info = key.targetHitInfo
        p = info && info.hit ? info.hit.position : key.targetHitPosition
      } catch (err) {
        p = null
      }
    }
    return p ?? this.ownPosition(id)
  }

  // ── SIK ray visuals: find them a few times early, then every RAY_SCAN_EVERY_SEC; hide the Mouse one in the
  //    Preview; pointerRayVisible is read from the cached list every frame (cheap). ──
  private updateRays(now: number): void {
    if (now >= this.nextScanAt) {
      this.rayVisuals = findRayVisuals()
      this.rayVisualsFound = this.rayVisuals.length
      if (this.editor && this.options.hidePreviewMouseRay) this.mouseRayVisualsHidden += hideMouseRayVisual(this.rayVisuals)
      this.scanIndex++
      this.nextScanAt = this.scanIndex < RAY_SCAN_AT.length ? this.startedAt + RAY_SCAN_AT[this.scanIndex] : now + RAY_SCAN_EVERY_SEC
    }
    let drawing = false
    for (const v of this.rayVisuals) {
      if (isRayDrawing(v)) {
        drawing = true
        break
      }
    }
    this.pointerRayVisible = drawing
  }
}

/**
 * Switch off every enabled InteractorRayVisual that draws the Mouse interactor's ray. Only the VISUAL goes:
 * disabling the component runs its OnDisableEvent → hideVisual (InteractorRayVisual.ts:55-58, :87-103). Do not
 * just disable its RayModel child: update() re-enables it every frame (:174). The Mouse interactor, its
 * cursor ring, hover and click are untouched. Pass a list to skip the scene walk. Returns how many were
 * switched off now. Editor only.
 */
export function hideMouseRayVisual(visuals?: InteractorRayVisual[]): number {
  let n = 0
  for (const v of visuals ?? findRayVisuals()) {
    if (v && !isNull(v) && v.enabled && v._interactor && v._interactor.inputType === InteractorInputType.Mouse) {
      v.enabled = false
      n++
    }
  }
  return n
}

/** How many Mouse ray visuals exist (enabledOnly: only those whose component is still on). LEAF "no band" aid. */
export function countMouseRayVisuals(enabledOnly: boolean = true): number {
  let n = 0
  for (const v of findRayVisuals()) {
    if (v._interactor && v._interactor.inputType === InteractorInputType.Mouse && (!enabledOnly || v.enabled)) n++
  }
  return n
}

/** True while this ray visual is drawing: component on, in an enabled hierarchy, cursor alpha above threshold. */
function isRayDrawing(v: InteractorRayVisual): boolean {
  if (!v || isNull(v) || !v.enabled || !v.getSceneObject().isEnabledInHierarchy) return false
  const c = v.cursor
  return !!c && !isNull(c) && c.rayAlpha > RAY_VISIBILITY_THRESHOLD
}

/** Every InteractorRayVisual in the scene (CursorController puts them on its own SceneObject). */
function findRayVisuals(): InteractorRayVisual[] {
  const out: InteractorRayVisual[] = []
  const walk = (so: SceneObject) => {
    const comps = so.getComponents(InteractorRayVisual.getTypeName()) as unknown as InteractorRayVisual[]
    for (const v of comps) if (v && !isNull(v)) out.push(v)
    for (let i = 0; i < so.getChildrenCount(); i++) walk(so.getChild(i))
  }
  for (let i = 0; i < global.scene.getRootObjectsCount(); i++) walk(global.scene.getRootObject(i))
  return out
}

/**
 * SIK's hand, mouse and phone rays stop at 5 m (BaseInteractor._maxRaycastDistance = 500, not an @input).
 * The street and park words outside the café stand 6–15 m away, so pointing at them never hit
 * (learner, 26 Nov: "I wasn't able to point at any of the words outside"). The target providers keep
 * their config object and read config.maxRayDistance on every cast (IndirectTargetProvider.ts:97/:141,
 * MouseTargetProvider.ts:154), so raising it at start is enough. Call once in OnStart (after SIK's
 * onAwake built the providers). Returns how many interactors were changed.
 */
export function extendPointerReach(cm: number): number {
  let n = 0
  try {
    for (const i of InteractionManager.getInstance().getInteractorsByType(InteractorInputType.All)) {
      if (!i || isNull(i)) continue
      const a = i as unknown as {[k: string]: any}
      if (typeof a._maxRaycastDistance === "number") a._maxRaycastDistance = Math.max(a._maxRaycastDistance, cm)
      for (const key of ["indirectTargetProvider", "mouseTargetProvider", "mobileTargetProvider", "activeTargetProvider"]) {
        const prov = a[key]
        if (prov && prov.config && typeof prov.config.maxRayDistance === "number") {
          prov.config.maxRayDistance = Math.max(prov.config.maxRayDistance, cm)
        }
      }
      n++
    }
  } catch (e) {
    print(`WbwPointing: could not extend the pointer reach (${e})`)
  }
  return n
}
