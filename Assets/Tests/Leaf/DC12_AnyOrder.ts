// DC12_AnyOrder — nothing depends on following the demo (learner, 3 Dec: "I can just walk around and test that this
// works, that works, in any order … only words are showing that are actually I can see with my eyes").
// With the REAL mouse ray (WbwMouseRay: SIK's own ray cast), from the first frame and with no mode picked:
//   outside   point at the tram stop: label, click: card, the word is heard, Save; nothing inside answers;
//             Menu, Learn on and off, Practice and the languages work on the street
//   arriving  the café is detected at the door, offers help once; walking in and pointing on is answer enough
//   inside    no street or park word answers from anywhere in the room (also looking out of the windows); chair,
//             table, plant, lamp, guest, floor-to-ceiling things name themselves; in the language being learned
//   seated    Practice at a table without ever having used Learn or ordered; the word being asked stays quiet
//   ordering  started, walked away from (the strip folds, pointing works), come back to; its tile turns it off again
//   leaving   back on the street nothing of the room answers
// Drives: WbwMouseRay for every point and click on things; LEAF triggers for panel buttons. Head moves via setHead.
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {findEnabled, log, textOf, waitFor, WbwTester} from "./WbwLeafHelpers"
import {WbwMouseRay} from "./WbwMouseRay"
import {Learnable} from "../../Scripts/WbwCafeBuilder"

const THRESHOLD = ["ajto", "ablak", "nyitva", "zarva", "labtorlo", "kavezo"]

