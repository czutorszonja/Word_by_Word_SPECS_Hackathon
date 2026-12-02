// WbwHudUI.ts — the "✋ Menu (demo)" button low at the side of the view (passive view).
// Owns: lazy view-follow placement (low-left of view) and the one Menu button, which stands in for
//       the raise-hand gesture (not testable in Preview). Emits onMenu. Once a mode is picked, a small
//       chip above the button names it (HudModeChip) — the one place the mode is named; the cards
//       and panels only wear its colour. The saved words live in the menu it opens.
//       30 Nov (learner: "if it is just a demo button… it should be clearly labelled and not right in
//       front of me"): while the learner is to say a reply, a "Said it (demo)" button sits beside the Menu
//       button, the preview's stand-in for the microphone hearing them. Emits onSaidIt.
//       1 Dec (learner: "these buttons don't exist in the real app… never in front of the face… small,
//       see-through, in the corner"): both stand-ins are one small, faint row pinned to the bottom-left
//       CORNER of the view in every mode, with no mode chip. The offset inputs are no longer used.
// Must NOT: own saved words or mode (WbwSession does — pushed in via setters), or decide when a reply
//           is due (WbwMain passes it in with setSaidIt).
// Stable names: Hud, MenuButton, SaidItButton. SavedBadge and ModeLabel exist with their Text hidden, so tests
//               can still read the saved count and the mode.
import Event, {PublicApi} from "SpectaclesInteractionKit.lspkg/Utils/Event"
import {FlexAlign, FlexJustify} from "SpectaclesUIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexTypes"
import {button, flexBox, panel, retire, ghostButton, text, textWidthCm, useTone, toneOf} from "./WbwSharedUI"
import {camLook, camPos, camTransform} from "./WbwSpatial"

const ICON_HAND = requireAsset("../Icons/back_hand.png") as Texture
/** The button is a stand-in for raising the hand on the glasses. */
const MENU_LABEL = "Menu (demo)"
const ICON_SAID = requireAsset("../Icons/check_circle.png") as Texture
/** Stand-in for the microphone hearing the learner say their reply (on Specs the mic does it). */
const SAID_LABEL = "Said it (demo)"
/** Half-width of the Specs view the chip must stay inside (deg): the 16° view minus a small margin. */
const VIEW_HALF_W_DEG = 15.6
/** Half-height of the Specs view the chip must stay inside (deg): the ~18° view minus a small margin
 *  (2 Dec screenshots: at 13° the row lay over the subtitle instead of in the corner). */
const VIEW_HALF_H_DEG = 17.6
/** Demo stand-ins: small (only the preview mouse needs to hit them) and faint. Stacked, so the pair stays
 *  in the corner instead of reaching under the conversation. Text sized for a nearer distance = smaller. */
const GHOST_H = 1.7, GHOST_ICON = 0.8, GHOST_GAP = 0.2, CORNER_MARGIN_CM = 0.1, GHOST_TEXT = 0.6
/** Use it live: how much the chip rises (cm) at most when it is pushed in from the left edge. */
const D2R = Math.PI / 180

@component
export class WbwHudUI extends BaseScriptComponent {
  @ui.label('<span style="color: #60A5FA;">WbwHudUI – Menu (demo) stand-in button</span>')
  @ui.separator
  @ui.group_start("Settings")
  @input
  @hint("Distance in front of the user (cm)")
  @widget(new SliderWidget(40, 100, 1))
  followDistanceCm: number = 60

  @input
  @hint("Sideways offset from the view centre (cm, negative = left)")
  @widget(new SliderWidget(-30, 30, 0.5))
  offsetRightCm: number = -4

  @input
  @hint("Learn / Practice: vertical offset of the Menu button from eye level (cm, negative = low)")
  @widget(new SliderWidget(-35, 10, 0.5))
  offsetUpCm: number = -19

  @input
  @hint("Use it live: the HUD collapses to a small Menu chip. Sideways offset of the chip (cm, negative = left edge of view)")
  @widget(new SliderWidget(-30, 30, 0.5))
  chipOffsetRightCm: number = -15

  @input
  @hint("Use it live: vertical offset of the Menu chip (cm, negative = low). Low-left keeps it clear of the server, the caption and the phrase cards")
  @widget(new SliderWidget(-35, 10, 0.5))
  chipOffsetUpCm: number = 1   // mid-left: the phrase helper/cards fill the low part, the menu board the top (2026-11-22)

  @input
  @hint("Width of the Menu button on the compact chip (cm); the chip is at least this wide, and wider when the mode name above the button needs it")
  @widget(new SliderWidget(5, 12, 0.1))
  chipWidthCm: number = 7.4

