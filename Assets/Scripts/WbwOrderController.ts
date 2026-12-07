// WbwOrderController.ts — "Use it live": help with what you actually want to say, at the counter.
// 1 Dec redesign (second opinion, after the learner said it still felt like a game): no fixed
// sandwich-order sequence and no sentence-building controls. The help does two things only:
//   • it reacts to an INCOMING question — the person's words show as a subtitle under their face and,
//     if the learner hesitates, ONE useful reply appears under it;
//   • it answers the learner's OWN request — "How do I ask for this?" on any thing they point at (coffee,
//     pastries, sandwich fillings, the table…) shows the one phrase to ask for it. Asking for something
//     else changes the order.
//   4 Dec (learner): no "Repeat?" button on the subtitle. In real life nobody presses a button to make
//     the other person say it again the same way: their words and their meaning are simply read there.
// One phrase at a time, the person's face clear above it. Audio is optional: every phrase is shown as
// text, a clip only plays when there is one and sound is on, and nothing waits for a clip to finish.
// The SCRIPTED person is a separate stand-in (WbwDemoBarista): this controller never reads his script
// to decide what to show; it reacts to the line he just said and to what the learner asks for. He
// "hears" the learner only through the preview's stand-in for that ("Said it (demo)", in the corner):
// voice activity alone shows "You spoke" and never counts as understanding.
// 3 Dec (implementation brief): leaving Use it live (Learn, Practice, the menu) pauses the conversation;
// coming back shows the person's last question again with the phrase that was up (or help after a pause),
// and a line cut off mid-way is said again. Reading a table number (look or tap) only translates it;
// "Sit here" on its pop-up chooses the table, and the reply uses the chosen number (it can be changed).
// One small contextual action may sit under the phrase: "Takeaway instead" / "Eat here instead", and for
// a sandwich filling "Without it" / "With it". If the demo person takes nothing from what was said, the
// help for his current question comes back (no dead end).
// 3 Dec (learner: "it should work regardless… I can just walk around and test that this works, that works, in any
// order"): walking off folds the strip away and coming back unfolds it with his last question; staying away ends the
// conversation, and he greets again next time; every table's number can be read in any mode; the phrase card has an X.
// Owns: the conversation strip (subtitle, the one phrase, the small listening line) and where it goes;
//       when the demo person notices the learner; reading the table number the learner looks at, and the
//       table the learner chose.
// Expects: init(session, audio, learn?, vad?) from WbwMain; @inputs for caption, phrase card, hint,
//          server and the seating root (Table_<n>/TableCard_<n> children).
// Must NOT: build UI itself, save words (saving is the learner's choice on the word card), or treat
//           showing, choosing or playing a phrase — or voice activity — as the person understanding it.
import {WbwServerCaptionUI} from "./WbwServerCaptionUI"
import {PhraseCardData, WbwPhraseChoicesUI} from "./WbwPhraseChoicesUI"
import {WbwPhraseHelperUI} from "./WbwPhraseHelperUI"
import {WbwSpeakPromptUI} from "./WbwSpeakPromptUI"
import {WbwHintUI} from "./WbwHintUI"
import {WbwTableCardUI} from "./WbwTableCardUI"
import {WbwServerCharacter} from "./WbwServerCharacter"
import {WbwAudioController} from "./WbwAudioController"
import {WbwVoiceActivity} from "./WbwVoiceActivity"
import {WbwSession} from "./WbwSession"
import {WbwLearnController} from "./WbwLearnController"
import {ServerLine, numberWord, tableByNum, wordIdOf} from "./WbwVocab"
import {WbwSightLines} from "./WbwSightLines"
import {AskPhrase, askPhrase, canAsk, canAskWithout, fillingsOf, fillingsPhrase, herePhrase, itemKind, requestBlank, tableBlank, tablePhrase, takeawayPhrase, Utterance, withoutPhrase} from "./WbwAskModel"
import {WbwDemoBarista} from "./WbwDemoBarista"
import {PICTURES} from "./WbwIllustrations"
import {wordById} from "./WbwVocab"
import {camLook, camLookFlat, camPos, camTransform, flat, horizDist, placeFacingUser} from "./WbwSpatial"

/** Prompts over the one phrase. */
const SUGGEST = "You could say"
const TO_ASK = "To ask for it, say"
/** Away from the person this long (s): the strip folds away; this long: the conversation is over. */
const FOLD_SEC = 6, FORGET_SEC = 90
// 5 Dec: after the goodbye he no longer greets the same learner again a few seconds later (a real barista
// who has just served you doesn't start over). A new order starts only when the learner asks for something.

/** How quickly the strip follows a look away from him (higher = snappier). */
const STRIP_FOLLOW = 6
/** The conversation strip is drawn at most this size (6 Dec: smaller, so it covers less of the person). */
const STRIP_MAX_SCALE = 0.82
/** The listening line: in the top-left corner of the view (7 Dec: the suggested reply now hangs top right, above
 *  the person), in the DEMO cards' plane (50 cm), small. */
const LISTEN_DIST = 50, LISTEN_SCALE = 0.45, LISTEN_LEFT_EDGE = 10.6, LISTEN_TOP = 13.2
/** 7 Dec (learner): what he said stays where it happens, under his face; the suggested reply hangs above him, to
 *  the right, so the eye can tell the two apart. Half the Specs view (deg) the reply is kept inside, and the head's
 *  radius (cm) it keeps clear of. */
const VIEW_HALF_W_DEG = 15, VIEW_HALF_H_DEG = 17, HEAD_R_CM = 13
/** The suggested reply's size next to his subtitle's (its words are the subtitle's size at 1). */
const REPLY_SCALE = 0.88

