import test from "node:test";
import assert from "node:assert/strict";

test("construction is available at start and pauses walking without losing progress", async () => {
  const handlers = {};
  const controls = {};
  let frame;
  let now = 0;
  let dots = [];
  const ctx = new Proxy({ arc: (x, y, radius) => dots.push([x, y, radius]) }, {
    get: (target, key) => target[key] ?? (() => {})
  });
  for (const id of ["scene", "position", "back", "forward", "reveal", "construction"]) {
    controls[id] = {
      addEventListener: (_, fn) => { handlers[id] = fn; },
      setAttribute: (key, value) => { controls[id][key] = value; }
    };
  }
  controls.scene.getContext = () => ctx;
  globalThis.document = { querySelector: sel => controls[sel.slice(1)] };
  globalThis.window = { addEventListener: (_, fn) => { handlers.keyboard = fn; } };
  globalThis.performance = { now: () => now };
  globalThis.requestAnimationFrame = fn => { frame = fn; };
  await import("../src/falseJunctionPreview.js");
  const draw = time => { now = time; dots = []; frame(now); };
  const key = key => handlers.keyboard({ key, preventDefault() {} });

  draw(0);
  handlers.reveal();
  draw(0);
  assert.equal(controls.reveal["aria-pressed"], "true");
  assert.equal(controls.construction.hidden, false);
  assert.deepEqual(dots.filter(dot => dot[2] === 4), [[0, -36, 4], [0, 0, 4], [0, 36, 4]]);
  key("ArrowRight");
  draw(500);
  assert.equal(controls.position.textContent, "Position: start");
  handlers.reveal();
  key("ArrowRight");
  draw(600);
  handlers.reveal();
  draw(1600);
  assert.equal(controls.position.textContent, "Position: start");
  handlers.reveal();
  draw(1740);
  assert.equal(controls.position.textContent, "Position: low1");
  assert.equal(controls.forward.disabled, false);
  assert.equal(controls.construction.hidden, true);
});
