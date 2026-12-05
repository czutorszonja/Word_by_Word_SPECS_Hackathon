// WbwDemoBarista.ts — the SCRIPTED barista of the demo (pure logic, no scene, no audio).
// On real glasses the person at the counter is real and says whatever they say; this class only stands
// in for them in the preview (1 Dec, second opinion: "separate the scripted demo barista from the
// assistance logic"). The assistance (WbwOrderController) never reads this script to decide what help
// to give: it reacts to the line the barista just said, and to what the learner asks for.
// Owns: what the barista says next, given what he heard. He hears an Utterance only when the preview's
//       stand-in for him hearing the learner ("Said it (demo)") is pressed; voice activity alone never
//       counts as him understanding anything.
// Script: "Jó napot! Mit kér?" → a request (any food or drink; a sandwich → "Mit kér bele?" → a filling)
//         → "Itt fogyasztja vagy elvitelre?" → here → "Hányas asztalnál ül?" → a table → "Jó étvágyat!"
//         (takeaway → "Jó étvágyat!"). Asking for something else changes the order; he then goes on with
//         the question still open (5 Dec: he never re-asks "here or takeaway?" once it was answered).
//         3 Dec: "… nélkül, kérem." answers "Mit kér bele?" (order gets "-<id>"); said later it only notes it.
// Must NOT: touch the scene, play audio, or decide what the learner should say.
import {itemKind, Utterance} from "./WbwAskModel"
import {lineById, ServerLine} from "./WbwVocab"

export type BaristaState = "idle" | "askOrder" | "askFilling" | "askHere" | "askTable" | "done"

export class WbwDemoBarista {
  state: BaristaState = "idle"
  /** The line he said last (null before he spoke). */
  lastLine: ServerLine | null = null
  /** Item ids in the order, in order (a changed request replaces the last one). */
  order: string[] = []
  /** How the learner wants it: "here" | "takeaway" | "". */
  where: string = ""
  table: number = 0

  /** He notices the learner and greets: "Jó napot! Mit kér?". */
  start(): ServerLine {
    this.state = "askOrder"
    this.order = []
    this.where = ""
    this.table = 0
    return this.say("mit_ker")
  }

  reset(): void {
    this.state = "idle"
    this.lastLine = null
    this.order = []
    this.where = ""
    this.table = 0
  }

  /** He heard the learner say `u`. Returns his next line, or null if it changes nothing (he waits). */
  hear(u: Utterance): ServerLine | null {
    if (this.state === "idle" || this.state === "done") return null
    if (u.kind === "request") {
      const kind = itemKind(u.itemId)
      if (this.state === "askFilling" && kind === "filling") {
        this.order.push(u.itemId)
        for (const more of u.more ?? []) this.order.push(more) // "sonkát, sajtot és paradicsomot": all of them
        return this.nextQuestion()
      }
      if (kind === "sandwich") {
        this.replaceOrAdd(u)
        this.state = "askFilling"
        return this.say("mit_ker_bele")
      }
      if (kind === "food" || kind === "drink" || kind === "filling") {
        this.replaceOrAdd(u)
        return this.nextQuestion()
      }
      return null
    }
    if (u.kind === "without") {
      // "Uborka nélkül, kérem." answers "Mit kér bele?"; later it only changes the sandwich
      const tag = "-" + u.itemId
      if (this.order.indexOf(tag) < 0) this.order.push(tag)
      if (this.state === "askFilling") return this.nextQuestion()
      return null
    }
    if (u.kind === "here" && this.state === "askHere") {
      this.where = "here"
      this.state = "askTable"
      return this.say("hanyas_asztal")
    }
    if (u.kind === "takeaway" && this.state === "askHere") {
      this.where = "takeaway"
      this.state = "done"
      return this.say("jo_etvagyat")
    }
    if (u.kind === "table" && this.state === "askTable") {
      this.table = u.num
      this.state = "done"
      return this.say("jo_etvagyat")
    }
    return null
  }

  /** The kinds of reply that fit his last question (the assistance may use it to suggest one). */
  get question(): string {
    return this.state
  }

  /** After the order: "here or takeaway?", unless that was already answered ("here" → the table question). */
  private nextQuestion(): ServerLine {
    if (this.where === "here") {
      this.state = "askTable"
      return this.say("hanyas_asztal")
    }
    this.state = "askHere"
    return this.say("itt_vagy_elvitel")
  }

  private replaceOrAdd(u: {itemId: string; change: boolean}): void {
    if (u.change && this.order.length > 0) this.order[this.order.length - 1] = u.itemId
    else this.order.push(u.itemId)
  }

  private say(id: string): ServerLine {
    const l = lineById(id)!
    this.lastLine = l
    return l
  }
}
