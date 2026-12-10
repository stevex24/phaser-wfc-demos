import test from "node:test";
import assert from "node:assert/strict";
import { LevelModel } from "../src/levelModel.js";
import { PlayerWalk } from "../src/playerWalk.js";

test("starts on the projected start node and cannot walk off the path", () => {
  const player = new PlayerWalk(new LevelModel());
  assert.deepEqual(player.pose(0, { x: 380, y: 210 }), { x: 260, y: 138, stride: 0 });
  assert.equal(player.walk(-1, 0), false);
});

test("interpolates between nodes and rejects overlapping steps", () => {
  const player = new PlayerWalk(new LevelModel(), 100);
  assert.equal(player.walk(1, 0), true);
  assert.equal(player.walk(1, 20), false);
  const { x, y } = player.pose(50);
  assert.deepEqual({ x, y }, { x: -100, y: -60 });
  player.advance(100);
  assert.equal(player.node, "low1");
});

test("walks the full route and back; crossing preserves screen position", () => {
  const player = new PlayerWalk(new LevelModel(), 100);
  const route = ["start", "low1", "low2", "lowJ", "highJ", "high1", "high2", "goal"];
  let now = 0;
  for (const target of route.slice(1)) {
    const before = player.pose(now);
    assert.equal(player.walk(1, now), true);
    now += 100;
    const after = player.pose(now);
    assert.equal(player.node, target);
    if (target === "highJ") assert.deepEqual(after, before);
  }
  assert.equal(player.walk(1, now), false);
  for (const target of route.slice(0, -1).reverse()) {
    assert.equal(player.walk(-1, now), true);
    now += 100;
    player.advance(now);
    assert.equal(player.node, target);
  }
});
