// WbwModeMenuUI.ts — the hand menu (passive view): Learn / Practice / Use it live, Words saved, Languages.
// Owns: a slim row of controls (sound, close), three mode tiles, each in its own mode colour, with plain icons (the
//       tile of the mode that is on shows its selected state: deeper fill and outline; pressing it turns the mode off again,
//       pointing always works), a "Words saved" button that opens the saved-words viewer and the language being
//       learned (a press switches it). Panel sized around its contents. Emits onPick(mode), onWords, onLanguages and onClose.
// Must NOT: change the mode itself (WbwMain does) or position itself (WbwMain makes it follow the gaze).
// Stable names: ModeMenu, ModeLearnButton, ModePracticeButton, ModeUseLiveButton, ModeMenuCloseButton,
//               SoundToggleButton, WordsSavedButton, LanguagesButton.
import Event, {PublicApi} from "SpectaclesInteractionKit.lspkg/Utils/Event"
import {Button} from "SpectaclesUIKit.lspkg/Scripts/Components/Button/Button"
import {FlexAlign, FlexJustify} from "SpectaclesUIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexTypes"
import {button, ButtonParts, flexBox, panel, retire, setTextColor, setToggleLater, useTone, Tone, TONE_LEARN, TONE_LIVE, TONE_PRACTICE} from "./WbwSharedUI"

// plain, neutral icons (no graduation cap, no jigsaw piece): a sign that names things, review again, the café
const ICON_LEARN = requireAsset("../Icons/signpost.png") as Texture
const ICON_PRACTICE = requireAsset("../Icons/refresh.png") as Texture
const ICON_LIVE = requireAsset("../Icons/forum.png") as Texture // speech bubbles: help in a conversation, anywhere (not only a café)
const ICON_CLOSE = requireAsset("../Icons/close.png") as Texture
const ICON_WORDS = requireAsset("../Icons/bookmark_add.png") as Texture
const ICON_SOUND = requireAsset("../Icons/volume_up.png") as Texture
const ICON_LANGUAGES = requireAsset("../Icons/translate.png") as Texture // Material "translate"

/** Practice tile while the learner is in a conversation: named, dim and not pressable (2 Dec, learner: the word
 *  matching appeared "while talking to someone"). */
const PRACTICE_WAITS = "Practice words later"
const DIM = 0.65

const MODE_NAMES: {[m: string]: string} = {learn: "Learn", practice: "Practice", live: "Use it live"}

@component
export class WbwModeMenuUI extends BaseScriptComponent {
  @ui.label("WbwModeMenuUI – Learn / Practice / Use it live + Words saved")
  @ui.separator
  @ui.group_start("Settings")
  @input
  @hint("Viewing distance the text is sized for (cm)")
  @widget(new SliderWidget(40, 100, 5))
  viewDistanceCm: number = 55

  @input
  @hint("Width of each mode tile (cm)")
  @widget(new SliderWidget(12, 30, 0.5))
  buttonWidthCm: number = 15
  @ui.group_end

  private root: SceneObject | null = null
  private buttons: {[mode: string]: Button} = {}
  private practice: ButtonParts | null = null
  private activeMode = ""
  private hoverCount = 0
  private _onPick = new Event<string>()
  private _onWords = new Event<void>()
  private _onSound = new Event<boolean>()
  /** The sound toggle changed (arg: sound on). */
  get onSound(): PublicApi<boolean> { return this._onSound.publicApi() }
  /** The sound toggle's state as last shown. */
  soundOn: boolean = true
  private _onLanguages = new Event<void>()
  private _onClose = new Event<void>()
  get onPick(): PublicApi<string> { return this._onPick.publicApi() }
  /** "Words saved" was pressed: open the saved-words viewer. */
  get onWords(): PublicApi<void> { return this._onWords.publicApi() }
  /** "Languages" was pressed: open the language settings. */
  get onLanguages(): PublicApi<void> { return this._onLanguages.publicApi() }
  get onClose(): PublicApi<void> { return this._onClose.publicApi() }
  get isVisible(): boolean { return this.root !== null }
  /** True while the pointer is on one of the menu's buttons (the follow pauses then). */
  get hovered(): boolean { return this.hoverCount > 0 }

  /** Asked at the moment of the press (the tile itself is only refreshed once a frame). */
  onAskWaits: () => boolean = () => this.practiceWaits
  /** True while the Practice tile waits for the conversation to end. */
  practiceWaits: boolean = false

  /** Practice waits (or may be picked again). Safe to call every frame. */
  setPracticeWaits(on: boolean): void {
    if (on === this.practiceWaits) return
    this.practiceWaits = on
    this.paintPractice()
  }

  private paintPractice(): void {
    const b = this.practice
    if (!b || isNull(b.so)) return
    b.btn.inactive = this.practiceWaits
    if (this.practiceWaits) this.paintInactiveLater(b.btn)
    const a = this.practiceWaits ? DIM : 1
    if (b.label) {
      b.label.text = this.practiceWaits ? PRACTICE_WAITS : MODE_NAMES.practice
      const c = b.label.textFill.color
      setTextColor(b.label, new vec4(c.x, c.y, c.z, a))
    }
    if (b.icon) {
      const c = b.icon.mainPass.baseColor as vec4
      b.icon.mainPass.baseColor = new vec4(c.x, c.y, c.z, a)
    }
  }

