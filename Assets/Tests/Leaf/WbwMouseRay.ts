// WbwMouseRay.ts — drives SIK's REAL mouse interactor in a scenario: the same ray cast, hit sorting and trigger path
// as the mouse over the Preview, only the ray is given by the scenario (eye → a point). LEAF's own interactor names its
// target directly and so cannot notice a wall, a panel or another thing in the way; this one can.
// Test-only. Undo with restore().
import {InteractionManager} from "SpectaclesInteractionKit.lspkg/Core/InteractionManager/InteractionManager"
import {Interactor, InteractorInputType} from "SpectaclesInteractionKit.lspkg/Core/Interactor/Interactor"
import {nextFrame, sleep} from "Leaf.lspkg/Utils/common/Utils"

interface Ray { locus: vec3; direction: vec3 }
interface Provider { getRaycastInfo(): Ray; isAvailable(): boolean; reset(): void }
interface MouseGuts {
  isDown: boolean
  isTargeting: () => boolean
  mouseTargetProvider: {config: {rayProvider: Provider}}
}

export class WbwMouseRay {
  private mouse: Interactor
  private guts: MouseGuts
  private real: Provider
  private ray: Ray | null = null
  private wasEnabled: boolean
  private eye: () => vec3

  constructor(eye: () => vec3) {
    const found = InteractionManager.getInstance().getInteractorsByType(InteractorInputType.Mouse)[0]
    if (!found) throw new Error("no SIK mouse interactor in this preview")
    this.eye = eye
    this.mouse = found
    this.guts = found as unknown as MouseGuts
    this.wasEnabled = found.enabled
    this.real = this.guts.mouseTargetProvider.config.rayProvider
    this.guts.mouseTargetProvider.config.rayProvider = {
      getRaycastInfo: () => this.ray!,
      isAvailable: () => this.ray !== null,
      reset: () => {},
    }
    this.guts.isTargeting = () => this.ray !== null
    found.enabled = true
  }

  /** Point from the eye at a world point and let the ray rest there. */
  async pointAt(p: vec3, restMs: number = 450): Promise<void> {
    const e = this.eye()
    this.ray = {locus: e, direction: p.sub(e).normalize()}
    await sleep(restMs)
  }

  /** Press and release where the ray is. */
  async click(): Promise<void> {
    this.guts.isDown = true
    await nextFrame()
    await nextFrame()
    await sleep(60)
    this.guts.isDown = false
    await nextFrame()
    await sleep(120)
  }

  /** The pointer leaves everything. */
  async away(restMs: number = 800): Promise<void> {
    this.ray = null
    await sleep(restMs)
  }

  restore(): void {
    this.ray = null
    this.guts.isDown = false
    this.guts.mouseTargetProvider.config.rayProvider = this.real
    delete (this.guts as unknown as {[k: string]: unknown})["isTargeting"]
    this.mouse.enabled = this.wasEnabled
  }
}
