// WbwServerCaptionUI.ts — the person's subtitle (passive view): the top of the conversation strip in
// the line of sight to their face (28 Nov).
// Owns: the line in the language being learned (large) with its meaning underneath (smaller). No icon
//       (5 Dec: a speaker symbol beside it looked like a button to hear it again). Nothing to press: it is read, the way you read a subtitle (4 Dec, learner: a
//       "Repeat?" button that makes the person say it again the same way is not real life; it was removed).
// Must NOT: play audio, time the conversation, or position itself (WbwOrderController does).
// Stable names: ServerCaption, CaptionHu, CaptionEn.
import {FlexAlign, FlexJustify} from "SpectaclesUIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexTypes"
import {flexBox, lineHeightCm, panel, retire, text, textWidthCm, SOFT, useTone, TONE_LIVE} from "./WbwSharedUI"

@component
export class WbwServerCaptionUI extends BaseScriptComponent {
  @ui.label('<span style="color: #60A5FA;">WbwServerCaptionUI – the person\'s subtitle</span>')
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
  /** Line currently shown ("" when hidden). */
  currentHu: string = ""
  currentEn: string = ""
  get isVisible(): boolean { return this.root !== null }
  /** Size (cm) of the subtitle shown (0 when hidden). */
  sizeCm: vec2 = new vec2(0, 0)

  show(hu: string, en: string): void {
    this.hide()
    this.currentHu = hu
    this.currentEn = en
    const d = this.readDistanceCm
    const huW = textWidthCm(hu.length, "Headline2", d) + 0.6
    // 7 Dec (learner: the meaning is what a visitor understands, so it is as important): the English line is the
    // same size as the Hungarian, only lighter (regular, not bold)
    const enW = textWidthCm(en.length, "Headline2", d) + 0.6
    const huH = lineHeightCm("Headline2", d), enH = lineHeightCm("Headline2", d)
    const inner = Math.max(huW, this.showEnglish ? enW : 0)
    const W = inner + 3
    const H = 2 + huH + (this.showEnglish ? 0.3 + enH : 0)
    this.sizeCm = new vec2(W, H)
    useTone(TONE_LIVE)
    const p = panel(this.sceneObject, "ServerCaption", W, H, {gap: 0.3, padX: 1.5, padY: 1, justify: FlexJustify.Center, align: FlexAlign.Center}, true)
    this.root = p.root
    const row = flexBox(p.content, "HuRow", "row", inner, huH, {gap: 1, justify: FlexJustify.Center, align: FlexAlign.Center})
    text(row, "CaptionHu", hu, "Headline2", d, {w: huW, h: huH})
    // the meaning underneath
    if (this.showEnglish) {
      const t = text(p.content, "CaptionEn", en, "Headline2", d, {w: inner, h: enH, color: SOFT})
      ;(t as Text & {weight?: number}).weight = 500
    }
  }

  hide(): void {
    retire(this.root, this)
    this.root = null
    this.currentHu = ""
    this.currentEn = ""
    this.sizeCm = new vec2(0, 0)
  }
}
