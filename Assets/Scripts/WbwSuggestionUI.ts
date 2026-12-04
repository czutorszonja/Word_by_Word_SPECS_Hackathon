// WbwSuggestionUI.ts — the arrival nudge (passive view): "Ordering? I can show you what to say."
// 28 Nov (learner: "it was not obvious that the Specs recognised I'm in a café… a polite question when
// I go in"): one small card about the learner's need.
// 4 Dec (learner: "it still shows the starting panel … make it a bit less decision in one place … a pin and the
// location, cafe detected, and under on a separate panel … do you need help ordering?"): the place is told by the
// pin chip above it (WbwToastUI, shown by WbwMain); this card only offers one thing, help with ordering, and a quiet
// ✕. Practice and the language are in the palm menu. It goes by itself when nobody needs it (WbwMain).
// Owns: the question, its line, Help me order, the ✕ and a muted line saying the location is simulated in this demo.
//       Panel sized around its contents. Emits onPick(option) and onHover(option).
// Must NOT: name the place (the chip does), start a mode, hide itself after a pick, pick anything by itself
//           (nothing auto-starts), play audio, or position itself (WbwMain does all of that).
// Stable names: SuggestionPanel, SuggestTitle, SuggestLead, SuggestDescription (the demo note), SuggestLiveButton
//               (Help me order), SuggestLaterButton (the ✕) (each button has a scoped Label).
import Event, {PublicApi} from "SpectaclesInteractionKit.lspkg/Utils/Event"
import {Button} from "SpectaclesUIKit.lspkg/Scripts/Components/Button/Button"
import {FlexAlign, FlexJustify} from "SpectaclesUIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexTypes"
import {button, flexBox, lineHeightCm, panel, retire, text, textWidthCm, MUTED, TEXT_SOFT, useTone, TONE_LEARN} from "./WbwSharedUI"
import {CAFE_NAME} from "./WbwVocab"

const ICON_LIVE = requireAsset("../Icons/local_cafe.png") as Texture
const ICON_CLOSE = requireAsset("../Icons/close.png") as Texture

// ── Wording
const QUESTION = "Ordering?"
const LINE = "I can show you what to say."
const YES = "Help me order"
const DEMO_NOTE = "Location is simulated in this demo"

// layout (cm): buttons 1.3 cm apart so the ray cannot hit the wrong one
const PAD = 1.3, GAP = 0.4, BTN_GAP = 1.3, BTN_H = 3.0, YES_W = 14

interface PanelLayout { W: number; H: number; inner: number; qH: number; lineH: number; noteH: number }

@component
export class WbwSuggestionUI extends BaseScriptComponent {
  @ui.label("WbwSuggestionUI – arrival nudge: Ordering? I can show you what to say.")
  @ui.separator
  @ui.group_start("Settings")
  @input
  @hint("Viewing distance the text is sized for (cm); WbwMain opens the panel about this far away")
  @widget(new SliderWidget(40, 120, 5))
  viewDistanceCm: number = 70
  @ui.group_end

  private root: SceneObject | null = null
  // bumps on every show() / hide(): events from a retired panel are ignored
  private buildGen = 0
  private _onPick = new Event<string>()
  private _onHover = new Event<string>()
  /** A button was pressed: "live" (Help me order) | "later" (the ✕). */
  get onPick(): PublicApi<string> { return this._onPick.publicApi() }
  /** The pointed-at option changed ("" = none). */
  get onHover(): PublicApi<string> { return this._onHover.publicApi() }

  /** Option the pointer is on ("" = none, and when hidden). */
  hoveredOption: string = ""
  /** The question shown ("" when hidden). Kept under the old name for tests. */
  descriptionText: string = ""
  get isVisible(): boolean { return this.root !== null }
  /** Size (cm) of the panel; valid before the first show(). */
  get sizeCm(): vec2 {
    const m = this.measure()
    return new vec2(m.W, m.H)
  }

  /** Show the nudge. */
  show(): void {
    this.hide()
    const gen = this.buildGen
    const m = this.measure(), d = this.viewDistanceCm
    useTone(TONE_LEARN)
    const p = panel(this.sceneObject, "SuggestionPanel", m.W, m.H, {gap: GAP, padX: PAD, padY: PAD, justify: FlexJustify.Center, align: FlexAlign.Center})
    this.root = p.root
    this.descriptionText = QUESTION
    text(p.content, "SuggestTitle", QUESTION, "Headline2", d, {w: m.inner, h: m.qH})
    text(p.content, "SuggestLead", LINE, "Body", d, {w: m.inner, h: m.lineH, color: TEXT_SOFT})
    const row = flexBox(p.content, "SuggestButtons", "row", m.inner, BTN_H, {gap: BTN_GAP, justify: FlexJustify.Center, align: FlexAlign.Center})
    const yes = button(row, "SuggestLiveButton", YES_W, BTN_H, YES, d, () => this.pick("live", gen), {icon: ICON_LIVE, primary: true})
    this.watchHover(yes.btn, "live", gen)
    const no = button(row, "SuggestLaterButton", BTN_H, BTN_H, "", d, () => this.pick("later", gen), {icon: ICON_CLOSE, iconSize: 1.6})
    this.watchHover(no.btn, "later", gen)
    text(p.content, "SuggestDescription", DEMO_NOTE, "Caption", d, {w: m.inner, h: m.noteH, color: MUTED, onPanel: false})
  }

  hide(): void {
    this.buildGen++
    retire(this.root, this)
    this.root = null
    this.descriptionText = ""
    if (this.hoveredOption !== "") {
      this.hoveredOption = ""
      this._onHover.invoke("")
    }
  }

  private pick(option: string, gen: number): void {
    if (gen !== this.buildGen || !this.root) return
    this._onPick.invoke(option)
  }

  private watchHover(btn: Button, option: string, gen: number): void {
    btn.onHoverEnter.add(() => {
      if (gen === this.buildGen && option !== this.hoveredOption) {
        this.hoveredOption = option
        this._onHover.invoke(option)
      }
    })
    btn.onHoverExit.add(() => {
      if (gen === this.buildGen && this.hoveredOption === option) {
        this.hoveredOption = ""
        this._onHover.invoke("")
      }
    })
  }

  private measure(): PanelLayout {
    const d = this.viewDistanceCm
    const qH = lineHeightCm("Headline2", d), lineH = lineHeightCm("Body", d)
    const noteH = lineHeightCm("Caption", d, false)
    const inner = Math.max(YES_W + BTN_GAP + BTN_H, textWidthCm(LINE.length, "Body", d) + 0.6,
      textWidthCm(DEMO_NOTE.length, "Caption", d, false) + 0.6)
    return {
      W: inner + 2 * PAD,
      H: 2 * PAD + qH + lineH + BTN_H + noteH + 3 * GAP + 0.5,
      inner, qH, lineH, noteH,
    }
  }
}
