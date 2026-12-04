// WbwCafeBuilder.ts — runtime logic for the AUTHORED café (no visible geometry is built here).
// The whole café — textured room shell, counters, props, lights, seating, lounge, server —
// is authored in the Scene Hierarchy under `Cafe` (see Scene panel). This script only:
//   • snaps the café floor to the user's eye height (preview camera height varies per run) and,
//     with startOutside, turns the café around the user so they start outside the entrance,
//     facing the door with the NYITVA sign (useCounterStart() restores the counter start),
//   • finds every authored learnable object `Learnable_<id>` (under SandwichCounter,
//     PastryDisplay, CoffeeArea, Entrance, MenuBoard and the street outside, child `Outside` of this
//     object) and every other thing that has a word (chairs, plants, lamps, people, houses…: WbwPlaceWords)
//     and gives each a box collider fitted to its mesh + a SIK Interactable,
//   • knows what the wearer can really see (`sight`: walls, windows, door — WbwSightLines).
// Must NOT: build visible geometry, run Learn/Order/Practice logic, or create text/UI.
import {Interactable} from "SpectaclesInteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
import {camPos} from "./WbwSpatial"
import {bindPlaceWords, OUTSIDE_ONLY} from "./WbwPlaceWords"
import {WbwSightLines} from "./WbwSightLines"
import {WbwDoor} from "./WbwDoor"
import {learnableWord, wordById, wordIdOf} from "./WbwVocab"

export interface Learnable {
  /** Unique key of this object: the word id, or "<word id>__<n>" for a second, third… object with that word. */
  id: string
  wordId: string
  so: SceneObject
  size: vec3
  interactable: Interactable
  /** Can carry a discovery marker in Learn (the food, the signs, the things on the street: not furniture or ground). */
  marker: boolean
  /** Small enough that a label should keep off it. */
  obstacle: boolean
  /** Glass: what is seen through it answers first. */
  seeThrough: boolean
  /** Ground and house fronts: answer only to someone who is outside too. */
  outsideOnly: boolean
  /** Stands outside the café. */
  outside: boolean
  person: boolean
}

@component
export class WbwCafeBuilder extends BaseScriptComponent {
  @ui.label('<span style="color: #60A5FA;">WbwCafeBuilder – floor snap + learnable colliders for the authored café</span>')
  @ui.separator
  @ui.group_start("References")
  @input @hint("Authored unit root: sandwich counter (front edge ~100 cm ahead)") sandwichCounter!: SceneObject
  @input @hint("Authored unit root: pastry display (left of the sandwich counter)") pastryDisplay!: SceneObject
  @input @hint("Authored unit root: coffee area (right of the sandwich counter)") coffeeArea!: SceneObject
  @input @hint("Authored unit root: seating area; children named Table_<n>") seating!: SceneObject
  @input @allowUndefined @hint("Authored unit root: the entrance (door with the NYITVA / ZÁRVA sign)") entrance: SceneObject | undefined
  @input @allowUndefined @hint("Authored unit root: the wall menu board (its drink lines are learnable)") menuBoard: SceneObject | undefined
  @ui.group_end
  @ui.group_start("Settings")
  @input
  @hint("Keep the café floor this far below the user's eyes (cm). The preview camera height can differ between runs.")
  @widget(new SliderWidget(120, 190, 1))
  eyeHeightCm: number = 160

  @input
  @hint("Snap the café floor to (user eye height - eyeHeightCm) during the first seconds")
  alignToUserHeight: boolean = true

  @input
  @hint("Also centre the café on the user's start spot (x/z) — the brief starts the user at the counter. The preview can remember a moved head position between runs.")
  alignToUserPosition: boolean = true

  @input
  @hint("Start outside the entrance: the café turns around the user so they face the door and its NYITVA sign. Off = start at the counter")
  startOutside: boolean = true

  @input
  @hint("Start spot outside the door, café-local x (cm)")
  startXCm: number = -760

  @input
  @hint("Start spot outside the door, café-local z (cm)")
  startZCm: number = 20

  @input
  @hint("How far the café is turned around the user at the start (deg). 90 = the user faces café +X (the door in the left wall)")
  startCafeYawDeg: number = 90

  @input
  @hint("Stop the start-up alignment as soon as the user has walked this far (cm), so the room never slides along")
  @widget(new SliderWidget(2, 50, 1))
  stopAligningAfterWalkCm: number = 12

