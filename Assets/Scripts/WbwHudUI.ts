// WbwHudUI.ts — the DEMO stand-ins in the corner of the view (passive view).
// Owns: two small clear cards, low at the left edge, each with a little "DEMO" line over its name:
//       Menu (stands in for looking into the palm, which the Preview has no gesture for: the hand comes up with the
//       small menu in it, or what is open is put down; always there, in every phase and mode) and Said it (stands in for the microphone hearing the learner; only while a reply is due, above Menu).
//       They are not part of the app: neutral clear glass with a thin white edge, never one of the mode colours the
//       app's own panels wear, small, in the corner, quiet until pointed at.
//       3 Dec (learner: "it needs to be very obvious that this is a demo button… not the same color as the rest of
//       the panels… not right in front of my face… almost invisible, easy to miss… but if I want to change the mode…
//       it's always there"): replaces the 1–2 Dec versions, which were invisible and missing before a mode was picked.
// Emits onMenu, onSaidIt. Both cards are built once and never rebuilt, so a press can never be lost.
// Must NOT: own saved words or mode (WbwSession does — pushed in via setters), or decide when a reply
//           is due (WbwMain passes it in with setSaidIt).
// Stable names: Hud, MenuButton, SaidItButton (each with DemoTag and Label). SavedBadge and ModeLabel exist with
//               their Text hidden, so tests can still read the saved count and the mode.
import Event, {PublicApi} from "SpectaclesInteractionKit.lspkg/Utils/Event"
import {ButtonParts, button, image, obj, text} from "./WbwSharedUI"
import {camTransform, shellDistance} from "./WbwSpatial"

const ICON_HAND = requireAsset("../Icons/back_hand.png") as Texture
const ICON_SAID = requireAsset("../Icons/check_circle.png") as Texture
/** Distance (cm): nearer than every panel (menu 55, board 65, cards 68–80), so nothing covers the cards. */
const DIST = 50
/** Card size and where its middle sits in the view at DIST (cm; the view is 14.45 × 16.5 cm to each edge there). */
const CARD_W = 5.0, CARD_H = 2.6, X = -11.35, MENU_Y = -14.6, SAID_Y = -11.1 // 5 Dec: 0.9 cm apart (was 0.4)
const ICON = 1.1
const REST = 0.85

@component
export class WbwHudUI extends BaseScriptComponent {
  @ui.label('<span style="color: #60A5FA;">WbwHudUI – DEMO cards in the corner (Menu, Said it)</span>')

  private root: SceneObject | null = null
  private menu: ButtonParts | null = null
  private said: ButtonParts | null = null
  private savedText: Text | null = null
  private modeText: Text | null = null
  private savedN = 0
  private modeLabel = "—"
  private _onMenu = new Event<void>()
  get onMenu(): PublicApi<void> { return this._onMenu.publicApi() }
  private _onSaidIt = new Event<void>()
  /** The "Said it" demo card was pressed. */
  get onSaidIt(): PublicApi<void> { return this._onSaidIt.publicApi() }
  /** True while the "Said it" demo card is shown. */
  saidItShown: boolean = false
  get isVisible(): boolean { return this.root !== null && this.root.enabled }

  onAwake(): void {
    this.createEvent("LateUpdateEvent").bind(() => this.follow())
  }

  /** Show / hide the "Said it" card above Menu (a reply is due). */
  setSaidIt(on: boolean): void {
    if (on === this.saidItShown) return
    this.saidItShown = on
    if (this.said && !isNull(this.said.so)) this.said.so.enabled = on
  }

  /** Shown from the very first frame and never taken away again. */
  show(): void {
    if (this.root) {
      this.root.enabled = true
      return
    }
    const root = obj(this.sceneObject, "Hud")
    root.createComponent("Component.Canvas")
    this.root = root
    this.menu = this.card(root, "MenuButton", "Menu", ICON_HAND, MENU_Y, () => this._onMenu.invoke())
    this.said = this.card(root, "SaidItButton", "Said it", ICON_SAID, SAID_Y, () => this._onSaidIt.invoke())
    this.said.so.enabled = this.saidItShown
    this.savedText = text(root, "SavedBadge", "", "Subheadline", DIST)
    this.modeText = text(root, "ModeLabel", "", "Caption", DIST)
    this.savedText.enabled = false
    this.modeText.enabled = false
    this.render()
    this.follow()
  }

