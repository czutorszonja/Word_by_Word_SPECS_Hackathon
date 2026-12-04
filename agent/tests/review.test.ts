// Unit tests for the pure vocabulary and review logic (no Lens Studio needed).
// Run: bash agent/tests/run.sh
import {test} from "node:test"
import * as assert from "node:assert/strict"
import {DEFAULT_PAIR, KeyValueStore, LEGACY_KEY, startVisit, USER_PROFILE, VOCAB_KEY, VocabStore} from "../../Assets/Scripts/WbwVocabStore"
import {DAY_MS, isDue, pickRound, recordCorrect, recordMistake} from "../../Assets/Scripts/WbwReviewModel"

class MemStore implements KeyValueStore {
  data: {[k: string]: string} = {}
  getString(k: string): string { return this.data[k] ?? "" }
  putString(k: string, v: string): void { this.data[k] = v }
}

const T0 = Date.UTC(2026, 11, 3, 9, 0, 0)
let clock = T0
const now = () => clock
const seq = (xs: number[]) => { let i = 0; return () => xs[i++ % xs.length] }

test("migration keeps every v1 word, marks history unknown, leaves the old key alone", () => {
  const kv = new MemStore()
  kv.putString(LEGACY_KEY, "perec,presszo,perec,")
  const s = new VocabStore(kv, USER_PROFILE, DEFAULT_PAIR, 5, now)
  assert.equal(s.migratedFrom, "v1")
  assert.deepEqual(s.ids, ["perec", "presszo"])
  const r = s.get("perec")!
  assert.equal(r.historyKnown, false)
  assert.equal(r.firstSavedAt, null)
  assert.equal(r.firstSavedVisit, null)
  assert.equal(kv.getString(LEGACY_KEY), "perec,presszo,perec,")
  // reloading reads v2, no second migration
  const s2 = new VocabStore(kv, USER_PROFILE, DEFAULT_PAIR, 6, now)
  assert.equal(s2.migratedFrom, "")
  assert.deepEqual(s2.ids, ["perec", "presszo"])
  assert.equal(s2.isThisVisit("perec"), false)
})

test("saving again never duplicates or resets history", () => {
  const kv = new MemStore()
  clock = T0
  const s = new VocabStore(kv, USER_PROFILE, DEFAULT_PAIR, 1, now)
  assert.equal(s.save("sajt"), true)
  clock = T0 + 3 * DAY_MS
  const s2 = new VocabStore(kv, USER_PROFILE, DEFAULT_PAIR, 2, now)
  assert.equal(s2.save("sajt"), false)
  assert.equal(s2.count, 1)
  const r = s2.get("sajt")!
  assert.equal(r.firstSavedAt, T0)
  assert.equal(r.firstSavedVisit, 1)
  assert.equal(r.lastEncounterAt, T0 + 3 * DAY_MS)
  assert.equal(s2.isThisVisit("sajt"), false)
})

test("profiles are isolated and the user profile cannot be cleared", () => {
  const kv = new MemStore()
  const user = new VocabStore(kv, USER_PROFILE, DEFAULT_PAIR, 1, now)
  user.save("perec")
  const t = new VocabStore(kv, "test", DEFAULT_PAIR, 1, now)
  assert.equal(t.count, 0)
  t.save("sonka")
  assert.equal(t.clear(), true)
  assert.equal(user.clear(), false)
  assert.deepEqual(new VocabStore(kv, USER_PROFILE, DEFAULT_PAIR, 2, now).ids, ["perec"])
  assert.ok(kv.getString(`${VOCAB_KEY}__test`).length > 0)
})

test("language pairs are kept apart", () => {
  const kv = new MemStore()
  new VocabStore(kv, USER_PROFILE, "en>hu", 1, now).save("perec")
  const de = new VocabStore(kv, USER_PROFILE, "en>de", 1, now)
  assert.equal(de.count, 0)
  de.save("brezel")
  assert.deepEqual(new VocabStore(kv, USER_PROFILE, "en>hu", 2, now).ids, ["perec"])
})

test("an unreadable document is never overwritten", () => {
  const kv = new MemStore()
  kv.putString(VOCAB_KEY, "{not json")
  const s = new VocabStore(kv, USER_PROFILE, DEFAULT_PAIR, 1, now)
  s.save("perec")
  assert.equal(kv.getString(VOCAB_KEY), "{not json")
})

test("visits count Lens sessions", () => {
  const kv = new MemStore()
  assert.equal(startVisit(kv), 1)
  assert.equal(startVisit(kv), 2)
  assert.equal(startVisit(null), 1)
})

