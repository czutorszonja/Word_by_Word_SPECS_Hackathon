// WbwPracticeBoardUI.ts — the Practice matching board (passive view).
// Owns: an upright board sized around its cards: header (Practice, More words arrow, close; no pairs counter, 4 Dec),
//       the review pool control under it ("Mixed review · Change" → Mixed review / This visit / Earlier saved,
//       3 Dec), 2–4 Hungarian cards (left) + their English cards (right), words only (2 Dec, learner: with a
//       picture "even a kid can match the symbol to the word"), selected = cyan state
//       (never reveals the pair), matched = quietly dimmed (deeper fill, muted label, soft checkmark) + inactive,
//       calm "Try again" feedback,
//       completion ("4 words reviewed." — never "learned" or "mastered"), a one-word review state (the word,
//       its meaning, Listen) and short empty states with one useful next action.
//       Emits onCardPick({side,id}), onNewSet, onClose, onChangePool, onPickPool(pool), onListen, onAction.
// Must NOT: pick words, shuffle, judge matches, record reviews, play audio or place itself
//           (WbwPracticeController does).
// Stable names: PracticeBoard, PracticeHu_<wordId>, PracticeEn_<wordId>, PracticeFeedback,
//               PracticeNewRoundButton (header), PracticeChangePoolButton, PracticePool_<mixed|visit|earlier>,
//               PracticePoolNote, PracticeNewSetButton + PracticeDoneButton (completion), PracticeListenButton
//               (one word), PracticeActionButton (empty states), PracticeCloseButton, Bravo, Need.
import Event, {PublicApi} from "SpectaclesInteractionKit.lspkg/Utils/Event"
import {Button} from "SpectaclesUIKit.lspkg/Scripts/Components/Button/Button"
import {FlexAlign, FlexJustify} from "SpectaclesUIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexTypes"
import {button, flexBox, image, item, lineHeightCm, obj, panel, register, retire, setInactiveColor, setTextColor, setToggleLater, shade, styleWhenReady, text, textWidthCm, AMBER, MUTED, TEXT_SOFT, useTone, headerRule, HEADER_RULE_H, TONE_PRACTICE} from "./WbwSharedUI"

const ICON_CLOSE = requireAsset("../Icons/close.png") as Texture
const ICON_CHECK = requireAsset("../Icons/check_circle.png") as Texture
const ICON_REFRESH = requireAsset("../Icons/refresh.png") as Texture
const ICON_LEARN = requireAsset("../Icons/school.png") as Texture
const ICON_LISTEN = requireAsset("../Icons/volume_up.png") as Texture

export interface PracticeLeft { id: string; hu: string }
export interface PracticeRight { id: string; en: string }
export interface PracticePick { side: "hu" | "en"; id: string }

/** The pool choices, in the order shown. */
const POOLS: [string, string][] = [["mixed", "Mixed review"], ["visit", "This visit"], ["earlier", "Earlier saved"]]
/** Height of the small controls, before the board scale. */
const CTRL_H = 3.8
/** The whole board is drawn at this scale: text, buttons and pointing areas shrink together. 2 Dec, learner: full
 *  size was "like having a screen in front of my face", then 0.7 could be "a bigger card". */
const BOARD_SCALE = 0.85
/** Fill of a matched card: a deeper shade of the Practice tone, so a done pair recedes (4 Dec: no green success fill). */
const MATCHED_FILL = shade(TONE_PRACTICE.base, -0.35)

@component
export class WbwPracticeBoardUI extends BaseScriptComponent {
  @ui.label('<span style="color: #60A5FA;">WbwPracticeBoardUI – matching board (2–4 HU + EN cards)</span>')
  @ui.separator
  @ui.group_start("Settings")
  @input
  @hint("Viewing distance the text is sized for (cm) — brief: 50–60 cm")
  @widget(new SliderWidget(40, 100, 5))
  viewDistanceCm: number = 65

  @input
  @hint("Unused since 4 Dec (kept so the saved scene loads): a matched pair is dimmed in the Practice tone")
  @widget(new ColorWidget())
  matchedColor: vec4 = new vec4(0.32, 0.6, 0.4, 1)
  @ui.group_end