@component
export class WbwOrderController extends BaseScriptComponent {
  @ui.label('<span style="color: #60A5FA;">WbwOrderController – Use it live: help with what you want to say</span>')
  @ui.separator
  @ui.group_start("References")
  @input @hint("The person's subtitle") caption!: WbwServerCaptionUI
  @input @hint("The one phrase card") phrases!: WbwPhraseChoicesUI
  @input @hint("Hint line (nothing shows it since 4 Dec; kept for the scene wiring)") hint!: WbwHintUI
  @input @hint("The scripted demo person behind the counter") server!: WbwServerCharacter
  @input @hint("Seating root: children Table_<n>, each with a TableCard_<n> child") seating!: SceneObject
  @input @allowUndefined @hint("Unused since 1 Dec (kept for the scene wiring)") phraseTray: SceneObject | undefined
  @input @allowUndefined @hint("Unused since 1 Dec: no sentence building in the conversation (kept for the scene wiring)") phraseHelper: WbwPhraseHelperUI | undefined
  @input @allowUndefined @hint("Small listening line under the phrase. Empty = WbwMain creates one at start") speakPrompt: WbwSpeakPromptUI | undefined
  @ui.group_end
  @ui.group_start("Settings")
  @input
  @hint("Pause between the learner's reply and the person's next line (s)")
  @widget(new SliderWidget(0, 3, 0.1))
  replyPauseSec: number = 0.6

  @input
  @hint("Seconds the subtitle stays after the person's line ends")
  @widget(new SliderWidget(0, 10, 0.5))
  captionLingerSec: number = 4

  @input
  @hint("Distance of the conversation strip from the learner (cm)")
  @widget(new SliderWidget(50, 150, 1))
  stripDistanceCm: number = 80

  @input
  @hint("How far below the person's face the top of the strip sits (deg): the face stays clear above it")
  @widget(new SliderWidget(0, 25, 0.5))
  stripTopDeg: number = 3.5

  @input
  @hint("Gap between the subtitle, the phrase and the listening line (cm)")
  @widget(new SliderWidget(0, 4, 0.1))
  stripSpaceCm: number = 0.5

  @input
  @hint("Lowest the strip may reach below the person's face (deg; the Specs view ends about 18 below its centre). A taller stack is scaled down evenly, so nothing is hidden or cut off")
  @widget(new SliderWidget(8, 30, 0.5))
  stripLowestDeg: number = 16

  @input
  @hint("Farthest the conversation strip may hang from where the learner looks (deg): looking away from him, it comes along, so it never leaves the narrow view. About the view's half-height, so it stays in the upper part of the view, above what is being looked at")
  @widget(new SliderWidget(0, 20, 0.5))
  stripFollowMaxDeg: number = 15

  @input
  @hint("How far below the person's face the subtitle starts (deg): his whole face stays clear above it")
  @widget(new SliderWidget(0, 20, 0.5))
  faceClearDeg: number = 8

  @input
  @hint("Before the person speaks, the phrase hangs this far above where the learner looks (deg): the upper part of the view, clear of what they look at")
  @widget(new SliderWidget(0, 12, 0.5))
  prepUpDeg: number = 6

  @input
  @hint("Seconds of silence after a question before a suggested reply appears")
  @widget(new SliderWidget(0, 6, 0.1))
  hesitationSec: number = 2

  @input
  @hint("Distance of the phrase in front of the learner before the person speaks (cm)")
  @widget(new SliderWidget(45, 120, 1))
  prepDistanceCm: number = 70

  @input
  @hint("How far below eye level the phrase sits before the person speaks (cm)")
  @widget(new SliderWidget(0, 30, 0.5))
  prepDropCm: number = 9

  @input
  @hint("The person starts talking once the learner is this close to him (cm)...")
  @widget(new SliderWidget(100, 400, 10))
  serverNoticeCm: number = 260

  @input
  @hint("...faces him within this angle (deg)...")
  @widget(new SliderWidget(10, 60, 1))
  serverNoticeDeg: number = 30

  @input
  @hint("...for this long (s)")
  @widget(new SliderWidget(0, 4, 0.1))
  serverNoticeSec: number = 1.2

  @input
  @hint("The person notices the learner by himself (near + facing). Off = only from code (tests)")
  serverNotices: boolean = true

  @input
  @hint("A table's number is read when the learner looks within this angle of it (deg)...")
  @widget(new SliderWidget(2, 20, 0.5))
  tableLookDeg: number = 8

  @input
  @hint("...for this long (s)")
  @widget(new SliderWidget(0.1, 2, 0.05))
  tableLookSec: number = 0.5

  @input
  @hint("Farthest a table number can be read by looking (cm)")
  @widget(new SliderWidget(100, 800, 10))
  tableLookCm: number = 520

  @input
  @hint("Show what the microphone hears (\"Listening…\" / \"You spoke\") under the phrase. It never moves the conversation on")
  voiceDetection: boolean = true
  @ui.group_end