  @input
  @hint("Extra margin added around each learnable's mesh for its hit box (cm)")
  @widget(new SliderWidget(0, 6, 0.5))
  colliderPaddingCm: number = 1.5
  @ui.group_end
  @ui.group_start("Debug")
  @input
  @hint("Draw learnable colliders as wireframes (takes effect on preview restart)")
  debugColliders: boolean = false
  @ui.group_end

  /** Every learnable object found in the authored café. */
  learnables: Learnable[] = []
  /** What can be seen from where (set by build()). */
  sight!: WbwSightLines
  private door: WbwDoor | null = null
  /** True while the café is placed for the outside start (the user began outside the entrance). */
  get startedOutside(): boolean { return this.startOutside && !this.counterStart }
  private counterStart = false
  /** True once build() has run. */
  built: boolean = false

  build(): void {
    if (this.built) return
    this.built = true
    if (this.alignToUserHeight) {
      this.alignFloor()
      const t0 = getTime()
      const start = camPos()
      const ev = this.createEvent("UpdateEvent")
      ev.bind(() => {
        // The preview camera can settle during the first moments, so keep the café under the
        // user's feet briefly — but stop as soon as the user starts walking (Interactive Preview
        // WASD or a real step), otherwise the room would slide along with them.
        const c = camPos()
        const walked = Math.hypot(c.x - start.x, c.z - start.z) > this.stopAligningAfterWalkCm
        if (getTime() - t0 < 2.5 && !walked) this.alignFloor()
        else ev.enabled = false
      })
    }
    // the street outside is found by name: agent/staging/eec_build_outside.ts rebuilds it, so an input would break
    const outside = this.childNamed("Outside")
    for (const root of [this.sandwichCounter, this.pastryDisplay, this.coffeeArea, this.entrance, this.menuBoard, outside]) {
      if (root) this.collectLearnables(root)
    }
    const authored = this.learnables.length
    for (const a of bindPlaceWords(this.sceneObject, this.learnables.map((l) => l.id))) {
      // the pastry lines of the menu are food; the rest is furniture, plants, people, the building
      this.addLearnable(a.so, a.key, a.size, {padded: a.word !== "ajto" && a.word !== "polc", marker: false, seeThrough: a.seeThrough, person: a.person})
    }
    this.sight = new WbwSightLines(this.sceneObject, () => this.doorOpen())
    for (const l of this.learnables) l.outside = !this.sight.isInside(l.so.getTransform().getWorldPosition())
    print(`WbwCafeBuilder: ${authored} authored learnable objects and ${this.learnables.length - authored} more things with a word`)
  }

  /** How far the entrance door stands open (0–1). */
  private doorOpen(): number {
    if (!this.door && this.entrance) {
      const find = (so: SceneObject): WbwDoor | null => {
        const d = so.getComponent(WbwDoor.getTypeName()) as unknown as WbwDoor
        if (d) return d
        for (let i = 0; i < so.getChildrenCount(); i++) {
          const r = find(so.getChild(i))
          if (r) return r
        }
        return null
      }
      this.door = find(this.entrance)
    }
    return this.door ? this.door.openAmount : 1
  }

  learnableByKey(key: string): Learnable | null {
    for (const l of this.learnables) if (l.id === key) return l
    return null
  }

  /** World y of the café floor. */
  get floorY(): number { return this.sceneObject.getTransform().getWorldPosition().y }

  getTablePosition(num: number): vec3 | null {
    if (!this.seating) return null
    for (let i = 0; i < this.seating.getChildrenCount(); i++) {
      const c = this.seating.getChild(i)
      if (c.name === `Table_${num}`) return c.getTransform().getWorldPosition()
    }
    return null
  }

  /** Place the café for a start at the counter instead of outside: no turn, the café origin (the
   *  counter spot) under the user. Used by scenarios that begin at the counter. */
  useCounterStart(): void {
    this.counterStart = true
    this.alignFloor()
  }

  private alignFloor(): void {
    const t = this.sceneObject.getTransform()
    const p = t.getWorldPosition()
    const c = camPos()
    const y = c.y - this.eyeHeightCm
    const outside = this.startedOutside
    const rot = outside ? quat.angleAxis(this.startCafeYawDeg * Math.PI / 180, vec3.up()) : quat.quatIdentity()
    // the start spot (counter: the café origin; outside: in front of the door) goes under the user's feet
    const spot = rot.multiplyVec3(outside ? new vec3(this.startXCm, 0, this.startZCm) : vec3.zero())
    const x = this.alignToUserPosition ? c.x - spot.x : p.x
    const z = this.alignToUserPosition ? c.z - spot.z : p.z
    t.setWorldRotation(rot)
    if (Math.abs(p.y - y) > 0.5 || Math.abs(p.x - x) > 0.5 || Math.abs(p.z - z) > 0.5) t.setWorldPosition(new vec3(x, y, z))
  }

