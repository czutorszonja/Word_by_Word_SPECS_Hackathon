// WbwPalmMenuUI.ts — the small menu in the palm (passive view).
// 4 Dec (learner, after trying Specs: "the menu was basically right in my palm … home, sounds … then I would look up
// and see the full menu"; "any way I can pull up and put down the menu … see a hand, it is on the hand").
// Owns: four round buttons on the palm: Home (put everything away), the language, Sound, Menu (the full menu, where
//       the learner looks), and, in the Lens Studio preview only, a picture of the learner's own left hand under them
//       (the preview has no hands; on the glasses the real hand is seen and no hand is drawn). The hand comes up
//       from below and goes down again; it keeps its height, so looking up from it leaves it behind: onLookUp.
// Emits onMenu, onLanguage, onSound, onHome, onLookUp.
// Must NOT: open anything itself, or decide when the hand is up (WbwMain does: raise, carry, lower).
// Stable names: PalmMenu, PalmHand (preview), PalmHomeButton, PalmLanguageButton, PalmSoundButton, PalmMenuButton
//               (each with Label).
import Event, {PublicApi} from "SpectaclesInteractionKit.lspkg/Utils/Event"
import {Interactable} from "SpectaclesInteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
import {RoundedRectangleVisual} from "SpectaclesUIKit.lspkg/Scripts/Visuals/RoundedRectangle/RoundedRectangleVisual"
import {ButtonParts, TONE_LEARN, button, image, obj, text, useTone} from "./WbwSharedUI"
import {camLookFlat, camPos, camTransform, faceRotation, shellDistance} from "./WbwSpatial"

const HAND = requireAsset("../Hand/PalmHand.png") as Texture
const ICON_HOME = requireAsset("../Icons/home.png") as Texture
const ICON_LANG = requireAsset("../Icons/translate.png") as Texture
const ICON_SOUND = requireAsset("../Icons/volume_up.png") as Texture
const ICON_MUTED = requireAsset("../Icons/volume_off.png") as Texture
const ICON_MENU = requireAsset("../Icons/apps.png") as Texture

/** Arm's length (cm), and where the palm's middle sits below and right of where the learner looked (cm). */
const DIST = 50, DOWN = 8.5, RIGHT = 2.5
/** The picture (cm): an adult hand at its real size; its palm's middle is this far from the picture's. */
// 7 Dec: the palm (fingers' roots to the wrist crease, thumb left out) is about 7 x 8 cm, its middle 0.3 cm right of
// and 2.2 cm above the picture's middle (measured on PalmHand.png)
const HAND_W = 16.95, HAND_H = 31.5, HAND_X = -0.3, HAND_Y = -2.2
// 7 Dec (learner: "they look a little bit outside of the palm"; on Specs they sit right inside it): the four buttons
// take 6 cm, well inside the palm (5 Dec they were 3.3 + 0.7 = 7.3 cm, out over its edges)
const BTN = 2.8, GAP = 0.4, ICON = 1.2
/** Looking up from the palm: this many degrees above where the hand came up, for this long (s). */
const LOOK_UP_DEG = 14, LOOK_UP_SEC = 0.35
const RISE_SEC = 0.3, BELOW = 24
const PITCH_DOWN = 30, PITCH_UP = 45

@component
export class WbwPalmMenuUI extends BaseScriptComponent {
  @ui.label('<span style="color: #60A5FA;">WbwPalmMenuUI – the small menu in the palm</span>')

  private root: SceneObject | null = null
  private hand: SceneObject | null = null
  private sound: ButtonParts | null = null
  private lang: ButtonParts | null = null
  private up = 0 // 0 down … 1 up
  private wanted = false
  private pictured = false
  private at: vec3 | null = null // the real palm (glasses)
  private pitch0 = 0 // rad
  private lookFrom = 0 // rad: what "looking up" is measured from
  private lookedUpAt = -1
  private raisedAt = 0
  private hoverCount = 0

  private _onMenu = new Event<void>()
  private _onLanguage = new Event<void>()
  private _onSound = new Event<void>()
  private _onHome = new Event<void>()
  private _onLookUp = new Event<void>()
  get onMenu(): PublicApi<void> { return this._onMenu.publicApi() }
  get onLanguage(): PublicApi<void> { return this._onLanguage.publicApi() }
  get onSound(): PublicApi<void> { return this._onSound.publicApi() }
  get onHome(): PublicApi<void> { return this._onHome.publicApi() }
  /** The learner looked up from the palm. */
  get onLookUp(): PublicApi<void> { return this._onLookUp.publicApi() }
  /** The hand is up (its buttons can be pressed). */
  get isUp(): boolean { return this.wanted }
  /** The preview's hand is drawn. */
  get handShown(): boolean { return !!this.hand && this.hand.enabled && !!this.root && this.root.enabled }
  get hovered(): boolean { return this.hoverCount > 0 }

