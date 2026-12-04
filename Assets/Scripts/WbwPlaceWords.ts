// WbwPlaceWords.ts — which authored objects carry which word, beyond the hand-placed `Learnable_<id>` ones:
// chairs, tables, plants, lamps, shelves, the barista, windows, houses, trees… (3 Dec, learner: "point at a chair, point
// at a plant, point at an ingredient, point at whatever"). Guests keep a head-and-torso box so the pointer stops at them
// and other labels keep off them, but they never answer (4 Dec: aiming at a stranger to get a label is awkward on real
// glasses, and the brief says "Don't record, identify, or follow people"; WbwLearnController treats SILENT_WORDS as quiet).
// Owns: the table below and the search through the café; every match gets an empty anchor `Learnable_<id>[__n]`
//       under the Cafe root at the middle of what is drawn, and its hit box size. The authored objects stay untouched.
// Expects: called by WbwCafeBuilder.build() after its own Learnables, with the café turned by a multiple of 90°.
// Must NOT: add colliders or Interactables (WbwCafeBuilder does), draw anything, know words' texts or modes.
// Several objects can carry one word: the first keeps the bare id, the next are id__2, id__3… (WbwVocab.wordIdOf).
import {childNamed} from "./WbwSightLines"

interface Rule {
  /** Café unit root the objects are under ("" = the Cafe root itself). */
  root: string
  /** Object name. */
  name: RegExp
  word: string
  /** Keep only the part of the box between these café heights (cm): a counter without the food standing on it. */
  y0?: number
  y1?: number
  /** Fixed box instead of the measured one: size and centre, in the object's own (unscaled) axes. */
  box?: {size: number[]; at: number[]}
  /** Grow or shrink the measured box (factor on x and z). */
  shrink?: number
  /** Parent the anchor to the object (it moves: the door, the person). Needs `box`. */
  ride?: boolean
  seeThrough?: boolean
}

export interface PlaceAnchor {
  key: string
  word: string
  so: SceneObject
  size: vec3
  seeThrough: boolean
  person: boolean
}

/** Ground and house fronts: too big to point at by chance from indoors, so they answer only to someone outside. */
export const OUTSIDE_ONLY = ["utca", "jarda", "fu", "osveny", "haz", "zebra"]
/** Words whose objects stop the pointer but never show a label or open a card: the café's guests. */
export const SILENT_WORDS = ["vendeg"]

/** Head and torso: not the arms over the table, or the cup and plate in front of them would block them. */
const PERSON_SEATED = {size: [46, 120, 36], at: [0, 64, -2]}