  private root: SceneObject | null = null
  private feedback: Text | null = null
  private cards: {[key: string]: {btn: Button; check: SceneObject; fill: SceneObject; label: Text; matched: boolean}} = {}
  private _onCardPick = new Event<PracticePick>()
  private _onNewSet = new Event<void>()
  private _onClose = new Event<void>()
  private _onChangePool = new Event<void>()
  private _onPickPool = new Event<string>()
  private _onListen = new Event<void>()
  private _onAction = new Event<void>()
  get onCardPick(): PublicApi<PracticePick> { return this._onCardPick.publicApi() }
  /** The arrow in the header, or More words on the completion state. */
  get onNewSet(): PublicApi<void> { return this._onNewSet.publicApi() }
  get onClose(): PublicApi<void> { return this._onClose.publicApi() }
  /** "Mixed review · Change" was pressed. */
  get onChangePool(): PublicApi<void> { return this._onChangePool.publicApi() }
  /** A pool was chosen ("mixed" | "visit" | "earlier"). */
  get onPickPool(): PublicApi<string> { return this._onPickPool.publicApi() }
  /** Listen on the one-word review. */
  get onListen(): PublicApi<void> { return this._onListen.publicApi() }
  /** The empty state's action (e.g. "Practise this visit's words"). */
  get onAction(): PublicApi<void> { return this._onAction.publicApi() }
  get isVisible(): boolean { return this.root !== null }
  /** True while the board is tucked away behind another panel (see setTucked). */
  get tucked(): boolean { return this.root !== null && !isNull(this.root) && !this.root.enabled }

  /** Hides the board, keeping its state, while the saved words or the language settings are open: those
   *  open farther away, so the board would sit in front of them. */
  setTucked(on: boolean): void {
    if (this.root && !isNull(this.root) && this.root.enabled === on) this.root.enabled = !on
  }

  // ── what the pool control shows (set by the controller before a show… call) ──
  /** Name of the pool of the round on the board, e.g. "Mixed review". */
  poolLabel: string = "Mixed review"
  /** The pool currently chosen ("mixed" | "visit" | "earlier"). */
  poolId: string = "mixed"
  /** True while the three pool choices are shown instead of "… · Change". */
  choosingPool: boolean = false
  /** A short line under the pool control, e.g. "Next round: This visit" ("" = none). */
  poolNote: string = ""

  /** "board" | "complete" | "single" | "empty" | "" (hidden) */
  state: string = ""
  /** Text of the feedback line, e.g. "Try again". */
  feedbackText: string = ""
  /** Headline of the empty / one-word / completion state. */
  messageText: string = ""

  showSet(left: PracticeLeft[], right: PracticeRight[]): void {
    const d = this.viewDistanceCm
    // easy to pinch (4 Dec): the board is drawn at BOARD_SCALE (0.85), so these give cards of at least 11 x 4.1 cm
    // with about 1.3 cm between them, like the app's other buttons (3.8 cm tall, at least 1.3 cm apart)
    const cardH = 4.8, cardGap = 1.55, colGap = 1.8
    // columns are as wide as their longest word (cards are buttons: plain text, no outline)
    let huMax = 0, enMax = 0
    for (const l of left) huMax = Math.max(huMax, textWidthCm(l.hu.length, "Headline2", d, false))
    for (const r of right) enMax = Math.max(enMax, textWidthCm(r.en.length, "Subheadline", d, false))
    const colL = Math.max(13, huMax + 7.4), colR = Math.max(13, enMax + 7.4) // the word centred, room for the matched checkmark on both sides
    const colH = left.length * cardH + (left.length - 1) * cardGap
    const p = this.frame(colL + colGap + colR, colH + 0.8 + lineHeightCm("Body", d), true)
    this.state = "board"
    this.messageText = ""
    const body = flexBox(p.content, "Columns", "row", colL + colGap + colR, colH, {gap: colGap, justify: FlexJustify.Center, align: FlexAlign.Center})
    const lc = flexBox(body, "HuColumn", "column", colL, colH, {gap: cardGap, justify: FlexJustify.Center, align: FlexAlign.Center})
    const rc = flexBox(body, "EnColumn", "column", colR, colH, {gap: cardGap, justify: FlexJustify.Center, align: FlexAlign.Center})
    this.cards = {}
    for (const l of left) this.makeCard(lc, "hu", l.id, l.hu, colL, cardH, d)
    for (const r of right) this.makeCard(rc, "en", r.id, r.en, colR, cardH, d)
    this.feedback = text(p.content, "PracticeFeedback", "", "Body", d, {h: lineHeightCm("Body", d)})
    this.feedbackText = ""
  }

