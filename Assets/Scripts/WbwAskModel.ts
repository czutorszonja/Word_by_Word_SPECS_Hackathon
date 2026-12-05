// WbwAskModel.ts — "How do I ask for this?" (pure logic, no scene, no audio).
// Owns: the ONE phrase the learner can say for a thing they point at (1 Dec, second opinion: "replace the
//       generic Use it live hand-off with a contextual 'How do I ask for this?' that works for the selected
//       item, including coffee and pastries; keep the Hungarian grammar logic"), and the few phrases that
//       answer a question or ask for something (here / takeaway, the table). Each phrase says what
//       it means as an Utterance, so whoever listens (the demo barista) can react to what was said.
// Grammar: a sandwich filling uses the phrase model's forms ("Kérek uborkát a szendvicsembe."); a pastry,
//       a drink or the table uses the vocabulary's request sentence ("Egy tejeskávét kérek."). A phrase
//       without a voice clip is still shown: audio is optional.
//       3 Dec: a sandwich filling also has "Without it" ("Uborka nélkül, kérem.") as one contextual action.
// Must NOT: play audio, touch the scene, or know about the demo script.
import {PHRASES, wordById, WordEntry} from "./WbwVocab"
import {buildPhrase, canUseInPhrase, MAX_SLOTS, PhraseHelperModel} from "./WbwPhraseHelperModel"

/** What a phrase means, for whoever hears it. */
export type Utterance =
  | {kind: "request"; itemId: string; change: boolean; more?: string[]}
  | {kind: "without"; itemId: string}
  | {kind: "here"}
  | {kind: "takeaway"}
  | {kind: "table"; num: number}

export interface AskPhrase {
  /** Stable id (the phrase card is PhraseCard_<id>). */
  id: string
  hu: string
  en: string
  /** Voice clip key ("a+b+c" = a sequence); "" = no clip, shown only. */
  audio: string
  /** What saying it means; null for a phrase with a gap still to fill. */
  says: Utterance | null
  /** A phrase with a gap (e.g. "A … asztalnál ülök."): shown, not sayable yet. */
  blank?: boolean
}

/** What kind of thing an item is, for whoever takes the order. */
export type ItemKind = "filling" | "sandwich" | "food" | "drink" | "table" | "none"

/** Things you can ask for by name (their request sentence is in WbwVocab). */
const FOOD = ["szendvics", "repatorta", "perec", "kakaos_csiga", "pogacsa", "kenyer", "croissant"]
const DRINK = ["kave", "tejeskave", "presszo", "forro_csoki", "viz", "csesze", "zabtej", "mandulatej"]

/** Request sentences of things that are not in the ordering vocabulary. */
const EXTRA: {[id: string]: {hu: string; en: string; audio: string}} = {
  croissant: {hu: "Egy croissant-t kérek.", en: "I'd like a croissant, please.", audio: "p_croissant"},
}

export function itemKind(id: string): ItemKind {
  if (id === "szendvics") return "sandwich"
  if (id === "asztal") return "table"
  if (FOOD.indexOf(id) >= 0) return "food"
  if (DRINK.indexOf(id) >= 0) return "drink"
  if (canUseInPhrase(id)) return "filling"
  return "none"
}

/** True if "How do I ask for this?" has an answer for this item. */
export function canAsk(id: string): boolean {
  return itemKind(id) !== "none"
}

/**
 * The phrase to ask for an item. `forFilling`: the server asked what goes in the sandwich, so a filling
 * is asked as "Kérek … a szendvicsembe.". `change`: the learner changes what they want ("Inkább …").
 */
export function askPhrase(id: string, change: boolean = false): AskPhrase | null {
  const w = wordById(id), extra = EXTRA[id]
  const kind = itemKind(id)
  if (kind === "none" || (!w && !extra)) return null
  let hu = "", en = "", audio = ""
  if (kind === "filling") {
    const m = new PhraseHelperModel()
    m.setPattern("want")
    if (!m.useWord(id)) return null
    const b = m.build()
    hu = b.hu
    en = b.en
    audio = b.audioKey
  } else if (!w) {
    hu = extra.hu
    en = extra.en
    audio = extra.audio
  } else {
    hu = w.exampleHu
    en = w.exampleEn
    audio = w.exampleAudio
  }
  if (change) {
    // "Actually, … instead": no clip for "inkább", so the changed phrase is shown only
    hu = "Inkább " + lowerFirst(hu)
    en = "Actually, " + (/^I\b/.test(en) ? en : lowerFirst(en)) // "I'd like…" keeps its capital I
    audio = ""
  }
  return {id: (change ? "change_" : "ask_") + id, hu, en, audio, says: kind === "table" ? null : {kind: "request", itemId: id, change}}
}

