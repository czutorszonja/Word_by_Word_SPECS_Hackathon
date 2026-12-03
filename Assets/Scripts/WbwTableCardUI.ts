// WbwTableCardUI.ts — the large number card standing on one café table (passive view).
// Owns: a ~15 x 10 cm card with the table number (readable from ~3 m). Every card is a button that reads its
//       number out (3 Dec: in any mode, also a taken table's); only a free table can be chosen ("Sit here").
//       Shows a "8 = nyolc" translation pop-up above the card for a few seconds.
//       3 Dec (implementation brief: "looking at a number to translate it must not commit me to that table"):
//       the pop-up of a free table has its own "Sit here" button; only that chooses the table (onChosen).
//       The chosen table's card says "your table". Occupied tables say "foglalt · taken".
// Must NOT: play audio or decide anything about the order (WbwOrderController does).
// Stable names: TableNumberButton_<n> (empty tables), TableNumberCard_<n> (occupied),
//               TableTranslation_<n> (pop-up), TableChooseButton_<n> (Sit here), TableMine_<n>.
import Event, {PublicApi} from "SpectaclesInteractionKit.lspkg/Utils/Event"
import {Button} from "SpectaclesUIKit.lspkg/Scripts/Components/Button/Button"
import {FlexAlign, FlexJustify} from "SpectaclesUIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexTypes"
import {button, flexBox, lineHeightCm, obj, panel, retire, text, textWidthCm, GOLD, SOFT, useTone, TONE_LIVE} from "./WbwSharedUI"
import {camPos, horizDist} from "./WbwSpatial"

const GOLD_BRIGHT = new vec4(1.0, 0.92, 0.6, 1)

@component
export class WbwTableCardUI extends BaseScriptComponent {
  @ui.label('<span style="color: #60A5FA;">WbwTableCardUI – table number card (+ translation pop-up)</span>')
  @ui.separator
  @ui.group_start("Settings")
  @input
  @hint("Table number shown on the card")
  tableNumber: number = 8

  @input
  @hint("Empty table: the card is a selectable button. Occupied: plain card.")
  selectable: boolean = true

  @input
  @hint("Card size in cm (brief: about 15 x 10 cm)")
  cardSizeCm: vec2 = new vec2(15, 10)

  @input
  @hint("Seconds the translation pop-up stays visible")
  @widget(new SliderWidget(1, 10, 0.5))
  popupSeconds: number = 4
  @ui.group_end

  private popup: SceneObject | null = null
  private popupHideAt = -1
  private popupH = 0
  private _onSelected = new Event<number>()
  private _onChosen = new Event<number>()
  private mine: SceneObject | null = null
  /** World centre of the number card (is it in sight?). */
  get cardPos(): vec3 { return this.sceneObject.getTransform().getWorldPosition() }
  /** The number card was pressed: read it (does not choose the table). */
  get onSelected(): PublicApi<number> { return this._onSelected.publicApi() }
  /** "Sit here" was pressed: the learner chose this table. */
  get onChosen(): PublicApi<number> { return this._onChosen.publicApi() }
  /** Text of the translation pop-up currently shown ("" when hidden). */
  popupText: string = ""
  /** True while the pop-up offers "Sit here". */
  offersChoice: boolean = false
  /** True while this is the learner's chosen table. */
  isMine: boolean = false

  onAwake(): void {
    // Build at start (not awake) so UIKit Button/BackPlate sizes apply like runtime-built UI.
    this.createEvent("OnStartEvent").bind(() => this.build())
    this.createEvent("UpdateEvent").bind(() => {
      if (this.popup && this.popupHideAt > 0 && getTime() > this.popupHideAt) this.hideTranslation()
      this.scalePopup()
    })
  }

  /** `offerChoice`: a free table that is not the learner's yet gets "Sit here" (it then stays a little longer). */
  showTranslation(line: string, offerChoice: boolean = false): void {
    this.hideTranslation()
    this.popupText = line
    // world-space popup above a table seen from ~2-3 m: sized for that distance directly (no READ_BOOST)
    const d = 220
    const lineH = lineHeightCm("Title2", d, true, 1)
    const btnW = 26, btnH = 9
    const W = Math.max(textWidthCm(line.length, "Title2", d, true, 1), offerChoice ? btnW : 0) + 4
    const H = lineH + 2.4 + (offerChoice ? btnH + 1.2 : 0)
    useTone(TONE_LIVE)
    const p = panel(this.sceneObject, `TableTranslation_${this.tableNumber}`, W, H, {gap: 1.2, justify: FlexJustify.Center, align: FlexAlign.Center}, true)
    this.popupH = H
    this.popup = p.root
    this.scalePopup()
    text(p.content, "Line", line, "Title2", d, {h: lineH + 0.4, boost: 1})
    this.offersChoice = offerChoice
    if (offerChoice) {
      const row = flexBox(p.content, "Choose", "row", W - 4, btnH, {gap: 0, justify: FlexJustify.Center, align: FlexAlign.Center})
      button(row, `TableChooseButton_${this.tableNumber}`, btnW, btnH, "Sit here", d, () => this._onChosen.invoke(this.tableNumber), {primary: true})
    }
    this.popupHideAt = getTime() + this.popupSeconds * (offerChoice ? 2 : 1)
  }

