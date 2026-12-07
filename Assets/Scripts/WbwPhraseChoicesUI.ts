// WbwPhraseChoicesUI.ts — the row of phrase cards for "Use it live" (passive view).
// Owns: phrase cards (picture + Hungarian + English) under a short prompt ("You could say": they are
//       suggested replies, the learner says one out loud; no mode chip since the 26 Nov pass — the HUD's
//       Menu chip names the mode), and which ONE card is chosen (selected state). A `blank` card is a
//       reply with a gap still to fill (e.g. "A … asztalnál ülök."): plain text, not pressable.
//       Emits onPick(phraseId) on every card press, also on the card that is already chosen
//       (= listen again). Choosing is not answering: the controller records an answer only once the
//       learner has said it.
//       3 Dec: a card may carry ONE small contextual action under it ("Takeaway instead", "Without it"):
//       it swaps the phrase for its alternative (the controller decides); it never builds a sentence.
//       Emits onAlt(actionId).
// Must NOT: decide which phrases to offer, advance the order, play audio, or place itself.
//       3 Dec: a small X closes the card (a phrase that was asked for must never be in the way); emits onClose.
//       5 Dec (learner: after How do I ask? "I cannot easily go back to the main menu of the word to save
//       it"): a phrase asked for from a word card has a back arrow at the left of its head; emits onBack.
// Stable names: PhraseChoices, Head / SuggestIcon, Prompt, PhraseBackButton, PhraseCloseButton, Cards, PhraseCard_<phraseId>
//               (e.g. PhraseCard_szendvicset) with Face / Picture and Words / Hu / En; PhraseAltButton.
import Event, {PublicApi} from "SpectaclesInteractionKit.lspkg/Utils/Event"
import {Button} from "SpectaclesUIKit.lspkg/Scripts/Components/Button/Button"
import {FlexAlign, FlexJustify} from "SpectaclesUIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexTypes"
import {button, flexBox, image, item, lineHeightCm, obj, panel, register, retire, setToggleLater, styleWhenReady, text, textWidthCm, READ_BOOST, TEXT_SOFT, CYAN, useTone, TONE_LIVE} from "./WbwSharedUI"

const ICON_CLOSE = requireAsset("../Icons/close.png") as Texture
const ICON_BACK = requireAsset("../Icons/arrow_forward.png") as Texture // turned round
/** 7 Dec (learner): a suggested reply carries its own symbol (speech bubbles), so it reads as "you could say this"
 *  at a glance, apart from what the person said. */
const ICON_SUGGEST = requireAsset("../Icons/forum.png") as Texture
const SUGGEST_ICON_S = 2.4
/** The X in the head (cm, also its pointing area). */
const CLOSE_S = 3.4 // 5 Dec: easier to hit (was 2.8)

// English line and the prompt are secondary: ~80 % of the Hungarian size
// 6 Dec (learner: "You could say" and the smaller lines were hard to read): full Caption size, no longer 80 %
const EN_SCALE = 1.0
// 7 Dec (learner): "To ask for it, say" the same size as the phrase it introduces, never bigger ("the information
// itself is more important than the suggestion"), in the softer colour; the panel and its buttons keep their size.
// The English line is the same size as the Hungarian too (Body = 39, as Callout; Hungarian stays bold)
const PROMPT_ROLE = "Body", PROMPT_BOOST = READ_BOOST
// 7 Dec (learner: "make sure it is as readable as whatever the barista said"): the phrase in the subtitle's size
// (Headline2; the subtitle is drawn straight on its panel, 15 % larger, so the card words get the same 15 %)
const PHRASE_ROLE = "Headline2", PHRASE_BOOST = READ_BOOST * 1.15

/** The English line: same size as the Hungarian, lighter weight (as in the subtitle). */
function setWeight(t: Text, w: number): void { (t as Text & {weight?: number}).weight = w }

export interface PhraseCardData {
  id: string
  hu: string
  en: string
  picture: Texture | null
  chosen: boolean
  /** A reply with a gap still to fill: shown as plain text, not a button. */
  blank?: boolean
  /** One small contextual action under the card (e.g. {id: "takeaway", label: "Takeaway instead"}). */
  alt?: {id: string; label: string}
}

@component
export class WbwPhraseChoicesUI extends BaseScriptComponent {
  @ui.label('<span style="color: #60A5FA;">WbwPhraseChoicesUI – phrase cards (picture + HU + EN)</span>')
  @ui.separator
  @ui.group_start("Settings")
  @input
  @hint("Widest the card row should get (cm). Wider rows first wrap phrases to two lines, then use slightly smaller text")
  @widget(new SliderWidget(20, 90, 1))
  maxRowCm: number = 36   // 28 Nov: one suggested reply in the conversation strip, ~80 cm away

