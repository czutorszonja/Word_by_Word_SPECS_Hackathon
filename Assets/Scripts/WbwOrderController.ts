// WbwOrderController.ts — "Use it live": help with what you actually want to say, at the counter.
// 1 Dec redesign (second opinion, after the learner said it still felt like a game): no fixed
// sandwich-order sequence and no sentence-building controls. The help does two things only:
//   • it reacts to an INCOMING question — the person's words show as a subtitle under their face and,
//     if the learner hesitates, ONE useful reply appears under it;
//   • it answers the learner's OWN request — "How do I ask for this?" on any thing they point at (coffee,
//     pastries, sandwich fillings, the table…) shows the one phrase to ask for it, and "Repeat?" on the
//     subtitle shows how to ask the person to say it again. Asking for something else changes the order.
// One phrase at a time, the person's face clear above it. Audio is optional: every phrase is shown as
// text, a clip only plays when there is one and sound is on, and nothing waits for a clip to finish.
// The SCRIPTED person is a separate stand-in (WbwDemoBarista): this controller never reads his script
// to decide what to show; it reacts to the line he just said and to what the learner asks for. He
// "hears" the learner only through the preview's stand-in for that ("Said it (demo)", in the corner):
// voice activity alone shows "You spoke" and never counts as understanding.
// Owns: the conversation strip (subtitle, the one phrase, the small listening line) and where it goes;
//       when the demo person notices the learner; reading the table number the learner looks at.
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
import {ServerLine, tableByNum} from "./WbwVocab"
import {AskPhrase, askPhrase, canAsk, herePhrase, itemKind, repeatPhrase, requestBlank, tableBlank, tablePhrase, Utterance} from "./WbwAskModel"
import {WbwDemoBarista} from "./WbwDemoBarista"
import {PICTURES} from "./WbwIllustrations"
import {wordById} from "./WbwVocab"
import {camLook, camLookFlat, camPos, flat, horizDist, placeFacingUser} from "./WbwSpatial"

/** Prompts over the one phrase. */
const SUGGEST = "You could say"
const TO_ASK = "To ask for it, say"
const TO_REPEAT = "To ask them to repeat, say"

@component
export class WbwOrderController extends BaseScriptComponent {
  @ui.label('<span style="color: #60A5FA;">WbwOrderController – Use it live: help with what you want to say</span>')
  @ui.separator
  @ui.group_start("References")
  @input @hint("The person's subtitle") caption!: WbwServerCaptionUI
  @input @hint("The one phrase card") phrases!: WbwPhraseChoicesUI
  @input @hint("Hint line + edge arrow UI (unused since 26 Nov: kept for the scene wiring)") hint!: WbwHintUI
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
  stripDropDeg: number = 9