  /** Read from the counter (~4 m) the pop-up grows with the distance, so "Sit here" stays readable and easy to
   *  point at; it shrinks back to its own size as the learner walks up to the table. */
  private scalePopup(): void {
    if (!this.popup || isNull(this.popup)) return
    const k = Math.max(1, Math.min(1.7, horizDist(camPos(), this.sceneObject.getTransform().getWorldPosition()) / 250))
    const t = this.popup.getTransform()
    t.setLocalScale(new vec3(k, k, k))
    t.setLocalPosition(new vec3(0, this.cardSizeCm.y / 2 + (this.popupH * k) / 2 + 1, 0.5))
  }

  /** Mark (or unmark) this as the learner's chosen table: a small "your table" under the number. */
  setMine(on: boolean): void {
    this.isMine = on
    if (this.mine) this.mine.enabled = on
  }

  hideTranslation(): void {
    retire(this.popup, this)
    this.popup = null
    this.popupHideAt = -1
    this.popupText = ""
    this.offersChoice = false
  }

  private build(): void {
    const w = this.cardSizeCm.x, h = this.cardSizeCm.y
    const n = `${this.tableNumber}`
    const holder = obj(this.sceneObject, "Card")
    holder.createComponent("Component.Canvas")
    let face: SceneObject
    if (this.selectable) {
      const so = obj(holder, `TableNumberButton_${n}`)
      const btn = so.createComponent(Button.getTypeName()) as Button
      btn.size = new vec3(w, h, 1)
      btn.onInitialized.add(() => { btn.size = new vec3(w, h, 1) })
      btn.onTriggerUp.add(() => this._onSelected.invoke(this.tableNumber))
      face = obj(so, "Face", new vec3(0, 0, 0.6))
      this.label(face, "Free", "szabad · free", 70, 1, new vec3(0, -h / 2 + 1.4, 0), SOFT)
    } else {
      const so = obj(holder, `TableNumberCard_${n}`)
      const btn = so.createComponent(Button.getTypeName()) as Button
      btn.size = new vec3(w, h, 1)
      btn.onInitialized.add(() => { btn.size = new vec3(w, h, 1) })
      btn.onTriggerUp.add(() => this._onSelected.invoke(this.tableNumber))
      face = obj(so, "Face", new vec3(0, 0, 0.6))
      // 3 Dec: free and taken tables read differently at a glance, not only by colour
      this.label(face, "Taken", "foglalt · taken", 70, 1, new vec3(0, -h / 2 + 1.4, 0), SOFT)
    }
    if (this.selectable) {
      this.mine = obj(holder, `TableMine_${n}`, new vec3(0, -h / 2 - 2.2, 0.6))
      this.label(this.mine, "Mine", "your table", 70, 1, vec3.zero(), GOLD_BRIGHT)
      this.mine.enabled = this.isMine
    }
    // The number: large enough to read from ~3 m (text size is capped, so scale the label)
    const numScale = (h * 0.62) / (200 / 43.886)
    this.label(face, "Number", n, 200, numScale, new vec3(0, 0.9, 0), this.selectable ? GOLD_BRIGHT : SOFT)
  }

  private label(parent: SceneObject, name: string, s: string, size: number, scale: number, pos: vec3, color: vec4): void {
    const so = obj(parent, name, pos)
    so.getTransform().setLocalScale(new vec3(scale, scale, 1))
    const t = so.createComponent("Component.Text") as Text
    t.text = s
    t.size = size
    t.depthTest = true
    t.horizontalAlignment = HorizontalAlignment.Center
    t.verticalAlignment = VerticalAlignment.Center
    t.horizontalOverflow = HorizontalOverflow.Overflow
    t.verticalOverflow = VerticalOverflow.Overflow
    t.textFill.color = color
  }
}
