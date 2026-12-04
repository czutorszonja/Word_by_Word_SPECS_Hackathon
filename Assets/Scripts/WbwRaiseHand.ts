// WbwRaiseHand.ts — detects "an open palm held up" on Specs via SIK hand tracking.
// Owns: per-frame check of both hands: tracked, flat, palm facing the learner, raised to about chest / face height and
//       looked at, held for `holdSeconds`. Reports where the small menu goes: beside the palm on the little-finger side
//       (the palm's middle belongs to the system's own button). A hand that drops, or is lost for longer than
//       `graceSeconds`, is down.
// Must NOT: open UI itself (WbwMain does), or run in the Lens Studio preview without hands
//           (it simply never fires there; the DEMO Menu card is the preview stand-in).
import {HandInputData} from "SpectaclesInteractionKit.lspkg/Providers/HandInputData/HandInputData"
import {PalmState} from "SpectaclesInteractionKit.lspkg/Providers/HandInputData/TrackedHand"
import {angleToDeg, camPos, camRightFlat} from "./WbwSpatial"

export class WbwRaiseHand {
  /** Seconds the palm must stay raised before it counts. */
  holdSeconds = 0.35
  /** A raised hand may be lost or turned this long without counting as down (s). */
  graceSeconds = 0.6
  /** The palm counts as raised when it is no more than this far below the eyes (cm). */
  maxBelowEyesCm = 35
  /** ...within this distance of the head (cm). */
  maxReachCm = 70
  /** ...and looked at: this close to the middle of the view (deg) to come up. */
  maxGazeDeg = 25
  /** The small menu sits this far beside the palm (cm). */
  besideCm = 9

  private hands: HandInputData | null = null
  private since = -1
  private upSide: "left" | "right" | null = null
  private lastSeen = 0
  private lastBeside = vec3.zero()
  private used = false

  constructor() {
    try {
      this.hands = HandInputData.getInstance()
    } catch (e) {
      this.hands = null
    }
  }

  /** What this raise was for is done: the hand has to drop before it counts again. */
  usedUp(): void {
    if (this.upSide) this.used = true
  }

  /** Call every frame. While an open palm is held up: where the small menu goes; else null. */
  update(): {beside: vec3} | null {
    if (!this.hands) return null
    const now = getTime()
    if (this.upSide) {
      const p = this.palmOf(this.upSide, false)
      if (p) {
        this.lastSeen = now
        this.lastBeside = this.beside(p, this.upSide)
      } else if (now - this.lastSeen > this.graceSeconds) {
        this.upSide = null
        this.used = false
        this.since = -1
        return null
      }
      return this.used ? null : {beside: this.lastBeside}
    }
    for (const side of ["left", "right"] as const) {
      const p = this.palmOf(side, true)
      if (!p) continue
      if (this.since < 0) this.since = now
      if (now - this.since < this.holdSeconds) return null
      this.upSide = side
      this.lastSeen = now
      this.lastBeside = this.beside(p, side)
      return {beside: this.lastBeside}
    }
    this.since = -1
    return null
  }

  /** One's own left palm has its little finger on the right. */
  private beside(palm: vec3, side: "left" | "right"): vec3 {
    return palm.add(camRightFlat().uniformScale(side === "left" ? this.besideCm : -this.besideCm)).add(camPos().sub(palm).normalize().uniformScale(2))
  }

  private palmOf(side: "left" | "right", strict: boolean): vec3 | null {
    try {
      const hand = this.hands!.getHand(side)
      if (!hand || !hand.isTracked()) return null
      const a = hand.getFacingCameraAngle()
      if (a === null || a > (strict ? 40 : 60)) return null
      if (strict && hand.palmState !== PalmState.Flat) return null
      const palm = hand.getPalmCenter()
      if (!palm) return null
      const eye = camPos()
      if (palm.y < eye.y - this.maxBelowEyesCm || palm.distance(eye) > this.maxReachCm) return null
      if (strict && angleToDeg(palm) > this.maxGazeDeg) return null
      return palm
    } catch (e) {
      return null
    }
  }
}
