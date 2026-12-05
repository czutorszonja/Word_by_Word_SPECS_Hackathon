// WbwMain.ts — Word by Word orchestrator (entry point).
// Owns: start-up sequence (build café → host the views that are not wired + the voice detector →
//       arrival: outside → the door → a pin chip "Kifli Kávézó · café" and, under it, "Ordering?"; no mode starts by
//       itself), the small menu in the palm (the DEMO card brings the hand up; on the glasses the real palm) and the full menu, mode and language
//       switching, the saved-words viewer and the language settings, the hand-off of a word card's "How do I ask?"
//       word, and the WbwSession instance. Exposes readable session and arrival state for tests.
//       3 Dec (learner: "not a game… in any order"): pointing, the DEMO cards and the menu work from the first frame;
//       the arrival offer only offers: whoever is already doing something just gets the pin chip,
//       and an offer nobody needs goes by itself. Only one thing is open at a time (menu, lists, word card).
//       4 Dec (learner: "less like a quest that I start, more like something actually useful"): there is no start
//       panel. It is on from the first frame in the pair used last (Hungarian at first); the language is
//       changed in the menu. Re-selecting Use it live never restarts a conversation in progress; the saved-words viewer shows the real save dates ("date unknown" for words saved before
//       dates were kept, "demo sample" for the demo's street and park words).
// Expects @inputs: the UI modules (toast, HUD, mode menu), the café builder, the three
//       mode controllers and the audio controller — all wired by the scene bootstrap. Optional:
//       the arrival suggestion panel (created at start if empty) and a Microphone Audio asset
//       (empty = only the Said it button ends a speak turn).
// Must NOT: build UI, create text, or implement mode logic (each controller owns its mode). For a
//       view that is not wired it only creates the empty host object and the view component.
import {WbwToastUI} from "./WbwToastUI"
import {WbwPalmMenuUI} from "./WbwPalmMenuUI"
import {WbwSystemMenu} from "./WbwSystemMenu"
import {WbwHudUI} from "./WbwHudUI"
import {WbwModeMenuUI} from "./WbwModeMenuUI"
import {WbwSuggestionUI} from "./WbwSuggestionUI"
import {WbwNameLabelUI} from "./WbwNameLabelUI"
import {WbwPhraseHelperUI} from "./WbwPhraseHelperUI"
import {WbwSpeakPromptUI} from "./WbwSpeakPromptUI"
import {WbwWordListUI, WordListEntry} from "./WbwWordListUI"
import {WbwLanguagesUI, languageByCode} from "./WbwLanguagesUI"
import {CAFE_NAME, EARLIER_WORDS, categoryOf, learnableWord, setWordLanguage} from "./WbwVocab"
import {PICTURES} from "./WbwIllustrations"
import {WbwCafeBuilder} from "./WbwCafeBuilder"
import {WbwDoor} from "./WbwDoor"
import {WbwLearnController} from "./WbwLearnController"
import {WbwOrderController} from "./WbwOrderController"
import {WbwPracticeController} from "./WbwPracticeController"
import {WbwAudioController} from "./WbwAudioController"
import {clipCount} from "./WbwClips"
import {WbwVoiceActivity} from "./WbwVoiceActivity"
import {MODE_LABEL, Mode, WbwSession} from "./WbwSession"
import {USER_PROFILE} from "./WbwVocabStore"
import {camLook, camPos, horizDist, lazyFollowStep, placeInView, setWallDistance} from "./WbwSpatial"
import {WbwRaiseHand} from "./WbwRaiseHand"
import {BackPlate} from "SpectaclesUIKit.lspkg/Scripts/BackPlate"

// Arrival placement: distance in front of the user and height relative to the gaze line (cm).
const TOAST_DIST = 80, TOAST_UP = 13
/** At the door the pin chip sits just above the line of sight, the nudge under it (cm at TOAST_DIST). */
const CHIP_UP = 5, CHIP_SEC = 6
/** The offer sits below the line of sight: its top edge this far under it (cm), clear of what is being looked at. */
const SUGGEST_DIST = 75, SUGGEST_CLEAR = 3
/** An offer nobody points at goes by itself after this long (s): the Menu has everything it offers. */
const SUGGEST_FADE_SEC = 12
/** The menu and the saved-words viewer follow the gaze at this distance / height (cm), also looking well down. */
const MENU_DIST = 55, MENU_UP = 0
const PITCH = 45
// 80 cm: at 72 cm the 38 cm viewer filled the whole width of the Specs view (27 Nov screenshots)
const WORDS_DIST = 80, WORDS_UP = -2