  // ── readable state for tests ──
  /** True while Use it live is the active mode. */
  active: boolean = false
  /** The demo person (scripted stand-in). */
  readonly barista = new WbwDemoBarista()
  /** "" before Use it live was opened · "ready" before the person noticed the learner · "server" while he
   *  speaks · "user" while a reply is due · "table" while the table reply waits for a number · "done". */
  waitingFor: string = ""
  /** Hungarian of the person's last line. */
  lastServerLine: string = ""
  /** Line id of the person's last line ("" = none). */
  lastServerLineId: string = ""
  /** The one phrase shown now (null = none). */
  phrase: AskPhrase | null = null
  /** Phrase ids offered as a card now (0 or 1 id). */
  get offeredPhraseIds(): string[] { return this.phrase && !this.phrase.blank ? [this.phrase.id] : [] }
  /** Why the phrase shows: "suggest" (after hesitating) | "ask" (How do I ask for this?) | "". */
  phraseSource: string = ""
  /** True while a question waits and nothing is shown yet (help appears after hesitationSec). */
  hesitating: boolean = false
  /** Phrase ids the person heard (via the demo stand-in), in order. */
  answers: string[] = []
  /** True once the microphone heard the learner speak during the current phrase (never moves anything on). */
  learnerSpoke: boolean = false
  /** Table the learner chose with "Sit here"; 0 = none. Reading a number never sets it. */
  chosenTable: number = 0
  /** Table whose number was read last (looked at or tapped); 0 = none. Not a choice. */
  inspectedTable: number = 0
  /** Times a paused conversation was picked up again (coming back to Use it live). */
  resumeCount: number = 0
  /** Label of the contextual action under the phrase ("" = none). */
  get altLabel(): string { return this.phrases.altLabel }
  /** Last table number card tapped or read; 0 = none. */
  lastTableTapped: number = 0
  /** How the last table number was read: "look" | "tap" ("" = none yet). */
  tableReadBy: string = ""
  /** The voice activity detector passed to init() (null = none). */
  vad: WbwVoiceActivity | null = null
  /** The person is in the conversation and not talking himself, so he hears what the learner says now. Before
   *  he notices the learner, while he talks and after the goodbye nobody is listening (2 Dec). */
  get someoneListening(): boolean {
    return this.active && this.nearHim && this.barista.state !== "idle" && this.barista.state !== "done" && this.waitingFor !== "server"
  }
  /** The learner is in the middle of a conversation with the person: it has begun, the goodbye is not said yet, and
   *  they still stand near him (2 Dec: Practice waits meanwhile). Also true while it is paused in Learn; walking
   *  away from him lifts it, so an abandoned conversation never blocks anything. */
  get inConversation(): boolean {
    const st = this.barista.state
    if (st === "idle" || (st === "done" && this.waitingFor !== "server")) return false
    return this.nearHim
  }
  /** Direction the phrase hangs in before the person speaks (eases after the gaze); null = not placed yet. */
  private prepDir: vec3 | null = null
  /** Direction the strip hangs in (eases toward stripTarget while talking); null = not placed yet. */
  private stripDir: vec3 | null = null
  private nearHim = false // within serverNoticeCm; let go 40 cm further out, so a swaying head does not flip it
  private tickNear(): void {
    const cam = camPos()
    const d = horizDist(cam, this.server.getSceneObject().getTransform().getWorldPosition())
    this.nearHim = d <= this.serverNoticeCm + (this.nearHim ? 40 : 0) && (!this.sight || this.sight.isInside(cam))
  }
  /** The learner is busy with something else (a menu or list is open): he does not start talking. Set by WbwMain. */
  busySource: (() => boolean) | null = null
  /** The subtitle, phrase and listening line step aside while a list is open (nothing is lost). */
  tucked: boolean = false
  setTucked(on: boolean): void {
    if (on === this.tucked) return
    this.tucked = on
    this.caption.getSceneObject().enabled = !on
    this.phrases.getSceneObject().enabled = !on
    if (this.speakPrompt) this.speakPrompt.getSceneObject().enabled = !on
  }
  /** What the wearer can really see (WbwMain sets it at start). */
  sight: WbwSightLines | null = null
  /** The learner walked off: the strip is folded away until they come back. */
  folded: boolean = false
  private awaySince = -1

  /** Walking off folds the conversation away; coming back unfolds it; staying away ends it. */
  private tickAway(): void {
    const st = this.barista.state
    if (!this.active || st === "idle" || this.nearHim) {
      this.awaySince = -1
      if (this.folded && this.active && this.nearHim) {
        this.folded = false
        if (this.phrase) this.pausedPhrase = {p: this.phrase, source: this.phraseSource, prompt: this.phrasePrompt}
        this.resumeConversation()
      }
      return
    }
    if (this.awaySince < 0) this.awaySince = getTime()
    const away = getTime() - this.awaySince
    if (st === "done") return // served: he stays quiet until the learner asks for something new
    if (!this.folded && away > FOLD_SEC) {
      const asked = this.phrase && this.phraseSource === "ask" ? {p: this.phrase, prompt: this.phrasePrompt} : null
      this.pause()
      this.folded = true
      if (asked) this.showPhrase(asked.p, "ask", asked.prompt) // asked for on the way: it stays in front of them
    }
    if (this.folded && away > FORGET_SEC) {
      this.folded = false
      this.enterPrep()
    }
  }
  /** A reply is due (a sayable phrase is shown while the person waits): WbwMain shows "Said it (demo)". */
  get saidItDue(): boolean {
    return this.someoneListening && !!this.phrase && !!this.phrase.says
  }
  /** Kept for callers: the conversation's progress (0 = not started, then 1 per line the person said). */
  orderStep: number = 0
  /** Kept for callers: the person's state as a name. */
  get orderStepName(): string { return this.barista.state }
  /** Seconds the learner has been near and facing the person before he noticed them (tests). */
  get noticeProgress(): number { return this.noticeT }

  private session!: WbwSession
  private audio!: WbwAudioController
  private learn: WbwLearnController | null = null
  private tableCards: {[n: number]: WbwTableCardUI} = {}
  private captionHideAt = -1
  private epoch = 0
  private noticeT = 0
  private lookTable = 0
  private lookT = 0
  private placedFrom: vec3 | null = null
  /** The learner's own request made before the person asked (shown in front, then the reply). */
  private prepared: string = ""
  /** The prompt over the phrase shown now. */
  private phrasePrompt: string = ""
  /** What was on screen when Use it live was left, to show again on return. */
  private pausedPhrase: {p: AskPhrase; source: string; prompt: string} | null = null
  /** The person was speaking (or about to) when Use it live was left (his line is shown, never re-said). */
  private interrupted = false

