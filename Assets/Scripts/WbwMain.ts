// WbwMain.ts — Word by Word orchestrator (entry point).
// Owns: start-up sequence (build café → host the views that are not wired + the voice detector →
//       setup panel → arrival: walk up to the door → the offer "Looks like you're at Kifli Kávézó.
//       Want help ordering?" (28 Nov: replaces the "Café detected (demo)" toast and the mode tiles);
//       no mode starts by itself), the mode menu (opened from the "✋ Menu" stand-in), mode switching, the
//       saved-words viewer and the language settings (both opened from the menu), the
//       hand-off of a word card's "How do I ask?" word, and the WbwSession instance. Exposes
//       readable session and arrival state for tests.
//       3 Dec: the chosen language pair is remembered, so the setup panel shows only on the first start
//       (the pair stays in the menu's Languages); re-selecting Use it live never restarts a conversation in
//       progress; the saved-words viewer shows the real save dates ("date unknown" for words saved before
//       dates were kept, "demo sample" for the demo's street and park words).
// Expects @inputs: the UI modules (setup, toast, HUD, mode menu), the café builder, the three
//       mode controllers and the audio controller — all wired by the scene bootstrap. Optional:
//       the arrival suggestion panel (created at start if empty) and a Microphone Audio asset
//       (empty = only the Said it button ends a speak turn).
// Must NOT: build UI, create text, or implement mode logic (each controller owns its mode). For a
//       view that is not wired it only creates the empty host object and the view component.
import {WbwSetupPanelUI} from "./WbwSetupPanelUI"
import {WbwToastUI} from "./WbwToastUI"
import {WbwHudUI} from "./WbwHudUI"
import {WbwModeMenuUI} from "./WbwModeMenuUI"
import {WbwSuggestionUI} from "./WbwSuggestionUI"
import {WbwNameLabelUI} from "./WbwNameLabelUI"
import {WbwPhraseHelperUI} from "./WbwPhraseHelperUI"
import {WbwSpeakPromptUI} from "./WbwSpeakPromptUI"
import {WbwWordListUI, WordListEntry} from "./WbwWordListUI"
import {WbwLanguagesUI} from "./WbwLanguagesUI"
import {CAFE_CATEGORY, EARLIER_WORDS, wordById} from "./WbwVocab"
import {PICTURES} from "./WbwIllustrations"
import {WORD_ICONS} from "./WbwWordIcons"
import {WbwCafeBuilder} from "./WbwCafeBuilder"
import {WbwDoor} from "./WbwDoor"
import {WbwLearnController} from "./WbwLearnController"
import {WbwOrderController} from "./WbwOrderController"
import {WbwPracticeController} from "./WbwPracticeController"
import {WbwAudioController} from "./WbwAudioController"
import {WbwVoiceActivity} from "./WbwVoiceActivity"
import {MODE_LABEL, Mode, WbwSession} from "./WbwSession"
import {camLook, camPos, camRightFlat, horizDist, inView, lazyFollowStep, placeFacingUser} from "./WbwSpatial"
import {WbwRaiseHand} from "./WbwRaiseHand"

// Arrival placement: distance in front of the user and height relative to the gaze line (cm).
const TOAST_DIST = 80, TOAST_UP = 14
const SUGGEST_DIST = 70, SUGGEST_UP = -3
/** The toast's own shrink-fade (WbwToastUI), then a short pause before the suggestion appears (s). */
const TOAST_FADE_SEC = 0.35, SUGGEST_PAUSE_SEC = 0.3
/** Option the arrival suggestion recommends: nothing is saved yet, so Learn comes first. */
const SUGGESTED_OPTION = "learn"
/** The menu and the saved-words viewer follow the gaze at this distance / height (cm). */
const MENU_DIST = 55, MENU_UP = -3
// 80 cm: at 72 cm the 38 cm viewer filled the whole width of the Specs view (27 Nov screenshots)
const WORDS_DIST = 80, WORDS_UP = -2