  onAwake(): void {
    this.createEvent("LateUpdateEvent").bind(() => this.tick())
  }

  /** The hand comes up in front of where the learner looks. `pictured`: draw the hand (the preview has none). */
  raise(pictured: boolean, language: string, soundOn: boolean): void {
    this.build()
    this.setLanguage(language)
    this.setSound(soundOn)
    this.pictured = pictured
    if (this.hand) this.hand.enabled = pictured
    if (this.block) this.block.enabled = pictured
    if (!this.wanted) {
      const y = Math.asin(Math.max(-1, Math.min(1, camTransform().back.y)))
      this.pitch0 = Math.max(-PITCH_DOWN * MathUtils.DegToRad, Math.min(PITCH_UP * MathUtils.DegToRad, y))
      this.lookFrom = Math.max(y, this.pitch0)
      this.raisedAt = getTime()
      this.lookedUpAt = -1
    }
    this.wanted = true
    this.root!.enabled = true
    this.place()
  }

  /** Glasses: keep the buttons beside the real palm. */
  carry(pos: vec3): void {
    // still while a button is pointed at
    if (this.hoverCount > 0 && this.at) return
    this.at = this.at ? vec3.lerp(this.at, pos, Math.min(1, getDeltaTime() * 12)) : pos
  }

  lower(): void {
    this.wanted = false
    if (this.block) this.block.enabled = false
    this.hoverCount = 0
    if (!this.pictured) this.up = 0
  }

  setLanguage(name: string): void {
    if (this.lang && this.lang.so) this.label(this.lang, name)
  }

  setSound(on: boolean): void {
    if (!this.sound) return
    this.label(this.sound, on ? "Sound" : "Muted")
    const im = this.sound.icon
    if (im && !isNull(im)) im.mainPass.baseTex = on ? ICON_SOUND : ICON_MUTED
  }

  /** Is this point behind the hand or its buttons, seen from here? Then pointing means the hand. */
  covers(p: vec3): boolean {
    if (!this.root || !this.root.enabled || !this.wanted) return false
    const inv = this.root.getTransform().getInvertedWorldTransform()
    const a = inv.multiplyPoint(camPos()), b = inv.multiplyPoint(p)
    if (a.z * b.z >= 0) return false
    const k = a.z / (a.z - b.z), x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k
    const g = BTN + GAP
    if (Math.abs(x) <= g && Math.abs(y) <= g) return true
    // palm and fingers, then the wrist and the sleeve
    return this.pictured && ((x > -7 && x < 4.6 && y > -5 && y < 5) || (x > -4 && x < 4.6 && y >= 5 && y < 13) || (x > -3.4 && x < 5 && y > -18 && y <= -5))
  }

  private label(b: ButtonParts, s: string): void {
    const so = b.so
    for (let i = 0; i < so.getChildrenCount(); i++) {
      const c = so.getChild(i)
      if (c.name !== "PalmFace") continue
      for (let j = 0; j < c.getChildrenCount(); j++) {
        const t = c.getChild(j).getComponent("Component.Text") as Text
        if (t) t.text = s
      }
    }
  }

  private build(): void {
    if (this.root) return
    const root = obj(this.sceneObject, "PalmMenu")
    root.createComponent("Component.Canvas")
    this.root = root
    const im = image(root, "PalmHand", HAND, HAND_W, HAND_H, new vec4(1, 1, 1, 1), false)
    this.hand = im.getSceneObject()
    this.hand.getTransform().setLocalPosition(new vec3(HAND_X, HAND_Y, -0.4))
    const tag = text(this.hand.getParent(), "PalmDemoTag", "DEMO hand", "Caption", DIST * 0.46, {w: 5, h: 0.8, align: "center", onPanel: false, color: new vec4(0.25, 0.15, 0.1, 0.85)})
    tag.getSceneObject().getTransform().setLocalPosition(new vec3(0.3, -6.6, 0))
    this.demoTag = tag.getSceneObject()
    // a press on the hand itself is for the hand: nothing behind it is pressed through it
    this.block = obj(root, "PalmBlock", new vec3(-1.2, 3.6, -0.6))
    const col = this.block.createComponent("Physics.ColliderComponent") as ColliderComponent
    const box = Shape.createBoxShape()
    box.size = new vec3(10.4, 18, 0.3)
    col.shape = box
    col.fitVisual = false
    this.block.createComponent(Interactable.getTypeName())
    useTone(TONE_LEARN)
    const s = (BTN + GAP) / 2
    this.round("PalmHomeButton", "Home", ICON_HOME, -s, s, () => this._onHome.invoke())
    this.lang = this.round("PalmLanguageButton", "Language", ICON_LANG, s, s, () => this._onLanguage.invoke())
    this.sound = this.round("PalmSoundButton", "Sound", ICON_SOUND, -s, -s, () => this._onSound.invoke())
    this.round("PalmMenuButton", "Menu", ICON_MENU, s, -s, () => this._onMenu.invoke())
  }