@component
export class WbwMain extends BaseScriptComponent {
  @ui.label('<span style="color: #60A5FA;">WbwMain – Word by Word café (menu, modes)</span>')
  @ui.separator
  @ui.group_start("References")
  @input @hint("Pin chip at the door (Kifli Kávézó · café) and short notes") toast!: WbwToastUI
  @input @hint("HUD with the DEMO cards (Menu, Said it)") hud!: WbwHudUI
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
  @hint("Seconds a short note stays (Café detected, Words are now in …)")
  @widget(new SliderWidget(1, 8, 0.5))
  toastSeconds: number = 3

  @input
  @hint("On Specs: an open palm held up shows the small menu beside it (only when the system's own palm menu cannot open this Lens's menu). The DEMO Menu card is the preview stand-in.")
  raiseHandOpensMenu: boolean = true

  @input
  @hint("Skip the arrival: the café counts as detected (handy while iterating)")
  skipArrival: boolean = false
  @ui.group_end
  @ui.group_start("Arrival")
  @input
  @hint("On arrival, also ask \"Ordering?\" under the pin chip. Off (6 Dec, learner: How do I ask? already does this) = the pin chip only")
  askOnArrival: boolean = false

  @input
  @hint("On arrival, show the small pin chip with the café's name. Off (6 Dec, learner) = nothing shows")
  pinOnArrival: boolean = false

  @input
  @hint("Inside the café: the café is detected this long after the start (s)")
  @widget(new SliderWidget(0, 6, 0.1))
  toastFallbackSec: number = 1.5

  @input
  @hint("Outside: the café is detected when the learner comes this close to its door (cm). It never comes by time")
  @widget(new SliderWidget(50, 400, 5))
  offerAtDoorCm: number = 170
  @ui.group_end

  private session = new WbwSession()
  private door: WbwDoor | null = null
  private doorChecked = false
  private raiseHand: WbwRaiseHand | null = null
  private palm: WbwPalmMenuUI | null = null
  private systemMenu = new WbwSystemMenu()
  private walkStart: vec3 = vec3.zero()
  private walkT0 = 0
  private suggestT0 = 0
  private offerTucked = false
  private shownCardKey = ""
  private modeBeforePractice: Mode = "none"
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
  get menuOpen(): boolean { return this.modeMenu ? this.modeMenu.isVisible : false }
  /** True while the hand with the small menu is up. */
  get palmOpen(): boolean { return !!this.palm && this.palm.isUp }
  /** The preview's hand is drawn (tests). */
  get palmHandShown(): boolean { return !!this.palm && this.palm.handShown }
  /** True once the glasses' own palm menu can open this Lens's menu. */
  get systemMenuReady(): boolean { return this.systemMenu.ready }
  /** True while the saved-words viewer is open. */
  get wordListOpen(): boolean { return !!this.wordList && this.wordList.isVisible }
  /** True while the language settings are open. */
  get languagesOpen(): boolean { return !!this.languages && this.languages.isVisible }
  /** Number of mode switches this session. */
  modeSwitches: number = 0
  /** Arrival: "" (not started) → "walkIn" (not at the café yet) → "suggest" (the offer) → "done". */
  arrivalPhase: string = ""
  /** True while the arrival suggestion panel is up. */
  get suggestionVisible(): boolean { return !!this.suggestion && this.suggestion.isVisible }
  /** Option taken on the arrival offer: "live" (Help me order) | "later" (✕, or it went by itself) |
   *  "practice" ("" = none). */
  suggestionPick: string = ""
  /** What detected the café: "door" | "inside", or "skip" when the arrival was skipped ("" = not yet). */
  toastTrigger: string = ""
  /** How often the offer came up. */
  offerCount: number = 0
  /** Where the learner is: "street" (or park) | "cafe". */
  get place(): string { return this.cafe && this.cafe.sight && this.cafe.sight.isInside(camPos()) ? "cafe" : "street" }
  /** Code of the language being learned. */
  get language(): string { return this.session.learnLanguage }
  /** Horizontal distance walked since the start, measured until the toast appears (cm). */
  walkedSinceStartCm: number = 0
  /** The "say it out loud" detector, created at start (null if it could not be created). */
  vad: WbwVoiceActivity | null = null

