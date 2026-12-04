// WbwVocabStore.ts — the learner's saved vocabulary and its review history (pure logic, no scene, no audio).
// 3 Dec (implementation brief: "extend the existing saved-word storage rather than replacing or clearing my
// collection"): one record per saved word, kept per language pair, in the Lens's persistent storage.
// Owns: the stored document (versioned), the migration from the 1 Dec format (wbw_saved_v1: comma-separated
//       ids, no dates), profiles that keep tests and the demo run away from the wearer's own collection, and
//       the visit counter (a visit = one Lens session, the boundary this prototype uses).
// A migrated word keeps its place but its history is marked unknown: no save date is invented.
// Must NOT: touch the scene, play audio, decide what to practise (WbwReviewModel) or know about the UI.

/** The part of GeneralDataStore this module uses (so it can be tested without Lens Studio). */
export interface KeyValueStore {
  getString(key: string): string
  putString(key: string, value: string): void
}

export const STORE_VERSION = 2
/** The 1 Dec format: comma-separated word ids. Read once for the migration; never written or cleared. */
export const LEGACY_KEY = "wbw_saved_v1"
export const VOCAB_KEY = "wbw_vocab_v2"
export const VISIT_KEY = "wbw_visit_counter"
/** The only language pair with a word pack in the demo. The store keeps any pair apart from the others. */
export const DEFAULT_PAIR = "en>hu"
/** The wearer's own collection. Tests and the demo run use their own profiles. */
export const USER_PROFILE = "user"

export interface WordRecord {
  id: string
  /** Language the learner speaks, e.g. "en". */
  source: string
  /** Language being learned, e.g. "hu". */
  target: string
  /** When it was first saved (ms since 1970); null = unknown (saved before history was kept). */
  firstSavedAt: number | null
  /** Visit it was first saved in; null = unknown. */
  firstSavedVisit: number | null
  /** False for words migrated from the 1 Dec format. */
  historyKnown: boolean
  /** Last time the learner met it (saved again, opened its card, practised it). */
  lastEncounterAt: number | null
  /** Last time it was matched correctly in Practice. */
  lastReviewAt: number | null
  lastReviewVisit: number | null
  /** Reviews that moved it along the schedule (at most one per visit). */
  reviewCount: number
  /** Every correct match, including repeats in the same visit. */
  matchCount: number
  /** Every wrong pair it was part of. */
  mistakeCount: number
  /** Mistakes not yet made up for by a later spaced review (brings it back sooner). */
  recentMistakes: number
  lastMistakeAt: number | null
  /** Place on the review schedule (0 = not yet reviewed). */
  step: number
  /** When it is due again; null = due now (never reviewed). */
  nextReviewAt: number | null
}

interface PairDoc {
  /** Word ids in the order they were first saved. */
  order: string[]
  words: {[id: string]: WordRecord}
}

interface StoredDoc {
  version: number
  /** "v1" when the document was made from the 1 Dec format. */
  migratedFrom?: string
  pairs: {[pair: string]: PairDoc}
}

export function newRecord(id: string, pair: string, now: number | null, visit: number | null, known: boolean): WordRecord {
  const [source, target] = pair.split(">")
  return {
    id, source: source || "", target: target || "",
    firstSavedAt: known ? now : null,
    firstSavedVisit: known ? visit : null,
    historyKnown: known,
    lastEncounterAt: known ? now : null,
    lastReviewAt: null, lastReviewVisit: null,
    reviewCount: 0, matchCount: 0, mistakeCount: 0, recentMistakes: 0, lastMistakeAt: null,
    step: 0, nextReviewAt: null,
  }
}

function storageKey(profile: string): string {
  return profile === USER_PROFILE ? VOCAB_KEY : `${VOCAB_KEY}__${profile}`
}

/** Counts Lens sessions: call once at start; returns this session's visit number (1, 2, 3…). */
export function startVisit(kv: KeyValueStore | null): number {
  if (!kv) return 1
  try {
    const n = parseInt(kv.getString(VISIT_KEY) || "0", 10)
    const v = (isNaN(n) ? 0 : n) + 1
    kv.putString(VISIT_KEY, `${v}`)
    return v
  } catch (e) {
    return 1
  }
}

export class VocabStore {
  /** Set when this load migrated the 1 Dec format ("v1"), else "". */
  migratedFrom = ""
  private doc: StoredDoc = {version: STORE_VERSION, pairs: {}}

  constructor(
    private kv: KeyValueStore | null,
    readonly profile: string,
    readonly pair: string,
    readonly visit: number,
    private clock: () => number,
    private log: (msg: string) => void = () => {},
  ) {
    this.load()
  }