@component
export class WbwMain extends BaseScriptComponent {
  @ui.label('<span style="color: #60A5FA;">WbwMain – Word by Word café (setup, menu, modes)</span>')
  @ui.separator
  @ui.group_start("References")
  @input @hint("Language setup panel") setupPanel!: WbwSetupPanelUI
  @input @hint("'Café detected (demo)' toast") toast!: WbwToastUI
  @input @hint("HUD with the ✋ Menu stand-in button") hud!: WbwHudUI
  @input @hint("Mode menu") modeMenu!: WbwModeMenuUI
  @input @hint("Café builder (virtual café stand-in)") cafe!: WbwCafeBuilder
  @input @hint("Learn mode controller") learn!: WbwLearnController
  @input @hint("Use it live controller") order!: WbwOrderController
  @input @hint("Practice controller") practice!: WbwPracticeController
  @input @hint("Audio controller") audio!: WbwAudioController
  @input @allowUndefined @hint("Arrival suggestion panel (Learn / Practice / Use it live / Later). Empty = created at start") suggestion: WbwSuggestionUI | undefined
  @input @allowUndefined @hint("Saved-words viewer (opened from the menu's Words saved). Empty = created at start") wordList: WbwWordListUI | undefined
  @input @allowUndefined @hint("Language settings (opened from the menu's Languages). Empty = created at start") languages: WbwLanguagesUI | undefined
  @input @allowUndefined @hint("Microphone Audio asset (Asset Browser → + → Microphone Audio) for 'say it out loud' in Use it live. Empty = only the Said it button ends a speak turn") micAudio: AudioTrackAsset | undefined
  @ui.group_end
  @ui.group_start("Settings")
  @input
  @hint("Stand-in for location recognition, shown after setup")
  toastText: string = "Café detected (demo)"

  @input
  @hint("Seconds the toast stays (brief: about 3 s)")
  @widget(new SliderWidget(1, 8, 0.5))
  toastSeconds: number = 3

  @input
  @hint("Mode entered by itself after the toast. Used only when the arrival suggestion is off or setup is skipped")
  @widget(new ComboBoxWidget([new ComboBoxItem("Learn", "learn"), new ComboBoxItem("Use it live", "live"), new ComboBoxItem("Practice", "practice"), new ComboBoxItem("None (menu only)", "none")]))
  firstMode: string = "learn"

  @input
  @hint("Distance of the setup panel in front of the user (cm) — brief: ~70 cm")
  @widget(new SliderWidget(40, 110, 1))
  setupDistanceCm: number = 70

  @input
  @hint("On Specs: raising an open hand (palm toward you) opens the mode menu next to it. The HUD Menu button is the preview stand-in.")
  raiseHandOpensMenu: boolean = true

  @input
  @hint("Skip the setup panel, the walk-in and the suggestion (handy while iterating): toast, then the first mode")
  skipSetup: boolean = false

  @input
  @hint("Remember the chosen language pair: the setup panel shows only on the first start (change it in the menu's Languages)")
  rememberLanguages: boolean = true
  @ui.group_end
  @ui.group_start("Arrival")
  @input
  @hint("After the toast, offer Learn / Practice / Use it live / Later and wait for a pick: no mode starts by itself and the HUD stays hidden until then. Off = the first mode (Settings) starts by itself after the toast")
  arrivalSuggestion: boolean = true

  @input
  @hint("The toast appears once the learner has walked this far after Start (cm)...")
  @widget(new SliderWidget(0, 300, 5))
  toastAfterWalkCm: number = 80

  @input
  @hint("...or this many seconds after Start, whichever comes first")
  @widget(new SliderWidget(0, 6, 0.1))
  toastFallbackSec: number = 1.5

  @input
  @hint("Starting outside: the offer appears when the learner comes this close to the café door (cm)...")
  @widget(new SliderWidget(50, 400, 5))
  offerAtDoorCm: number = 170

  @input
  @hint("...or this many seconds after Start if they stay outside (location recognition knows the café anyway)")
  @widget(new SliderWidget(3, 60, 1))
  offerFallbackSec: number = 15

  @input
  @hint("Kiosk only: seconds on the suggestion panel after which the suggested option is picked by itself. 0 = never (nothing starts by itself)")
  @widget(new SliderWidget(0, 60, 1))
  suggestAutoPickSec: number = 0
  @ui.group_end

  private session = new WbwSession()
  private door: WbwDoor | null = null
  private doorChecked = false
  private raiseHand: WbwRaiseHand | null = null
  private walkStart: vec3 = vec3.zero()
  private walkT0 = 0
  private toastT0 = 0
  private suggestT0 = 0
  private toastFollowing = false
  private suggestFollowing = false
  private menuFollowing = false
  private wordsFollowing = false
  private languagesFollowing = false