const RULES: Rule[] = [
  // the tables and who sits at them (a table is its top: chairs and legs below it stay pointable)
  {root: "Seating", name: /^(TableModel|WindowTable_2)$/, word: "asztal", y0: 64},
  {root: "Seating", name: /^Chair[LR]$/, word: "szek"},
  {root: "Seating", name: /^BarStool_\d+$/, word: "barszek"},
  {root: "Seating", name: /^TableCup$/, word: "csesze"},
  {root: "Seating", name: /^TablePlate$/, word: "tanyer"},
  {root: "Seating", name: /^TableSandwich$/, word: "szendvics"},
  {root: "Seating", name: /^Guest_/, word: "vendeg", box: PERSON_SEATED}, // silent: see SILENT_WORDS
  {root: "Seating", name: /^PottedPlant_OliveTree/, word: "olajfa", shrink: 0.7},
  {root: "Seating", name: /^PottedPlant/, word: "noveny", shrink: 0.8},
  // the lounge corner
  {root: "Lounge", name: /^Rug$/, word: "szonyeg"},
  {root: "Lounge", name: /^Sofa/, word: "kanape"},
  {root: "Lounge", name: /^LowTable$/, word: "dohanyzoasztal"},
  {root: "Lounge", name: /^LowTableCup$/, word: "csesze"},
  {root: "Lounge", name: /^PottedPlant_OliveTree/, word: "olajfa", shrink: 0.7},
  {root: "Lounge", name: /^PottedPlant/, word: "noveny", shrink: 0.8},
  // behind the glass and around it
  {root: "SandwichCounter", name: /^CounterModelNoRail$/, word: "pult", y1: 86},
  {root: "SandwichCounter", name: /^Tongs/, word: "csipesz"},
  {root: "SandwichCounter", name: /^CuttingBoard/, word: "vagodeszka"},
  {root: "SandwichCounter", name: /^Cloth/, word: "konyharuha"},
  {root: "PastryDisplay", name: /^Base$/, word: "vitrin"},
  {root: "PastryDisplay", name: /^BreadBoard$/, word: "vagodeszka"},
  {root: "PastryDisplay", name: /^Shelf_\d$/, word: "polc"},
  {root: "PastryDisplay", name: /^ShelfBaskets$/, word: "kosar"},
  {root: "PastryDisplay", name: /^ShelfLoaf$/, word: "kenyer"},
  {root: "PastryDisplay", name: /^(Shelf)?CroissantPile$/, word: "croissant"},
  {root: "PastryDisplay", name: /^KakaosCsiga_TopReal$/, word: "kakaos_csiga"},
  {root: "CoffeeArea", name: /^EspressoMachineModel$/, word: "kavegep", y1: 127},
  {root: "CoffeeArea", name: /^MilkJug/, word: "kancso"},
  {root: "CoffeeArea", name: /^TakeawayCups$/, word: "papirpohar"},
  {root: "CoffeeArea", name: /^CounterPlant/, word: "noveny"},
  {root: "CoffeeArea", name: /^CoffeeCounterModel$/, word: "pult", y1: 86},
  // walls, shelves, windows, lamps
  {root: "Room", name: /^Shelf_\d$/, word: "polc"},
  {root: "Room", name: /^CoffeeShelf_MilkJug$/, word: "kancso"},
  {root: "Room", name: /^CoffeeShelf_(OrangeCup|CoffeeCup)$/, word: "csesze"},
  {root: "Room", name: /^ShelfCup_\d$/, word: "csesze"},
  {root: "Room", name: /^CoffeeShelf_TakeawayCups$/, word: "papirpohar"},
  {root: "Room", name: /^ShelfBaskets$/, word: "kosar"},
  {root: "Room", name: /^(ShelfSucculent|HangingPlant_\d|PottedPlant.*)$/, word: "noveny"},
  {root: "Room", name: /^Poster_/, word: "plakat"},
  {root: "Room", name: /^Print_/, word: "kep"},
  {root: "Room", name: /^(Window_StreetView_\d|WindowExt_Glass_\d)$/, word: "ablak", seeThrough: true},
  {root: "PendantLights", name: /^(Globe|Shade)$/, word: "lampa_benti"},
  {root: "PendantLights", name: /^EdisonCluster_\d$/, word: "villanykorte"},
  {root: "NeonSign", name: /^WhiteTileWall$/, word: "neonfelirat"},
  {root: "MenuBoard", name: /^Board$/, word: "etlap"},
  {root: "", name: /^ServerSpot$/, word: "barista", box: {size: [48, 172, 42], at: [0, 86, 0]}, ride: true},
  // the entrance
  {root: "Entrance", name: /^DoorHinge$/, word: "ajto", box: {size: [2, 208, 88], at: [0, 105, 44]}, ride: true, seeThrough: true},
  {root: "Entrance", name: /^FacadeBoard$/, word: "kavezo"},
  {root: "Entrance", name: /^Doormat$/, word: "labtorlo"},
  {root: "Entrance", name: /^Planter/, word: "bokor"},
  {root: "Entrance", name: /^Pavement$/, word: "jarda"},
  // the street and the park
  {root: "Outside", name: /^Fa_Tree[2-9]/, word: "fa", shrink: 0.6},
  {root: "Outside", name: /^(Across|NextDoor|Back)_/, word: "haz"},
  {root: "Outside", name: /^Zebra_\d+$/, word: "zebra"},
  {root: "Outside", name: /^Road_\d+$/, word: "utca"},
  {root: "Outside", name: /^Pavement_/, word: "jarda"},
  {root: "Outside", name: /^Lawn_/, word: "fu"},
]

/** The pastry lines of the menu board (board-local cm, like the drink lines' own hit boxes; see MENU_LAYOUT). */
const MENU_LINES: {word: string; x: number; y: number}[] = [
  {word: "repatorta", x: 46, y: 5}, {word: "perec", x: 46, y: -6}, {word: "kakaos_csiga", x: 46, y: -17}, {word: "pogacsa", x: 46, y: -28},
]

/**
 * Find every object of the table and make its anchor. `taken` holds the keys already used by authored Learnables.
 */