  /** The round is done: "N words reviewed." (a review, not a claim that the words are learned). */
  showComplete(total: number): void {
    const d = this.viewDistanceCm
    const msg = `${total} word${total === 1 ? "" : "s"} reviewed.`
    const bodyW = Math.max(textWidthCm(msg.length, "Headline2", d), 2 * 12 + 1.3)
    const p = this.frame(bodyW, 5 + 0.8 + lineHeightCm("Headline2", d) + 0.8 + 4.4, true)
    this.state = "complete"
    this.messageText = msg
    // a plain note that the round is done, not a prize: soft check, normal text colour (4 Dec)
    image(p.content, "Done", ICON_CHECK, 5, 5, TEXT_SOFT)
    text(p.content, "Bravo", msg, "Headline2", d, {h: lineHeightCm("Headline2", d)})
    const row = flexBox(p.content, "Actions", "row", bodyW, 4.4, {gap: 1.3, justify: FlexJustify.Center, align: FlexAlign.Center})
    button(row, "PracticeNewSetButton", 12, 4.2, "More words", d, () => this._onNewSet.invoke(), {icon: ICON_REFRESH, primary: true})
    button(row, "PracticeDoneButton", 10, 4.2, "Close", d, () => this._onClose.invoke(), {icon: ICON_CLOSE})
  }

  /** Only one eligible word: the word, its meaning and Listen; a note says a second word makes pairs. */
  showSingle(hu: string, en: string, note: string): void {
    const d = this.viewDistanceCm
    const huH = lineHeightCm("Headline1", d), enH = lineHeightCm("Subheadline", d), noteH = lineHeightCm("Body", d)
    const bodyW = Math.max(textWidthCm(hu.length, "Headline1", d) + 6, textWidthCm(note.length, "Body", d), 24)
    const p = this.frame(bodyW, huH + enH + 0.8 + 4.4 + 0.8 + noteH, true)
    this.state = "single"
    this.messageText = hu
    text(p.content, "Need", hu, "Headline1", d, {h: huH})
    text(p.content, "Meaning", en, "Subheadline", d, {h: enH, color: TEXT_SOFT})
    const row = flexBox(p.content, "Actions", "row", bodyW, 4.4, {gap: 1.3, justify: FlexJustify.Center, align: FlexAlign.Center})
    button(row, "PracticeListenButton", 11, 4.2, "Listen", d, () => this._onListen.invoke(), {icon: ICON_LISTEN, primary: true})
    text(p.content, "Have", note, "Body", d, {h: noteH, color: TEXT_SOFT})
  }

  /** Nothing to practise in this pool: a short line, how to get words, and at most one action. */
  showEmpty(headline: string, how: string, actionLabel: string): void {
    const d = this.viewDistanceCm
    const actionW = actionLabel ? textWidthCm(actionLabel.length, "Button", d, false) + 3 : 0
    const bodyW = Math.max(textWidthCm(headline.length, "Headline2", d), textWidthCm(how.length, "Body", d), actionW, 22)
    const p = this.frame(bodyW, 4.4 + 0.8 + lineHeightCm("Headline2", d) + lineHeightCm("Body", d) + 0.8 + 4.4, true)
    this.state = "empty"
    this.messageText = headline
    image(p.content, "LearnIcon", ICON_LEARN, 4.4, 4.4)
    text(p.content, "Need", headline, "Headline2", d, {h: lineHeightCm("Headline2", d)})
    text(p.content, "Have", how, "Body", d, {h: lineHeightCm("Body", d), color: TEXT_SOFT})
    const row = flexBox(p.content, "Actions", "row", bodyW, 4.4, {gap: 1.3, justify: FlexJustify.Center, align: FlexAlign.Center})
    if (actionLabel) button(row, "PracticeActionButton", actionW, 4.2, actionLabel, d, () => this._onAction.invoke(), {primary: true})
    else button(row, "PracticeDoneButton", 10, 4.2, "Close", d, () => this._onClose.invoke(), {icon: ICON_CLOSE})
  }