  // ── readable state for tests ──
  get currentMode(): string { return this.session.mode }
  get currentModeLabel(): string { return MODE_LABEL[this.session.mode] }
  get savedWords(): string[] { return this.session.saved }
  get savedCount(): number { return this.session.savedCount }
  get setupComplete(): boolean { return this.session.setupComplete }
  get menuOpen(): boolean { return this.modeMenu ? this.modeMenu.isVisible : false }
  /** True while the saved-words viewer is open. */
  get wordListOpen(): boolean { return !!this.wordList && this.wordList.isVisible }
  /** True while the language settings are open. */
  get languagesOpen(): boolean { return !!this.languages && this.languages.isVisible }
  /** Number of mode switches this session. */
  modeSwitches: number = 0
  /** Arrival: "setup" → "walkIn" → "toast" → "suggest" → "done". */
  arrivalPhase: string = "setup"
  /** True while the arrival suggestion panel is up. */
  get suggestionVisible(): boolean { return !!this.suggestion && this.suggestion.isVisible }
  /** Option picked on the arrival offer: "live" (Yes, help me order) | "later" (Not now) ("" = none). */
  suggestionPick: string = ""
  /** What brought up the arrival offer: "door" | "walk" | "timeout", or "skip" when the arrival was skipped ("" = not yet). */
  toastTrigger: string = ""
  /** Horizontal distance walked since Start, measured until the toast appears (cm). */
  walkedSinceStartCm: number = 0
  /** The "say it out loud" detector, created at start (null if it could not be created). */
  vad: WbwVoiceActivity | null = null
  /** True when this start skipped the setup panel because the pair was remembered. */
  setupSkippedAsRemembered: boolean = false
  private forceSetupPanel = false
  private started = false

  getSession(): WbwSession { return this.session }

  onAwake(): void {
    const missing = ["setupPanel", "toast", "hud", "modeMenu", "cafe", "learn", "order", "practice", "audio"]
      .filter((k) => !(this as unknown as {[k: string]: unknown})[k])
    if (missing.length > 0) {
      print(`WbwMain: required @input not wired: ${missing.join(", ")} — check the scene bootstrap.`)
      return
    }
    this.createEvent("OnStartEvent").bind(() => this.start())
  }

  private start(): void {
    this.cafe.build()
    // views and the detector come first: the controllers subscribe to them in init()
    this.ensureViews()
    this.createVoiceDetector()
    this.learn.init(this.session, this.audio, this.hud, this.cafe.learnables)
    // no mode yet (outside, before going in): the street and park words from earlier outings answer to pointing
    if (this.session.mode === "none") this.learn.setPointMode("review")
    this.order.init(this.session, this.audio, this.learn, this.vad)
    this.practice.init(this.session, this.audio, this.cafe, this.order, () => this.selectMode("none"))
    this.session.onSavedChanged.add((s) => this.hud.setSaved(s.length))
    this.session.onModeChanged.add((m) => this.applyMode(m))
    this.hud.onMenu.add(() => this.toggleMenu())
    // the preview's stand-in for the microphone: "Said it (demo)" in the corner, next to Menu (demo)
    this.hud.onSaidIt.add(() => this.order.saidIt())
    this.modeMenu.onAskWaits = () => this.practiceWaits
    this.modeMenu.onPick.add((m) => this.selectMode(m as Mode))
    this.modeMenu.onClose.add(() => this.modeMenu.hide())
    this.modeMenu.onWords.add(() => this.openWordList())
    this.modeMenu.onLanguages.add(() => this.openLanguages())
    if (this.languages) this.languages.onClose.add(() => this.languages!.hide())
    if (this.wordList) {
      this.wordList.onClose.add(() => this.wordList!.hide())
      this.wordList.onPlay.add((e) => this.audio.playVoice(e.audio))
    }
    this.setupPanel.onConfirm.add(() => this.confirmSetup())
    // "Use it live →" on a word card: carry the word, then switch mode (the order controller reads it once).
    // The label's "Use this word" / "Add" buttons need no wiring here: order.init() subscribes learn.onUse / onAdd.
    // "How do I ask?" on a word card: in Use it live the help shows the phrase at once; from Learn it
    // opens Use it live with that thing (1 Dec: contextual, not a generic hand-off)
    this.learn.onUseLive.add((id) => {
      if (this.session.mode === "live") {
        this.order.askFor(id)
        return
      }
      this.session.setLiveEntry("card", id)
      this.selectMode("live")
    })
    this.modeMenu.onSound.add((on) => this.audio.setMuted(!on))
    if (this.suggestion) this.suggestion.onPick.add((o) => this.onSuggestionPick(o))
    // HUD: in Use it live collapse to a small Menu chip (low-left) so it never covers the server or cards
    this.createEvent("UpdateEvent").bind(() => {
      this.hud.setCompact(this.order.active)
      this.hud.setSaidIt(this.order.active && this.order.saidItDue)
      this.tickArrival()
      this.followOpenPanels()
    })
    if (this.raiseHandOpensMenu) {
      this.raiseHand = new WbwRaiseHand()
      this.createEvent("UpdateEvent").bind(() => this.checkRaisedHand())
    }
    print(`WbwMain: camera start at ${camPos()} looking ${camLook()}`)
    this.started = true
    if (this.skipSetup) {
      this.confirmSetup(true)
      return
    }
    // 3 Dec: the pair was chosen on an earlier start: no welcome panel, straight to the walk-in
    if (this.rememberLanguages && this.session.setupRemembered && !this.forceSetupPanel) {
      this.setupSkippedAsRemembered = true
      print("WbwMain: language pair remembered (English → Hungarian); setup panel skipped")
      this.confirmSetup()
      return
    }
    this.showSetupPanel()
  }

