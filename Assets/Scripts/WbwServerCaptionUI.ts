// WbwServerCaptionUI.ts — the person's subtitle (passive view): the top of the conversation strip in
// the line of sight to their face (28 Nov).
// Owns: the line in the language being learned (large) with its meaning underneath (smaller), a speaking
//       indicator, and a small "Repeat?" button (1 Dec: the learner can ask how to ask the person to say
//       it again). Emits onRepeat.
// Must NOT: play audio, time the conversation, or position itself (WbwOrderController does).
// Stable names: ServerCaption, CaptionHu, CaptionEn, CaptionRepeatButton.
import Event, {PublicApi} from "SpectaclesInteractionKit.lspkg/Utils/Event"
import {FlexAlign, FlexJustify} from "SpectaclesUIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexTypes"
import {button, flexBox, image, lineHeightCm, panel, retire, text, textWidthCm, SOFT, useTone, TONE_LIVE} from "./WbwSharedUI"

const ICON_SPEAK = requireAsset("../Icons/volume_up.png") as Texture
const ICON_REPEAT = requireAsset("../Icons/refresh.png") as Texture
const REPEAT_LABEL = "Repeat?"

@component
export class WbwServerCaptionUI extends BaseScriptComponent {
  @ui.label('<span style="color: #60A5FA;">WbwServerCaptionUI – the person\'s subtitle (+ Repeat?)</span>')
  @ui.separator
  @ui.group_start("Settings")
  @input
  @hint("Distance the text is sized for (cm): the conversation strip sits about this far away")
  @widget(new SliderWidget(50, 250, 5))
  readDistanceCm: number = 80

  @input
  @hint("Show the meaning under the line")
  showEnglish: boolean = true
  @ui.group_end

  private root: SceneObject | null = null
  private _onRepeat = new Event<void>()
  /** "Repeat?" was pressed. */
  get onRepeat(): PublicApi<void> { return this._onRepeat.publicApi() }
  /** Line currently shown ("" when hidden). */
  currentHu: string = ""
  currentEn: string = ""
  get isVisible(): boolean { return this.root !== null }
  /** Size (cm) of the subtitle shown (0 when hidden). */
  sizeCm: vec2 = new vec2(0, 0)

  show(hu: string, en: string, canRepeat: boolean = true): void {
    this.hide()
    this.currentHu = hu
    this.currentEn = en
    const d = this.readDistanceCm
    const huW = textWidthCm(hu.length, "Headline2", d) + 0.6
    const enW = textWidthCm(en.length, "Body", d) + 0.6
    const huH = lineHeightCm("Headline2", d), enH = lineHeightCm("Body", d)
    const iconS = Math.min(3, huH)
    const repH = 3, repW = textWidthCm(REPEAT_LABEL.length, "Caption", d, false) + 3.4
    const inner = Math.max(huW + iconS + 1, this.showEnglish ? enW + 1 + repW : repW)
    const W = inner + 3
    const enRowH = Math.max(this.showEnglish ? enH : 0, repH)
    const H = 2 + huH + 0.3 + enRowH
    this.sizeCm = new vec2(W, H)
    useTone(TONE_LIVE)
    const p = panel(this.sceneObject, "ServerCaption", W, H, {gap: 0.3, padX: 1.5, padY: 1, justify: FlexJustify.Center, align: FlexAlign.Center}, true)
    this.root = p.root
    const row = flexBox(p.content, "HuRow", "row", inner, huH, {gap: 1, justify: FlexJustify.Center, align: FlexAlign.Center})
    image(row, "Speaking", ICON_SPEAK, iconS)
    text(row, "CaptionHu", hu, "Headline2", d, {w: huW, h: huH})
    // the meaning, with a small "Repeat?" at its right
    const low = flexBox(p.content, "EnRow", "row", inner, enRowH, {gap: 1, justify: FlexJustify.SpaceBetween, align: FlexAlign.Center})
    if (this.showEnglish) text(low, "CaptionEn", en, "Body", d, {w: inner - repW - 1, h: enH, color: SOFT, align: "left"})
    if (canRepeat) button(low, "CaptionRepeatButton", repW, repH, REPEAT_LABEL, d, () => this._onRepeat.invoke(), {icon: ICON_REPEAT, iconSize: 1.6, role: "Caption"})
  }

  hide(): void {
    retire(this.root, this)
    this.root = null
    this.currentHu = ""
    this.currentEn = ""
    this.sizeCm = new vec2(0, 0)
  }
}