  private demoTag: SceneObject | null = null
  private block: SceneObject | null = null

  private round(name: string, label: string, icon: Texture, x: number, y: number, onClick: () => void): ButtonParts {
    const b = button(this.root!, name, BTN, BTN, "", DIST, () => { if (this.wanted) onClick() }, {asItem: false})
    b.so.getTransform().setLocalPosition(new vec3(x, y, 0.15))
    const shape = () => {
      const v = b.btn.visual as unknown as RoundedRectangleVisual
      if (v) v.cornerRadius = BTN / 2
    }
    if (b.btn.visual) shape()
    else b.btn.onInitialized.add(shape)
    const face = obj(b.so, "PalmFace", new vec3(0, 0, 0.12)) // not the button's own Face: that lays its children out in a row
    b.icon = image(face, "Icon", icon, ICON, ICON, new vec4(1, 1, 1, 1), false)
    b.icon.getSceneObject().getTransform().setLocalPosition(new vec3(0, 0.3, 0.05))
    const t = text(face, "Label", label, "Caption", DIST * 0.52, {w: BTN - 0.5, h: 0.8, align: "center", onPanel: false})
    t.horizontalOverflow = HorizontalOverflow.Shrink
    t.getSceneObject().getTransform().setLocalPosition(new vec3(0, -0.66, 0.05))
    b.btn.onHoverEnter.add(() => { this.hoverCount++ })
    b.btn.onHoverExit.add(() => { this.hoverCount = Math.max(0, this.hoverCount - 1) })
    return b
  }

  private tick(): void {
    if (!this.root || !this.root.enabled) return
    const dt = getDeltaTime()
    this.up = Math.max(0, Math.min(1, this.up + (this.wanted ? dt : -dt) / RISE_SEC))
    if (!this.wanted && this.up <= 0) {
      this.root.enabled = false
      this.at = null
      return
    }
    this.place()
    if (!this.wanted) return
    const y = Math.asin(Math.max(-1, Math.min(1, camTransform().back.y)))
    const above = y - this.lookFrom > LOOK_UP_DEG * MathUtils.DegToRad && getTime() - this.raisedAt > RISE_SEC
    if (!above) this.lookedUpAt = -1
    else if (this.lookedUpAt < 0) this.lookedUpAt = getTime()
    else if (getTime() - this.lookedUpAt >= LOOK_UP_SEC) {
      this.lookedUpAt = -1
      this._onLookUp.invoke()
    }
  }

  private place(): void {
    const t = this.root!.getTransform(), cam = camPos()
    if (this.demoTag) this.demoTag.enabled = this.pictured
    if (!this.pictured) {
      if (!this.at) return
      t.setLocalScale(vec3.one())
      t.setWorldPosition(this.at)
      t.setWorldRotation(faceRotation(this.at, cam))
      return
    }
    // it turns with the learner's body (yaw) and keeps the height it came up at
    const f = camLookFlat(), c = Math.cos(this.pitch0), s = Math.sin(this.pitch0)
    const dir = f.uniformScale(c).add(new vec3(0, s, 0))
    const upv = f.uniformScale(-s).add(new vec3(0, c, 0))
    const right = new vec3(-f.z, 0, f.x)
    // nose to a wall the hand comes nearer, and smaller, or it would be drawn behind it
    const k = Math.max(0.5, Math.min(1, (shellDistance(cam, dir) - 4) / DIST))
    const e = 1 - (1 - this.up) * (1 - this.up)
    const down = DOWN + BELOW * (1 - e)
    const pos = cam.add(dir.uniformScale(DIST).add(upv.uniformScale(-down)).add(right.uniformScale(RIGHT)).uniformScale(k))
    t.setLocalScale(new vec3(k, k, k))
    t.setWorldPosition(pos)
    t.setWorldRotation(quat.lookAt(dir.uniformScale(-1), upv))
  }
}