  private childNamed(name: string): SceneObject | null {
    for (let i = 0; i < this.sceneObject.getChildrenCount(); i++) {
      const c = this.sceneObject.getChild(i)
      if (c.name === name) return c
    }
    return null
  }

  private collectLearnables(so: SceneObject): void {
    const m = /^Learnable_(\w+)$/.exec(so.name)
    if (m && learnableWord(m[1])) {
      this.makeInteractive(so, m[1])
      return
    }
    for (let i = 0; i < so.getChildrenCount(); i++) this.collectLearnables(so.getChild(i))
  }

  /** Fit a box collider to the authored mesh (the wrapper sits at the mesh's centre) + Interactable. */
  private makeInteractive(so: SceneObject, id: string): void {
    // the mesh box is measured in world axes, the collider lives in the object's own axes: with the café turned
    // (outside start, 90°) a long object (road, bench, tram stop) would otherwise get its length and depth swapped
    const ws = this.meshSize(so)
    const ls = so.getTransform().getWorldRotation().invert().multiplyVec3(ws)
    this.addLearnable(so, id, new vec3(Math.abs(ls.x), Math.abs(ls.y), Math.abs(ls.z)), {padded: true, marker: true, seeThrough: false, person: false})
    this.hideHitBoxes(so)
  }

  private addLearnable(so: SceneObject, key: string, size: vec3, o: {padded: boolean; marker: boolean; seeThrough: boolean; person: boolean}): void {
    const pad = o.padded ? this.colliderPaddingCm * 2 : 0, least = o.padded ? 4 : 1
    const boxSize = new vec3(Math.max(least, size.x + pad), Math.max(least, size.y + pad), Math.max(least, size.z + pad))
    const word = wordIdOf(key)
    const ground = OUTSIDE_ONLY.indexOf(word) >= 0
    const big = Math.max(boxSize.x, boxSize.y, boxSize.z)
    const col = so.createComponent("Physics.ColliderComponent") as ColliderComponent
    const shape = Shape.createBoxShape()
    shape.size = boxSize
    col.shape = shape
    col.fitVisual = false
    col.debugDrawEnabled = this.debugColliders
    const it = so.createComponent(Interactable.getTypeName()) as Interactable
    this.learnables.push({
      id: key, wordId: word, so: so, size: boxSize, interactable: it,
      marker: o.marker && !ground, obstacle: big < 150 && (o.marker || !!wordById(word)), seeThrough: o.seeThrough,
      outsideOnly: ground, outside: false, person: o.person,
    })
  }

  /** Invisible hit areas (e.g. the menu board's drink lines) are boxes named "HitBox": they size the
   *  collider above, then their visual is switched off so nothing is drawn. */
  private hideHitBoxes(so: SceneObject): void {
    if (so.name === "HitBox") {
      const r = so.getComponent("Component.RenderMeshVisual") as RenderMeshVisual
      if (r) r.enabled = false
    }
    for (let i = 0; i < so.getChildrenCount(); i++) this.hideHitBoxes(so.getChild(i))
  }

  private meshSize(root: SceneObject): vec3 {
    let mn = new vec3(1e9, 1e9, 1e9), mx = new vec3(-1e9, -1e9, -1e9), any = false
    const walk = (s: SceneObject) => {
      const rmv = s.getComponent("Component.RenderMeshVisual") as RenderMeshVisual
      if (rmv) {
        const a = rmv.worldAabbMin(), b = rmv.worldAabbMax()
        mn = new vec3(Math.min(mn.x, a.x), Math.min(mn.y, a.y), Math.min(mn.z, a.z))
        mx = new vec3(Math.max(mx.x, b.x), Math.max(mx.y, b.y), Math.max(mx.z, b.z))
        any = true
      }
      for (let i = 0; i < s.getChildrenCount(); i++) walk(s.getChild(i))
    }
    walk(root)
    return any ? mx.sub(mn) : new vec3(14, 10, 14)
  }
}