  private showSetupPanel(): void {
    this.setupPanel.show()
    placeFacingUser(this.setupPanel.getSceneObject(), inView(this.setupDistanceCm, -7))
  }

  /** Tests: show the language setup at start even if the pair was remembered (the scenarios drive it). If
   *  the start already skipped it, it comes back now, before anything else has happened. */
  showSetupAgain(): void {
    this.forceSetupPanel = true
    if (!this.started || !this.setupSkippedAsRemembered || this.session.mode !== "none") return
    if (this.arrivalPhase !== "walkIn") return
    this.setupSkippedAsRemembered = false
    this.session.setupComplete = false
    this.arrivalPhase = "setup"
    this.showSetupPanel()
  }

  // ── runtime views and the voice detector ──

  /** Host every view the scene did not wire: an empty object under the UI root plus the view component.
   *  Such a view keeps its code-default settings; wire one in the scene to tune it in the inspector. */
  private ensureViews(): void {
    const made: string[] = []
    if (!this.learn.nameLabel) {
      this.hostView("NameLabelRoot", made, (so) => { this.learn.nameLabel = so.createComponent(WbwNameLabelUI.getTypeName()) as WbwNameLabelUI })
    }
    if (!this.order.phraseHelper) {
      this.hostView("PhraseHelperRoot", made, (so) => { this.order.phraseHelper = so.createComponent(WbwPhraseHelperUI.getTypeName()) as WbwPhraseHelperUI })
    }
    if (!this.order.speakPrompt) {
      this.hostView("SpeakPromptRoot", made, (so) => { this.order.speakPrompt = so.createComponent(WbwSpeakPromptUI.getTypeName()) as WbwSpeakPromptUI })
    }
    if (!this.wordList) {
      this.hostView("WordListRoot", made, (so) => { this.wordList = so.createComponent(WbwWordListUI.getTypeName()) as WbwWordListUI })
    }
    if (!this.languages) {
      this.hostView("LanguagesRoot", made, (so) => { this.languages = so.createComponent(WbwLanguagesUI.getTypeName()) as WbwLanguagesUI })
    }
    if (!this.suggestion) {
      this.hostView("SuggestionRoot", made, (so) => { this.suggestion = so.createComponent(WbwSuggestionUI.getTypeName()) as WbwSuggestionUI })
    }
    if (made.length > 0) print(`WbwMain: views not wired in the scene, created at start: ${made.join(", ")}`)
  }

  /** A failure is logged and leaves that view missing: its controller guards every use. */
  private hostView(name: string, made: string[], create: (host: SceneObject) => void): void {
    try {
      const so = global.scene.createSceneObject(name)
      const uiRoot = this.hud.getSceneObject().getParent()
      so.setParent(uiRoot ? uiRoot : this.sceneObject)
      create(so)
      made.push(name)
    } catch (e) {
      print(`WbwMain: could not create ${name}: ${e}`)
    }
  }