@component
export class DC12_AnyOrder extends Scenario {
  async run(): Promise<void> {
    const t = new WbwTester()
    let mouse: WbwMouseRay | null = null
    try {
      const m = t.main, learn = t.learn, o = t.order
      await t.startOutside()
      mouse = new WbwMouseRay(() => t.camPos())
      const ray = mouse
      const all = m.cafe.learnables
      const byKey = (k: string): Learnable => all.filter((l) => l.id === k)[0]
      const posOf = (k: string) => byKey(k).so.getTransform().getWorldPosition()
      const stand = async (x: number, z: number, look: vec3, h: number = 160) => { await t.lookAt(t.at(x, z, h), look) }
      /** Point with the real ray: the label that comes up ("" = none). */
      const named = async (p: vec3): Promise<string> => {
        await ray.away(700)
        await ray.pointAt(p, 600)
        return learn.labelForId === "" ? "" : learn.labelText
      }
      const answering = (outside: boolean) => all.filter((l) => l.outside === outside && THRESHOLD.indexOf(l.wordId) < 0 && learn.canAnswer(l.id)).map((l) => l.id)

      // ════════ outside, nothing picked ════════
      expect(m.place, "on the street").toBe("street")
      expect(m.currentMode, "no mode").toBe("none")
      expect(learn.pointMode, "pointing is on").toBe("learn")
      await stand(-800, 120, posOf("megallo"))
      expect(await named(posOf("megallo")), "the tram stop names itself").toBe("megálló")
      await ray.click()
      await waitFor(() => t.card.isVisible && t.card.currentWordId === "megallo", "a click opens its card", 3000)
      await waitFor(() => t.audio.lastVoiceKey === "w_megallo", "and the word is heard")
      expect(t.hasEnabledInteractable("WordCardAskButton"), "nothing to ask for here").toBe(false)
      await t.tap("WordCardCloseButton")
      expect(answering(false).join(","), "nothing inside answers from the street").toBe("")
      const treeKey = all.filter((l) => l.wordId === "fa" && learn.canAnswer(l.id))[0]
      expect(!!treeKey, "a tree can be seen").toBe(true)

      // the menu, Learn on and off, the languages and Practice: all on the street
      await t.pressMenu()
      await waitFor(() => m.menuOpen, "the menu opens outside")
      await t.tap("ModeLearnButton")
      await waitFor(() => m.currentMode === "learn" && !m.menuOpen, "Learn")
      await t.pressMenu()
      await waitFor(() => m.menuOpen, "the menu again")
      await t.tap("ModeLearnButton")
      await waitFor(() => m.currentMode === "none" && !m.menuOpen, "the active tile turns it off again")
      m.setLanguage("it")
      await ray.away(400)
      const it = await named(posOf("megallo"))
      expect(it === "la fermata", `the tram stop in Italian (${it})`).toBe(true)
      m.setLanguage("hu")
      await ray.away(400) // the mouse would rest on the menu: a button takes only the first pointer on it
      await t.pressMenu()
      await waitFor(() => m.menuOpen, "the menu is open")
      await t.tap("ModePracticeButton")
      await waitFor(() => t.board.isVisible && t.board.state === "board", "Practice works out here (starter words)", 5000)
      await t.matchPair(t.practice.leftIds[0])
      await t.tap("PracticeCloseButton")
      await waitFor(() => !t.board.isVisible && m.currentMode === "none", "closed, back to looking around")

      // ════════ arriving: noticed at the door, offered once, never in the way ════════
      const door = t.at(-553, 20)
      await t.tap("MenuButton") // with the hand up it waits
      await waitFor(() => m.palmOpen, "the hand is up", 3000)
      await stand(-712, 20, door)
      await sleep(1200)
      expect(m.suggestionVisible, "no offer on top of the hand").toBe(false)
      expect(m.offerCount, "not yet").toBe(0)
      await t.tap("MenuButton")
      await waitFor(() => m.suggestionVisible, "Café detected", 4000)
      expect(m.offerCount, "once").toBe(1)
      expect(m.toastTrigger, "by the door").toBe("door")
      await stand(-430, 40, t.at(0, 60))
      await sleep(600)
      const offers = m.offerCount
      await stand(-300, 60, posOf("szek"))
      await ray.pointAt(posOf("szek"), 700)
      await ray.click()
      await waitFor(() => t.card.isVisible, "a click on a chair opens a card", 3000)
      await waitFor(() => !m.suggestionVisible && m.arrivalPhase === "done", "looking things up is answer enough: the offer goes", 3000)
      expect(m.offerCount, "it came once").toBe(offers)
      await t.tap("WordCardSaveButton")
      await waitFor(() => m.savedCount === 1, "saved without any mode")
      await t.tap("WordCardCloseButton")

      // ════════ inside: the street stays outside ════════
      expect(m.place, "in the café").toBe("cafe")
      for (const [x, z] of [[-430, 40], [-300, 180], [-450, 330], [0, 0], [0, 300], [300, 100], [440, 100], [440, 470], [300, 560], [-200, 560], [-500, 550], [500, -100]]) {
        for (const target of [t.at(-900, 20), t.at(900, 100), t.at(0, 900), t.at(0, -900)]) {
          await stand(x, z, target)
          const leaks = answering(true)
          expect(leaks.join(","), `no street or park word at (${x}, ${z})`).toBe("")
        }
      }
      // and with the real ray, right at the things outside: through the wall, the door and a window
      for (const [x, z, k] of [[-300, 60, "megallo"], [0, 300, "szokokut"], [400, 260, "utca"], [-480, 180, "utca"], [-420, 20, "posta"]] as [number, number, string][]) {
        await stand(x, z, posOf(k))
        await ray.away(700)
        await ray.pointAt(posOf(k), 600)
        const lab = learn.labelForId
        const outside = lab !== "" && byKey(lab).outside && THRESHOLD.indexOf(byKey(lab).wordId) < 0
        expect(outside, `pointing toward ${k} from (${x}, ${z}) names nothing outside (got '${lab}')`).toBe(false)
      }

      // ════════ inside: everything in sight names itself ════════
      const want: {[w: string]: boolean} = {}
      const got: {[w: string]: boolean} = {}
      for (const l of all) if (!l.outside && l.wordId !== "vendeg") want[l.wordId] = true // guests never answer (4 Dec)
      for (const [x, z, h] of [[0, 0, 160], [-60, 60, 160], [60, 60, 160], [-125, 120, 160], [-360, 250, 160], [300, 250, 160], [300, 285, 160], [370, 60, 160], [0, 300, 160], [-430, 40, 160], [165, 90, 160], [-125, 300, 125]]) {
        for (const l of all) {
          if (l.outside || got[l.wordId]) continue
          const p = posOf(l.id), eye = t.at(x, z, h)
          if (p.distance(eye) > 420 || p.distance(eye) < 40) continue
          await t.lookAt(eye, p)
          if (!learn.canAnswer(l.id)) continue
          // its middle may be hidden by something in front of it: also its upper part
          for (const f of [0, 0.42, 0.25]) {
            await ray.pointAt(p.add(new vec3(0, f * l.size.y, 0)), 260)
            const lab = learn.labelForId
            if (lab !== "") got[byKey(lab).wordId] = true
            if (got[l.wordId]) break
          }
        }
      }
      const missing = Object.keys(want).filter((w) => !got[w])
      log(`DC12 words that named themselves inside: ${Object.keys(got).length} of ${Object.keys(want).length}; not: ${missing.join(", ")}`)
      expect(missing.length <= Math.ceil(Object.keys(want).length * 0.12), `nearly every kind of thing names itself (not: ${missing.join(", ")})`).toBe(true)
      for (const w of ["szek", "asztal", "noveny", "barista", "kavegep", "csesze", "ablak", "sonka", "sajt", "etlap"]) {
        expect(!!got[w], `${w} names itself`).toBe(true)
      }
      await ray.away()

      // ════════ sit down and practise, never having ordered ════════
      m.getSession().save("asztal") // two saved words make pairs
      const t8 = t.main.cafe.getSceneObject().getTransform().getInvertedWorldTransform().multiplyPoint(findEnabled("Table_8")!.getTransform().getWorldPosition())
      await stand(t8.x - 41, t8.z - 41, t.at(t8.x, t8.z, 100), 120)
      await t.pressMenu()
      await waitFor(() => m.menuOpen, "the menu is open")
      await t.tap("ModePracticeButton")
      await waitFor(() => t.board.isVisible && t.board.state === "board", "a board at the table", 5000)
      expect(m.currentMode, "Practice").toBe("practice")
      await t.matchPair(t.practice.leftIds[0])
      await t.tap("PracticeCloseButton")
      await waitFor(() => !t.board.isVisible, "closed")

      // ════════ ordering: begun from anywhere, walked away from, come back to ════════
      await stand(0, 0, o.server.getSceneObject().getTransform().getWorldPosition().add(new vec3(0, 150, 0)))
      await t.switchModeViaMenu("ModeUseLiveButton", "live")
      await t.startOrdering()
      await waitFor(() => o.waitingFor !== "server", "his greeting is over", 10000)
      await stand(300, 285, t.at(420, 440, 60))
      await waitFor(() => o.folded, "walked off: the strip folds away", 12000)
      const sofa = await named(posOf("kanape"))
      expect(sofa !== "", `pointing still works over there (${sofa})`).toBe(true)
      await stand(0, 0, o.server.getSceneObject().getTransform().getWorldPosition().add(new vec3(0, 150, 0)))
      await waitFor(() => !o.folded, "back at the counter: it is there again", 6000)
      await ray.away()
      // and out of ordering again: looking around
      await t.pressMenu()
      await waitFor(() => m.menuOpen, "the menu is open")
      await t.tap("ModeUseLiveButton")
      await waitFor(() => m.currentMode === "none", "its tile turns it off")

      // ════════ leaving ════════
      await stand(-800, 120, t.at(-553, 20))
      await sleep(300)
      expect(answering(false).join(","), "nothing inside answers from the street").toBe("")
      await stand(-800, 120, posOf("megallo"))
      expect(await named(posOf("megallo")), "the street answers again").toBe("megálló")
      log("DC12 done")
    } finally {
      if (mouse) mouse.restore()
      t.restoreHead()
    }
  }
}