export function bindPlaceWords(cafe: SceneObject, taken: string[]): PlaceAnchor[] {
  const used: {[key: string]: boolean} = {}
  for (const k of taken) used[k] = true
  const out: PlaceAnchor[] = []
  const keyFor = (word: string): string => {
    if (!used[word]) { used[word] = true; return word }
    for (let n = 2; ; n++) {
      const k = `${word}__${n}`
      if (!used[k]) { used[k] = true; return k }
    }
  }
  const bind = (rule: Rule, so: SceneObject) => {
    const key = keyFor(rule.word)
    const a = global.scene.createSceneObject("Learnable_" + key)
    let size: vec3
    if (rule.box) {
      const at = new vec3(rule.box.at[0], rule.box.at[1], rule.box.at[2])
      size = new vec3(rule.box.size[0], rule.box.size[1], rule.box.size[2])
      const t = so.getTransform()
      if (rule.ride) {
        a.setParent(so)
        a.getTransform().setLocalPosition(at)
      } else {
        a.setParent(cafe)
        a.getTransform().setWorldRotation(t.getWorldRotation())
        a.getTransform().setWorldPosition(t.getWorldPosition().add(t.getWorldRotation().multiplyVec3(at)))
      }
    } else {
      const b = localBox(so, cafe)
      if (!b) {
        a.destroy()
        return
      }
      const mn = b.mn, mx = b.mx
      if (rule.y0 !== undefined) mn.y = Math.max(mn.y, Math.min(rule.y0, mx.y - 4))
      if (rule.y1 !== undefined) mx.y = Math.min(mx.y, Math.max(rule.y1, mn.y + 4))
      const k = rule.shrink ?? 1
      size = new vec3((mx.x - mn.x) * k, mx.y - mn.y, (mx.z - mn.z) * k)
      a.setParent(cafe)
      a.getTransform().setLocalPosition(mn.add(mx).uniformScale(0.5))
    }
    out.push({key: key, word: rule.word, so: a, size: size, seeThrough: !!rule.seeThrough, person: rule.word === "barista" || rule.word === "vendeg"})
  }
  for (let i = 0; i < cafe.getChildrenCount(); i++) {
    const root = cafe.getChild(i)
    if (!root.enabled) continue
    for (const r of RULES) if (r.root === "" && r.name.test(root.name)) bind(r, root)
    const rules = RULES.filter((r) => r.root === root.name)
    if (rules.length === 0) continue
    const walk = (so: SceneObject) => {
      if (!so.enabled || so.name.indexOf("Learnable_") === 0) return
      for (const r of rules) {
        if (r.name.test(so.name)) {
          bind(r, so)
          if (!r.seeThrough) return
        }
      }
      // a snapshot: an anchor that rides on this object was just added to its children
      const kids: SceneObject[] = []
      for (let k = 0; k < so.getChildrenCount(); k++) kids.push(so.getChild(k))
      for (const k of kids) walk(k)
    }
    const kids: SceneObject[] = []
    for (let k = 0; k < root.getChildrenCount(); k++) kids.push(root.getChild(k))
    for (const k of kids) walk(k)
  }
  const board = childNamed(cafe, "MenuBoard")
  if (board && board.enabled) {
    for (const l of MENU_LINES) {
      const key = keyFor(l.word)
      const a = global.scene.createSceneObject("Learnable_" + key)
      a.setParent(board)
      a.getTransform().setLocalPosition(new vec3(l.x, l.y, 1.6))
      out.push({key: key, word: l.word, so: a, size: new vec3(64, 9, 0.5), seeThrough: false, person: false})
    }
  }
  return out
}

/** What is drawn under `so` (enabled objects only), as a box in the café's own axes. */
function localBox(so: SceneObject, cafe: SceneObject): {mn: vec3; mx: vec3} | null {
  const inv = cafe.getTransform().getInvertedWorldTransform()
  let mn = new vec3(1e9, 1e9, 1e9), mx = new vec3(-1e9, -1e9, -1e9), any = false
  const walk = (s: SceneObject) => {
    if (!s.enabled || s.name.indexOf("Learnable_") === 0) return
    const r = s.getComponent("Component.RenderMeshVisual") as RenderMeshVisual
    if (r) {
      const a = inv.multiplyPoint(r.worldAabbMin()), b = inv.multiplyPoint(r.worldAabbMax())
      mn = vec3.min(mn, vec3.min(a, b))
      mx = vec3.max(mx, vec3.max(a, b))
      any = true
    }
    for (let i = 0; i < s.getChildrenCount(); i++) walk(s.getChild(i))
  }
  walk(so)
  return any ? {mn: mn, mx: mx} : null
}