  /** The detector has no scene wiring: it is created here and gets the audio controller as its playback
   *  gate (it never counts the Lens's own clips) and the optional Microphone Audio asset. No asset, or no
   *  detector at all = Said-it-only mode. The inspector toggle is WbwOrderController.voiceDetection. */
  private createVoiceDetector(): void {
    try {
      const vad = this.sceneObject.createComponent(WbwVoiceActivity.getTypeName()) as WbwVoiceActivity
      vad.init(this.audio, this.micAudio)
      vad.setVoiceDetection(this.order.voiceDetection)
      this.vad = vad
    } catch (e) {
      this.vad = null
      print(`WbwMain: no voice detector (${e}); only the Said it button ends a speak turn`)
    }
  }

  // ── arrival: setup → walkIn → toast → suggest → done ──

  /** Start was pressed. `skipArrival` (or the suggestion switched off): toast now, HUD now, then the
   *  first mode by itself. Otherwise the learner walks in and nothing starts until they pick. */
  private confirmSetup(skipArrival: boolean = false): void {
    if (this.session.setupComplete) return
    this.session.setupComplete = true
    this.session.rememberSetup()
    this.audio.playSfx("ToastPop")
    this.setupPanel.hide()
    if (skipArrival || !this.arrivalSuggestion || !this.suggestion) {
      this.arrivalPhase = "done"
      this.toastTrigger = "skip"
      this.hud.show()
      this.hud.setSaved(this.session.savedCount)
      this.hud.setMode(MODE_LABEL[this.session.mode])
      const ev = this.createEvent("DelayedCallbackEvent") as DelayedCallbackEvent
      ev.bind(() => {
        if (this.session.mode === "none" && this.firstMode !== "none") this.selectMode(this.firstMode as Mode)
      })
      ev.reset(0.2)
      return
    }
    // the HUD stays hidden until a pick
    this.arrivalPhase = "walkIn"
    this.walkStart = camPos()
    this.walkT0 = getTime()
    this.walkedSinceStartCm = 0
  }

  /** Every frame. Plays no voice; the only sounds of the arrival are ToastPop and the pick's UiClick. */
  private tickArrival(): void {
    if (this.arrivalPhase === "walkIn") {
      this.walkedSinceStartCm = horizDist(camPos(), this.walkStart)
      const waited = getTime() - this.walkT0
      let trigger = ""
      const door = this.cafe.startedOutside ? this.findDoor() : null
      if (door) {
        // outside: the glasses recognise the café as the learner reaches its door
        const dp = door.getSceneObject().getTransform().getWorldPosition()
        if (horizDist(camPos(), dp) <= this.offerAtDoorCm) trigger = "door"
        else if (waited >= this.offerFallbackSec) trigger = "timeout"
      } else if (this.walkedSinceStartCm >= this.toastAfterWalkCm) {
        trigger = "walk"
      } else if (waited >= this.toastFallbackSec) {
        trigger = "timeout"
      }
      if (!trigger) return
      this.toastTrigger = trigger
      print(`WbwMain: arrival → offer (${trigger}, walked ${Math.round(this.walkedSinceStartCm)} cm)`)
      this.showSuggestion()
    } else if (this.arrivalPhase === "toast") {
      // the toast keeps up with a walking learner instead of being left behind
      if (this.toast.isVisible) {
        this.toastFollowing = lazyFollowStep(this.toast.getSceneObject(), TOAST_DIST, TOAST_UP, getDeltaTime(), this.toastFollowing)
      }
      if (getTime() - this.toastT0 >= this.toastSeconds + TOAST_FADE_SEC + SUGGEST_PAUSE_SEC) this.showSuggestion()
    } else if (this.arrivalPhase === "suggest") {
      const s = this.suggestion
      if (!s || !s.isVisible) {
        // the panel did not come up: never leave the learner without the HUD and its Menu
        if (getTime() - this.suggestT0 > 1) {
          print("WbwMain: the suggestion panel is not visible; showing the HUD instead")
          this.finishArrival()
        }
        return
      }
      // frozen while a button on it is pointed at, so the target never slides out from under the pointer
      this.suggestFollowing = lazyFollowStep(s.getSceneObject(), SUGGEST_DIST, SUGGEST_UP, getDeltaTime(), this.suggestFollowing, s.hoveredOption !== "")
      if (this.suggestAutoPickSec > 0 && getTime() - this.suggestT0 >= this.suggestAutoPickSec) this.onSuggestionPick(SUGGESTED_OPTION)
    }
  }