  hide(): void {
    retire(this.root, this)
    this.root = null
    this.feedback = null
    this.cards = {}
    this.state = ""
    this.feedbackText = ""
    this.messageText = ""
  }

  setFeedback(msg: string, good: boolean): void {
    this.feedbackText = msg
    if (this.feedback) {
      this.feedback.text = msg
      // a match reads as plain information ("sajt = cheese"), not a green success flash; "Try again" stays amber
      setTextColor(this.feedback, good ? TEXT_SOFT : AMBER)
    }
  }

  setSelected(side: string, id: string, on: boolean): void {
    const c = this.cards[`${side}:${id}`]
    if (c && !c.matched) setToggleLater(c.btn, on, this)
  }

  markMatched(id: string): void {
    for (const side of ["hu", "en"]) {
      const c = this.cards[`${side}:${id}`]
      if (!c) continue
      c.matched = true
      setToggleLater(c.btn, false, this)
      this.dimLater(c.btn)
      c.fill.enabled = true
      c.check.enabled = true
      setTextColor(c.label, MUTED)
    }
  }

  /** A matched card recedes in its own shape: the button's inactive state in a deeper shade of the Practice tone
   *  (outline kept), set after the toggle has been turned off so UIKit does not repaint over it. */
  private dimLater(btn: Button): void {
    const ev = this.createEvent("DelayedCallbackEvent") as DelayedCallbackEvent
    ev.bind(() => {
      if (!isNull(btn)) setInactiveColor(btn, MATCHED_FILL)
    })
    ev.reset(0.05)
  }

