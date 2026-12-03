// WbwSession.ts — the single owner of session-wide state (pure logic, no scene access).
// Owns: active mode, setup completion and the chosen language pair, the saved-word collection with its review
//       history (through WbwVocabStore), this visit's number, the review clock, and the word carried from a
//       word card into Use it live ("How do I ask?").
//       1 Dec: saved words are kept in the Lens's persistent storage, so they survive reopening the Lens.
//       3 Dec: each saved word keeps its history (first saved, visit, last met, reviews, mistakes, next review),
//       per language pair; the 1 Dec list is migrated once (history marked unknown). Tests and the demo run
//       work in their own profiles, so they never touch the wearer's collection. The review clock can be
//       moved forward for tests (never the device's date).
// Controllers READ it and request changes through its methods; UI never touches it.
// Must NOT: touch the scene or play audio.
//           Saving a word never changes the carried word: saving is not ordering.
import Event, {PublicApi} from "SpectaclesInteractionKit.lspkg/Utils/Event"
import {DEFAULT_PAIR, KeyValueStore, startVisit, USER_PROFILE, VocabStore, WordRecord} from "./WbwVocabStore"
import {LANG_PACKS} from "./WbwLangPacks"
import {DEFAULT_REVIEW, ReviewConfig, ReviewOutcome, recordCorrect, recordMistake} from "./WbwReviewModel"

export type Mode = "none" | "learn" | "practice" | "live"

export const MODE_LABEL: {[m: string]: string} = {
  none: "—",
  learn: "Learn",
  practice: "Practice",
  live: "Use it live",
}

/** How Use it live is being entered: from a word card (with that card's word) or from the menu / suggestion. */
export interface LiveEntry { via: "card" | "menu"; wordId: string }

/** Remembers the chosen language pair, so the setup panel is not shown on every start. */
const SETUP_KEY = "wbw_setup_pair"

/** The pair chosen on an earlier start ("" = none, or not one this demo has words for). */
function storedPair(): string {
  const s = store()
  try {
    const p = s ? s.getString(SETUP_KEY) || "" : ""
    const [a, b] = p.split(">")
    return a === "en" && (b === "hu" || !!LANG_PACKS[b]) ? p : ""
  } catch (e) {
    return ""
  }
}

function store(): KeyValueStore | null {
  try {
    return global.persistentStorageSystem ? (global.persistentStorageSystem.store as unknown as KeyValueStore) : null
  } catch (e) {
    return null
  }
}

export class WbwSession {
  private _mode: Mode = "none"
  private _liveEntry: LiveEntry | null = null
  /** This Lens session's visit number (a visit = one Lens session in this prototype). */
  readonly visit: number = startVisit(store())
  private _pair: string = storedPair() || DEFAULT_PAIR
  /** The language pair being learned, e.g. "en>hu". Each pair has its own saved words. */
  get pair(): string { return this._pair }
  /** Code of the language being learned ("hu", "de"…). */
  get learnLanguage(): string { return this._pair.split(">")[1] }
  /** Review schedule (days after each successful review); a starting heuristic. */
  reviewConfig: ReviewConfig = DEFAULT_REVIEW
  private clockOffsetMs = 0
  private vocab: VocabStore = this.openProfile(USER_PROFILE)
  setupComplete: boolean = false
  /** Last word carried from a word card into Use it live ("" if none). Read by the order controller's seeding. */
  liveWord: string = ""

  private _onModeChanged = new Event<Mode>()
  private _onSavedChanged = new Event<string[]>()
  get onModeChanged(): PublicApi<Mode> { return this._onModeChanged.publicApi() }
  get onSavedChanged(): PublicApi<string[]> { return this._onSavedChanged.publicApi() }

  get mode(): Mode { return this._mode }
  setMode(m: Mode): void {
    if (m === this._mode) return
    this._mode = m
    this._onModeChanged.invoke(m)
  }

  // ── the clock (tests may move it forward; the device's date is never changed) ──
  now(): number { return Date.now() + this.clockOffsetMs }
  /** Tests only: pretend `days` have passed (review timing). */
  setTestClockOffsetDays(days: number): void { this.clockOffsetMs = days * 24 * 60 * 60 * 1000 }