  // ── reading ──
  /** Saved ids, in the order they were first saved. */
  get ids(): string[] { return this.pairDoc().order.slice() }
  get count(): number { return this.pairDoc().order.length }
  has(id: string): boolean { return !!this.pairDoc().words[id] }
  get(id: string): WordRecord | null { return this.pairDoc().words[id] ?? null }
  /** Every record of the current pair, in save order. */
  records(): WordRecord[] {
    const p = this.pairDoc()
    return p.order.map((id) => p.words[id]).filter((r) => !!r)
  }
  /** First saved during this visit (this Lens session). */
  isThisVisit(id: string): boolean {
    const r = this.get(id)
    return !!r && r.firstSavedVisit === this.visit
  }

  // ── changes (each one is stored at once) ──
  /** Saves a new word. An already saved word is only "met again": its history is never reset. */
  save(id: string): boolean {
    const p = this.pairDoc()
    const now = this.clock()
    const r = p.words[id]
    if (r) {
      r.lastEncounterAt = now
      this.persist()
      return false
    }
    p.words[id] = newRecord(id, this.pair, now, this.visit, true)
    p.order.push(id)
    this.persist()
    return true
  }

  /** The learner met a saved word again (opened its card). Nothing happens for an unsaved word. */
  encounter(id: string): void {
    const r = this.get(id)
    if (!r) return
    r.lastEncounterAt = this.clock()
    this.persist()
  }

  /** Store a record changed in place (by WbwReviewModel). */
  touch(): void {
    this.persist()
  }

  /** Forget every word of this pair. Refused for the wearer's own collection: only test and demo profiles
   *  may be cleared. */
  clear(): boolean {
    if (this.profile === USER_PROFILE) {
      this.log("VocabStore: refusing to clear the wearer's own collection (use a test profile)")
      return false
    }
    this.doc.pairs[this.pair] = {order: [], words: {}}
    this.persist()
    return true
  }

  // ── storage ──
  private pairDoc(): PairDoc {
    let p = this.doc.pairs[this.pair]
    if (!p) {
      p = {order: [], words: {}}
      this.doc.pairs[this.pair] = p
    }
    return p
  }

  private read(key: string): string {
    if (!this.kv) return ""
    try {
      return this.kv.getString(key) || ""
    } catch (e) {
      return ""
    }
  }

  private load(): void {
    const raw = this.read(storageKey(this.profile))
    if (raw) {
      try {
        const d = JSON.parse(raw) as StoredDoc
        if (d && typeof d === "object" && d.pairs && typeof d.version === "number" && d.version <= STORE_VERSION) {
          this.doc = d
          this.repair()
          return
        }
        this.log(`VocabStore: stored document has an unknown version (${d && d.version}); left untouched, starting empty`)
        this.doc = {version: STORE_VERSION, pairs: {}}
        this.readOnly = true
        return
      } catch (e) {
        this.log(`VocabStore: could not read the stored words (${e}); left untouched, starting empty`)
        this.readOnly = true
        return
      }
    }
    // no v2 document yet: the wearer's own profile takes over the 1 Dec list (English → Hungarian was the
    // only pair then). The old key is left as it was.
    if (this.profile === USER_PROFILE) {
      const legacy = this.read(LEGACY_KEY)
      const ids = legacy ? legacy.split(",").map((s) => s.trim()).filter((s) => s.length > 0) : []
      if (ids.length > 0) {
        const p: PairDoc = {order: [], words: {}}
        for (const id of ids) {
          if (p.words[id]) continue
          p.words[id] = newRecord(id, DEFAULT_PAIR, null, null, false)
          p.order.push(id)
        }
        this.doc = {version: STORE_VERSION, migratedFrom: "v1", pairs: {[DEFAULT_PAIR]: p}}
        this.migratedFrom = "v1"
        this.persist()
        this.log(`VocabStore: migrated ${p.order.length} saved words from ${LEGACY_KEY} (history unknown)`)
      }
    }
  }

  /** A document that could not be understood is never overwritten. */
  private readOnly = false

  /** Fill fields a record may lack and drop ids without a record (hand-edited or partial data). */
  private repair(): void {
    for (const pair in this.doc.pairs) {
      const p = this.doc.pairs[pair]
      if (!p.words) p.words = {}
      if (!p.order) p.order = Object.keys(p.words)
      p.order = p.order.filter((id, i) => !!p.words[id] && p.order.indexOf(id) === i)
      for (const id of p.order) {
        const base = newRecord(id, pair, null, null, false)
        const r = p.words[id] as unknown as {[k: string]: unknown}
        for (const k in base) if (r[k] === undefined) r[k] = (base as unknown as {[k: string]: unknown})[k]
      }
    }
    this.doc.version = STORE_VERSION
  }

  private persist(): void {
    if (!this.kv || this.readOnly) return
    try {
      this.kv.putString(storageKey(this.profile), JSON.stringify(this.doc))
    } catch (e) {
      this.log(`VocabStore: could not store the saved words: ${e}`)
    }
  }
}