  init(session: WbwSession, audio: WbwAudioController, learn?: WbwLearnController, vad?: WbwVoiceActivity | null): void {
    this.session = session
    this.audio = audio
    this.learn = learn ?? null
    this.vad = vad ?? null
    this.phrases.onPick.add((id) => this.onPhraseTap(id))
    this.phrases.onAlt.add((a) => this.onAlt(a))
    this.phrases.onClose.add(() => this.closePhrase())
    this.phrases.onBack.add(() => this.backToCard())
    if (this.speakPrompt) this.speakPrompt.onSaidIt.add(() => this.saidIt())
    for (let i = 0; i < this.seating.getChildrenCount(); i++) {
      const t = this.seating.getChild(i)
      for (let j = 0; j < t.getChildrenCount(); j++) {
        const ui = t.getChild(j).getComponent(WbwTableCardUI.getTypeName()) as WbwTableCardUI
        if (ui) {
          this.tableCards[ui.tableNumber] = ui
          ui.onSelected.add((n) => this.readTable(n, "tap"))
          ui.onChosen.add((n) => this.chooseTable(n))
        }
      }
    }
    this.createEvent("UpdateEvent").bind(() => this.tick())
  }

  setActive(on: boolean): void {
    if (on === this.active) return
    this.active = on
    this.epoch++
    if (on) {
      this.vad?.setVoiceDetection(this.voiceDetection)
      this.vad?.setMicActive(true)
      const e = this.session.takeLiveEntry()
      this.tickNear()
      if (this.barista.state === "idle") this.enterPrep()
      else if (this.barista.state === "done") { /* served: nothing to resume, no second greeting */ }
      else if (this.nearHim) this.resumeConversation()
      else this.folded = true // not at the counter: it comes back when they go to him
      if (e.wordId) this.askFor(e.wordId)
    } else {
      if (!this.folded) this.pause()
      else {
        this.hidePhrase()
        this.caption.hide()
      }
      this.folded = false
      this.awaySince = -1
      this.hint.hideHint()
      this.vad?.setMicActive(false)
    }
  }

  /** Keep what was on screen and whether he was mid-line, to pick up from there later. */
  private pause(): void {
    this.epoch++
    this.pausedPhrase = this.phrase ? {p: this.phrase, source: this.phraseSource, prompt: this.phrasePrompt} : null
    this.interrupted = this.waitingFor === "server"
    this.hidePhrase()
    this.caption.hide()
    this.captionHideAt = -1
    this.server.setSpeaking(false)
    this.audio.stopVoice()
    this.hesitating = false
    if (this.waitingFor === "server") this.waitingFor = "user"
  }

  /** The X on the phrase card: not needed. Help comes back with his next question, or when asked for. */
  private closePhrase(): void {
    this.audio.playSfx("UiClick")
    if (this.phraseSource === "ask") this.prepared = ""
    this.pausedPhrase = null
    this.hesitating = false
    this.hidePhrase()
    if (this.talking && this.nearHim) this.placeStrip()
  }

  /** The word whose card the shown phrase was asked from ("" = none): the phrase's back arrow returns to it. */
  private backWordId = ""

  /** The back arrow on a phrase asked for from a word card (5 Dec, learner: "a button to go backwards"):
   *  the phrase goes, the word's card opens again (Save, Listen, How do I ask?), without saying the word. */
  private backToCard(): void {
    if (!this.learn || !this.backWordId) return
    this.closePhrase()
    this.backWordId = ""
    this.learn.reopenAskedCard()
  }

  /** True when a new conversation may start (none yet, or the last one ended). */
  get canStartOver(): boolean {
    return this.barista.state === "idle" || this.barista.state === "done"
  }

  /** Back in Use it live mid-conversation: his last question again, with the phrase that was up. */
  private resumeConversation(): void {
    const line = this.barista.lastLine
    if (!line) {
      this.enterPrep()
      return
    }
    this.resumeCount++
    let paused = this.pausedPhrase
    this.pausedPhrase = null
    // a table was chosen meanwhile: the reply with its gap has become the real one
    if (paused && paused.p.id === "table_blank" && this.chosenTable > 0) paused = null
    // 5 Dec: he never says a line again (a real person doesn't repeat himself because the learner looked
    // away). His last line stays readable under his face instead. A reply he had not started yet (the
    // learner left during his short pause) is said now, for the first time.
    const unsaid = this.interrupted && line.id !== this.lastServerLineId
    this.interrupted = false
    if (unsaid) {
      this.speak(line)
      if (paused && paused.source === "ask") this.showPhrase(paused.p, paused.source, paused.prompt)
      return
    }
    this.caption.show(line.hu, line.en)
    this.captionHideAt = -1
    if (paused) {
      this.showPhrase(paused.p, paused.source, paused.prompt)
      this.placeStrip()
      return
    }
    this.lineEnded(line)
    this.placeStrip()
  }

  /** Before the person notices the learner: nothing on screen unless the learner asked how to ask for something. */
  enterPrep(): void {
    this.stripDir = null
    this.prepDir = null
    if (!this.active) return
    this.epoch++
    this.barista.reset()
    this.orderStep = 0
    this.waitingFor = "ready"
    this.answers = []
    // the chosen table is kept: the learner still sits there
    this.prepared = ""
    this.pausedPhrase = null
    this.interrupted = false
    this.folded = false
    this.awaySince = -1
    this.hesitating = false
    this.lastServerLine = ""
    this.lastServerLineId = ""
    this.caption.hide()
    this.captionHideAt = -1
    this.server.setSpeaking(false)
    this.audio.stopVoice()
    this.hidePhrase()
    this.noticeT = 0
  }

  /** The person noticed the learner (or a test says so): he greets. */
  readyToOrder(): void {
    if (!this.active || this.waitingFor !== "ready") return
    this.speak(this.barista.start())
  }

