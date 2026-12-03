// WbwSightLines.ts — what the wearer can really see: walls, windows and the door of the authored café.
// (3 Dec, learner: "the words from outside are leaking through inside … only words are showing that are actually
// I can see with my eyes".) SIK's pointer ray only knows things with an Interactable, so a street word used to
// answer through the café's wall. Every answer (label, card, marker, table number) is therefore asked here first.
// Owns: the blocking boxes (wall plates with the window and door openings left out, the photo panes seen from the
//       street, the neighbour houses) and the segment / box maths, in café-local cm.
// Expects: the Cafe root (the boxes turn and move with it); windows are read from Room/Window_StreetView_<n>.
// Must NOT: use physics, create objects, play audio or know about modes.
// Rules: a window can be looked out of, not into (from the street it shows a photo of the room); the door's glass
//        and doorway can be looked through both ways; walking through a wall (preview keys) is no obstacle to seeing.

/** An axis-aligned box, café-local cm. `when`: "" always, "out-" eye left of the café, "out+" eye right of it, "door" door closed. */
export interface SightBox { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number; when: string }

/** Plain numbers so the maths can be tested outside Lens Studio. */
export interface P3 { x: number; y: number; z: number }

export const ROOM = {x: 553, z0: -243, z1: 600, top: 300, face: 549.7}
const DOOR = {z0: -24, z1: 64, y1: 210.5}
const WALL = {y0: -3, y1: 303, z0: -249, z1: 606}

/** Windows per side: centre z and half size. Defaults = the authored room; read from the scene at start. */
export interface SightWindow { side: number; z: number; y: number; hw: number; hh: number }
export const DEFAULT_WINDOWS: SightWindow[] = [
  {side: 1, z: 100, y: 150, hw: 55, hh: 85}, {side: 1, z: 260, y: 150, hw: 55, hh: 85}, {side: 1, z: 470, y: 150, hw: 55, hh: 85},
  {side: -1, z: 180, y: 150, hw: 55, hh: 85}, {side: -1, z: 400, y: 150, hw: 55, hh: 85},
]

/** The blocking boxes of the room (pure). */
export function buildSightBoxes(windows: SightWindow[]): SightBox[] {
  const out: SightBox[] = []
  const add = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, when: string = "") => {
    if (x1 > x0 && y1 > y0 && z1 > z0) out.push({x0, x1, y0, y1, z0, z1, when})
  }
  for (const side of [-1, 1]) {
    const a = side * ROOM.face, px0 = a - 0.5, px1 = a + 0.5
    // openings along z, left to right; between them the plate is solid
    const holes = windows.filter((w) => w.side === side).map((w) => ({z0: w.z - w.hw, z1: w.z + w.hw, y0: w.y - w.hh, y1: w.y + w.hh}))
    if (side < 0) holes.push({z0: DOOR.z0, z1: DOOR.z1, y0: 0, y1: DOOR.y1})
    holes.sort((p, q) => p.z0 - q.z0)
    let z = WALL.z0
    for (const h of holes) {
      add(px0, px1, WALL.y0, WALL.y1, z, h.z0)
      add(px0, px1, WALL.y0, h.y0, h.z0, h.z1)
      add(px0, px1, h.y1, WALL.y1, h.z0, h.z1)
      z = h.z1
    }
    add(px0, px1, WALL.y0, WALL.y1, z, WALL.z1)
    // from the street a window is a photo of the room: nothing inside can be pointed at through it
    for (const w of windows) {
      if (w.side !== side) continue
      const g0 = side < 0 ? -556.8 : 556, g1 = side < 0 ? -556 : 556.8
      add(g0, g1, w.y - w.hh - 2, w.y + w.hh + 2, w.z - w.hw - 4, w.z + w.hw + 4, side < 0 ? "out-" : "out+")
    }
  }
  add(-556, 556, WALL.y0, WALL.y1, -246, -240)  // behind the counter
  add(-556, 556, WALL.y0, WALL.y1, 597, 603)    // toward the park
  add(-556, 556, 300, 306, WALL.z0, WALL.z1)    // ceiling
  add(-553, 553, 0, 1000, -3351, -265)          // the houses next door
  add(-555, -551, 2, 36, -20, 64, "door")       // the solid bottom rail of the door
  return out
}

/** Does the straight line from `e` to `p` meet a box? Boxes the eye stands in are skipped. */
export function segmentHits(boxes: SightBox[], e: P3, p: P3, doorClosed: boolean): boolean {
  const d = {x: p.x - e.x, y: p.y - e.y, z: p.z - e.z}
  const len = Math.sqrt(d.x * d.x + d.y * d.y + d.z * d.z)
  if (len < 4) return false
  const end = 1 - 2 / len // the last 2 cm are the thing itself
  for (const b of boxes) {
    if (b.when === "out-" && e.x > -ROOM.x) continue
    if (b.when === "out+" && e.x < ROOM.x) continue
    if (b.when === "door" && !doorClosed) continue
    if (e.x >= b.x0 && e.x <= b.x1 && e.y >= b.y0 && e.y <= b.y1 && e.z >= b.z0 && e.z <= b.z1) continue
    let t0 = 0, t1 = end, miss = false
    const axes = [[e.x, d.x, b.x0, b.x1], [e.y, d.y, b.y0, b.y1], [e.z, d.z, b.z0, b.z1]]
    for (const [o, v, lo, hi] of axes) {
      if (Math.abs(v) < 1e-6) {
        if (o < lo || o > hi) { miss = true; break }
        continue
      }
      const m = (lo - o) / v, n = (hi - o) / v
      t0 = Math.max(t0, Math.min(m, n))
      t1 = Math.min(t1, Math.max(m, n))
      if (t0 > t1) { miss = true; break }
    }
    if (!miss) return true
  }
  return false
}