  @input
  @hint("Gap between the subtitle, the phrase and the listening line (cm)")
  @widget(new SliderWidget(0, 4, 0.1))
  stripGapCm: number = 0.8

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
  /** Why the phrase shows: "suggest" (after hesitating) | "ask" (How do I ask for this?) | "repeat" | "". */
  phraseSource: string = ""
  /** True while a question waits and nothing is shown yet (help appears after hesitationSec). */
  hesitating: boolean = false
  /** Phrase ids the person heard (via the demo stand-in), in order. */
  answers: string[] = []
  /** True once the microphone heard the learner speak during the current phrase (never moves anything on). */
  learnerSpoke: boolean = false
  /** Table read (looked at or tapped); 0 = none. */
  chosenTable: number = 0
  /** Last table number card tapped or read; 0 = none. */
  lastTableTapped: number = 0
  /** How the last table number was read: "look" | "tap" ("" = none yet). */
  tableReadBy: string = ""
  /** The voice activity detector passed to init() (null = none). */
  vad: WbwVoiceActivity | null = null
  /** A reply is due (a sayable phrase is shown while the person waits): WbwMain shows "Said it (demo)". */
  get saidItDue(): boolean {
    return this.active && !!this.phrase && !!this.phrase.says && this.barista.state !== "idle" && this.barista.state !== "done" && this.waitingFor !== "server"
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

  init(session: WbwSession, audio: WbwAudioController, learn?: WbwLearnController, vad?: WbwVoiceActivity | null): void {
    this.session = session
    this.audio = audio
    this.learn = learn ?? null
    this.vad = vad ?? null
    this.phrases.onPick.add((id) => this.onPhraseTap(id))
    this.caption.onRepeat.add(() => this.askToRepeat())
    if (this.speakPrompt) this.speakPrompt.onSaidIt.add(() => this.saidIt())
    for (let i = 0; i < this.seating.getChildrenCount(); i++) {
      const t = this.seating.getChild(i)
      for (let j = 0; j < t.getChildrenCount(); j++) {
        const ui = t.getChild(j).getComponent(WbwTableCardUI.getTypeName()) as WbwTableCardUI
        if (ui) {
          this.tableCards[ui.tableNumber] = ui
          ui.onSelected.add((n) => this.readTable(n, "tap"))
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
      if (this.barista.state === "idle" || this.barista.state === "done") this.enterPrep()
      if (e.wordId) this.askFor(e.wordId)
    } else {
      this.hidePhrase()
      this.caption.hide()
      this.server.setSpeaking(false)
      this.audio.stopVoice()
      this.vad?.setMicActive(false)
      this.hesitating = false
      if (this.waitingFor === "server") this.waitingFor = "user"
    }
  }

  /** Before the person notices the learner: nothing on screen unless the learner asked how to ask for something. */
  enterPrep(): void {
    if (!this.active) return
    this.epoch++
    this.barista.reset()
    this.orderStep = 0
    this.waitingFor = "ready"
    this.answers = []
    this.chosenTable = 0
    this.prepared = ""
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
    const st = this.barista.state
    const change = (st === "askHere" || st === "askTable") && this.barista.order.length > 0
    const p = askPhrase(id, change)
    if (!p) return false
    if (st === "idle" || st === "done") this.prepared = id
    this.showPhrase(p, "ask", TO_ASK)
    return true
  }

  /** "Repeat?" on the subtitle: how to ask the person to say it again. */
  askToRepeat(): boolean {
    if (!this.active || !this.lastServerLineId || this.barista.state === "idle") return false
    this.showPhrase(repeatPhrase(), "repeat", TO_REPEAT)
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
    if (!line) return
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
    if (this.barista.state === "done") {
      this.waitingFor = "done"
      this.captionHideAt = getTime() + this.captionLingerSec
      return
    }
    this.waitingFor = line.id === "hanyas_asztal" && this.chosenTable === 0 ? "table" : "user"
    // the learner already said what they want: their own phrase is the reply, at once
    if ((line.id === "mit_ker" || line.id === "mit_ker_bele") && this.prepared) {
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
  private showPhrase(p: AskPhrase, source: string, prompt: string): void {
    this.phrase = p
    this.phraseSource = source
    this.hesitating = false
    this.learnerSpoke = false
    const w = p.says && p.says.kind === "request" ? wordById(p.says.itemId) : null
    const card: PhraseCardData = {id: p.id, hu: p.hu, en: p.en, picture: w ? PICTURES[w.picture] ?? null : null, chosen: false, blank: !!p.blank}
    this.phrases.show([card], prompt)
    if (p.says && this.speakPrompt && this.vad && this.voiceDetection) this.speakPrompt.show()
    else this.speakPrompt?.hide()
    if (p.says) this.armMic()
    this.placeSurface()
  }

  private hidePhrase(): void {
    this.phrase = null
    this.phraseSource = ""
    this.phrases.hide()
    this.speakPrompt?.hide()
    this.vad?.disarm()
  }

  /** The microphone only shows that the learner spoke; it never answers anything. */
  private armMic(): void {
    if (!this.vad || !this.voiceDetection) return
    this.vad.arm(() => {
      this.learnerSpoke = true
      this.speakPrompt?.showHeard()
    }, 0)
  }

  // ── tables ──
  /** An empty table's number was read (looked at while the person asks, or tapped): "8 = nyolc" + audio. */
  private readTable(n: number, by: string): void {
    const info = tableByNum(n)
    if (!info || !info.empty) return
    this.tableReadBy = by
    this.lastTableTapped = n
    this.chosenTable = n
    const card = this.tableCards[n]
    if (card) card.showTranslation(`${n} = ${info.hu}`)
    if (this.audio.has(info.audio)) this.audio.playVoice(info.audio)
    if (this.active && this.lastServerLineId === "hanyas_asztal" && (this.waitingFor === "table" || this.waitingFor === "user")) {
      this.waitingFor = "user"
      const ep = this.epoch
      const ev = this.createEvent("DelayedCallbackEvent") as DelayedCallbackEvent
      ev.bind(() => {
        if (ep === this.epoch && this.active) this.showPhrase(tablePhrase(n, info.phraseId), "suggest", SUGGEST)
      })
      ev.reset(1.0)
    }
  }

  // ── placement ──
  private get talking(): boolean {
    return this.active && this.barista.state !== "idle" && (this.barista.state !== "done" || this.caption.isVisible)
  }

  private serverFace(): vec3 {
    return this.server.getSceneObject().getTransform().getWorldPosition().add(new vec3(0, this.server.heightCm - 12, 0))
  }

  private placeSurface(): void {
    this.placedFrom = camPos()
    if (this.talking) {
      this.placeStrip()
      return
    }
    // before the person speaks: the phrase in front of the learner, a little below eye level
    if (this.phrases.isVisible) {
      placeFacingUser(this.phrases.getSceneObject(), camPos().add(camLookFlat().uniformScale(this.prepDistanceCm)).add(new vec3(0, -this.prepDropCm, 0)))
      this.placeBelow(this.phrases.getSceneObject(), this.phrases.sizeCm.y)
    }
  }

  /** The conversation strip: one column in the line of sight to the person's face, starting just below
   *  it — his subtitle, then the one phrase, then the small listening line. */
  private placeStrip(): void {
    this.placedFrom = camPos()
    const cam = camPos()
    const toFace = this.serverFace().sub(cam)
    const dir = toFace.length > 1 ? toFace.normalize() : camLook()
    const fd = flat(dir)
    const flatDir = fd.length > 1e-3 ? fd.normalize() : camLookFlat()
    const d = this.stripDistanceCm
    const right = flatDir.cross(vec3.up()).normalize()
    const up = right.cross(dir).normalize()
    const top = cam.add(dir.uniformScale(d)).sub(up.uniformScale(Math.tan(this.stripDropDeg * Math.PI / 180) * d))
    const stack: {so: SceneObject; h: number}[] = []
    if (this.caption.isVisible) stack.push({so: this.caption.getSceneObject(), h: this.caption.sizeCm.y})
    if (this.phrases.isVisible) stack.push({so: this.phrases.getSceneObject(), h: this.phrases.sizeCm.y})
    if (this.speakPrompt && this.speakPrompt.isVisible) stack.push({so: this.speakPrompt.getSceneObject(), h: this.speakPrompt.sizeCm.y})
    let y = 0
    for (const it of stack) {
      placeFacingUser(it.so, top.sub(up.uniformScale(y + it.h / 2)))
      y += it.h + this.stripGapCm
    }
  }

  /** The listening line right under a phrase placed in front. */
  private placeBelow(so: SceneObject, h: number): void {
    if (!this.speakPrompt || !this.speakPrompt.isVisible) return
    const st = so.getTransform(), pt = this.speakPrompt.getSceneObject().getTransform()
    pt.setWorldPosition(st.getWorldPosition().sub(st.up.uniformScale(h / 2 + this.stripGapCm + this.speakPrompt.sizeCm.y / 2)))
    pt.setWorldRotation(st.getWorldRotation())
  }

  // ── every frame ──
  /** The person notices a learner who stands near the counter and looks up at his face for a moment. */
  private tickNotice(): void {
    if (!this.active || this.waitingFor !== "ready") {
      this.noticeT = 0
      return
    }
    if (this.phrases.isVisible && this.placedFrom && horizDist(camPos(), this.placedFrom) > 120) this.placeSurface()
    if (!this.serverNotices) return
    const cam = camPos()
    const sp = this.server.getSceneObject().getTransform().getWorldPosition()
    const toFace = this.serverFace().sub(cam)
    const ang = toFace.length < 1 ? 180 : (Math.acos(Math.max(-1, Math.min(1, toFace.normalize().dot(camLook())))) * 180) / Math.PI
    const busy = !!this.learn && this.learn.hoveredId !== "" // pointing at something: not talking to him yet
    if (horizDist(cam, sp) <= this.serverNoticeCm && ang <= this.serverNoticeDeg && !busy) this.noticeT += getDeltaTime()
    else this.noticeT = 0
    if (this.noticeT >= this.serverNoticeSec) {
      this.noticeT = 0
      this.readyToOrder()
    }
  }

  /** "Which table?": the empty table number the learner keeps looking at is read like a tap. */
  private tickTableLook(): void {
    if (!this.active || this.waitingFor !== "table") return
    const cam = camPos(), look = camLook()
    let best = 0, bestAng = this.tableLookDeg
    for (const k in this.tableCards) {
      const card = this.tableCards[k]
      const info = tableByNum(card.tableNumber)
      if (!info || !info.empty) continue
      const to = card.getSceneObject().getTransform().getWorldPosition().sub(cam)
      if (to.length > this.tableLookCm) continue
      const ang = (Math.acos(Math.max(-1, Math.min(1, to.normalize().dot(look)))) * 180) / Math.PI
      if (ang <= bestAng) { bestAng = ang; best = card.tableNumber }
    }
    if (best !== this.lookTable) {
      this.lookTable = best
      this.lookT = 0
      return
    }
    if (!best) return
    this.lookT += getDeltaTime()
    if (this.lookT >= this.tableLookSec) {
      this.lookT = 0
      this.lookTable = 0
      this.readTable(best, "look")
    }
  }

  private tick(): void {
    this.tickNotice()
    this.tickTableLook()
    if (this.captionHideAt > 0 && getTime() > this.captionHideAt) {
      this.captionHideAt = -1
      this.caption.hide()
    }
    if (this.talking && this.placedFrom && horizDist(camPos(), this.placedFrom) > 25) this.placeStrip()
    if (this.speakPrompt && this.speakPrompt.isVisible && !this.learnerSpoke) {
      const v = this.vad
      this.speakPrompt.setState(!v || !this.voiceDetection ? "off" : v.vadState, v ? v.pulse : 0, false)
    }
  }
}