  // ── the learner's own requests ──
  /** "How do I ask for this?" on a thing: the one phrase to ask for it. While the person waits for a reply
   *  about the order, a new thing after an earlier request is a change ("Inkább …"). */
  askFor(id: string): boolean {
    if (!this.active || !canAsk(id)) return false
    if (this.barista.state === "done" && this.waitingFor === "done") this.enterPrep() // the last order is over: a new one
    const st = this.barista.state
    const change = (st === "askHere" || st === "askTable") && this.barista.order.length > 0
    let p = askPhrase(id, change)
    // 5 Dec: he asked what goes in the sandwich and a filling is already on the phrase: the next filling
    // pointed at joins it ("Kérek sonkát, sajtot és paradicsomot a szendvicsembe."), one phrase as before
    const have = st === "askFilling" ? fillingsOf(this.phrase) : []
    if (have.length > 0 && itemKind(id) === "filling") {
      const joined = have.indexOf(id) >= 0 ? this.phrase : fillingsPhrase(have.concat([id]))
      if (joined) p = joined
    }
    if (!p) return false
    if (st === "idle" || st === "done") this.prepared = id
    // asked from the word card: the phrase can go back to it (to save the word, or listen again)
    this.backWordId = this.learn && this.learn.askedFromWordId === id ? id : ""
    this.showPhrase(p, "ask", TO_ASK)
    return true
  }

  /** The preview's stand-in for the person hearing the learner say the phrase shown ("Said it (demo)"). */
  saidIt(): void {
    const p = this.phrase
    if (!this.active || !p || !p.says || this.waitingFor === "server") return
    this.vad?.disarm()
    this.answers.push(p.id)
    this.server.acknowledge()
    const heard: Utterance = p.says
    this.hidePhrase()
    if (heard.kind === "request") this.prepared = ""
    const line = this.barista.hear(heard)
    if (!line) {
      // he took nothing from it: the help for his current question comes back
      if (this.barista.lastLine && this.barista.state !== "done") this.lineEnded(this.barista.lastLine)
      return
    }
    const ep = ++this.epoch
    this.waitingFor = "server"
    const ev = this.createEvent("DelayedCallbackEvent") as DelayedCallbackEvent
    ev.bind(() => {
      if (ep === this.epoch && this.active) this.speak(line)
    })
    ev.reset(this.replyPauseSec)
  }

  /** Tapping the phrase card plays it (when it has a clip and sound is on). Never an answer. */
  private onPhraseTap(id: string): void {
    const p = this.phrase
    if (!p || p.id !== id) return
    this.phrases.setChosen(id)
    if (p.audio && this.audio.has(p.audio)) this.audio.playVoice(p.audio)
  }

  // ── the person's lines ──
  private speak(line: ServerLine): void {
    const ep = ++this.epoch
    this.orderStep++
    this.hidePhrase()
    this.hint.hideHint()
    this.hesitating = false
    this.lastServerLine = line.hu
    this.lastServerLineId = line.id
    this.waitingFor = "server"
    this.caption.show(line.hu, line.en)
    this.captionHideAt = -1
    this.server.setSpeaking(true)
    this.placeStrip()
    // nothing waits for the clip: the line counts as ended after its length, sound on or off
    if (this.audio.has(line.audio)) this.audio.playVoice(line.audio)
    const ev = this.createEvent("DelayedCallbackEvent") as DelayedCallbackEvent
    ev.bind(() => {
      if (ep === this.epoch && this.active) this.lineEnded(line)
    })
    ev.reset(Math.max(0.8, this.audio.durationOf(line.audio)))
  }

  /** The person's line has ended: react to what he asked. */
  private lineEnded(line: ServerLine): void {
    this.server.setSpeaking(false)
    // 7 Dec (learner: "the subtitles are there for too long"): his words fade a few seconds after he has said them,
    // not only after the goodbye; the suggested reply stays until it is answered
    this.captionHideAt = getTime() + this.captionLingerSec
    if (this.barista.state === "done") {
      this.waitingFor = "done"
      this.captionHideAt = getTime() + this.captionLingerSec
      return
    }
    this.waitingFor = line.id === "hanyas_asztal" && this.chosenTable === 0 ? "table" : "user"
    if (this.pendingReply) {
      const r = this.pendingReply
      this.pendingReply = null
      this.phrases.show([r.card], r.prompt, r.back)
    }
    // the learner already said what they want: their own phrase is the reply, at once
    // (unless they asked for another phrase while he talked: the newer one stays)
    if ((line.id === "mit_ker" || line.id === "mit_ker_bele") && this.prepared && !this.phrase) {
      const filling = line.id === "mit_ker_bele"
      if (!filling || itemKind(this.prepared) === "filling") {
        const p = askPhrase(this.prepared)
        if (p) {
          this.showPhrase(p, "ask", TO_ASK)
          return
        }
      }
    }
    // otherwise help appears only if the learner hesitates
    const ep = this.epoch
    this.hesitating = true
    this.armMic()
    // a phrase asked for while he talked: from now on he hears it
    if (this.phrase) {
      this.showListeningLine()
      this.placeSurface()
    }
    const ev = this.createEvent("DelayedCallbackEvent") as DelayedCallbackEvent
    ev.bind(() => {
      if (ep !== this.epoch || !this.active || !this.hesitating || this.phrase) return
      if (this.vad && this.vad.vadState === "speech") {
        ev.reset(0.5) // still talking: let them finish
        return
      }
      this.hesitating = false
      const s = this.suggestionFor(line.id)
      if (s) this.showPhrase(s, "suggest", SUGGEST)
    })
    ev.reset(Math.max(0.05, this.hesitationSec))
  }

  /** The one reply that fits the question the person just asked (from his words, not from his script). */
  private suggestionFor(lineId: string): AskPhrase | null {
    if (lineId === "mit_ker") return requestBlank(false)
    if (lineId === "mit_ker_bele") return requestBlank(true)
    if (lineId === "itt_vagy_elvitel") return herePhrase()
    if (lineId === "hanyas_asztal") {
      const t = tableByNum(this.chosenTable)
      return t && t.empty ? tablePhrase(t.num, t.phraseId) : tableBlank()
    }
    return null
  }

