// The first lesson is a linear route. Direction selects the neighboring
// node to the left or right; LevelModel still decides whether it is legal.
export class PlayerWalk {
  constructor(level, duration = 240) {
    this.level = level;
    this.duration = duration;
    this.node = level.start;
    this.step = null;
  }

  advance(now) {
    if (this.step && now - this.step.start >= this.duration) {
      this.node = this.step.to;
      this.step = null;
    }
  }

  walk(direction, now) {
    this.advance(now);
    if (this.step || ![-1, 1].includes(direction)) return false;
    const from = this.level.project(this.node);
    const target = this.level.neighbors(this.node).find(next => {
      // At the apparent junction, the two endpoints have identical pixels.
      // Use the change in path height to assign a direction for that edge.
      const dx = this.level.project(next).x - from.x;
      const dz = this.level.node(next).z - this.level.node(this.node).z;
      return Math.sign(dx || dz) === direction;
    });
    if (!target) return false;
    this.step = { to: this.level.move(this.node, target), start: now };
    return true;
  }

  pose(now, origin, project = id => this.level.project(id, origin)) {
    this.advance(now);
    const from = project(this.node);
    if (!this.step) return { ...from, stride: 0 };
    const to = project(this.step.to);
    const t = Math.max(0, (now - this.step.start) / this.duration);
    return {
      x: from.x + (to.x - from.x) * t,
      y: from.y + (to.y - from.y) * t,
      stride: from.x === to.x && from.y === to.y ? 0 : Math.sin(t * Math.PI * 2) * 6
    };
  }
}
