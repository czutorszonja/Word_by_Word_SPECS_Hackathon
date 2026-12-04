// DC10_MixedReview — practising new and earlier saved words together (3 Dec implementation brief, checks 9,
// 11, 13 and 14).
// In the isolated "test" profile: three words saved in an earlier visit (a fixture written through the real
// store, as a previous Lens session would), two saved now in Learn. Practice opens on Mixed review with two
// of each and no duplicates. A wrong pair records a mistake for both words; a match records a review.
// Changing the pool mid-round applies to the next round ("Next round: Earlier saved words") and does not
// reshuffle the round. Closing the board (the order arrives) and reopening keeps the same cards in the same
// places with the matched pair. The round ends with "4 words reviewed."; the matched words stay saved and
// eligible. The next round is Earlier saved words only. With the review clock moved two days forward (a
// test clock, never the device's date) the reviewed words are due again; matching again in the same visit
// is recorded but does not move a word along the schedule.
// Drives: real SIK triggers (Learnable_sonka / _sajt + WordCardSaveButton, menu → ModePracticeButton,
//         PracticeHu_* / PracticeEn_*, PracticeChangePoolButton, PracticePool_earlier, PracticeCloseButton,
//         PracticeNewSetButton).
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findEnabled, log, textOf, waitFor, WbwTester} from "./WbwLeafHelpers"
import {isDue} from "../../Scripts/WbwReviewModel"

@component
export class DC10_MixedReview extends Scenario {
  async run(): Promise<void> {
    const t = new WbwTester()
    try {
      await t.completeSetup()
      const m = t.main, s = m.getSession(), p = t.practice, b = t.board
      t.seedEarlierWords(["pogacsa", "presszo", "tejeskave"], 3)
      expect(s.earlierWords.length, "three earlier words").toBe(3)

      // two new words this visit
      await t.switchModeViaMenu("ModeLearnButton", "learn")
      await t.setHead(t.eyeAt(0, 0), 0, -15)
      for (const id of ["sonka", "sajt"]) await t.learnAndSave(id)
      expect(s.visitWords.slice().sort().join(","), "two this visit").toBe("sajt,sonka")

      // Mixed review: two of each, never twice
      await t.switchModeViaMenu("ModePracticeButton", "practice")
      await waitFor(() => b.state === "board" && p.pairsTotal === 4, "a four-pair round", 5000)
      expect(p.roundPool, "Mixed review by default").toBe("mixed")
      expect(textOf("Label", findEnabled("PracticeChangePoolButton")), "a small pool control").toBe("Mixed review · Change")
      expect(p.visitIdsInRound.slice().sort().join(","), "both words of this visit").toBe("sajt,sonka")
      expect(p.earlierIdsInRound.length, "two earlier words").toBe(2)
      expect(p.leftIds.filter((id, i) => p.leftIds.indexOf(id) === i).length, "no word twice").toBe(4)

      // a wrong pair: a mistake for both words, calm feedback
      const first = p.leftIds[0]
      const wrong = p.rightIds.filter((id) => id !== first)[0]
      await t.tap(`PracticeHu_${first}`)
      await t.tap(`PracticeEn_${wrong}`)
      await waitFor(() => p.wrongAttempts === 1, "a wrong pair")
      expect(b.feedbackText, "calm feedback").toBe("Try again")
      expect(s.record(first)!.recentMistakes === 1 && s.record(wrong)!.recentMistakes === 1, "both words come back sooner").toBe(true)

      // one pair matched
      await t.matchPair(first)
      expect(s.record(first)!.matchCount, "the match is recorded").toBe(1)

      // change the pool mid-round: the round stays, the choice applies next round
      const left = p.leftIds.join(","), right = p.rightIds.join(",")
      await t.tap("PracticeChangePoolButton")
      await waitFor(() => t.hasEnabledInteractable("PracticePool_earlier"), "the three pool choices")
      await t.tap("PracticePool_earlier")
      await waitFor(() => p.pool === "earlier" && b.state === "board", "Earlier saved words chosen")
      expect(p.roundPool, "the round on the board is still Mixed review").toBe("mixed")
      expect(p.leftIds.join(",") + "|" + p.rightIds.join(","), "not reshuffled").toBe(left + "|" + right)
      expect(textOf("PracticePoolNote"), "the change is for the next round").toBe("Next round: Earlier saved words")

      // interrupted: the order arrives, the board closes; reopening restores the round
      await t.tap("PracticeCloseButton")
      await waitFor(() => !b.isVisible && m.currentMode === "learn", "board closed")
      await t.switchModeViaMenu("ModePracticeButton", "practice")
      await waitFor(() => b.state === "board" && p.pairsMatched === 1, "the same round is back", 5000)
      expect(p.leftIds.join(",") + "|" + p.rightIds.join(","), "cards in the same places").toBe(left + "|" + right)
      expect(p.matchedIds.join(","), "the matched pair kept").toBe(first)

      // finish: "4 words reviewed.", the words stay saved
      for (const id of p.leftIds.slice()) if (p.matchedIds.indexOf(id) < 0) await t.matchPair(id)
      await waitFor(() => p.complete && b.state === "complete", "round complete", 8000)
      expect(textOf("Bravo"), "reviewed, not 'learned'").toBe("4 words reviewed.")
      expect(m.savedCount, "every word still saved").toBe(5)
      const reviewed = p.leftIds.filter((id) => p.mistakeIds.indexOf(id) < 0)
      for (const id of reviewed) {
        const r = s.record(id)!
        expect(r.reviewCount === 1 && !isDue(r, s.now()), `${id}: reviewed, due again later`).toBe(true)
      }

      // next round: Earlier saved words only
      await t.tap("PracticeNewSetButton")
      await waitFor(() => b.state === "board" && p.roundPool === "earlier", "an Earlier saved words round", 5000)
      expect(p.visitIdsInRound.length, "no word of this visit").toBe(0)
      expect(p.pairsTotal, "all three earlier words").toBe(3)

      // review timing with a test clock (the device's date is not touched)
      const again = reviewed.filter((id) => !s.isThisVisit(id))[0] || reviewed[0]
      expect(isDue(s.record(again)!, s.now()), "not due today").toBe(false)
      s.setTestClockOffsetDays(2)
      expect(isDue(s.record(again)!, s.now()), "due again two days later").toBe(true)
      // matching again in the same visit is recorded, but does not move it along the schedule
      if (p.leftIds.indexOf(again) >= 0) {
        const before = s.record(again)!.reviewCount
        await t.matchPair(again)
        expect(s.record(again)!.reviewCount, "same visit: no extra spaced review").toBe(before)
        expect(s.record(again)!.matchCount >= 2, "but the match is recorded").toBe(true)
      }
      log("DC10 done")
    } finally {
      t.main.getSession().setTestClockOffsetDays(0)
      t.main.getSession().clearSaved()
      t.restoreHead()
    }
  }
}