  // ── the one phrase ──
  /** The one small contextual action for a phrase (or none). */
  private altFor(p: AskPhrase): {id: string; label: string} | undefined {
    const u = p.says
    if (!u) return undefined
    if (u.kind === "here") return {id: "takeaway", label: "Takeaway instead"}
    if (u.kind === "takeaway") return {id: "here", label: "Eat here instead"}
    if (u.kind === "request" && !u.change && !(u.more && u.more.length) && canAskWithout(u.itemId)) return {id: "without:" + u.itemId, label: "Without it"}
    if (u.kind === "without") return {id: "with:" + u.itemId, label: "With it"}
    return undefined
  }

  /** The contextual action under the phrase: swap it for its alternative (never builds a sentence). */
  private onAlt(a: string): void {
    if (!this.active || !this.phrase) return
    this.audio.playSfx("UiClick")
    const [kind, id] = a.split(":")
    let p: AskPhrase | null = null
    if (kind === "takeaway") p = takeawayPhrase()
    else if (kind === "here") p = herePhrase()
    else if (kind === "without") p = withoutPhrase(id)
    else if (kind === "with") p = askPhrase(id)
    if (p) this.showPhrase(p, this.phraseSource, this.phrasePrompt)
  }

  /** The thing's picture: from its word, else by the item's own id (the croissant has a picture but no word entry). */
  private pictureFor(p: AskPhrase, w: {picture: string} | null): Texture | null {
    if (w && PICTURES[w.picture]) return PICTURES[w.picture]
    if (p.says && p.says.kind === "request" && PICTURES[p.says.itemId]) return PICTURES[p.says.itemId]
    return null
  }

  private showPhrase(p: AskPhrase, source: string, prompt: string): void {
    this.hint.hideHint()
    this.phrase = p
    this.phrasePrompt = prompt
    this.phraseSource = source
    this.hesitating = false
    this.learnerSpoke = false
    const w = p.says && p.says.kind === "request" ? wordById(p.says.itemId) : null
    // 7 Dec (learner: the reply "looks bigger than the translation"): beside him it is words only, no picture
    const inTalk = this.talking && this.nearHim
    const card: PhraseCardData = {id: p.id, hu: p.hu, en: p.en, picture: inTalk ? null : this.pictureFor(p, w), chosen: false, blank: !!p.blank, alt: this.altFor(p)}
    if (source !== "ask") this.backWordId = ""
    const back = source === "ask" && this.backWordId !== "" && !!this.learn && this.learn.canReopenAsked
    // 7 Dec (learner): while he is still speaking, the reply waits until he has finished his sentence
    if (this.waitingFor === "server") {
      this.pendingReply = {card, prompt, back}
      return
    }
    this.pendingReply = null
    this.phrases.show([card], prompt, back)
    this.showListeningLine()
    if (p.says) this.armMic()
    this.placeSurface()
  }

  /** A reply asked for while he was speaking, shown once his line has ended. */
  private pendingReply: {card: PhraseCardData; prompt: string; back: boolean} | null = null

  private hidePhrase(): void {
    this.pendingReply = null
    this.phrase = null
    this.phraseSource = ""
    this.phrases.hide()
    this.speakPrompt?.hide()
    this.vad?.disarm()
  }

  /** The listening line under the phrase: only while somebody is there to hear it. */
  private showListeningLine(): void {
    if (this.saidItDue && this.vad && this.voiceDetection) this.speakPrompt?.show()
    else this.speakPrompt?.hide()
  }

  /** The microphone only shows that the learner spoke; it never answers anything. Off while nobody listens. */
  private armMic(): void {
    if (!this.vad || !this.voiceDetection) return
    if (!this.someoneListening) {
      this.vad.disarm()
      return
    }
    this.vad.arm(() => {
      this.learnerSpoke = true
      // "You spoke" belongs under a phrase: without one there is no line to show it in
      if (this.speakPrompt && this.speakPrompt.isVisible) this.speakPrompt.showHeard()
    }, 0)
  }

  // ── tables ──
  /** A table's number was read (looked at while the person asks, or tapped): "8 = nyolc", heard on a tap. It only
   *  translates: a free table's pop-up offers "Sit here", and only that chooses it. */
  private readTable(n: number, by: string): void {
    const info = tableByNum(n), card = this.tableCards[n]
    if (!info || (by === "tap" && card && !this.canSee(card.cardPos))) return
    this.tableReadBy = by
    this.lastTableTapped = n
    this.inspectedTable = n
    const w = numberWord(n)
    for (const k in this.tableCards) if (this.tableCards[k] !== card) this.tableCards[k].hideTranslation()
    if (card) card.showTranslation(`${n} = ${w.word}`, info.empty && this.chosenTable !== n)
    // 5 Dec: only a tap speaks; a glance just shows the number's word (nothing plays by itself)
    if (by === "tap" && this.audio.has(w.audio)) this.audio.playVoice(w.audio)
  }

  private canSee(p: vec3): boolean {
    return !this.sight || !this.sight.segmentBlocked(camPos(), p)
  }

  /** "Sit here": the learner chose this table (may change it). The table reply uses the chosen number. */
  chooseTable(n: number): void {
    const info = tableByNum(n)
    if (!info || !info.empty || (this.tableCards[n] && !this.canSee(this.tableCards[n].cardPos))) return
    this.audio.playSfx("UiClick")
    this.chosenTable = n
    for (const k in this.tableCards) this.tableCards[k].setMine(this.tableCards[k].tableNumber === n)
    const card = this.tableCards[n]
    if (card) card.hideTranslation()
    const asked = this.active && this.lastServerLineId === "hanyas_asztal" && this.barista.state === "askTable"
    if (!asked) return
    // chosen while he is still asking: his turn to listen comes when the line ends
    if (this.waitingFor !== "server") this.waitingFor = "user"
    const ep = this.epoch
    const ev = this.createEvent("DelayedCallbackEvent") as DelayedCallbackEvent
    ev.bind(() => {
      if (ep === this.epoch && this.active) this.showPhrase(tablePhrase(n, info.phraseId), "suggest", SUGGEST)
    })
    ev.reset(0.6)
  }

