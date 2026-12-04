// Unit tests for what can be seen from where (no Lens Studio needed). Run: bash agent/tests/run.sh
import {test} from "node:test"
import * as assert from "node:assert/strict"
import {buildSightBoxes, DEFAULT_WINDOWS, P3, segmentHits} from "../../Assets/Scripts/WbwSightLines"

const boxes = buildSightBoxes(DEFAULT_WINDOWS)
const p = (x: number, y: number, z: number): P3 => ({x, y, z})
const blocked = (a: P3, b: P3, doorClosed = true) => segmentHits(boxes, a, b, doorClosed)

test("a street thing behind the wall is not seen from inside", () => {
  assert.equal(blocked(p(0, 160, 300), p(-900, 150, 300)), true)
  assert.equal(blocked(p(0, 160, 300), p(0, 150, 900)), true, "through the wall toward the park")
  assert.equal(blocked(p(0, 160, 0), p(0, 150, -900)), true, "through the wall behind the counter")
})

test("a window can be looked out of, not into", () => {
  const w = DEFAULT_WINDOWS[0]
  assert.equal(blocked(p(300, 150, w.z), p(900, 150, w.z)), false, "out of it")
  assert.equal(blocked(p(900, 150, w.z), p(300, 150, w.z)), true, "into it: a photo of the room")
  assert.equal(blocked(p(300, 150, w.z), p(900, 400, w.z)), true, "above the window is wall")
})

test("the glass door can be looked through both ways, its solid rail only when open", () => {
  assert.equal(blocked(p(-300, 160, 20), p(-900, 150, 20)), false)
  assert.equal(blocked(p(-900, 150, 20), p(-300, 160, 20)), false)
  assert.equal(blocked(p(-700, 20, 20), p(-400, 20, 20), true), true)
  assert.equal(blocked(p(-700, 20, 20), p(-400, 20, 20), false), false)
})

test("nothing in the room blocks what is in the room; the last 2 cm are the thing itself", () => {
  assert.equal(blocked(p(0, 160, 0), p(400, 60, 500)), false)
  assert.equal(blocked(p(0, 160, 0), p(549.5, 150, 0)), false, "a poster on the wall plate")
})

test("the houses next door hide what is behind them", () => {
  assert.equal(blocked(p(-700, 160, -300), p(700, 160, -900)), true)
  assert.equal(blocked(p(-700, 160, 20), p(-700, 160, -900)), false, "along the pavement")
})
