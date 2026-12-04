// WbwReviewModel.ts — review history and what to practise next (pure logic, no scene, no audio).
// 3 Dec (implementation brief: "practise words I saved during this visit and words I saved previously,
// including words I have already matched correctly"):
//   • a correct match records a review; the word stays in the collection and comes back later;
//   • a light schedule: successful reviews return after about 1, 3, 7 and 14 days (a starting product
//     heuristic, configurable, not a proven formula); a word in a wrong pair is due again at once;
//   • matching the same word again in the same visit is recorded but does not move it along the schedule,
//     and practising before a word is due ("early") does not either;
//   • rounds: Mixed review (about half this visit's words, half earlier ones), This visit, Earlier saved.
//     Earlier words that are due, were in mistakes or have waited longest come first; the last round's
//     words go to the back when others can fill the round; a word is never in a round twice.
// Must NOT: store anything (WbwVocabStore does), touch the scene or play audio.
import {WordRecord} from "./WbwVocabStore"

export const DAY_MS = 24 * 60 * 60 * 1000

export interface ReviewConfig {
  /** Days until the next review after the 1st, 2nd, 3rd… successful spaced review. */
  intervalsDays: number[]
  /** Minutes until a word in a wrong pair is due again (0 = due at once). */
  mistakeRetryMin: number
}

export const DEFAULT_REVIEW: ReviewConfig = {intervalsDays: [1, 3, 7, 14], mistakeRetryMin: 0}

export type ReviewPool = "mixed" | "visit" | "earlier"

export const POOL_LABEL: {[p: string]: string} = {
  mixed: "Mixed review",
  visit: "This visit",
  earlier: "Earlier saved words",
}

/** What a correct match did to the schedule. */
export type ReviewOutcome = "advanced" | "sameVisit" | "early" | "afterMistake"

export function isDue(r: WordRecord, now: number): boolean {
  return r.nextReviewAt === null || r.nextReviewAt <= now
}

/**
 * A correct match. `mistakeThisRound`: the word was in a wrong pair earlier in this round, so this match
 * does not count as a spaced review (it stays due soon).
 */
export function recordCorrect(r: WordRecord, now: number, visit: number, mistakeThisRound: boolean,
                              cfg: ReviewConfig = DEFAULT_REVIEW): ReviewOutcome {
  const sameVisit = r.lastReviewVisit === visit
  const due = isDue(r, now)
  r.matchCount++
  r.lastEncounterAt = now
  r.lastReviewAt = now
  r.lastReviewVisit = visit
  if (mistakeThisRound) return "afterMistake"
  if (sameVisit) return "sameVisit"
  if (!due) return "early"
  const n = cfg.intervalsDays.length
  r.step = Math.min(r.step + 1, n)
  r.reviewCount++
  r.recentMistakes = Math.max(0, r.recentMistakes - 1)
  r.nextReviewAt = now + cfg.intervalsDays[Math.max(0, r.step - 1)] * DAY_MS
  return "advanced"
}

/** The word was in a wrong pair: it is due again soon and steps back on the schedule. */
export function recordMistake(r: WordRecord, now: number, cfg: ReviewConfig = DEFAULT_REVIEW): void {
  r.mistakeCount++
  r.recentMistakes++
  r.lastMistakeAt = now
  r.lastEncounterAt = now
  r.step = Math.max(0, r.step - 1)
  r.nextReviewAt = now + cfg.mistakeRetryMin * 60 * 1000
}

/** Earlier words, most in need of a review first. */
export function orderEarlier(rs: WordRecord[], now: number): WordRecord[] {
  return rs.slice().sort((a, b) => {
    const da = isDue(a, now) ? 0 : 1, db = isDue(b, now) ? 0 : 1
    if (da !== db) return da - db
    if (da === 0) {
      if (a.recentMistakes !== b.recentMistakes) return b.recentMistakes - a.recentMistakes
      // longest overdue first; never reviewed counts as most overdue
      const oa = a.nextReviewAt === null ? -Infinity : a.nextReviewAt
      const ob = b.nextReviewAt === null ? -Infinity : b.nextReviewAt
      if (oa !== ob) return oa < ob ? -1 : 1
      const la = a.lastReviewAt === null ? -Infinity : a.lastReviewAt
      const lb = b.lastReviewAt === null ? -Infinity : b.lastReviewAt
      return la === lb ? 0 : la < lb ? -1 : 1
    }
    // nothing due: the soonest due first (practising early is allowed)
    return (a.nextReviewAt ?? 0) - (b.nextReviewAt ?? 0)
  })
}

/** This visit's words: those in mistakes first, then the least practised. */
export function orderVisit(rs: WordRecord[]): WordRecord[] {
  return rs.slice().sort((a, b) => b.recentMistakes - a.recentMistakes || a.matchCount - b.matchCount)
}

export interface RoundPick {
  /** Word ids for the round (0 … size), never twice. */
  ids: string[]
  pool: ReviewPool
  /** Eligible words saved this visit / before it. */
  visitCount: number
  earlierCount: number
  /** "" = a round; "empty" = no saved words at all; "noEarlier" / "noVisit" = the chosen pool is empty. */
  reason: "" | "empty" | "noEarlier" | "noVisit"
}

/**
 * Picks the words of a round. `records` are the eligible saved words; `visit` is this visit's number;
 * `lastSet` the previous round's ids (they go last when others can fill the round); `rand` a 0–1 source
 * (shuffled first so equal candidates vary between rounds).
 */
export function pickRound(records: WordRecord[], pool: ReviewPool, visit: number, now: number,
                          lastSet: string[], size: number, rand: () => number = Math.random): RoundPick {
  const shuffled = shuffle(records, rand)
  const visitRs = orderVisit(shuffled.filter((r) => r.firstSavedVisit === visit))
  const earlierRs = orderEarlier(shuffled.filter((r) => r.firstSavedVisit !== visit), now)
  const back = (rs: WordRecord[]) => rs.filter((r) => lastSet.indexOf(r.id) < 0).concat(rs.filter((r) => lastSet.indexOf(r.id) >= 0))
  const v = back(visitRs).map((r) => r.id)
  const e = back(earlierRs).map((r) => r.id)
  const out: RoundPick = {ids: [], pool, visitCount: v.length, earlierCount: e.length, reason: ""}
  if (v.length + e.length === 0) {
    out.reason = "empty"
    return out
  }
  if (pool === "visit") {
    if (v.length === 0) out.reason = "noVisit"
    out.ids = v.slice(0, size)
  } else if (pool === "earlier") {
    if (e.length === 0) out.reason = "noEarlier"
    out.ids = e.slice(0, size)
  } else {
    // about half and half; the other group fills what one cannot
    const half = Math.floor(size / 2)
    let takeV = Math.min(v.length, half)
    const takeE = Math.min(e.length, size - takeV)
    takeV = Math.min(v.length, size - takeE)
    out.ids = v.slice(0, takeV).concat(e.slice(0, takeE))
  }
  // never twice (ids are unique per store, but a caller may pass duplicates)
  out.ids = out.ids.filter((id, i) => out.ids.indexOf(id) === i)
  return out
}

export function shuffle<T>(a: T[], rand: () => number = Math.random): T[] {
  const r = a.slice()
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    const t = r[i]
    r[i] = r[j]
    r[j] = t
  }
  return r
}