  /** UIKit paints a new toggle in its default state on start, whatever `inactive` says: set it again after that. */
  private paintInactiveLater(btn: Button): void {
    const ev = this.createEvent("DelayedCallbackEvent") as DelayedCallbackEvent
    ev.bind(() => {
      if (isNull(btn) || !this.practiceWaits) return
      btn.inactive = false
      btn.inactive = true
    })
    ev.reset(0.02)
  }

  /** `activeMode` "learn" | "practice" | "live" | "none". `activeLabel` is no longer shown (the tile of the mode that
   *  is on shows it: its selected state); kept so callers stay valid. */
  show(activeMode: string, activeLabel: string, soundOn: boolean = true, language: string = "Languages"): void {
    this.hide()
    this.activeMode = activeMode
    const d = this.viewDistanceCm
    const pad = 1.4, gap = 1.1, tileH = 3.8, closeS = 3.4 // 5 Dec: gap 0.9 → 1.1 (about 1.4 cm at 70 cm)
    const inner = this.buttonWidthCm + closeS + 1
    const W = inner + 2 * pad
    // a slim row of controls, three mode tiles, then Words saved and Languages side by side: five full rows would
    // not fit the Specs view at 55 cm (the Languages row was cut off at the bottom)
    const H = 2 * pad + closeS + 4 * tileH + 4 * gap + 0.6
    useTone(TONE_LEARN)
    const p = panel(this.sceneObject, "ModeMenu", W, H, {gap: gap, padX: pad, padY: pad, justify: FlexJustify.Center, align: FlexAlign.Center})
    this.root = p.root
    // controls only, at the right (no mode header: the tile of the mode that is on shows it)
    const head = flexBox(p.content, "Header", "row", inner, closeS, {gap: 1, justify: FlexJustify.SpaceBetween, align: FlexAlign.Center})
    flexBox(head, "Spacer", "row", inner - 2 * closeS - 2, closeS)
    // sound is optional (1 Dec): on = toggled; muting never stops the help from working
    this.soundOn = soundOn
    const snd = button(head, "SoundToggleButton", closeS, closeS, "", d, () => {
      this.soundOn = !this.soundOn
      setToggleLater(snd.btn, this.soundOn, this)
      this._onSound.invoke(this.soundOn)
    }, {icon: ICON_SOUND, iconSize: 1.9, toggle: true})
    snd.btn.isOn = soundOn
    this.track(snd.btn)
    this.track(button(head, "ModeMenuCloseButton", closeS, closeS, "", d, () => this._onClose.invoke(), {icon: ICON_CLOSE, iconSize: 1.9}).btn)
    // each mode tile wears its own mode colour (with its name, never colour alone); the one that is on is
    // selected (deeper fill, outline) and keeps its own icon, so every icon says what the button is for
    const entries: [string, string, string, Texture, Tone][] = [
      ["learn", "ModeLearnButton", "Learn", ICON_LEARN, TONE_LEARN],
      ["practice", "ModePracticeButton", "Practice", ICON_PRACTICE, TONE_PRACTICE],
      ["live", "ModeUseLiveButton", "Use it live", ICON_LIVE, TONE_LIVE],
    ]
    this.buttons = {}
    for (const [mode, name, label, icon, tn] of entries) {
      const on = mode === activeMode
      const b = button(p.content, name, inner, tileH, label, d, () => this.pick(mode), {icon: icon, toggle: true, iconSize: 2.4, tone: tn})
      b.btn.isOn = on
      this.buttons[mode] = b.btn
      if (mode === "practice") this.practice = b
      this.track(b.btn)
    }
    if (this.practiceWaits) this.paintPractice()
    // one row: the saved words (browsable by category, date added or A–Z) and the language being learned
    const half = (inner - gap) / 2
    const row = flexBox(p.content, "MoreRow", "row", inner, tileH, {gap: gap, justify: FlexJustify.Center, align: FlexAlign.Center})
    this.track(button(row, "WordsSavedButton", half, tileH, "Words saved", d, () => this._onWords.invoke(), {icon: ICON_WORDS, iconSize: 2.2}).btn)
    this.track(button(row, "LanguagesButton", half, tileH, language, d, () => this._onLanguages.invoke(), {icon: ICON_LANGUAGES, iconSize: 2.2}).btn)
  }

  hide(): void {
    retire(this.root, this)
    this.root = null
    this.buttons = {}
    this.practice = null
    this.hoverCount = 0
  }

  private pick(mode: string): void {
    if (mode === "practice" && this.onAskWaits()) {
      this.setPracticeWaits(true)
      // the press flipped the tile itself: show the mode that is really on
      for (const m in this.buttons) setToggleLater(this.buttons[m], m === this.activeMode, this)
      return
    }
    const on = mode === this.activeMode ? "none" : mode // the one that is on: off again, just looking around
    for (const m in this.buttons) setToggleLater(this.buttons[m], m === on, this)
    this._onPick.invoke(on)
  }

  private track(btn: Button): void {
    btn.onHoverEnter.add(() => { this.hoverCount++ })
    btn.onHoverExit.add(() => { this.hoverCount = Math.max(0, this.hoverCount - 1) })
  }
}