  // ── profiles ──
  /** "user" (the wearer's own collection), or an isolated one such as "test" or "demo". */
  get profile(): string { return this.vocab.profile }
  /** Switch to another profile's collection (tests and the demo run). */
  useProfile(name: string): void {
    if (name === this.vocab.profile) return
    this.vocab = this.openProfile(name)
    this._onSavedChanged.invoke(this.saved)
  }
  /** Words migrated from the 1 Dec format on this start ("v1"), else "". */
  get migratedFrom(): string { return this.vocab.migratedFrom }

  /** Learn another language (3 Dec): its own saved words come with it. The wearer's choice is remembered; a test
   *  or demo profile's is not. */
  setLearnLanguage(code: string): boolean {
    if (code === this.learnLanguage || (code !== "hu" && !LANG_PACKS[code])) return false
    const profile = this.vocab.profile
    this._pair = `en>${code}`
    this.vocab = this.openProfile(profile)
    if (profile === USER_PROFILE) this.rememberSetup()
    this._onSavedChanged.invoke(this.saved)
    return true
  }

  // ── saved words ──
  /** Saved word ids, in the order they were first saved. */
  get saved(): string[] { return this.vocab.ids }
  get savedCount(): number { return this.vocab.count }
  isSaved(id: string): boolean { return this.vocab.has(id) }
  /** Saves a word. An already saved word keeps its history (only "met again"); returns false then. */
  save(id: string): boolean {
    const added = this.vocab.save(id)
    if (added) this._onSavedChanged.invoke(this.saved)
    return added
  }
  /** The learner met a saved word again (opened its card). */
  encounter(id: string): void { this.vocab.encounter(id) }
  /** The stored history of a saved word (null if not saved). */
  record(id: string): WordRecord | null { return this.vocab.get(id) }
  /** Every saved word's record, in save order. */
  records(): WordRecord[] { return this.vocab.records() }
  /** First saved during this visit. */
  isThisVisit(id: string): boolean { return this.vocab.isThisVisit(id) }
  /** Saved during this visit. */
  get visitWords(): string[] { return this.saved.filter((id) => this.vocab.isThisVisit(id)) }
  /** Saved before this visit (including words whose history is unknown). */
  get earlierWords(): string[] { return this.saved.filter((id) => !this.vocab.isThisVisit(id)) }

  /** Practice: a correct match (`mistakeThisRound`: the word was in a wrong pair earlier in the round). */
  recordMatch(id: string, mistakeThisRound: boolean): ReviewOutcome | "" {
    const r = this.vocab.get(id)
    if (!r) return ""
    const out = recordCorrect(r, this.now(), this.visit, mistakeThisRound, this.reviewConfig)
    this.vocab.touch()
    return out
  }
  /** Practice: the word was part of a wrong pair. */
  recordMistake(id: string): void {
    const r = this.vocab.get(id)
    if (!r) return
    recordMistake(r, this.now(), this.reviewConfig)
    this.vocab.touch()
  }

  /** Forget every saved word of the current profile. Refused for the wearer's own collection. */
  clearSaved(): boolean {
    const ok = this.vocab.clear()
    if (ok) this._onSavedChanged.invoke(this.saved)
    return ok
  }

  // ── language setup ──
  /** True if the language pair was chosen on an earlier start (the setup panel need not show again). */
  get setupRemembered(): boolean {
    return storedPair() !== ""
  }
  /** Remember the chosen pair (called when the setup is confirmed). */
  rememberSetup(): void {
    const s = store()
    try { if (s) s.putString(SETUP_KEY, this.pair) } catch (e) { /* not stored: the panel shows next time */ }
  }

  /** Remember how Use it live is being entered; read once by the order controller when it activates. */
  setLiveEntry(via: "card" | "menu", wordId: string): void {
    this._liveEntry = {via: via, wordId: wordId}
    if (wordId) this.liveWord = wordId
  }

  /** Returns the pending entry and clears it; {via: "menu", wordId: ""} when none is pending. */
  takeLiveEntry(): LiveEntry {
    const e: LiveEntry = this._liveEntry ?? {via: "menu", wordId: ""}
    this._liveEntry = null
    return e
  }

  private openProfile(name: string): VocabStore {
    return new VocabStore(store(), name, this.pair, this.visit, () => this.now(), (m) => print(m))
  }
}
