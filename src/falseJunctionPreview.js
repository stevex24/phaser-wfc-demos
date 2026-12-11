import { LevelModel } from "./levelModel.js";
import { PlayerWalk } from "./playerWalk.js";

const level = new LevelModel();
const player = new PlayerWalk(level);
const origin = { x: 380, y: 210 };
const canvas = document.querySelector("#scene");
const status = document.querySelector("#position");
const ctx = canvas.getContext("2d");
const scale = 1.75;
const reveal = document.querySelector("#reveal");
const construction = document.querySelector("#construction");
const back = document.querySelector("#back");
const forward = document.querySelector("#forward");
let revealed = false;
let pausedAt = 0;
let pausedTotal = 0;
const walkTime = now => (revealed ? pausedAt : now) - pausedTotal;

function viewPoint(id) {
  const point = level.project(id);
  // Explode the drawing vertically, without modifying the puzzle geometry.
  if (revealed) point.y += level.node(id).path === "upper" ? -36 : 36;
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
  const shared = level.project("lowJ");
  const low = viewPoint("lowJ");
  const high = viewPoint("highJ");
  ctx.strokeStyle = "#f0f5fb";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo(high.x, high.y);
  ctx.lineTo(low.x, low.y);
  ctx.stroke();
  ctx.setLineDash([]);
  for (const [point, label, dx] of [
    [high, "Gold: z = 2", 12],
    [shared, "Shared screen point", -101],
    [low, "Blue: z = 0", 12]
  ]) {
    ctx.fillStyle = "#101827";
    ctx.beginPath();
    ctx.arc(point.x, point.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = "bold 10px system-ui";
    ctx.strokeStyle = "#101827";
    ctx.lineWidth = 3;
    ctx.strokeText(label, point.x + dx, point.y - 5);
    ctx.fillStyle = "#ffffff";
    ctx.fillText(label, point.x + dx, point.y - 5);
    ctx.strokeStyle = "#f0f5fb";
    ctx.lineWidth = 1.5;
  }
}

function frame(now) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(origin.x, origin.y);
  ctx.scale(scale, scale);
  const tiles = nodeIds.map(id => ({ id, ...viewPoint(id) })).sort((a, b) => a.y - b.y);
  for (const { id, x, y } of tiles) {
    if (revealed || id !== "lowJ") tile(x, y, level.node(id).path === "upper");
  }
  if (revealed) junctionGuide();
  person(player.pose(walkTime(now), undefined, viewPoint));
  ctx.restore();
  const label = `Position: ${player.node}`;
  if (status.textContent !== label) status.textContent = label;
  requestAnimationFrame(frame);
}

const walk = direction => {
  if (!revealed) player.walk(direction, walkTime(performance.now()));
};
back.addEventListener("click", () => walk(-1));
forward.addEventListener("click", () => walk(1));
reveal.addEventListener("click", () => {
  const now = performance.now();
  if (revealed) pausedTotal += now - pausedAt;
  else pausedAt = now;
  revealed = !revealed;
  reveal.setAttribute("aria-pressed", String(revealed));
  construction.hidden = !revealed;
  back.disabled = forward.disabled = revealed;
});
window.addEventListener("keydown", event => {
  if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  if (!event.repeat) walk(event.key === "ArrowLeft" ? -1 : 1);
});
requestAnimationFrame(frame);