  @input
  @hint("Size of the small picture on each phrase card (cm)")
  @widget(new SliderWidget(1.5, 5, 0.1))
  pictureSizeCm: number = 4

  @input
  @hint("Distance the card text is sized for (cm): the conversation strip sits about this far away")
  @widget(new SliderWidget(50, 200, 5))
  readDistanceCm: number = 80

  @input
  @hint("Smallest text sizing distance used to fit the row (cm); keeps the English line readable")
  @widget(new SliderWidget(50, 180, 5))
  minReadDistanceCm: number = 70

  @input
  @hint("Show pictures on phrase cards (the learner will decide after the first run)")
  showPictures: boolean = true
  @ui.group_end

  private root: SceneObject | null = null
  private cards: {[id: string]: Button} = {}
  private chosenRev = 0
  private _onPick = new Event<string>()
  /** A card was pressed (arg: its phrase id). Fires on every press, also on the chosen card. */
  get onPick(): PublicApi<string> { return this._onPick.publicApi() }
  private _onClose = new Event<void>()
  /** The small X: the learner does not need this phrase. */
  get onClose(): PublicApi<void> { return this._onClose.publicApi() }
  private _onBack = new Event<void>()
  /** The back arrow: back to the word card the phrase was asked from. */
  get onBack(): PublicApi<void> { return this._onBack.publicApi() }
  /** True while the back arrow is shown. */
  hasBack: boolean = false
  /** Widest row (cm): at least 40 since the 6 Dec larger text (the scene may keep an older value). */
  private get rowLimit(): number { return Math.max(this.maxRowCm, 40) }
  private _onAlt = new Event<string>()
  /** The small contextual action under the card was pressed (arg: its action id). */
  get onAlt(): PublicApi<string> { return this._onAlt.publicApi() }
  /** Label of the contextual action shown now ("" = none). */
  altLabel: string = ""

  /** Phrase ids currently offered (empty when hidden). */
  offeredIds: string[] = []
  /** Id of the card that is chosen (selected state) and waiting to be said ("" = none). */
  chosenId: string = ""
  get isVisible(): boolean { return this.root !== null }
  /** Size (cm) of the last shown card row panel. */
  lastSizeCm: vec2 = new vec2(0, 0)
  /** Same as lastSizeCm, under the name every answer surface shares (the controller places with it). */
  get sizeCm(): vec2 { return this.lastSizeCm }

