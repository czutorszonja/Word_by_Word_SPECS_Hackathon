// WbwSession.ts — the single owner of session-wide state (pure logic, no scene access).
// Owns: active mode, setup completion, the saved-word collection, and the word carried from a word card
//       into Use it live ("How do I ask?"). 1 Dec: saved words are kept in the Lens's persistent storage,
//       so they survive reopening the Lens.
// Controllers READ it and request changes through its methods; UI never touches it.
// Must NOT: touch the scene or play audio.
//           Saving a word never changes the carried word: saving is not ordering.
import Event, {PublicApi} from "SpectaclesInteractionKit.lspkg/Utils/Event"

export type Mode = "none" | "learn" | "practice" | "live"

export const MODE_LABEL: {[m: string]: string} = {
  none: "—",
  learn: "Learn",
  practice: "Practice",
  live: "Use it live",
}

/** How Use it live is being entered: from a word card (with that card's word) or from the menu / suggestion. */
export interface LiveEntry { via: "card" | "menu"; wordId: string }

/** Persistent-storage key of the saved word ids (comma-separated). */
const SAVED_KEY = "wbw_saved_v1"

function store(): GeneralDataStore | null {
  try {
    return global.persistentStorageSystem ? global.persistentStorageSystem.store : null
  } catch (e) {
    return null
  }
}

export class WbwSession {
  private _mode: Mode = "none"
  private _saved: string[] = WbwSession.load()
  private _liveEntry: LiveEntry | null = null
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

  /** Saved word ids, in the order they were saved. */
  get saved(): string[] { return this._saved.slice() }
  get savedCount(): number { return this._saved.length }
  isSaved(id: string): boolean { return this._saved.indexOf(id) >= 0 }
  save(id: string): boolean {
    if (this.isSaved(id)) return false
    this._saved.push(id)
    this.persist()
    this._onSavedChanged.invoke(this.saved)
    return true
  }

  /** Forget every saved word (also in storage). Tests start from an empty list with it. */
  clearSaved(): void {
    this._saved = []
    this.persist()
    this._onSavedChanged.invoke(this.saved)
  }

  /** Word ids saved before this Lens session (read from storage at start). */
  static load(): string[] {
    const s = store()
    if (!s) return []
    try {
      const raw = s.getString(SAVED_KEY)
      return raw ? raw.split(",").filter((x) => x.length > 0) : []
    } catch (e) {
      return []
    }
  }

  private persist(): void {
    const s = store()
    if (!s) return
    try {
      s.putString(SAVED_KEY, this._saved.join(","))
    } catch (e) {
      print(`WbwSession: could not store the saved words: ${e}`)
    }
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
}