  @input
  @hint("Height of the Menu button on the compact chip (cm); keep at least 3.8 cm so it stays easy to pinch. The mode name sits above it")
  @widget(new SliderWidget(3.8, 6, 0.1))
  chipHeightCm: number = 3.9

  @input
  @hint("How quickly the HUD catches up with head movement (higher = snappier)")
  @widget(new SliderWidget(1, 15, 0.5))
  followSpeed: number = 5
  @ui.group_end

  private root: SceneObject | null = null
  private savedText: Text | null = null
  private modeText: Text | null = null
  private savedN = 0
  private modeLabel = "—"
  private pulseT = -1
  private _onMenu = new Event<void>()
  get onMenu(): PublicApi<void> { return this._onMenu.publicApi() }
  private _onSaidIt = new Event<void>()
  /** "Said it (demo)" was pressed. */
  get onSaidIt(): PublicApi<void> { return this._onSaidIt.publicApi() }
  /** True while the "Said it (demo)" button is shown. */
  saidItShown: boolean = false
  get isVisible(): boolean { return this.root !== null }
  /** True while the HUD is collapsed to the small Menu chip (Use it live). */
  get isCompact(): boolean { return this.compact }
  private compact = false
  // size (cm) of the compact chip as built by show(); 0 until it has been built
  private compactW = 0
  private compactH = 0

  onAwake(): void {
    this.createEvent("UpdateEvent").bind(() => this.follow(false))
  }

  /** Use it live: collapse to a small "Menu" chip (no mode name) at the low-left edge
   *  of the view so the HUD never covers the server, the caption or the phrase cards. Off restores
   *  the full strip. */
  setCompact(on: boolean): void {
    if (on === this.compact) return
    this.compact = on
    if (this.root) this.show()
  }

  /** Show / hide the "Said it (demo)" button above the Menu button (a reply is due). */
  setSaidIt(on: boolean): void {
    if (on === this.saidItShown) return
    this.saidItShown = on
    if (this.root) this.show()
  }

  show(): void {
    this.hide()
    const d = this.followDistanceCm
    useTone(toneOf(this.modeLabel))
    // One small button, low at the side of the view: the stand-in for raising the hand. "(demo)" says
    // so. The current mode and the saved words live in the menu it opens, not here.
    // 1 Dec: the demo stand-ins are not product — one small, faint row in the corner, no mode chip
    const said = this.saidItShown
    const dText = d * GHOST_TEXT
    const bw = (label: string) => textWidthCm(label.length, "Caption", dText, false) + GHOST_ICON + 1.5
    const colW = Math.max(bw(MENU_LABEL), said ? bw(SAID_LABEL) : 0)
    const colH = GHOST_H + (said ? GHOST_H + GHOST_GAP : 0)
    const W = colW + 0.4, H = colH + 0.4
    const p = panel(this.sceneObject, "Hud", W, H, {padX: 0.2, padY: 0.2, justify: FlexJustify.Center, align: FlexAlign.Center}, true, 0)
    this.root = p.root
    this.compactW = W
    this.compactH = H
    const col = flexBox(p.content, "DemoRow", "column", colW, colH, {gap: GHOST_GAP, justify: FlexJustify.Start, align: FlexAlign.Start})
    const ghost = (name: string, w: number, label: string, icon: Texture, onClick: () => void) => {
      const b = button(col, name, w, GHOST_H, label, dText, onClick, {icon: icon, iconSize: GHOST_ICON, role: "Caption"})
      ghostButton(b) // 2 Dec: practically invisible until pointed at
    }
    if (said) ghost("SaidItButton", colW, SAID_LABEL, ICON_SAID, () => this._onSaidIt.invoke())
    ghost("MenuButton", colW, MENU_LABEL, ICON_HAND, () => this._onMenu.invoke())
    // saved count + mode stay as (hidden) text objects so their state is still readable by tests
    this.savedText = text(p.root, "SavedBadge", "", "Subheadline", d)
    this.modeText = text(p.root, "ModeLabel", "", "Caption", d)
    this.savedText.enabled = false
    this.modeText.enabled = false
    this.render()
    this.follow(true)
  }

  /** Tuck the Menu button away while a full panel (the saved-words viewer) is open, so it never covers
   *  that panel's own buttons; it comes back when the panel closes. */
  setSuppressed(on: boolean): void {
    if (this.root && this.root.enabled === on) this.root.enabled = !on
  }

  hide(): void {
    retire(this.root, this)
    this.root = null
    this.savedText = null
    this.modeText = null
  }

