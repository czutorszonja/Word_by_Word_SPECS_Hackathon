// WbwSuggestionUI.ts — the arrival offer (passive view): "Café detected · Kifli Kávézó. Need help here?"
// 28 Nov (learner: "it was not obvious that the Specs recognised I'm in a café… a polite question when
// I go in"): one small card about the learner's need.
// 3 Dec (learner: "shows that it's been detected that you are in this cafe. Do you need help with whatever? So like
// a gentle help to assist you, and easy switch to maybe between languages, easy switch between modes"): the card
// sits low, names what was detected, and offers the ways on: help with ordering, just looking around, practising,
// another language. It wears the neutral app tone and goes by itself when it is not needed (WbwMain).
// Owns: the place line, the question, four buttons and a muted line saying the location is simulated in this demo.
//       Panel sized around its contents. Emits onPick(option) and onHover(option).
// Must NOT: start a mode, hide itself after a pick, pick anything by itself (nothing auto-starts), play
//           audio, or position itself (WbwMain does all of that).
// Stable names: SuggestionPanel, SuggestLead, SuggestPlace, SuggestTitle, SuggestDescription, SuggestLiveButton
//               (Help me order), SuggestLaterButton (Look around), SuggestPracticeButton, SuggestLanguageButton
//               (each button has a scoped Label).
import Event, {PublicApi} from "SpectaclesInteractionKit.lspkg/Utils/Event"
import {Button} from "SpectaclesUIKit.lspkg/Scripts/Components/Button/Button"
import {FlexAlign, FlexJustify} from "SpectaclesUIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexTypes"
import {button, flexBox, lineHeightCm, panel, retire, text, textWidthCm, MUTED, TEXT_SOFT, useTone, TONE_LEARN} from "./WbwSharedUI"
import {CAFE_NAME} from "./WbwVocab"

const ICON_LIVE = requireAsset("../Icons/local_cafe.png") as Texture
const ICON_PRACTICE = requireAsset("../Icons/extension.png") as Texture
const ICON_LANGUAGES = requireAsset("../Icons/translate.png") as Texture

// ── Wording
const PLACE_LEAD = "Café detected"
const QUESTION = "Need help here?"
const YES = "Help me order"
const NOT_NOW = "Look around"
const PRACTISE = "Practise"
const DEMO_NOTE = "Location is simulated in this demo"

// layout (cm): buttons 1.3 cm apart so the ray cannot hit the wrong one
const PAD = 1.3, GAP = 0.4, BTN_GAP = 1.3, BTN_H = 3.0, LEFT_W = 15, RIGHT_W = 13

interface PanelLayout { W: number; H: number; inner: number; leadH: number; placeH: number; qH: number; noteH: number }

@component
export class WbwSuggestionUI extends BaseScriptComponent {
  @ui.label("WbwSuggestionUI – arrival offer: Café detected … Need help here?")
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
  /** A button was pressed: "live" (Help me order) | "later" (Look around) | "practice" | "language". */
  get onPick(): PublicApi<string> { return this._onPick.publicApi() }
  /** The pointed-at option changed ("" = none). */
  get onHover(): PublicApi<string> { return this._onHover.publicApi() }

  /** Option the pointer is on ("" = none, and when hidden). */
  hoveredOption: string = ""
  /** The question shown ("" when hidden). Kept under the old name for tests. */
  descriptionText: string = ""
  /** The place named on the card ("" when hidden). */
  placeName: string = ""
  /** The language button's label ("" when hidden). */
  languageLabel: string = ""
  get isVisible(): boolean { return this.root !== null }
  /** Size (cm) of the panel; valid before the first show(). */
  get sizeCm(): vec2 {
    const m = this.measure()
    return new vec2(m.W, m.H)
  }

  /** Show the offer; `language` is the language being learned, e.g. "Hungarian". */
  show(language: string): void {
    this.hide()
    const gen = this.buildGen
    const m = this.measure(), d = this.viewDistanceCm
    useTone(TONE_LEARN)
    const p = panel(this.sceneObject, "SuggestionPanel", m.W, m.H, {gap: GAP, padX: PAD, padY: PAD, justify: FlexJustify.Center, align: FlexAlign.Center})
    this.root = p.root
    text(p.content, "SuggestLead", PLACE_LEAD, "Caption", d, {w: m.inner, h: m.leadH, color: TEXT_SOFT})
    this.placeName = CAFE_NAME
    text(p.content, "SuggestPlace", CAFE_NAME, "Headline2", d, {w: m.inner, h: m.placeH})
    this.descriptionText = QUESTION
    text(p.content, "SuggestTitle", QUESTION, "Body", d, {w: m.inner, h: m.qH, color: TEXT_SOFT})
    const row = (name: string) => flexBox(p.content, name, "row", m.inner, BTN_H, {gap: BTN_GAP, justify: FlexJustify.Center, align: FlexAlign.Center})
    const add = (parent: SceneObject, name: string, w: number, label: string, option: string, icon?: Texture, primary?: boolean) => {
      const b = button(parent, name, w, BTN_H, label, d, () => this.pick(option, gen), {icon: icon, primary: primary})
      this.watchHover(b.btn, option, gen)
    }
    const r1 = row("SuggestButtons")
    add(r1, "SuggestLiveButton", LEFT_W, YES, "live", ICON_LIVE, true)
    add(r1, "SuggestLaterButton", RIGHT_W, NOT_NOW, "later")
    const r2 = row("SuggestMore")
    this.languageLabel = language
    add(r2, "SuggestLanguageButton", LEFT_W, language, "language", ICON_LANGUAGES)
    add(r2, "SuggestPracticeButton", RIGHT_W, PRACTISE, "practice", ICON_PRACTICE)
    text(p.content, "SuggestDescription", DEMO_NOTE, "Caption", d, {w: m.inner, h: m.noteH, color: MUTED, onPanel: false})
  }

  hide(): void {
    this.buildGen++
    retire(this.root, this)
    this.root = null
    this.descriptionText = ""
    this.placeName = ""
    this.languageLabel = ""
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
    const leadH = lineHeightCm("Caption", d), placeH = lineHeightCm("Headline2", d), qH = lineHeightCm("Body", d)
    const noteH = lineHeightCm("Caption", d, false)
    const inner = Math.max(LEFT_W + BTN_GAP + RIGHT_W, textWidthCm(CAFE_NAME.length, "Headline2", d) + 0.6,
      textWidthCm(DEMO_NOTE.length, "Caption", d, false) + 0.6)
    return {
      W: inner + 2 * PAD,
      H: 2 * PAD + leadH + placeH + qH + 2 * BTN_H + noteH + 5 * GAP + 0.5,
      inner, leadH, placeH, qH, noteH,
    }
  }
}