  // ── placement ──
  private get talking(): boolean {
    return this.active && this.barista.state !== "idle" && (this.barista.state !== "done" || this.caption.isVisible)
  }

  private serverFace(): vec3 {
    return this.server.getSceneObject().getTransform().getWorldPosition().add(new vec3(0, this.server.heightCm - 12, 0))
  }

  /** [LEAF] Scale of the conversation strip (1 = full size; smaller when its stack is too tall for the view). */
  surfaceScale: number = 1

  private placeSurface(): void {
    this.placedFrom = camPos()
    if (this.talking && this.nearHim) {
      this.placeStrip()
      return
    }
    // before the person speaks: the phrase in the upper part of the view, where the learner looks — never at
    // eye height while they look down at the counter (6 Dec, learner: it was cut off at the top of the view)
    if (this.phrases.isVisible) {
      this.phrases.getSceneObject().getTransform().setLocalScale(vec3.one())
      if (!this.prepDir) this.prepDir = this.prepTarget()
      placeFacingUser(this.phrases.getSceneObject(), camPos().add(this.prepDir.uniformScale(this.prepDistanceCm)))
    }
  }

  /** Where the phrase hangs before the person speaks: prepUpDeg above where the learner looks, so it sits in
   *  the upper part of the view, clear of the thing they are looking at, and fully inside the view. */
  private prepTarget(): vec3 {
    const look = camLook()
    const fl = flat(look)
    const right = (fl.length > 1e-3 ? fl.normalize() : camLookFlat()).cross(vec3.up()).normalize()
    const up = right.cross(look).normalize()
    const a = this.prepUpDeg * Math.PI / 180
    return look.uniformScale(Math.cos(a)).add(up.uniformScale(Math.sin(a))).normalize()
  }

  /** Every frame while the phrase waits before the person speaks: it eases after the learner's gaze. */
  private followPrep(): void {
    const want = this.prepTarget()
    const cur = this.prepDir
    if (!cur) this.prepDir = want
    else this.prepDir = cur.add(want.sub(cur).uniformScale(Math.min(1, getDeltaTime() * STRIP_FOLLOW))).normalize()
    this.placeSurface()
  }

  /** The conversation strip: one column in the line of sight to the person's face, starting just below
   *  it — his subtitle, then the one phrase, then the small listening line. */
  private placeStrip(): void {
    this.placedFrom = camPos()
    const cam = camPos()
    const dir = this.stripDir ? this.stripDir : this.stripTarget()
    const fd = flat(dir)
    const flatDir = fd.length > 1e-3 ? fd.normalize() : camLookFlat()
    const d = this.stripDistanceCm
    const right = flatDir.cross(vec3.up()).normalize()
    const up = right.cross(dir).normalize()
    const topDrop = Math.tan(this.faceClearDeg * Math.PI / 180) * d
    const top = cam.add(dir.uniformScale(d)).sub(up.uniformScale(topDrop))
    const stack: {so: SceneObject; h: number}[] = []
    if (this.caption.isVisible) stack.push({so: this.caption.getSceneObject(), h: this.caption.sizeCm.y})
    // 6 Dec (learner): the listening line is for the learner only, not the priority: it sits in the corner
    // of the view (placeListening), not under the phrase
    // subtitle, phrase (with its action) and listening line together can be taller than the
    // view below his face: scale the whole column down a little instead of hiding or cutting any of it
    const total = stack.reduce((a, it) => a + it.h, 0) + Math.max(0, stack.length - 1) * this.stripSpaceCm
    const room = Math.tan(this.stripLowestDeg * Math.PI / 180) * d - topDrop
    // 6 Dec (learner: "a little too big, covering the face"): never above STRIP_MAX_SCALE
    this.surfaceScale = total > 0 ? Math.max(0.65, Math.min(STRIP_MAX_SCALE, room / total)) : STRIP_MAX_SCALE
    const k = this.surfaceScale
    let y = 0
    for (const it of stack) {
      it.so.getTransform().setLocalScale(new vec3(k, k, k))
      placeFacingUser(it.so, top.sub(up.uniformScale(y + it.h * k / 2)))
      y += (it.h + this.stripSpaceCm) * k
    }
    if (this.phrases.isVisible) this.placeReply(cam, dir, right, up, d, k)
  }

  /** The suggested reply: above the person's head, to the right, at the subtitle's scale (so its words are as big as
   *  his), kept fully inside the view. */
  private placeReply(cam: vec3, dir: vec3, right: vec3, up: vec3, d: number, k: number): void {
    const so = this.phrases.getSceneObject()
    // a little smaller than his subtitle, so the suggestion never looks bigger than what he said
    k *= REPLY_SCALE
    const w = this.phrases.sizeCm.x * k, h = this.phrases.sizeCm.y * k
    const toFace = this.serverFace().sub(cam).length
    const headR = HEAD_R_CM * d / Math.max(d, toFace)
    // left edge a little right of his face's middle, bottom just above his head
    let x = headR * 0.3 + w / 2, y = headR * 1.15 + h / 2
    // keep it inside the view: where the learner looks, at this distance
    const tr = camTransform()
    const centre = cam.add(dir.uniformScale(d)).sub(cam.add(camLook().uniformScale(d)))
    const cx = centre.dot(tr.right), cy = centre.dot(tr.up)
    const maxX = Math.tan(VIEW_HALF_W_DEG * Math.PI / 180) * d - w / 2 - 0.5
    const maxY = Math.tan(VIEW_HALF_H_DEG * Math.PI / 180) * d - h / 2 - 0.5
    x = Math.min(x, maxX - cx)
    y = Math.min(y, maxY - cy)
    so.getTransform().setLocalScale(new vec3(k, k, k))
    placeFacingUser(so, cam.add(dir.uniformScale(d)).add(right.uniformScale(x)).add(up.uniformScale(y)))
  }