  private showSuggestion(): void {
    if (!this.suggestion) {
      this.finishArrival()
      return
    }
    this.arrivalPhase = "suggest"
    this.audio.playSfx("ToastPop")
    this.suggestion.show(this.session.savedCount, SUGGESTED_OPTION)
    placeFacingUser(this.suggestion.getSceneObject(), inView(SUGGEST_DIST, SUGGEST_UP))
    this.suggestFollowing = false
    this.suggestT0 = getTime()
    print("WbwMain: arrival → offer: want help ordering? (waiting for a pick)")
  }

  /** Yes (live) or Not now (later) on the arrival offer. "later" leaves the mode at "none": the Menu has every mode. */
  private onSuggestionPick(o: string): void {
    if (this.arrivalPhase !== "suggest") return
    this.suggestionPick = o
    this.audio.playSfx("UiClick")
    this.finishArrival()
    print(`WbwMain: arrival → done (picked ${o})`)
    if (o === "live") this.session.setLiveEntry("menu", "")
    if (o === "learn" || o === "practice" || o === "live") this.selectMode(o as Mode)
  }

  /** The café door (WbwDoor under the café's entrance), or null. */
  private findDoor(): WbwDoor | null {
    if (this.doorChecked) return this.door
    this.doorChecked = true
    const root = this.cafe.entrance
    if (!root) return null
    const walk = (so: SceneObject): WbwDoor | null => {
      const d = so.getComponent(WbwDoor.getTypeName()) as WbwDoor
      if (d) return d
      for (let i = 0; i < so.getChildrenCount(); i++) {
        const r = walk(so.getChild(i))
        if (r) return r
      }
      return null
    }
    this.door = walk(root)
    return this.door
  }

  /** Ends the arrival for good (the suggestion never comes back): the panel goes, the HUD shows. */
  private finishArrival(): void {
    if (this.suggestion) this.suggestion.hide()
    this.arrivalPhase = "done"
    if (!this.hud.isVisible) {
      this.hud.show()
      this.hud.setSaved(this.session.savedCount)
      this.hud.setMode(MODE_LABEL[this.session.mode])
    }
  }

  /** Raised open hand → menu next to the palm. It stays where it opened: the hand can drop. */
  private checkRaisedHand(): void {
    if (!this.raiseHand || !this.session.setupComplete || this.arrivalPhase !== "done") return
    const palm = this.raiseHand.update()
    if (!palm || this.modeMenu.isVisible) return
    this.openMenuAt(palm.add(new vec3(0, 14, 0)).add(camPos().sub(palm).normalize().uniformScale(4)))
  }

  /** Open/close the mode menu (what the "✋ Menu" stand-in does). */
  toggleMenu(): void {
    if (this.modeMenu.isVisible) {
      this.modeMenu.hide()
      return
    }
    // opened on purpose, so it comes into view and then follows the gaze (followOpenPanels)
    this.openMenuAt(inView(MENU_DIST, MENU_UP))
  }

  private openMenuAt(pos: vec3): void {
    this.audio.playSfx("ToastPop")
    if (this.wordList) this.wordList.hide()
    if (this.languages) this.languages.hide()
    this.modeMenu.setPracticeWaits(this.practiceWaits)
    this.modeMenu.show(this.session.mode, MODE_LABEL[this.session.mode], !this.audio.muted)
    placeFacingUser(this.modeMenu.getSceneObject(), pos)
    this.menuFollowing = false
  }

  /** The menu's "Words saved": the saved-words viewer replaces the menu, on its first step (how to look at them). */
  openWordList(): void {
    if (!this.wordList) return
    this.modeMenu.hide()
    this.audio.playSfx("UiClick")
    this.wordList.show(this.wordEntries())
    placeFacingUser(this.wordList.getSceneObject(), inView(WORDS_DIST, WORDS_UP))
    this.wordsFollowing = false
  }

  /** The menu's "Languages": the language settings replace the menu (I speak / I'm learning). */
  openLanguages(): void {
    if (!this.languages) return
    this.modeMenu.hide()
    if (this.wordList) this.wordList.hide()
    this.audio.playSfx("UiClick")
    this.languages.show()
    placeFacingUser(this.languages.getSceneObject(), inView(WORDS_DIST, WORDS_UP))
    this.languagesFollowing = false
  }