  /** `back`: the phrase was asked for from a word card, so a back arrow returns to it. */
  show(cards: PhraseCardData[], prompt: string, back: boolean = false): void {
    this.hide()
    const gap = 1.3, pad = 0.8, cardPadX = 0.6, cardPadY = 0.6, picGap = 0.5
    const enBoost = READ_BOOST * EN_SCALE
    // compact cards: small picture on the left, Hungarian (primary) over English (smaller).
    // One line each when the row fits; otherwise wrap to at most two lines; if the row is still too
    // wide (many cards), size the text for a closer distance — never below minViewDistanceCm.
    const measure = (d: number) => {
      // 5 Dec: no picture on any card → no space kept for one
      const picS = this.showPictures && cards.some((c) => !!c.picture) ? (this.pictureSizeCm * d) / this.readDistanceCm : 0
      const extra = 2 * cardPadX + (picS > 0 ? picS + picGap : 0)
      // the generic width estimate runs ~20 % wide for these fonts on phrases; 0.95 keeps a safety margin.
      // A short word has few narrow letters to average out ("Köszönöm!" wrapped its "!"), so it gets more.
      const fit = (n: number) => n <= 12 ? 1.1 : 0.95
      // a blank card's words sit straight on the panel, where text is drawn 15 % larger: measure them so
      const huWs = cards.map((c) => (textWidthCm(c.hu.length, PHRASE_ROLE, d, !!c.blank, c.blank ? READ_BOOST : PHRASE_BOOST) + 0.3) * fit(c.hu.length))
      const enWs = cards.map((c) => (textWidthCm(c.en.length, PHRASE_ROLE, d, !!c.blank, c.blank ? READ_BOOST : PHRASE_BOOST) + 0.3) * fit(c.en.length))
      const single = cards.map((c, i) => Math.max(3.5, huWs[i], enWs[i]))
      const rowOf = (ws: number[]) => ws.reduce((a, b) => a + b + extra, 0) + (cards.length - 1) * gap
      const oneLine = rowOf(single) <= this.rowLimit
      const textWs = oneLine ? single : cards.map((c, i) =>
        Math.max(3.5, Math.min(huWs[i], huWs[i] / 2 + 0.6), Math.min(enWs[i], enWs[i] / 2 + 0.6)))
      let huLines = 1, enLines = 1
      textWs.forEach((tw, i) => {
        huLines = Math.max(huLines, Math.min(2, Math.ceil(huWs[i] / tw - 0.02)))
        enLines = Math.max(enLines, Math.min(2, Math.ceil(enWs[i] / tw - 0.02)))
      })
      return {d, picS, extra, textWs, huLines, enLines, rowW: rowOf(textWs)}
    }
    let m = measure(this.readDistanceCm)
    while (m.rowW > this.rowLimit && m.d - 5 >= this.minReadDistanceCm) m = measure(m.d - 5)
    const d = m.d, picS = m.picS, textWs = m.textWs, rowW = m.rowW
    const anyBlank = cards.some((c) => !!c.blank)
    const wordBoost = anyBlank ? READ_BOOST : PHRASE_BOOST
    const huH = m.huLines * lineHeightCm(PHRASE_ROLE, d, anyBlank, wordBoost), enH = m.enLines * lineHeightCm(PHRASE_ROLE, d, anyBlank, wordBoost)
    const ch = 2 * cardPadY + huH + enH
    const widths = textWs.map((tw) => tw + m.extra)
    const promptH = lineHeightCm("Body", d, false, enBoost)
    const promptW = textWidthCm(prompt.length, "Body", d, false, enBoost) + 0.6
    // The prompt has to fit the panel as well: a single short card ("Köszönöm!") is narrower than it.
    const alt = cards.length === 1 && cards[0].alt ? cards[0].alt : null
    const altH = alt ? 3.8 : 0
    const altW = alt ? textWidthCm(alt.label.length, "Caption", d, false, enBoost) + 2.6 : 0
    // the action sits beside a short phrase ("Itt eszem." · Takeaway instead) and under a long one
    const altBeside = !!alt && rowW + gap + altW <= this.rowLimit
    const cardsH = altBeside ? Math.max(ch, altH) : ch
    const headH = Math.max(promptH, CLOSE_S)
    const innerW = Math.max(altBeside ? rowW + gap + altW : rowW, promptW + 2 * (CLOSE_S + 0.5) + SUGGEST_ICON_S + 0.5, altBeside ? 0 : altW)
    const W = innerW + 2 * pad
    const H = 2 * pad + headH + 0.4 + cardsH + (alt && !altBeside ? 0.4 + altH : 0)
    this.lastSizeCm = new vec2(W, H)
    useTone(TONE_LIVE)
    const p = panel(this.sceneObject, "PhraseChoices", W, H, {gap: 0.4, padX: pad, padY: pad, justify: FlexJustify.Center, align: FlexAlign.Center})
    this.root = p.root
    const head = flexBox(p.content, "Head", "row", innerW, headH, {gap: 0.5, justify: FlexJustify.SpaceBetween, align: FlexAlign.Center})
    this.hasBack = back
    if (back) {
      const b = button(head, "PhraseBackButton", CLOSE_S, CLOSE_S, "", d, () => this._onBack.invoke(), {icon: ICON_BACK, iconSize: 1.5})
      if (b.icon) b.icon.getSceneObject().getTransform().setLocalRotation(quat.fromEulerAngles(0, 0, Math.PI))
    }
    image(head, "SuggestIcon", ICON_SUGGEST, SUGGEST_ICON_S, SUGGEST_ICON_S, CYAN)
    const pt = text(head, "Prompt", prompt, PROMPT_ROLE, d, {w: innerW - CLOSE_S - 0.5 - SUGGEST_ICON_S - 0.5 - (back ? CLOSE_S + 0.5 : 0), h: headH, color: TEXT_SOFT, align: "left", onPanel: false, boost: PROMPT_BOOST})
    pt.horizontalOverflow = HorizontalOverflow.Shrink
    button(head, "PhraseCloseButton", CLOSE_S, CLOSE_S, "", d, () => this._onClose.invoke(), {icon: ICON_CLOSE, iconSize: 1.5})
    const row = flexBox(p.content, "Cards", "row", altBeside ? rowW + gap + altW : rowW, cardsH, {gap: gap, justify: FlexJustify.Center, align: FlexAlign.Center})
    this.cards = {}
    this.offeredIds = []
    let chosen = ""
    cards.forEach((c, i) => {
      this.makeCard(row, c, widths[i], ch, d, textWs[i], huH, enH, picS, enBoost, cardPadX, picGap)
      if (c.blank) return
      this.offeredIds.push(c.id)
      if (c.chosen) chosen = c.id
    })
    if (chosen) this.setChosen(chosen)
    this.altLabel = ""
    if (alt) {
      const altRow = altBeside ? row : flexBox(p.content, "Alt", "row", innerW, altH, {gap: 0, justify: FlexJustify.Center, align: FlexAlign.Center})
      this.altButton(altRow, alt.id, alt.label, altW, altH, d, enBoost)
      this.altLabel = alt.label
    }
  }

