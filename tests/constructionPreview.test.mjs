import test from "node:test";
import assert from "node:assert/strict";

test("reveal separates the matched points, pauses play, and remains available after winning", async () => {
  const handlers = {};
  const controls = {};
  let frame;
  let now = 0;
  let dots = [];
  const ctx = new Proxy({ arc: (x, y, radius) => dots.push([x, y, radius]) }, {
    get: (target, key) => target[key] ?? (() => {})
  });
  for (const id of ["scene", "position", "back", "forward", "reveal", "construction", "finish span", "restart", "angle", "angle-note"]) {
    controls[id] = {
      addEventListener: (_, fn) => { handlers[id] = fn; },
      setAttribute: (key, value) => { controls[id][key] = value; }
    };
  }
  controls.scene.getContext = () => ctx;
  globalThis.document = { querySelector: sel => controls[sel.slice(1)] };
  globalThis.window = {
    addEventListener: (_, fn) => { handlers.keyboard = fn; }
  };
  globalThis.performance = { now: () => now };
  globalThis.requestAnimationFrame = fn => { frame = fn; };
  await import("../src/falseJunctionPreview.js");
  const draw = time => { now = time; dots = []; frame(now); };
  const key = key => handlers.keyboard({ key, preventDefault() {} });

  draw(0);
  const ends = () => dots.filter(dot => dot[2] === 6);
  assert.deepEqual(ends(), [[0, 0, 6], [0, 0, 6]]);
  handlers.reveal();
  draw(475);
  assert.equal(controls.reveal["aria-pressed"], "true");
  assert.equal(controls.construction.hidden, false);
  assert.deepEqual(ends(), [[0, 0, 6], [0, 0, 6]]);
  controls.angle.value = "55";
  handlers.angle();
  draw(950);
  assert.ok(ends()[0][0] > 60);
  assert.deepEqual(ends()[1], [0, 0, 6]);
  assert.equal(controls["angle-note"].textContent, "Turned view: the rings separate.");
  controls.angle.value = "0";
  handlers.angle();
  draw(975);
  assert.deepEqual(ends(), [[0, 0, 6], [0, 0, 6]]);
  key("ArrowRight");
  draw(1000);
  assert.equal(controls.position.textContent, "Position: start");
  handlers.reveal();
  key("ArrowRight");
  draw(1100);
  handlers.reveal();
  draw(2100);
  assert.equal(controls.position.textContent, "Position: start");
  handlers.reveal();
  draw(2240);
  assert.equal(controls.position.textContent, "Position: low1");
  assert.equal(controls.forward.disabled, false);
  assert.equal(controls.construction.hidden, true);
  for (let i = 0; i < 6; i++) {
    key("ArrowRight");
    draw(now + 240);
  }
  assert.equal(controls.position.textContent, "Position: goal");
  assert.equal(controls["finish span"].hidden, false);
  key("ArrowLeft");
  draw(now + 240);
  assert.equal(controls.position.textContent, "Position: goal");
  handlers.reveal();
  draw(now + 950);
  assert.equal(controls.construction.hidden, false);
  handlers.restart();
  draw(now + 1);
  assert.equal(controls.position.textContent, "Position: start");
  assert.equal(controls["finish span"].hidden, true);
  assert.equal(controls.construction.hidden, true);
  assert.deepEqual(ends(), [[0, 0, 6], [0, 0, 6]]);
});