  setSaved(n: number): void {
    if (n > this.savedN) this.pulseT = getTime()
    this.savedN = n
    this.render()
  }

  setMode(label: string): void {
    const rebuild = label !== this.modeLabel // the HUD wears the colour of the current mode and names it
    this.modeLabel = label
    if (rebuild && this.root) this.show()
    else this.render()
  }

  /** A mode is picked (the chip above the Menu button names it). */
  private get hasMode(): boolean { return this.modeLabel !== "" && this.modeLabel !== "—" }

  /** World position of the saved badge (target for the word card's fly-to animation). */
  getBadgeWorldPos(): vec3 {
    return this.sceneObject.getTransform().getWorldPosition().add(new vec3(0, 0, 0))
  }

  private render(): void {
    if (this.savedText) this.savedText.text = `Saved: ${this.savedN}`
    if (this.modeText) this.modeText.text = `Mode: ${this.modeLabel}`
  }

  private target(): vec3 {
    // 1 Dec: pinned to the bottom-left corner of the view (in the view's own plane), in every mode
    const d = this.followDistanceCm
    const tr = camTransform()
    const halfW = d * Math.tan(VIEW_HALF_W_DEG * D2R), halfH = d * Math.tan(VIEW_HALF_H_DEG * D2R)
    const w = this.compactW > 0 ? this.compactW : 10, h = this.compactH > 0 ? this.compactH : GHOST_H
    const x = -halfW + w / 2 + CORNER_MARGIN_CM, y = -halfH + h / 2 + CORNER_MARGIN_CM
    return camPos().add(camLook().uniformScale(d)).add(tr.right.uniformScale(x)).add(tr.up.uniformScale(y))
  }

  /** The placement before 1 Dec (mid-left / low-left by mode), kept for reference; unused. */
  private oldTarget(): vec3 {
    const look = camLook()
    // The small button sits at the left edge: low (offsetUpCm) as the brief says, clear of the word
    // card, the practice board and the menu board on the wall; in Use it live (compact) the phrase
    // helper and cards fill the low part of the view, so it rises to mid-left (chipOffsetUpCm),
    // beside the server rather than over the board above him. (2026-11-22: one shared upper-left spot
    // covered the word card's word, the practice board's title and the menu board's drinks.)
    // The offsets place a chip of chipWidthCm x chipHeightCm; a larger built chip keeps that chip's
    // left and bottom edge and grows to the right and upward.
    let right = this.chipOffsetRightCm, up = this.compact ? this.chipOffsetUpCm : this.offsetUpCm
    // 28 Nov: no rise when looking down any more. It kept the chip off the phrase helper lying on the
    // counter; the helper now floats in front and the conversation sits under the server's face, so
    // rising only pushed the chip into that strip
    const lookRise = 0
    if (this.compactW > 0) {
      right += (this.compactW - this.chipWidthCm) / 2
      up += (this.compactH - Math.max(3.8, this.chipHeightCm)) / 2
    }
    // keep the whole chip inside the narrow Specs view (27 Nov screenshots: its left side, the hand icon,
    // was cut off at the edge); in Use it live the pushed-in chip rises a little so it stays clear of the
    // server's caption, which starts just right of it at chest height
    const halfView = this.followDistanceCm * Math.tan(VIEW_HALF_W_DEG * D2R)
    const halfChip = (this.compactW > 0 ? this.compactW : this.chipWidthCm) / 2
    const minRight = -halfView + halfChip
    let pushRise = 0
    if (right < minRight) {
      // (28 Nov: no rise in Use it live any more: the caption no longer sits beside his chest, and the rise
      //  pushed the chip onto the phrase card floating above the ingredients)
      right = minRight
    }
    up += Math.max(lookRise, pushRise) // the larger of the two, never both (both put it at the top edge)
    return camPos().add(look.uniformScale(this.followDistanceCm))
      .add(camTransform().right.uniformScale(right))
      .add(new vec3(0, up, 0))
  }

  private follow(_snap: boolean): void {
    if (!this.root) return
    const t = this.sceneObject.getTransform()
    const goal = this.target()
    // locked to the corner of the view: with easing it drifted across the middle on every head turn
    t.setWorldPosition(goal)
    t.setWorldRotation(camTransform().getWorldRotation())
    if (this.pulseT > 0) {
      const e = (getTime() - this.pulseT) / 0.4
      const s = e >= 1 ? 1 : 1 + 0.18 * Math.sin(e * Math.PI)
      if (e >= 1) this.pulseT = -1
      t.setLocalScale(new vec3(s, s, s))
    }
  }
}