  /** The wearer's saved words (with their real save dates) plus the demo's street and park sample words. */
  wordEntries(): WordListEntry[] {
    const out: WordListEntry[] = []
    const now = this.session.now()
    const dayStart = (t: number) => Math.floor(t / 86400000)
    this.session.saved.forEach((id, i) => {
      const w = wordById(id)
      if (!w) return
      const r = this.session.record(id)
      const at = r ? r.firstSavedAt : null
      // unknown date (saved before dates were kept): listed as the oldest, labelled, never given a made-up date
      const daysAgo = at === null ? 9999 : Math.max(0, dayStart(now) - dayStart(at))
      out.push({id: w.id, hu: w.hu, en: w.en, audio: w.audio, picture: PICTURES[w.picture] ?? null, category: CAFE_CATEGORY, daysAgo, order: i,
                tag: at === null ? "date unknown" : undefined})
    })
    for (const e of EARLIER_WORDS) {
      out.push({id: e.id, hu: e.hu, en: e.en, audio: e.audio, picture: WORD_ICONS[e.icon] ?? null, category: e.category, daysAgo: e.daysAgo, order: 0, tag: "demo sample"})
    }
    return out
  }

  /** An open menu or word list follows where the user looks, and stays still while a button on it is pointed at. */
  private followOpenPanels(): void {
    const dt = getDeltaTime()
    const viewerOpen = this.wordListOpen || this.languagesOpen
    this.hud.setSuppressed(viewerOpen) // the viewer's own Back/Close buttons sit where the Menu chip floats
    this.practice.board.setTucked(viewerOpen) // the viewers open at 80 cm, behind a practice board at 65 cm
    if (this.modeMenu.isVisible) {
      this.modeMenu.setPracticeWaits(this.practiceWaits) // it may be picked as soon as the goodbye is said
      this.menuFollowing = lazyFollowStep(this.modeMenu.getSceneObject(), MENU_DIST, MENU_UP, dt, this.menuFollowing, this.modeMenu.hovered)
    }
    if (this.wordList && this.wordList.isVisible) {
      this.wordsFollowing = lazyFollowStep(this.wordList.getSceneObject(), WORDS_DIST, WORDS_UP, dt, this.wordsFollowing, this.wordList.hovered)
    }
    if (this.languages && this.languages.isVisible) {
      this.languagesFollowing = lazyFollowStep(this.languages.getSceneObject(), WORDS_DIST, WORDS_UP, dt, this.languagesFollowing, this.languages.hovered)
    }
  }

  /** Practice waits while the learner is talking with the person (a board in front of him; 2 Dec). A round already
   *  open stays. */
  get practiceWaits(): boolean {
    return this.session.mode !== "practice" && this.order.inConversation
  }

  /** Switch mode (closes the menu). Saved words are kept across switches. Any mode chosen before the
   *  arrival is over ends it: setup counts as confirmed and the suggestion is not shown. */
  selectMode(m: Mode): void {
    if (m === "practice" && this.practiceWaits) {
      print("WbwMain: Practice waits until the conversation is over")
      return
    }
    this.modeMenu.hide()
    if (!this.session.setupComplete) this.confirmSetup(true)
    if (this.arrivalPhase !== "done") this.finishArrival()
    if (m === this.session.mode) {
      // re-selecting the active mode restarts it (e.g. a new Practice set)
      this.applyMode(m, true)
      return
    }
    this.session.setMode(m)
  }

  private applyMode(m: Mode, restart: boolean = false): void {
    this.modeSwitches++
    if (restart) {
      // Practice resumes a paused round (New round on the board starts another one)
      if (m === "practice") this.practice.setActive(false)
      if (m === "learn") this.learn.setActive(false)
      // 3 Dec: re-selecting Use it live never restarts a conversation in progress; only a finished (or not
      // yet started) one goes back to waiting for the person
      if (m === "live" && this.order.canStartOver) this.order.enterPrep()
    }
    // 1 Dec: pointing reveals a thing's word (with Listen, Save and How do I ask?) in Learn AND in Use it live
    this.learn.setActive(m === "learn" || m === "live")
    // pointing labels: Learn (select opens the card) and Use it live (phrase buttons); set before the order
    // controller activates, so the live slots it pushes are styled in the new mode
    // none = review: only the street / park words outside answer (label; a pinch says the word)
    this.learn.setPointMode(m === "learn" || m === "live" ? "learn" : m === "none" ? "review" : "off")
    this.order.setActive(m === "live")
    this.practice.setActive(m === "practice")
    this.hud.setMode(MODE_LABEL[m])
    print(`WbwMain: mode → ${m} (saved: ${this.session.savedCount})`)
  }
}