  getSession(): WbwSession { return this.session }

  onAwake(): void {
    const missing = ["toast", "hud", "modeMenu", "cafe", "learn", "order", "practice", "audio"]
      .filter((k) => !(this as unknown as {[k: string]: unknown})[k])
    if (missing.length > 0) {
      print(`WbwMain: required @input not wired: ${missing.join(", ")} — check the scene bootstrap.`)
      return
    }
    this.createEvent("OnStartEvent").bind(() => this.start())
  }

  private start(): void {
    if (clipCount() === 0) print("WbwMain: no voice clips. WbwVoiceBank must be a component of this object.")
    this.cafe.build()
    // views and the detector come first: the controllers subscribe to them in init()
    this.ensureViews()
    this.createVoiceDetector()
    const sight = this.cafe.sight
    setWallDistance((from, dir) => sight.distanceToShell(from, dir))
    setWordLanguage(this.session.learnLanguage)
    this.order.sight = sight
    this.learn.init(this.session, this.audio, this.hud, this.cafe.learnables, sight)
    // what does not answer to pointing just now: a word the round asks for, and the person while talking with them
    this.learn.quietSource = (key, wordId) => this.practice.isAsking(wordId)
      || (wordId === "barista" && this.order.active && this.order.inConversation)
    this.learn.coverSource = (p) => this.behindPanel(p)
    this.order.busySource = () => this.panelOpen || this.palmOpen
    this.order.init(this.session, this.audio, this.learn, this.vad)
    this.practice.init(this.session, this.audio, this.cafe, this.order, () => this.selectMode(this.modeBeforePractice))
    // the DEMO cards are there from the first frame, in every phase and mode
    this.hud.show()
    this.hud.setSaved(this.session.savedCount)
    this.hud.setMode(MODE_LABEL[this.session.mode])
    this.session.onSavedChanged.add((s) => this.hud.setSaved(s.length))
    this.session.onModeChanged.add((m) => this.applyMode(m))
    this.hud.onMenu.add(() => this.menuCard())
    if (global.deviceInfoSystem.isEditor()) {
      // the same with a key: M
      this.createEvent("KeyPressEvent").bind((e) => { if (e.key === Keys.M) this.menuCard() })
    }
    this.systemMenu.start(() => this.panelOpen, (open) => {
      if (open === this.panelOpen) return
      if (open) this.openMenu()
      else this.closeOpenThings()
    })
    if (this.palm) {
      this.palm.onMenu.add(() => { this.audio.playSfx("UiClick"); this.openMenu() })
      this.palm.onLookUp.add(() => this.openMenu())
      this.palm.onLanguage.add(() => this.openLanguages())
      this.palm.onSound.add(() => this.setSound(this.audio.muted))
      this.palm.onHome.add(() => this.goHome())
    }
    // the preview's stand-in for the microphone: "Said it (demo)" in the corner, next to Menu (demo)
    this.hud.onSaidIt.add(() => this.order.saidIt())
    this.modeMenu.onAskWaits = () => this.practiceWaits
    this.modeMenu.onPick.add((m) => {
      this.selectMode(m as Mode)
    })
    this.modeMenu.onClose.add(() => this.modeMenu.hide())
    this.modeMenu.onWords.add(() => this.openWordList())
    this.modeMenu.onLanguages.add(() => this.openLanguages())
    if (this.languages) {
      this.languages.onClose.add(() => this.languages!.hide())
      this.languages.onLearn.add((code) => {
        this.languages!.hide()
        this.audio.playSfx("UiClick")
        this.setLanguage(code)
      })
    }
    if (this.wordList) {
      this.wordList.onClose.add(() => this.wordList!.hide())
      this.wordList.onPlay.add((e) => this.audio.playVoice(e.audio))
    }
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
    this.modeMenu.onSound.add((on) => this.setSound(on))
    if (this.suggestion) this.suggestion.onPick.add((o) => this.onSuggestionPick(o))
    this.createEvent("UpdateEvent").bind(() => {
      this.hud.setSaidIt(this.order.active && this.order.saidItDue)
      this.tickArrival()
      this.followOpenPanels()
      this.hud.setMenuLabel(this.palmOpen || this.panelOpen ? "Put down" : "Menu")
      this.systemMenu.update()
    })
    if (this.raiseHandOpensMenu) {
      this.raiseHand = new WbwRaiseHand()
      this.createEvent("UpdateEvent").bind(() => this.checkRaisedHand())
    }
    print(`WbwMain: camera start at ${camPos()} looking ${camLook()}`)
    print(`WbwMain: words are in ${this.pairLabel} (${this.session.pair})`)
    this.beginArrival()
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
    if (!this.palm) {
      this.hostView("PalmMenuRoot", made, (so) => { this.palm = so.createComponent(WbwPalmMenuUI.getTypeName()) as WbwPalmMenuUI })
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

  // ── arrival: walkIn → suggest → done ──

  /** On from the first frame; only the café is still to be noticed. */
  private beginArrival(): void {
    this.walkStart = camPos()
    this.walkT0 = getTime()
    this.walkedSinceStartCm = 0
    if (this.skipArrival || !this.suggestion) {
      this.arrivalPhase = "done"
      this.toastTrigger = "skip"
      return
    }
    this.arrivalPhase = "walkIn"
  }

  /** Every frame. Plays no voice; the only sound of the arrival is the pick's UiClick. */
  private tickArrival(): void {
    if (this.toast.isVisible) {
      this.toastFollowing = lazyFollowStep(this.toast.getSceneObject(), TOAST_DIST, this.toastUp, getDeltaTime(), this.toastFollowing)
    }
    if (this.arrivalPhase === "walkIn") {
      this.walkedSinceStartCm = horizDist(camPos(), this.walkStart)
      const trigger = this.detectCafe()
      // one thing at a time: the café can be noticed once what is open has been closed
      if (!trigger || this.panelOpen || this.palmOpen || this.learn.cardOpen) return
      this.toastTrigger = trigger
      print(`WbwMain: arrival → café detected (${trigger}, walked ${Math.round(this.walkedSinceStartCm)} cm)`)
      // 6 Dec (learner): no pin chip either — it floated in front while looking at the pastries. The café is
      // still noticed (arrivalPhase, toastTrigger); How do I ask? on any thing is the help
      if (this.pinOnArrival) this.showToast(`${CAFE_NAME} · café`, CHIP_SEC, CHIP_UP)
      // 6 Dec: told, not asked — the pin chip says where you are; "How do I ask?" on any thing is the help
      if (this.session.mode !== "none" || !this.askOnArrival) {
        this.arrivalPhase = "done" // already doing something: told, not asked
        return
      }
      this.showSuggestion()
    } else if (this.arrivalPhase === "suggest") {
      const s = this.suggestion
      if (!s) {
        this.finishArrival()
        return
      }
      if (this.panelOpen || this.palmOpen) {
        // the hand, the menu or the languages came up: the offer steps aside and comes back if nothing was chosen
        if (!this.offerTucked) {
          this.offerTucked = true
          s.hide()
        }
        return
      }
      if (this.learn.cardOpen) {
        this.offerGoes() // looking things up already
        return
      }
      if (this.offerTucked) {
        this.offerTucked = false
        this.openOffer()
      }
      // frozen while a button on it is pointed at, so the target never slides out from under the pointer
      const over = s.hoveredOption !== ""
      this.suggestFollowing = lazyFollowStep(s.getSceneObject(), SUGGEST_DIST, this.suggestUp, getDeltaTime(), this.suggestFollowing, over)
      if (over) this.suggestT0 = getTime()
      else if (getTime() - this.suggestT0 > SUGGEST_FADE_SEC) this.offerGoes()
    }
  }

  /** "door" (close to it, outside), "inside" (in the room), "" (not at the café). */
  private detectCafe(): string {
    if (this.place === "cafe") return getTime() - this.walkT0 >= this.toastFallbackSec ? "inside" : ""
    const door = this.findDoor()
    if (!door) return ""
    return horizDist(camPos(), door.getSceneObject().getTransform().getWorldPosition()) <= this.offerAtDoorCm ? "door" : ""
  }

  private showSuggestion(): void {
    this.arrivalPhase = "suggest"
    this.offerTucked = false
    this.openOffer()
    print("WbwMain: arrival → nudge: ordering? (Help me order, ✕, or it goes by itself)")
  }

  private get suggestUp(): number { return this.suggestion ? -(this.suggestion.sizeCm.y / 2 + SUGGEST_CLEAR) : -12 }

  private openOffer(): void {
    if (!this.suggestion) return
    this.offerCount++
    this.suggestion.show()
    placeInView(this.suggestion.getSceneObject(), SUGGEST_DIST, this.suggestUp, PITCH)
    this.suggestFollowing = false
    this.suggestT0 = getTime()
  }

  /** What the arrival offer was answered with. "later" leaves the mode at "none": pointing works, the Menu has every mode. */
  private onSuggestionPick(o: string): void {
    if (this.arrivalPhase !== "suggest") return
    if (o === "language") {
      this.openLanguages() // the offer comes back when it closes
      return
    }
    this.suggestionPick = o
    this.audio.playSfx("UiClick")
    this.finishArrival()
    print(`WbwMain: arrival → done (${o})`)
    if (o === "live") this.session.setLiveEntry("menu", "")
    if (o === "learn" || o === "practice" || o === "live") this.selectMode(o as Mode)
  }

  /** The offer goes by itself, silently: nobody needed it. */
  private offerGoes(): void {
    this.suggestionPick = "later"
    this.finishArrival()
    print("WbwMain: arrival → done (the offer went)")
  }

  private toastUp = TOAST_UP

  private showToast(msg: string, seconds: number = this.toastSeconds, up: number = TOAST_UP): void {
    this.toast.show(msg, seconds)
    this.toastUp = up
    placeInView(this.toast.getSceneObject(), TOAST_DIST, up, PITCH)
    this.toastFollowing = false
  }

  // ── languages ──
  /** English name of the language being learned. */
  get pairLabel(): string {
    const l = languageByCode(this.session.learnLanguage)
    return l ? l.english : this.session.learnLanguage
  }

  /** Switch every word (labels, cards, practice, the saved words of that language) at once. */
  setLanguage(code: string): void {
    if (!this.session.setLearnLanguage(code)) return
    setWordLanguage(code)
    if (this.languages) this.languages.learn = code
    this.learn.refreshWords()
    this.practice.refreshWords()
    print(`WbwMain: words are now in ${this.pairLabel}`)
    this.showToast(`Words are now in ${this.pairLabel}`, 2.5)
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

  /** Ends the arrival for good: the offer goes. */
  private finishArrival(): void {
    if (this.suggestion) this.suggestion.hide()
    this.offerTucked = false
    this.arrivalPhase = "done"
  }

  /** Glasses: an open palm held up shows the small menu beside it; it goes when the hand drops. Where the system's own
   *  palm menu opens this Lens's menu, that is the only way (two menus on one hand would fight). */
  private checkRaisedHand(): void {
    if (!this.raiseHand || !this.palm) return
    if (this.systemMenu.ready) {
      if (this.raisedByHand) this.lowerPalm()
      return
    }
    const r = this.raiseHand.update()
    if (!r) {
      // lost while the other hand is on a button: it stays until that is done
      if (this.raisedByHand && !this.palm.hovered) this.lowerPalm()
      return
    }
    if (this.panelOpen) {
      this.raiseHand.usedUp() // the menu is open: this hand has to drop before it shows anything again
      return
    }
    if (!this.palm.isUp) {
      this.closeOpenThings()
      this.palm.carry(r.beside)
      this.palm.raise(false, this.pairLabel, !this.audio.muted)
      this.raisedByHand = true
    } else if (this.raisedByHand) this.palm.carry(r.beside)
  }

  private raisedByHand = false

  private lowerPalm(): void {
    if (this.raisedByHand && this.raiseHand) this.raiseHand.usedUp() // put down on purpose: the hand has to drop first
    if (this.palm) this.palm.lower()
    this.raisedByHand = false
  }

  /** The DEMO Menu card (and M in the preview): what is open is put away; otherwise the hand comes up with the small
   *  menu in its palm. On the glasses, where no hand is drawn, the card opens the full menu. */
  menuCard(): void {
    if (this.panelOpen) {
      this.modeMenu.hide()
      if (this.wordList) this.wordList.hide()
      if (this.languages) this.languages.hide()
      return
    }
    if (this.palmOpen) {
      this.lowerPalm()
      return
    }
    if (!this.palm || !global.deviceInfoSystem.isEditor()) {
      this.openMenu()
      return
    }
    this.closeOpenThings() // one thing open at a time
    this.palm.raise(true, this.pairLabel, !this.audio.muted)
  }

  /** Home in the palm: everything is put away and nothing is on; pointing at things still answers. */
  goHome(): void {
    this.audio.playSfx("UiClick")
    if (this.arrivalPhase === "suggest") this.offerGoes()
    if (this.session.mode !== "none") this.selectMode("none")
    else this.closeOpenThings()
  }

  private setSound(on: boolean): void {
    this.audio.setMuted(!on)
    if (this.palm) this.palm.setSound(on)
  }

  /** A menu or list is open in front of the learner. */
  get panelOpen(): boolean { return this.menuOpen || this.wordListOpen || this.languagesOpen }

  /** The full menu, where the learner looks (looking up from the palm, or Menu in it). Works in every phase and mode. */
  openMenu(): void {
    this.closeOpenThings()
    this.modeMenu.setPracticeWaits(this.practiceWaits)
    this.modeMenu.show(this.session.mode, MODE_LABEL[this.session.mode], !this.audio.muted, this.pairLabel)
    placeInView(this.modeMenu.getSceneObject(), MENU_DIST, MENU_UP, PITCH)
    this.menuFollowing = false
  }

  /** One thing open at a time. */
  private closeOpenThings(): void {
    this.lowerPalm()
    this.modeMenu.hide()
    if (this.wordList) this.wordList.hide()
    if (this.languages) this.languages.hide()
    this.learn.closeCard()
    this.shownCardKey = ""
  }

  /** The menu's "Words saved": the saved-words viewer replaces the menu, on its first step (how to look at them). */
  openWordList(): void {
    if (!this.wordList) return
    this.closeOpenThings()
    this.audio.playSfx("UiClick")
    this.wordList.show(this.wordEntries())
    placeInView(this.wordList.getSceneObject(), WORDS_DIST, WORDS_UP, PITCH)
    this.wordsFollowing = false
  }

  /** The language button (menu, offer): the languages to learn; Back shows the pair (I speak / I'm learning). */
  openLanguages(): void {
    if (!this.languages) return
    this.closeOpenThings()
    this.audio.playSfx("UiClick")
    this.languages.learn = this.session.learnLanguage
    this.languages.show()
    placeInView(this.languages.getSceneObject(), WORDS_DIST, WORDS_UP, PITCH)
    this.languagesFollowing = false
  }

  /** The wearer's saved words (with their real save dates) plus the demo's street and park sample words. */
  wordEntries(): WordListEntry[] {
    const out: WordListEntry[] = []
    const now = this.session.now()
    const dayStart = (t: number) => Math.floor(t / 86400000)
    this.session.saved.forEach((id, i) => {
      const w = learnableWord(id)
      if (!w) return
      const r = this.session.record(id)
      const at = r ? r.firstSavedAt : null
      // unknown date (saved before dates were kept): listed as the oldest, labelled, never given a made-up date
      const daysAgo = at === null ? 9999 : Math.max(0, dayStart(now) - dayStart(at))
      out.push({id: w.id, hu: w.hu, en: w.en, audio: w.audio, picture: PICTURES[w.picture] ?? null, category: categoryOf(id), daysAgo, order: i,
                tag: at === null ? "date unknown" : undefined})
    })
    for (const e of EARLIER_WORDS) {
      const w = learnableWord(e.id)
      if (!w || this.session.isSaved(e.id)) continue // saved for real: listed above, with its real date
      out.push({id: e.id, hu: w.hu, en: w.en, audio: w.audio, picture: PICTURES[e.id] ?? null, category: e.category, daysAgo: e.daysAgo, order: 0, tag: "demo sample"})
    }
    return out
  }

  /** An open menu or list follows where the user looks, and stays still while a button on it is pointed at. */
  private followOpenPanels(): void {
    const dt = getDeltaTime()
    // a word card that has just opened takes the place of an open menu or list
    const card = this.learn.activeCardKey
    if (card !== this.shownCardKey) {
      this.shownCardKey = card
      if (card) this.lowerPalm()
      if (card && this.panelOpen) {
        this.modeMenu.hide()
        if (this.wordList) this.wordList.hide()
        if (this.languages) this.languages.hide()
      }
    }
    // these open in front of, or behind, a practice board: it steps aside and keeps its round
    this.practice.board.setTucked(this.panelOpen || this.palmOpen || this.learn.cardOpen)
    this.order.setTucked(this.wordListOpen || this.languagesOpen)
    if (this.modeMenu.isVisible) {
      this.modeMenu.setPracticeWaits(this.practiceWaits) // it may be picked as soon as the goodbye is said
      this.menuFollowing = lazyFollowStep(this.modeMenu.getSceneObject(), MENU_DIST, MENU_UP, dt, this.menuFollowing, this.modeMenu.hovered, 18, 30, 95)
    }
    if (this.wordList && this.wordList.isVisible) {
      this.wordsFollowing = lazyFollowStep(this.wordList.getSceneObject(), WORDS_DIST, WORDS_UP, dt, this.wordsFollowing, this.wordList.hovered, 18, 30, 95)
    }
    if (this.languages && this.languages.isVisible) {
      this.languagesFollowing = lazyFollowStep(this.languages.getSceneObject(), WORDS_DIST, WORDS_UP, dt, this.languagesFollowing, this.languages.hovered, 18, 30, 95)
    }
  }

  /** Is this point behind an open panel, seen from here? Then pointing means the panel, not the thing behind it. */
  private behindPanel(p: vec3): boolean {
    if (this.palm && this.palm.covers(p)) return true
    const cam = camPos()
    const hosts: (SceneObject | null)[] = [
      this.modeMenu.isVisible ? this.modeMenu.getSceneObject() : null,
      this.wordList && this.wordList.isVisible ? this.wordList.getSceneObject() : null,
      this.languages && this.languages.isVisible ? this.languages.getSceneObject() : null,
      this.suggestion && this.suggestion.isVisible ? this.suggestion.getSceneObject() : null,
      this.practice.board.isVisible && !this.practice.board.tucked ? this.practice.board.getSceneObject() : null,
      this.order.phrases.isVisible && !this.order.tucked ? this.order.phrases.getSceneObject() : null,
      this.learn.cardOpen ? this.learn.wordCard.getSceneObject() : null,
    ]
    for (const so of hosts) {
      if (!so) continue
      for (let i = 0; i < so.getChildrenCount(); i++) {
        const c = so.getChild(i)
        const plate = c.enabled ? (c.getComponent(BackPlate.getTypeName()) as BackPlate | null) : null
        if (!plate) continue
        const inv = c.getTransform().getInvertedWorldTransform()
        const a = inv.multiplyPoint(cam), b = inv.multiplyPoint(p)
        if (a.z * b.z >= 0) continue // both on one side: in front of it
        const k = a.z / (a.z - b.z), x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k
        if (Math.abs(x) <= plate.size.x / 2 + 0.5 && Math.abs(y) <= plate.size.y / 2 + 0.5) return true
      }
    }
    return false
  }

  /** Practice waits while the learner is talking with the person (a board in front of him; 2 Dec). A round already
   *  open stays. */
  get practiceWaits(): boolean {
    return this.session.mode !== "practice" && this.order.inConversation
  }

  /** Switch mode (closes the menu). Saved words are kept across switches. Works at any time: before the café is
   *  reached the arrival goes on by itself; an offer that is up counts as answered. */
  selectMode(m: Mode): void {
    if (m === "practice" && this.practiceWaits) {
      print("WbwMain: Practice waits until the conversation is over")
      return
    }
    this.closeOpenThings()
    if (this.arrivalPhase === "suggest") this.finishArrival()
    if (m === "practice" && this.session.mode !== "practice") this.modeBeforePractice = this.session.mode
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
      // Practice resumes a paused round (More words on the board starts another one)
      if (m === "practice") this.practice.setActive(false)
      if (m === "learn") this.learn.setActive(false)
      // 3 Dec: re-selecting Use it live never restarts a conversation in progress; only a finished (or not
      // yet started) one goes back to waiting for the person
      if (m === "live" && this.order.canStartOver) this.order.enterPrep()
    }
    // pointing answers in every mode; Learn and Use it live add the discovery markers
    this.learn.setActive(m === "learn" || m === "live")
    this.order.setActive(m === "live")
    this.practice.setActive(m === "practice")
    this.hud.setMode(MODE_LABEL[m])
    print(`WbwMain: mode → ${m} (saved: ${this.session.savedCount})`)
  }
}