  /** The small contextual action: a quiet button with a short label. */
  private altButton(parent: SceneObject, id: string, label: string, w: number, h: number, d: number, boost: number): void {
    const so = obj(parent, "PhraseAltButton", new vec3(0, 0, 0.1))
    const btn = so.createComponent(Button.getTypeName()) as Button
    btn.size = new vec3(w, h, 1)
    styleWhenReady(btn)
    const face = flexBox(so, "Face", "row", w, h, {gap: 0, justify: FlexJustify.Center, align: FlexAlign.Center})
    face.getTransform().setLocalPosition(new vec3(0, 0, 0.08))
    text(face, "Label", label, "Caption", d, {w: w - 0.8, h: Math.min(h, 2.6), onPanel: false, boost: boost})
    register(parent, item(so, w, h))
    btn.onTriggerUp.add(() => this._onAlt.invoke(id))
  }

  hide(): void {
    retire(this.root, this)
    this.root = null
    this.cards = {}
    this.chosenId = ""
    this.offeredIds = []
    this.altLabel = ""
    this.hasBack = false
  }

  /** Single select: `id` becomes the chosen (selected) card and every other card is deselected; "" = none. */
  setChosen(id: string): void {
    this.chosenId = this.cards[id] ? id : ""
    this.chosenRev++
    this.applyChosen()
  }

  /** Put every card's toggle in line with chosenId (one frame later, so it wins over UIKit's own flip). */
  private applyChosen(): void {
    for (const cid in this.cards) setToggleLater(this.cards[cid], cid === this.chosenId, this)
  }

  private makeCard(parent: SceneObject, c: PhraseCardData, w: number, h: number, d: number, textW: number,
                   huH: number, enH: number, picS: number, enBoost: number, padX: number, picGap: number): void {
    const so = obj(parent, `PhraseCard_${c.id}`, new vec3(0, 0, 0.1))
    if (c.blank) {
      // the reply with its gap: the same words in the same place, but nothing to press yet
      const face = flexBox(so, "Face", "row", w, h, {gap: picGap, padX: padX, justify: FlexJustify.Center, align: FlexAlign.Center})
      face.getTransform().setLocalPosition(new vec3(0, 0, 0.08))
      const col = flexBox(face, "Words", "column", textW, huH + enH, {gap: 0, justify: FlexJustify.Center, align: FlexAlign.Center})
      text(col, "Hu", c.hu, PHRASE_ROLE, d, {w: textW, h: huH, wrap: true, onPanel: true, align: "left"})
      setWeight(text(col, "En", c.en, PHRASE_ROLE, d, {w: textW, h: enH, color: TEXT_SOFT, wrap: true, onPanel: true, align: "left"}), 500)
      register(parent, item(so, w, h))
      return
    }
    const btn = so.createComponent(Button.getTypeName()) as Button
    btn.size = new vec3(w, h, 1)
    btn.setIsToggleable(true)
    styleWhenReady(btn)
    const face = flexBox(so, "Face", "row", w, h, {gap: picGap, padX: padX, justify: FlexJustify.Center, align: FlexAlign.Center})
    face.getTransform().setLocalPosition(new vec3(0, 0, 0.08))
    if (picS > 0 && c.picture) image(face, "Picture", c.picture, picS)
    const col = flexBox(face, "Words", "column", textW, huH + enH, {gap: 0, justify: FlexJustify.Center, align: FlexAlign.Center})
    text(col, "Hu", c.hu, PHRASE_ROLE, d, {w: textW, h: huH, wrap: true, onPanel: false, align: "left", boost: PHRASE_BOOST})
    setWeight(text(col, "En", c.en, PHRASE_ROLE, d, {w: textW, h: enH, color: TEXT_SOFT, wrap: true, onPanel: false, align: "left", boost: PHRASE_BOOST}), 500)
    register(parent, item(so, w, h))
    btn.onTriggerUp.add(() => {
      // Every press is reported, also on the chosen card (listen again). UIKit flips the toggle on each
      // press; the controller answers onPick with setChosen(), which decides the real selected state.
      const rev = this.chosenRev
      this._onPick.invoke(c.id)
      // nobody answered (the press did not count): put the pressed card back as it was
      if (rev === this.chosenRev) this.applyChosen()
    })
    this.cards[c.id] = btn
  }
}