  /** Where the strip hangs: under his face while the learner looks at him; when they look away (down at the
   *  counter, at the menu board), it comes along, at most stripFollowMaxDeg from where they look — the upper
   *  part of the view, above what they look at, never over it — so the subtitle and the phrase never leave
   *  the narrow view (6 Dec, learner: "sometimes the subtitles are out
   *  of the view"). */
  private stripTarget(): vec3 {
    const cam = camPos()
    const toFace = this.serverFace().sub(cam)
    const face = toFace.length > 1 ? toFace.normalize() : camLook()
    const look = camLook()
    const ang = Math.acos(Math.max(-1, Math.min(1, face.dot(look))))
    const max = this.stripFollowMaxDeg * Math.PI / 180
    if (ang <= max) return face
    // a step from where they look toward his face, max degrees long
    const t = max / ang
    return look.uniformScale(Math.sin((1 - t) * ang)).add(face.uniformScale(Math.sin(t * ang))).uniformScale(1 / Math.sin(ang)).normalize()
  }

  /** The listening line in the top-left corner of the view: information for the learner, out of the way
   *  (6 Dec, learner: "it doesn't need to be in the middle under the translation"; 7 Dec: left, the reply is right). */
  private placeListening(): void {
    const sp = this.speakPrompt
    if (!sp || !sp.isVisible) return
    const so = sp.getSceneObject(), t = so.getTransform()
    const tr = camTransform()
    const w = sp.sizeCm.x * LISTEN_SCALE, h = sp.sizeCm.y * LISTEN_SCALE
    const pos = tr.getWorldPosition().add(tr.back.uniformScale(LISTEN_DIST))
      .add(tr.right.uniformScale(-LISTEN_LEFT_EDGE + w / 2)).add(tr.up.uniformScale(LISTEN_TOP - h / 2))
    t.setLocalScale(new vec3(LISTEN_SCALE, LISTEN_SCALE, LISTEN_SCALE))
    t.setWorldPosition(pos)
    t.setWorldRotation(tr.getWorldRotation())
  }

  /** Every frame while talking: the strip eases toward where it should hang. */
  private followStrip(): void {
    const want = this.stripTarget()
    const cur = this.stripDir
    if (!cur) {
      this.stripDir = want
    } else {
      const k = Math.min(1, getDeltaTime() * STRIP_FOLLOW)
      this.stripDir = cur.add(want.sub(cur).uniformScale(k)).normalize()
    }
    this.placeStrip()
  }

  // ── every frame ──
  /** The person notices a learner who stands near the counter and looks up at his face for a moment. */
  private tickNotice(): void {
    if (!this.active || this.waitingFor !== "ready") {
      this.noticeT = 0
      return
    }
    if (!this.serverNotices || !this.nearHim) {
      this.noticeT = 0
      return
    }
    const cam = camPos()
    const sp = this.server.getSceneObject().getTransform().getWorldPosition()
    const toFace = this.serverFace().sub(cam)
    const ang = toFace.length < 1 ? 180 : (Math.acos(Math.max(-1, Math.min(1, toFace.normalize().dot(camLook())))) * 180) / Math.PI
    // pointing at something just now, or reading its card: not talking to him yet (a pointer left lying on a thing
    // does not count, and pointing at him is looking at him)
    const l = this.learn
    const busy = (!!this.busySource && this.busySource()) || !!l && (l.cardOpen || (l.hoveredId !== "" && wordIdOf(l.hoveredId) !== "barista" && l.hoverRestSec < 1))
    if (horizDist(cam, sp) <= this.serverNoticeCm && ang <= this.serverNoticeDeg && !busy) this.noticeT += getDeltaTime()
    else this.noticeT = 0
    if (this.noticeT >= this.serverNoticeSec) {
      this.noticeT = 0
      this.readyToOrder()
    }
  }

  /** "Which table?": the empty table number the learner keeps looking at is read like a tap (not chosen). */
  private tickTableLook(): void {
    if (!this.active || this.barista.state !== "askTable") return
    const cam = camPos(), look = camLook()
    let best = 0, bestAng = this.tableLookDeg
    for (const k in this.tableCards) {
      const card = this.tableCards[k]
      const info = tableByNum(card.tableNumber)
      if (!info || !info.empty) continue
      const to = card.getSceneObject().getTransform().getWorldPosition().sub(cam)
      if (to.length > this.tableLookCm || !this.canSee(card.cardPos)) continue
      const ang = (Math.acos(Math.max(-1, Math.min(1, to.normalize().dot(look)))) * 180) / Math.PI
      if (ang <= bestAng) { bestAng = ang; best = card.tableNumber }
    }
    if (best !== this.lookTable) {
      this.lookTable = best
      this.lookT = 0
      return
    }
    if (!best) return
    // read once: while its pop-up (with "Sit here") is up, looking on does not read it again
    if (this.tableCards[best] && this.tableCards[best].popupText) {
      this.lookT = 0
      return
    }
    this.lookT += getDeltaTime()
    if (this.lookT >= this.tableLookSec) {
      this.lookT = 0
      this.lookTable = 0
      this.readTable(best, "look")
    }
  }

  private tick(): void {
    this.tickNear()
    this.tickAway()
    this.tickNotice()
    this.tickTableLook()
    if (this.captionHideAt > 0 && getTime() > this.captionHideAt) {
      this.captionHideAt = -1
      this.caption.hide()
    }
    if (this.placedFrom) {
      const moved = horizDist(camPos(), this.placedFrom)
      if (this.talking && this.nearHim) {
        this.followStrip()
      } else if (this.phrases.isVisible) this.followPrep() // the phrase stays in view wherever the learner looks
    }
    this.placeListening()
    if (this.speakPrompt && this.speakPrompt.isVisible && !this.learnerSpoke) {
      const v = this.vad
      this.speakPrompt.setState(!v || !this.voiceDetection ? "off" : v.vadState, v ? v.pulse : 0, false)
    }
  }
}
