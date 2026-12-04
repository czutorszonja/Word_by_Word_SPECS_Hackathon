// StoryTour.ts — the camera and pointer moves of the old story tour (class Tour), reused by DEMO_Video.
// 1 Dec: the TOUR_Story scenario itself was retired with the sentence builder; DEMO_Video is the story now.
// Storyboard: Look around → Point to reveal → Select to listen → Save → Open Use it live → Reuse the
// same phrase, then the order with the server, the table number and seated Practice.
// Four acts: 1 Arrival (setup → walk in → "Looks like you're at Kifli Kávézó. Want help ordering?" → Not now → Menu → Learn) ·
//            2 Learn (quiet markers, silent hover label with one bracket and a pointer dot, steady
//              card that plays once, Listen again, Save → "Saved ✓", four words, select the label,
//              "Use it live →") ·
//            3 Use it live (PREP: the phrase helper holds the carried word and the server waits;
//              Use this word / + és / Listen never order; "Ready to order" starts the greeting; every
//              answer is chosen, played, then said) ·
//            4 Seated practice at table 8.
// It is both a recording script and an end-to-end check. Run it ALONE from the LEAF panel, Preview
// large, mouse off the Preview, Preview mic off. Pace: 1 = recording (about 2:45); pass the optional
// scenario parameter "pace" (e.g. 0.25) for a regression run (about 60–70 s, bounded by the audio).
// Every wait on audio or flow is state-based; pause() exists only for viewing. Each beat prints
// "[WbwLeaf] beat <id> — <what>" (edit points for the video).
// Hard expects = agreed-design invariants (silent hover, one bracket, steady card, saving ≠ ordering,
// showing ≠ submitting, exact phrase strings). Soft checks = layout/feel details: they log
// "SOFT CHECK FAILED" and the run continues, so a recording take is not lost to a 2 cm placement
// difference.
// Test-only: never edits game scripts or scene content. Camera moves are runtime-only and are
// undone by the Lens reset LEAF performs before each scenario.
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {ScenarioConfig} from "Leaf.lspkg/Scenarios/scenario/ScenarioConfig"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findInteractableByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {findSceneObjectsByName, nextFrame, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {Interactable} from "SpectaclesInteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
import {child, findEnabled, horiz, log, tableCard, textOf, waitFor, WbwTester} from "./WbwLeafHelpers"
import {CAFE_NAME, ORDER_DONE, wordById} from "../../Scripts/WbwVocab"

// ── pacing ────────────────────────────────────────────────────────────────
/** Pace of a recording take. */
const RECORDING_PACE = 1.0
/** Scales every pause and glide: 1 = recording pace, 0.25 = regression pace. Set at the start of each
 *  run from the optional scenario parameter "pace". */
let PACE = RECORDING_PACE
/** DEMO_Video reuses the Tour moves at recording pace (PACE persists between runs in one Lens session). */
export function setTourPace(p: number): void {
  PACE = p
}
const GLANCE = 0.6, READ = 1.5, READ_LONG = 2.5, SPEAK = 1.3
/** Optional beats (U1b Listen, U5b pattern switch, the "Jó napot!" greeting) add about 9 s. */
const OPTIONAL_BEATS = false
/** true: practise seated on table 8's free chair; false: the standing pose on the counter side. */
const SEATED_PRACTICE = true

const D2R = Math.PI / 180
type Ease = "inOut" | "out" | "linear"
type Turn = "left" | "right"

async function pause(s: number): Promise<void> {
  await sleep(Math.max(50, s * PACE * 1000))
}

function soft(ok: boolean, what: string): void {
  if (!ok) log(`SOFT CHECK FAILED: ${what}`)
}

function enabledCount(name: string): number {
  return findSceneObjectsByName(name).filter((o) => !isNull(o) && o.isEnabledInHierarchy).length
}

async function interactableNamed(name: string, timeoutMs: number = 6000): Promise<Interactable> {
  let it: Interactable | undefined
  await waitFor(() => {
    it = findInteractableByName(name, undefined, true)
    return it !== undefined
  }, `enabled Interactable on "${name}"`, timeoutMs)
  return it!
}

/** Café-local head pose (eye x/z/height), or a world position via `at`. Orientation: explicit
 *  yaw/pitch, or aim at a SceneObject name / world point plus a framing offset. */
interface Pose {
  x?: number
  z?: number
  h?: number
  at?: vec3
  yaw?: number
  pitch?: number
  look?: string | vec3
  dYaw?: number
  dPitch?: number
}

/** Every Phase C field the tour reads, in ONE place (rename here when a name changes).
 *  Read through `any`, so a missing field shows up as a failed check, not as a compile error. */
function phaseCState(t: WbwTester) {
  const L = () => t.learn as any
  const O = () => t.order as any
  const M = () => t.main as any
  const A = () => t.audio as any
  return {
    hoveredId: (): string => L().hoveredId ?? "",
    labelForId: (): string => L().labelForId ?? "",
    labelMode: (): string => L().labelMode ?? "",
    cardWordId: (): string => L().cardWordId ?? L().activeCardWordId ?? "",
    cardPlayCount: (): number => L().cardPlayCount ?? -1,
    pointerRayVisible: (): boolean => !!L().pointerRayVisible,
    pointerDotVisible: (): boolean => !!L().pointerDotVisible,
    waitingFor: (): string => O().waitingFor ?? "",
    orderStepName: (): string => O().orderStepName ?? "",
    phraseSlotIds: (): string => ((O().phraseSlotIds ?? []) as string[]).join(","),
    phrasePattern: (): string => O().phrasePattern ?? "",
    phraseHu: (): string => O().phraseHu ?? "",
    phraseEn: (): string => O().phraseEn ?? "",
    phraseAudioKey: (): string => O().phraseAudioKey ?? "",
    phraseHelperVisible: (): boolean => !!O().phraseHelperVisible,
    waitingForSpeech: (): boolean => !!O().waitingForSpeech,
    speechDetected: (): boolean => !!O().speechDetected,
    speechSource: (): string => O().speechSource ?? "",
    suggestionVisible: (): boolean => !!M().suggestionVisible,
    suggestionPick: (): string => M().suggestionPick ?? "",
    arrivalPhase: (): string => M().arrivalPhase ?? "",
    toastTrigger: (): string => M().toastTrigger ?? "",
    startSpotLocal: (): vec3 | null => (M().cafe && M().cafe.startSpotLocal) ? M().cafe.startSpotLocal as vec3 : null,
    audioBusy: (): boolean => typeof A().isBusy === "function" ? !!A().isBusy() : false,
    sfxPlayCount: (): number => A().sfxPlayCount ?? -1,
    descriptionText: (): string => textOf("SuggestDescription") ?? "",
  }
}
type PhaseCState = ReturnType<typeof phaseCState>

export class Tour {
  yaw = 0
  pitch = 0
  readonly S: PhaseCState

  constructor(readonly t: WbwTester) {
    this.S = phaseCState(t)
  }

  /** The hand comes up, then Menu in its palm. */
  async pressMenu(lookMs: number = 350): Promise<void> {
    await this.t.pressMenu(lookMs)
  }

  beat(id: string, what: string): void {
    log(`beat ${id} — ${what}`)
  }

  local(x: number, z: number, h: number = 160): vec3 {
    return this.t.cafeOrigin().add(new vec3(x, h, z))
  }

  posOf(name: string): vec3 {
    const so = findEnabled(name)
    if (!so) throw new Error(`SceneObject '${name}' not found (enabled)`)
    return so.getTransform().getWorldPosition()
  }

  aim(eye: vec3, look: string | vec3): {yaw: number; pitch: number} {
    const p = typeof look === "string" ? this.posOf(look) : look
    const d = p.sub(eye)
    return {yaw: Math.atan2(-d.x, -d.z) / D2R, pitch: Math.atan2(d.y, Math.sqrt(d.x * d.x + d.z * d.z)) / D2R}
  }

  /** First pose: WbwTester.setHead disables DeviceTracking for the rest of the scenario. */
  async start(eye: vec3, yaw: number, pitch: number): Promise<void> {
    await this.t.setHead(eye, yaw, pitch)
    this.yaw = yaw
    this.pitch = pitch
  }

  private write(pos: vec3, yaw: number, pitch: number): void {
    const tr = this.t.cameraObject().getTransform()
    tr.setWorldPosition(pos)
    tr.setWorldRotation(quat.fromEulerAngles(0, yaw * D2R, 0).multiply(quat.fromEulerAngles(pitch * D2R, 0, 0)))
  }

  /** Smooth per-frame head move. Yaw takes the short way unless `turn` forces the direction
   *  (left = yaw increasing, as in WbwTester.setHead: +90 looks toward -X). */
  async glide(p: Pose, secs: number, ease: Ease = "inOut", turn?: Turn): Promise<void> {
    const from = this.t.camPos()
    const to = p.at ?? (p.x !== undefined && p.z !== undefined ? this.local(p.x, p.z, p.h ?? 160) : from)
    let ty = p.yaw ?? this.yaw
    let tp = p.pitch ?? this.pitch
    if (p.look !== undefined) {
      const a = this.aim(to, p.look)
      ty = a.yaw + (p.dYaw ?? 0)
      tp = a.pitch + (p.dPitch ?? 0)
    }
    let dy = ((((ty - this.yaw) % 360) + 540) % 360) - 180
    if (turn === "left" && dy < 0) dy += 360
    if (turn === "right" && dy > 0) dy -= 360
    const y0 = this.yaw, p0 = this.pitch
    // 5 Dec: a recorded head turn is never faster than about 60°/s on average (a 180° turn takes 3 s), so big
    // turns look like a person turning, not a camera whip. Regression pace (< 0.5) stays fast.
    const turnDeg = Math.max(Math.abs(dy), Math.abs(tp - p0))
    const dur = Math.max(0.15, secs * PACE, PACE >= 0.5 ? turnDeg / 60 : 0)
    const t0 = getTime()
    for (;;) {
      const k = Math.min(1, (getTime() - t0) / dur)
      const e = ease === "linear" ? k : ease === "out" ? 1 - (1 - k) * (1 - k) : k * k * (3 - 2 * k)
      this.write(vec3.lerp(from, to, e), y0 + dy * e, p0 + (tp - p0) * e)
      if (k >= 1) break
      await nextFrame()
    }
    this.yaw = y0 + dy
    this.pitch = tp
  }

  /** Turn the head only (keep the position). */
  async look(yaw: number, pitch: number, secs: number, turn?: Turn): Promise<void> {
    await this.glide({yaw, pitch}, secs, "inOut", turn)
  }

  /** Turn the head toward a named object (layout-robust), with a framing offset. */
  async lookAt(name: string, secs: number, dYaw: number = 0, dPitch: number = 0, fallback?: {yaw: number; pitch: number}): Promise<void> {
    if (!findEnabled(name) && fallback) {
      log(`lookAt: '${name}' not found, using yaw ${fallback.yaw} / pitch ${fallback.pitch}`)
      await this.look(fallback.yaw, fallback.pitch, secs)
      return
    }
    await this.glide({look: name, dYaw, dPitch}, secs)
  }

  /** Point at (hover, no select) a named Interactable with the tester's pointer and hold it for `secs`. */
  async point(name: string, secs: number): Promise<void> {
    const it = await interactableNamed(name)
    await this.t.pointer.hold(it, name)
    await pause(secs)
  }

  async unpoint(): Promise<void> {
    await this.t.pointer.release()
  }

  /** Real SIK trigger through WbwTester.tap, which frees the pointer first if it hovers the same target. */
  async tap(name: string): Promise<void> {
    await this.t.tap(name)
  }

  async waitAudioIdle(ms: number = 12000): Promise<void> {
    await nextFrame()
    await waitFor(() => !this.S.audioBusy(), "audio idle", ms)
  }

  async lookUpAtServer(secs: number): Promise<void> {
    if (findEnabled("ServerSpot")) {
      await this.glide({look: this.posOf("ServerSpot").add(new vec3(0, 160, 0)), dPitch: -2}, secs)
    } else {
      await this.look(0, -2, secs)
    }
  }
}