/**
 * Several fillings in one request, in the order they were pointed at (5 Dec): after "Mit kér bele?" the
 * learner points at the ham, then the cheese, then the tomato, and the one phrase grows into
 * "Kérek sonkát, sajtot és paradicsomot a szendvicsembe." (the phrase model's grammar and clips). It is
 * still one phrase, never a sentence to assemble. Null unless every id is a filling (at most MAX_SLOTS).
 */
export function fillingsPhrase(ids: string[]): AskPhrase | null {
  if (ids.length === 0 || ids.length > MAX_SLOTS || ids.some((id) => itemKind(id) !== "filling")) return null
  if (ids.length === 1) return askPhrase(ids[0])
  const b = buildPhrase(ids, "want")
  if (!b.valid || b.slotIds.length !== ids.length) return null
  return {id: "ask_" + ids.join("_"), hu: b.hu, en: b.en, audio: b.audioKey, says: {kind: "request", itemId: ids[0], change: false, more: ids.slice(1)}}
}

/** The fillings a phrase asks for (several after fillingsPhrase), or [] if it asks for none. */
export function fillingsOf(p: AskPhrase | null): string[] {
  const u = p ? p.says : null
  if (!u || u.kind !== "request" || u.change || itemKind(u.itemId) !== "filling") return []
  return [u.itemId].concat(u.more ?? [])
}

/**
 * "Without it" for a sandwich filling (3 Dec: kept as one simple contextual action on the phrase card, never
 * a sentence to assemble): "Uborka nélkül, kérem." Null for anything that is not a filling.
 */
export function withoutPhrase(id: string): AskPhrase | null {
  if (itemKind(id) !== "filling") return null
  const m = new PhraseHelperModel()
  if (!m.useWord(id)) return null
  m.setPattern("without")
  const b = m.build()
  return {id: "without_" + id, hu: b.hu, en: b.en, audio: b.audioKey, says: {kind: "without", itemId: id}}
}

/** True if a "Without it" alternative exists for this item. */
export function canAskWithout(id: string): boolean {
  return itemKind(id) === "filling"
}

/** Here or to take away. */
export function herePhrase(): AskPhrase {
  const p = PHRASES.filter((x) => x.id === "itt_eszem")[0]
  return {id: "itt_eszem", hu: p.hu, en: p.en, audio: p.audio, says: {kind: "here"}}
}
export function takeawayPhrase(): AskPhrase {
  const p = PHRASES.filter((x) => x.id === "elvitelre")[0]
  return {id: "elvitelre", hu: p.hu, en: p.en, audio: p.audio, says: {kind: "takeaway"}}
}

/** The table reply: filled once a number was read, else the reply with its gap. */
export function tablePhrase(num: number, phraseId: string): AskPhrase {
  const p = PHRASES.filter((x) => x.id === phraseId)[0]
  if (!p) return tableBlank()
  return {id: p.id, hu: p.hu, en: p.en, audio: p.audio, says: {kind: "table", num}}
}
export function tableBlank(): AskPhrase {
  return {id: "table_blank", hu: "A … asztalnál ülök.", en: "I'm at table … (look at its number)", audio: "", says: null, blank: true}
}

/** A request with its gap, shown when the server asks and the learner has not picked anything yet. */
export function requestBlank(filling: boolean): AskPhrase {
  return filling
    ? {id: "filling_blank", hu: "Kérek … a szendvicsembe.", en: "I'd like … in my sandwich (point at it)", audio: "", says: null, blank: true}
    : {id: "request_blank", hu: "Egy … kérek.", en: "I'd like … (point at what you want)", audio: "", says: null, blank: true}
}

/** The word entry behind an item id (for its name in a subtitle). */
export function itemWord(id: string): WordEntry | null {
  return wordById(id)
}

function lowerFirst(s: string): string {
  return s.length > 0 ? s[0].toLowerCase() + s.slice(1) : s
}