/** Where the line from `e` toward `p` enters a box (centre c, half size h); null when it starts inside, ends before
 *  it or misses. */
export function entryPoint(e: vec3, p: vec3, c: vec3, h: vec3): vec3 | null {
  const d = p.sub(e)
  let t0 = -1e9, t1 = 1e9
  const axes = [[e.x, d.x, c.x - h.x, c.x + h.x], [e.y, d.y, c.y - h.y, c.y + h.y], [e.z, d.z, c.z - h.z, c.z + h.z]]
  for (const [o, v, lo, hi] of axes) {
    if (Math.abs(v) < 1e-6) {
      if (o < lo || o > hi) return null
      continue
    }
    const m = (lo - o) / v, n = (hi - o) / v
    t0 = Math.max(t0, Math.min(m, n))
    t1 = Math.min(t1, Math.max(m, n))
    if (t0 > t1) return null
  }
  return t0 > 0 && t0 <= 1.0001 ? e.add(d.uniformScale(t0)) : null
}

const GRID = [0, -0.4, 0.4, -0.2, 0.2]
const GRID_Y = [0, 0.4, -0.4]

export class WbwSightLines {
  private boxes: SightBox[]
  private cafe: SceneObject
  private doorOpen: () => number

  constructor(cafe: SceneObject, doorOpen: () => number) {
    this.cafe = cafe
    this.doorOpen = doorOpen
    this.boxes = buildSightBoxes(readWindows(cafe))
  }

  /** World point → café-local. */
  local(p: vec3): vec3 {
    return this.cafe.getTransform().getInvertedWorldTransform().multiplyPoint(p)
  }

  /** Is this world point inside the café room? */
  isInside(p: vec3): boolean {
    const l = this.local(p)
    return Math.abs(l.x) < ROOM.x && l.z > ROOM.z0 && l.z < ROOM.z1
  }

  segmentBlocked(eye: vec3, p: vec3): boolean {
    return segmentHits(this.boxes, this.local(eye), this.local(p), this.doorOpen() < 0.1)
  }

  /** The point of an object the eye can see: the pointer's own hit when there is one (and only that), else the
   *  first visible point of a small grid over the object's box. null = behind a wall. */
  visiblePoint(eye: vec3, so: SceneObject, size: vec3, hit: vec3 | null = null): vec3 | null {
    if (hit) return this.segmentBlocked(eye, hit) ? null : hit
    const t = so.getTransform(), rot = t.getWorldRotation(), c = t.getWorldPosition()
    const el = rot.invert().multiplyVec3(eye.sub(c)) // the box is upright in the object's own axes
    const h = size.uniformScale(0.5)
    if (Math.abs(el.x) <= h.x && Math.abs(el.y) <= h.y && Math.abs(el.z) <= h.z) return c // standing in it (a lawn, a road)
    for (const fy of GRID_Y) for (const fx of GRID) for (const fz of GRID) {
      const s = new vec3(fx * size.x, fy * size.y, fz * size.z)
      const p = c.add(rot.multiplyVec3(entryPoint(el, s, vec3.zero(), h) ?? s))
      if (!this.segmentBlocked(eye, p)) return p
    }
    return null
  }

  /** Distance along `dir` (unit) to the room's shell (walls, panes), cm: a label has to stay on this side of it, a
   *  window pane hides everything drawn behind it. The doorway is open. 1e6 when nothing is in the way. */
  distanceToShell(eye: vec3, dir: vec3): number {
    const e = this.local(eye), d = this.local(eye.add(dir)).sub(e)
    const inside = Math.abs(e.x) < ROOM.face && e.z > ROOM.z0 && e.z < ROOM.z1
    let best = 1e6
    const take = (t: number, ok: (p: vec3) => boolean) => {
      if (t > 1 && t < best && ok(e.add(d.uniformScale(t)))) best = t
    }
    const xs = inside ? ROOM.face : 557.5
    for (const side of [-1, 1]) {
      if (Math.abs(d.x) > 1e-6) {
        take((side * xs - e.x) / d.x, (p) => p.y > WALL.y0 && p.y < WALL.y1 && p.z > WALL.z0 && p.z < WALL.z1
          && !(side < 0 && p.z > DOOR.z0 && p.z < DOOR.z1 && p.y < DOOR.y1))
      }
    }
    for (const z of inside ? [-240, 597] : [-265, 603]) {
      if (Math.abs(d.z) > 1e-6) take((z - e.z) / d.z, (p) => Math.abs(p.x) < 556 && p.y < (inside ? WALL.y1 : 1000))
    }
    if (inside && d.y > 1e-6) take((300 - e.y) / d.y, () => true)
    return best
  }
}

/** The authored windows: Room/Window_StreetView_<n> (a quad turned to the side wall: its local x is the width). */
function readWindows(cafe: SceneObject): SightWindow[] {
  const room = childNamed(cafe, "Room")
  if (!room) return DEFAULT_WINDOWS
  const out: SightWindow[] = []
  for (let i = 0; i < room.getChildrenCount(); i++) {
    const c = room.getChild(i)
    if (!c.enabled || !/^Window_StreetView_\d+$/.test(c.name)) continue
    const p = c.getTransform().getLocalPosition(), s = c.getTransform().getLocalScale()
    out.push({side: p.x < 0 ? -1 : 1, z: p.z, y: p.y, hw: s.x / 2, hh: s.y / 2})
  }
  return out.length > 0 ? out : DEFAULT_WINDOWS
}

export function childNamed(so: SceneObject, name: string): SceneObject | null {
  for (let i = 0; i < so.getChildrenCount(); i++) if (so.getChild(i).name === name) return so.getChild(i)
  return null
}