test("schedule: 1, 3, 7 days; same visit and early practice do not advance", () => {
  const kv = new MemStore()
  clock = T0
  const s = new VocabStore(kv, "test", DEFAULT_PAIR, 1, now)
  s.save("perec")
  const r = s.get("perec")!
  assert.equal(isDue(r, clock), true)
  assert.equal(recordCorrect(r, clock, 1, false), "advanced")
  assert.equal(r.nextReviewAt, T0 + DAY_MS)
  // again in the same visit: recorded, not advanced
  assert.equal(recordCorrect(r, clock + 60000, 1, false), "sameVisit")
  assert.equal(r.matchCount, 2)
  assert.equal(r.reviewCount, 1)
  assert.equal(r.nextReviewAt, T0 + DAY_MS)
  // next visit, but before it is due: early
  assert.equal(recordCorrect(r, T0 + 12 * 3600000, 2, false), "early")
  assert.equal(r.step, 1)
  // due: 3 days, then 7
  assert.equal(recordCorrect(r, T0 + 2 * DAY_MS, 3, false), "advanced")
  assert.equal(r.nextReviewAt, T0 + 5 * DAY_MS)
  assert.equal(recordCorrect(r, T0 + 6 * DAY_MS, 4, false), "advanced")
  assert.equal(r.nextReviewAt, T0 + 13 * DAY_MS)
})

test("a mistake brings the word back at once and a match in the same round does not count", () => {
  const kv = new MemStore()
  const s = new VocabStore(kv, "test", DEFAULT_PAIR, 1, now)
  s.save("sajt")
  const r = s.get("sajt")!
  recordCorrect(r, T0, 1, false)
  recordCorrect(r, T0 + 2 * DAY_MS, 2, false) // step 2
  recordMistake(r, T0 + 6 * DAY_MS)
  assert.equal(r.step, 1)
  assert.equal(r.recentMistakes, 1)
  assert.equal(isDue(r, T0 + 6 * DAY_MS), true)
  assert.equal(recordCorrect(r, T0 + 6 * DAY_MS, 3, true), "afterMistake")
  assert.equal(r.reviewCount, 2)
})

function storeWith(visitNow: number, earlier: string[], thisVisit: string[]): VocabStore {
  const kv = new MemStore()
  clock = T0
  const old = new VocabStore(kv, "test", DEFAULT_PAIR, visitNow - 1, now)
  for (const id of earlier) old.save(id)
  clock = T0 + 2 * DAY_MS
  const s = new VocabStore(kv, "test", DEFAULT_PAIR, visitNow, now)
  for (const id of thisVisit) s.save(id)
  return s
}

test("mixed review: two this-visit words and two earlier words, no duplicates", () => {
  const s = storeWith(2, ["perec", "presszo", "sajt"], ["sonka", "olivabogyo", "uborka"])
  const p = pickRound(s.records(), "mixed", 2, clock, [], 4, seq([0.3, 0.7, 0.1]))
  assert.equal(p.ids.length, 4)
  assert.equal(new Set(p.ids).size, 4)
  assert.equal(p.ids.filter((id) => s.isThisVisit(id)).length, 2)
  assert.equal(p.ids.filter((id) => !s.isThisVisit(id)).length, 2)
})

test("mixed review fills from the other group when one is short", () => {
  const s = storeWith(2, ["perec", "presszo", "sajt"], ["sonka"])
  const p = pickRound(s.records(), "mixed", 2, clock, [], 4)
  assert.equal(p.ids.length, 4)
  assert.equal(p.ids.filter((id) => s.isThisVisit(id)).length, 1)
})

test("earlier saved words work with nothing saved this visit", () => {
  const s = storeWith(2, ["perec", "presszo"], [])
  const p = pickRound(s.records(), "earlier", 2, clock, [], 4)
  assert.deepEqual(p.ids.slice().sort(), ["perec", "presszo"])
  assert.equal(p.reason, "")
  const m = pickRound(s.records(), "mixed", 2, clock, [], 4)
  assert.equal(m.ids.length, 2)
})

test("an empty pool says why; small collections give small rounds", () => {
  const s = storeWith(2, [], ["sonka"])
  assert.equal(pickRound(s.records(), "earlier", 2, clock, [], 4).reason, "noEarlier")
  assert.equal(pickRound(s.records(), "visit", 2, clock, [], 4).ids.length, 1)
  assert.equal(pickRound([], "mixed", 2, clock, [], 4).reason, "empty")
  const three = storeWith(2, ["a", "b"], ["c"])
  assert.equal(pickRound(three.records(), "mixed", 2, clock, [], 4).ids.length, 3)
})

test("earlier words: due and mistaken first, not-due last; last round's words go back", () => {
  const s = storeWith(3, ["a", "b", "c", "d", "e", "f"], [])
  const t = clock
  // a, b reviewed recently and not due; c had a mistake; d, e, f never reviewed
  recordCorrect(s.get("a")!, t, 2, false)
  recordCorrect(s.get("b")!, t, 2, false)
  recordMistake(s.get("c")!, t)
  const p = pickRound(s.records(), "earlier", 3, t + 3600000, [], 4)
  assert.equal(p.ids[0], "c")
  assert.ok(p.ids.indexOf("a") < 0 && p.ids.indexOf("b") < 0)
  // the same words are not repeated straight away when others exist
  const q = pickRound(s.records(), "earlier", 3, t + 3600000, p.ids, 4)
  assert.ok(q.ids.indexOf("a") >= 0 && q.ids.indexOf("b") >= 0)
  // matched words stay eligible: later they are due again and come first
  const later = pickRound(s.records(), "earlier", 4, t + 2 * DAY_MS, ["c", "d", "e", "f"], 4)
  assert.ok(later.ids.indexOf("a") >= 0)
})