  setSaved(n: number): void {
    this.savedN = n
    this.render()
  }

  setMode(label: string): void {
    this.modeLabel = label
    this.render()
  }

  /** World centre of the Menu card (tests). */
  get menuWorldPos(): vec3 | null {
    return this.menu && !isNull(this.menu.so) ? this.menu.so.getTransform().getWorldPosition() : null
  }

  private card(root: SceneObject, name: string, label: string, icon: Texture, y: number, onClick: () => void): ButtonParts {
    const b = button(root, name, CARD_W, CARD_H, "", DIST, onClick, {asItem: false, demo: true})
    b.so.getTransform().setLocalPosition(new vec3(X, y, 0))
    const face = obj(b.so, "CardFace", new vec3(0, 0, 0.12)) // not the button's own Face: that one lays its children out in a row
    const im = image(face, "Icon", icon, ICON, ICON, new vec4(1, 1, 1, REST), false)
    im.getSceneObject().getTransform().setLocalPosition(new vec3(-CARD_W / 2 + 0.5 + ICON / 2, 0, 0.05))
    const x0 = -CARD_W / 2 + 0.5 + ICON + 0.35, w = CARD_W / 2 - 0.25 - x0
    // two lines, sized for a nearer distance: smaller than the app's own text
    const tag = text(face, "DemoTag", "DEMO", "Caption", DIST * 0.46, {w: w, h: 0.75, align: "left", onPanel: false, color: new vec4(1, 1, 1, REST)})
    ;(tag as Text & {weight?: number}).weight = 700
    tag.getSceneObject().getTransform().setLocalPosition(new vec3(x0 + w / 2, 0.55, 0.05))
    const lbl = text(face, "Label", label, "Caption", DIST * 0.64, {w: w, h: 1.1, align: "left", onPanel: false, color: new vec4(1, 1, 1, REST)})
    lbl.getSceneObject().getTransform().setLocalPosition(new vec3(x0 + w / 2, -0.42, 0.05))
    lbl.horizontalOverflow = HorizontalOverflow.Shrink
    if (name === "MenuButton") this.menuText = lbl
    const paint = (a: number) => {
      if (isNull(b.so)) return
      const c = new vec4(1, 1, 1, a)
      im.mainPass.baseColor = c
      tag.textFill.color = c
      lbl.textFill.color = c
    }
    b.btn.onHoverEnter.add(() => paint(1))
    b.btn.onHoverExit.add(() => paint(REST))
    return b
  }

  /** What the Menu card does now: "Menu" (the hand comes up) or "Put down". */
  setMenuLabel(s: string): void {
    if (s === this.menuLabel) return
    this.menuLabel = s
    if (this.menuText && !isNull(this.menuText)) this.menuText.text = s
  }

  private menuLabel = "Menu"
  private menuText: Text | null = null

  private render(): void {
    if (this.savedText) this.savedText.text = `Saved: ${this.savedN}`
    if (this.modeText) this.modeText.text = `Mode: ${this.modeLabel}`
  }

  /** Fixed to the corner of the view (in the view's own plane): with easing it drifted across the middle on head turns. */
  private follow(): void {
    if (!this.root) return
    const tr = camTransform(), t = this.sceneObject.getTransform()
    // nose to a wall or a window the cards come nearer (and smaller), or they would be drawn behind it
    const cam = tr.getWorldPosition()
    const out = tr.back.uniformScale(DIST).add(tr.right.uniformScale(X - CARD_W / 2)).add(tr.up.uniformScale(MENU_Y - CARD_H / 2))
    const reach = Math.min(shellDistance(cam, out.normalize()) / out.length, shellDistance(cam, tr.back) / DIST)
    const k = Math.max(0.4, Math.min(1, reach - 0.08))
    t.setWorldPosition(cam.add(tr.back.uniformScale(DIST * k)))
    t.setLocalScale(new vec3(k, k, k))
    t.setWorldRotation(tr.getWorldRotation())
  }
}