  // ── private ────────────────────────────────────────────────────────────
  /** Board sized around its body: header (title, More words arrow, close), the pool control, body. */
  private frame(bodyW: number, bodyH: number, poolRow: boolean): {content: SceneObject} {
    this.hide()
    const d = this.viewDistanceCm
    const pad = 1.5, gap = 0.8, closeS = 3.8
    const headH = Math.max(closeS, lineHeightCm("Headline2", d))
    const titleW = textWidthCm("Practice".length, "Headline2", d)
    // the pool control: "Mixed review · Change", or the three choices while choosing
    const changeLabel = `${this.poolLabel} · Change`
    const choiceWs = POOLS.map(([, l]) => textWidthCm(l.length, "Button", d, false) + 2.2)
    const poolW = !poolRow ? 0 : this.choosingPool ? choiceWs.reduce((a, b) => a + b, 0) + (POOLS.length - 1) * 1.0
      : textWidthCm(changeLabel.length, "Button", d, false) + 2.4
    const inner = Math.max(bodyW, titleW + 2 * closeS + 3, poolW)
    // the note ("To practise your own: …") never sets the board's width (the cards would look lost on a wide
    // board): it wraps onto a second line inside the board when one line is not enough
    const noteLines = !(poolRow && this.poolNote) ? 0 : textWidthCm(this.poolNote.length, "Caption", d) + 1.0 > inner ? 2 : 1
    const noteH = noteLines * lineHeightCm("Caption", d)
    const W = inner + 2 * pad
    const H = 2 * pad + headH + HEADER_RULE_H + gap + (poolRow ? CTRL_H + gap : 0) + (noteH > 0 ? noteH + gap : 0) + gap + bodyH
    useTone(TONE_PRACTICE)
    const p = panel(this.sceneObject, "PracticeBoard", W, H, {gap: gap, padX: pad, padY: pad, justify: FlexJustify.Center, align: FlexAlign.Center})
    this.root = p.root
    p.root.getTransform().setLocalScale(new vec3(BOARD_SCALE, BOARD_SCALE, BOARD_SCALE))
    const head = flexBox(p.content, "Header", "row", inner, headH, {gap: 1, justify: FlexJustify.SpaceBetween, align: FlexAlign.Center})
    // the title takes the free width (title + 2 gaps of 1 + two buttons = inner), so the arrow and close stay together at the right
    text(head, "Title", "Practice", "Headline2", d, {w: inner - 2 * closeS - 2, h: headH, align: "left"})
    button(head, "PracticeNewRoundButton", closeS, closeS, "", d, () => this._onNewSet.invoke(), {icon: ICON_REFRESH, iconSize: 2})
    button(head, "PracticeCloseButton", closeS, closeS, "", d, () => this._onClose.invoke(), {icon: ICON_CLOSE, iconSize: 2})
    headerRule(p.content, inner)
    if (poolRow) {
      const row = flexBox(p.content, "Pool", "row", inner, CTRL_H, {gap: 1.0, justify: FlexJustify.Center, align: FlexAlign.Center})
      if (this.choosingPool) {
        POOLS.forEach(([id, label], i) => {
          const b = button(row, `PracticePool_${id}`, choiceWs[i], CTRL_H, label, d, () => this._onPickPool.invoke(id), {toggle: true, primary: id === this.poolId})
          setToggleLater(b.btn, id === this.poolId, this)
        })
      } else {
        button(row, "PracticeChangePoolButton", poolW, CTRL_H, changeLabel, d, () => this._onChangePool.invoke())
      }
      if (noteH > 0) text(p.content, "PracticePoolNote", this.poolNote, "Caption", d, {w: inner, h: noteH, color: TEXT_SOFT, wrap: true})
    }
    return {content: p.content}
  }

  private makeCard(parent: SceneObject, side: "hu" | "en", id: string, label: string,
                   w: number, h: number, d: number): void {
    const so = obj(parent, side === "hu" ? `PracticeHu_${id}` : `PracticeEn_${id}`, new vec3(0, 0, 0.1))
    const btn = so.createComponent(Button.getTypeName()) as Button
    btn.size = new vec3(w, h, 1)
    btn.setIsToggleable(true)
    // selection shows as the cyan "selected" state only; it never hints at the matching card
    styleWhenReady(btn)
    // "matched" fill sits behind the card content (created first = painted first): a deeper shade of the
    // Practice tone, so a matched pair quietly recedes instead of lighting up (4 Dec)
    // "MatchedFill" only marks the matched state now (tests read it): the dimming itself is the button's own
    // inactive look (dimLater), which keeps the card's rounded shape and outline
    const fill = obj(so, "MatchedFill", new vec3(0, 0, 0.05))
    fill.enabled = false
    const face = flexBox(so, "Face", "row", w, h, {gap: 0.8, justify: FlexJustify.Center, align: FlexAlign.Center})
    // the word sits in the middle of the card; the checkmark's room is kept on both sides so it never covers the word
    face.getTransform().setLocalPosition(new vec3(0, 0, 0.08))
    const labelText = text(face, "Label", label, side === "hu" ? "Headline2" : "Subheadline", d, {w: w - 7.2, h: 3.4, onPanel: false})
    // a small soft checkmark: the cue that does not depend on colour
    const check = obj(so, "Check", new vec3(w / 2 - 1.8, 0, 0.2))
    image(check, "CheckIcon", ICON_CHECK, 2, 2, MUTED, false)
    check.enabled = false
    register(parent, item(so, w, h))
    const entry = {btn: btn, check: check, fill: fill, label: labelText, matched: false}
    btn.onTriggerUp.add(() => {
      if (entry.matched) {
        setToggleLater(btn, false, this)
        return
      }
      this._onCardPick.invoke({side: side, id: id})
    })
    this.cards[`${side}:${id}`] = entry
  }
}
