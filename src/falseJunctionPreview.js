import { LevelModel } from "./levelModel.js";
import { PlayerWalk } from "./playerWalk.js";

const level = new LevelModel();
const player = new PlayerWalk(level);
const origin = { x: 380, y: 210 };
const canvas = document.querySelector("#scene");
const status = document.querySelector("#position");
const ctx = canvas.getContext("2d");
const scale = 1.75;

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

const tiles = Object.keys(level.nodes).map(id => ({
  id, ...level.project(id), upper: level.node(id).path === "upper"
})).sort((a, b) => a.y - b.y);

function frame(now) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(origin.x, origin.y);
  ctx.scale(scale, scale);
  for (const { id, x, y, upper } of tiles) {
    if (id !== "lowJ") tile(x, y, upper);
  }
  person(player.pose(now));
  ctx.restore();
  const label = `Position: ${player.node}`;
  if (status.textContent !== label) status.textContent = label;
  requestAnimationFrame(frame);
}

const walk = direction => player.walk(direction, performance.now());
document.querySelector("#back").addEventListener("click", () => walk(-1));
document.querySelector("#forward").addEventListener("click", () => walk(1));
window.addEventListener("keydown", event => {
  if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  if (!event.repeat) walk(event.key === "ArrowLeft" ? -1 : 1);
});
requestAnimationFrame(frame);
