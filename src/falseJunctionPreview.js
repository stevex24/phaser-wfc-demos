import { LevelModel } from "./levelModel.js";
import { PlayerWalk } from "./playerWalk.js";

const level = new LevelModel();
let player = new PlayerWalk(level);
const origin = { x: 380, y: 210 };
const canvas = document.querySelector("#scene");
const status = document.querySelector("#position");
const ctx = canvas.getContext("2d");
const scale = 1.75;
const reveal = document.querySelector("#reveal");
const construction = document.querySelector("#construction");
const back = document.querySelector("#back");
const forward = document.querySelector("#forward");
const finish = document.querySelector("#finish span");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let revealed = false;
let pausedAt = 0;
let pausedTotal = 0;
let transition = { from: 0, to: 0, start: 0 };
let amount = 0;
const walkTime = now => (revealed ? pausedAt : now) - pausedTotal;

function revealAmount(now) {
  const t = reducedMotion.matches ? 1 : Math.max(0, Math.min(1, (now - transition.start) / 950));
  return transition.from + (transition.to - transition.from) * t * t * (3 - 2 * t);
}

function viewPoint(id) {
  const point = level.project(id);
  // Change the height contribution to screen Y, not the world coordinates.
  point.y -= (level.node(id).z - 1) * 36 * amount;
  return point;
}

function polygon(points, fill) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = "#101827";
  ctx.lineWidth = 1;
  ctx.stroke();
}

function tile(x, y, upper) {
  const left = [x - 40, y], top = [x, y - 24];
  const right = [x + 40, y], bottom = [x, y + 24];
  const down = ([px, py]) => [px, py + 12];
  polygon([left, bottom, down(bottom), down(left)], upper ? "#936327" : "#285581");
  polygon([bottom, right, down(right), down(bottom)], upper ? "#76501e" : "#20466d");
  polygon([left, top, right, bottom], upper ? "#efbc64" : "#75b8ed");
}

function person({ x, y, stride }) {
  ctx.fillStyle = "#101827";
  ctx.beginPath();
  ctx.ellipse(x, y + 1, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#fbffff";
  ctx.lineWidth = 3.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 4 + stride, y - 2);
  ctx.lineTo(x, y - 13);
  ctx.lineTo(x + 4 - stride, y - 2);
  ctx.moveTo(x - 7 - stride / 2, y - 15);
  ctx.lineTo(x, y - 23);
  ctx.lineTo(x + 7 + stride / 2, y - 15);
  ctx.stroke();
  ctx.fillStyle = "#683364";
  ctx.fillRect(x - 5, y - 24, 10, 13);
  ctx.fillStyle = "#fff3db";
  ctx.beginPath();
  ctx.arc(x, y - 29, 5, 0, Math.PI * 2);
  ctx.fill();
}

const nodeIds = Object.keys(level.nodes);

function junctionGuide() {
  for (const [id, color, start, label, dy] of [
    ["highJ", "#ffc76c", Math.PI, "Gold path end", -8],
    ["lowJ", "#94d9ff", 0, "Blue path end", 12]
  ]) {
    const { x, y } = viewPoint(id);
    ctx.beginPath();
    ctx.arc(x, y, 6, amount < .12 ? start : 0, amount < .12 ? start + Math.PI : 2 * Math.PI);
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#101827";
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.strokeStyle = color;
    ctx.stroke();
    if (amount > .65) {
      ctx.font = "bold 12px system-ui";
      ctx.strokeStyle = "#101827";
      ctx.lineWidth = 3;
      ctx.strokeText(label, x + 12, y + dy);
      ctx.fillStyle = color;
      ctx.fillText(label, x + 12, y + dy);
    }
  }
}

function doorway() {
  const { x, y } = viewPoint(level.goal);
  ctx.fillStyle = "#fff4be";
  ctx.fillRect(x - 13, y - 43, 26, 43);
  ctx.fillStyle = "#40305a";
  ctx.fillRect(x - 9, y - 39, 18, 39);
}

function frame(now) {
  amount = revealAmount(now);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(origin.x, origin.y);
  ctx.scale(scale, scale);
  const tiles = nodeIds.map(id => ({ id, ...viewPoint(id) })).sort((a, b) => a.y - b.y);
  for (const { id, x, y } of tiles) {
    if (amount > 0 || id !== "lowJ") tile(x, y, level.node(id).path === "upper");
  }
  doorway();
  person(player.pose(walkTime(now), undefined, viewPoint));
  junctionGuide();
  ctx.restore();
  const label = `Position: ${player.node}`;
  if (status.textContent !== label) status.textContent = label;
  const won = level.isGoal(player.node);
  finish.hidden = !won;
  back.disabled = forward.disabled = revealed || won;
  requestAnimationFrame(frame);
}

const walk = direction => {
  if (revealed) return;
  const time = walkTime(performance.now());
  player.advance(time);
  if (!level.isGoal(player.node)) player.walk(direction, time);
};
back.addEventListener("click", () => walk(-1));
forward.addEventListener("click", () => walk(1));
reveal.addEventListener("click", () => {
  const now = performance.now();
  if (revealed) pausedTotal += now - pausedAt;
  else pausedAt = now;
  transition = { from: revealAmount(now), to: revealed ? 0 : 1, start: now };
  revealed = !revealed;
  reveal.setAttribute("aria-pressed", String(revealed));
  construction.hidden = !revealed;
});
document.querySelector("#restart").addEventListener("click", () => {
  player = new PlayerWalk(level);
  revealed = false;
  pausedAt = pausedTotal = 0;
  transition = { from: 0, to: 0, start: 0 };
  reveal.setAttribute("aria-pressed", "false");
  construction.hidden = true;
  finish.hidden = true;
});
window.addEventListener("keydown", event => {
  if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  if (!event.repeat) walk(event.key === "ArrowLeft" ? -1 : 1);
});
requestAnimationFrame(frame);
