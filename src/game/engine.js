// The rules of the game, without React and without drawing. All positions are in page pixels
// (like pageX and pageY), so the page can scroll while the robot stands still on a heading.

const GRAVITY = 1500;
const RUN = 270;
const JUMP = -540;
const FLY = 2700; // the jetpack's push, stronger than gravity
const FLY_SPEED = -310;
const TANK = 1.3; // seconds of flying
const CEILING = 130; // below the menu
const HEARTS = 3;
const STEP = 1 / 120;

const ROBOT = { w: 26, h: 36 };
const BUG = { w: 26, h: 16, speed: 42 };
const SURFACES = "h1, h2, h3, h4, p, img, article, button, a, .glow-border";

/** Every piece of the page the robot can stand on. */
const findSurfaces = () =>
  [...document.querySelectorAll("main :is(" + SURFACES + ")")]
    .map((el) => ({ el, section: el.closest("section")?.id }))
    .filter(({ el, section }) => section && el.offsetWidth >= 48 && el.offsetHeight >= 12);

const measure = (surface) => {
  const r = surface.el.getBoundingClientRect();
  surface.left = r.left + window.scrollX;
  surface.right = r.right + window.scrollX;
  surface.top = r.top + window.scrollY;
  return surface;
};

export class Game {
  /**
   * @param skills where to put each skill: [{ name, section, at }], "at" from 0 (top) to 1 (bottom)
   * @param onChange called when hearts, skills, bugs or the state change
   */
  constructor(skills, onChange) {
    this.skillPlaces = skills;
    this.onChange = onChange;
    this.keys = { left: false, right: false, up: false, down: false };
    this.restart();
  }

  restart() {
    this.rescan();
    // Start on the introduction, low enough to leave room for a jump.
    const start = this.surfaces.find((s) => s.section === "home" && s.top > 300 && s.right - s.left > 200);
    this.robot = {
      x: start ? start.left + 40 : 80, y: (start ? start.top : 300) - 90, vx: 0, vy: 0,
      face: 1, fuel: TANK, ground: null, safe: 0, flying: false, landed: 0,
    };
    this.sparks = [];
    this.state = "playing";
    this.hearts = HEARTS;
    this.time = 0;
    this.moved = false;
    this.used = new Set();
    this.skills = this.skillPlaces.map((s) => ({ ...s, taken: false, surface: this.pick(s.section, s.at, 90) }));
    // One bug in each section, and more in the long ones.
    const spots = [["about", 0.7], ["skills", 0.1], ["skills", 0.75], ["experience", 0.3], ["experience", 0.85],
      ["portfolio", 0.12], ["portfolio", 0.45], ["portfolio", 0.8], ["contact", 0.1]];
    this.bugs = spots
      .map(([section, at], i) => ({ surface: this.pick(section, at, 200), walk: 40 + i * 13, dir: 1, fixed: false }))
      .filter((bug) => bug.surface);
    this.changed();
  }

  /** The page can change: a filter in the skills section, a picture that finished loading. */
  rescan() {
    this.surfaces = findSurfaces().map(measure);
    this.width = document.documentElement.clientWidth;
    this.bottom = document.documentElement.scrollHeight - 8;
    this.sinceScan = 0;
  }

  /** A free surface in a section, at least minWidth wide. */
  pick(section, at, minWidth) {
    const free = this.surfaces
      .filter((s) => s.section === section && s.right - s.left >= minWidth && !this.used.has(s.el))
      .sort((a, b) => a.top - b.top);
    const surface = free[Math.round(at * (free.length - 1))];
    if (surface) this.used.add(surface.el);
    return surface;
  }

  changed() {
    this.onChange({
      state: this.state, hearts: this.hearts, time: this.time, moved: this.moved,
      skills: this.skills.filter((s) => s.taken).map((s) => s.name),
      fixed: this.bugs.filter((b) => b.fixed).length, bugs: this.bugs.length,
    });
  }

  skillPosition(skill) {
    const { left, right, top } = skill.surface;
    return { x: (left + right) / 2, y: top - 42 };
  }

  bugPosition(bug) {
    return { x: bug.surface.left + bug.walk, y: bug.surface.top };
  }

  update(seconds) {
    this.sinceScan += seconds;
    if (this.sinceScan > 1) {
      this.rescan();
      for (const thing of [...this.skills, ...this.bugs]) {
        if (thing.surface && thing.surface.el.isConnected) measure(thing.surface);
        else if (!thing.taken && !thing.fixed) thing.surface = this.pick(thing.section ?? "skills", 0.5, 90) ?? thing.surface;
      }
      if (this.robot.ground) this.robot.ground = this.surfaces.find((s) => s.el === this.robot.ground.el) ?? null;
    }
    // Sections slide in while you scroll, so what is near is measured again every time.
    const near = window.innerHeight * 0.8;
    this.near = this.surfaces.filter((s) => Math.abs(s.top - this.robot.y) < near).map(measure);
    for (const thing of [...this.skills, ...this.bugs]) if (thing.surface) measure(thing.surface);

    this.left = (this.left ?? 0) + seconds;
    while (this.left >= STEP) {
      this.step(STEP);
      this.left -= STEP;
    }
  }

  step(dt) {
    for (const s of this.sparks) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
    }
    this.sparks = this.sparks.filter((s) => s.life > 0);
    if (this.state !== "playing") return;
    if (this.moved) this.time += dt;
    this.moveRobot(dt);
    this.moveBugs(dt);
    this.takeSkills();
  }

  moveRobot(dt) {
    const { robot, keys } = this;
    const want = (keys.right - keys.left) * RUN;
    robot.vx += Math.max(-2600 * dt, Math.min(2600 * dt, want - robot.vx));
    if (want) robot.face = Math.sign(want);
    if (!this.moved && (want || keys.up)) {
      this.moved = true;
      this.changed();
    }

    // Jump first. Holding the key longer turns on the jetpack.
    robot.flying = false;
    if (keys.up && robot.ground && !this.jumpHeld) {
      robot.vy = JUMP;
      robot.ground = null;
      this.burst(robot.x, robot.y, 6, "dust");
    } else if (keys.up && !robot.ground && robot.fuel > 0 && robot.vy > FLY_SPEED) {
      robot.flying = true;
      robot.fuel -= dt;
      robot.vy = Math.max(FLY_SPEED, robot.vy - FLY * dt);
      if (Math.random() < 0.35) this.spark(robot.x - robot.face * 11, robot.y - 8, "flame");
    }
    this.jumpHeld = keys.up;
    if (robot.ground) {
      robot.fuel = Math.min(TANK, robot.fuel + dt * 4);
      robot.y = robot.ground.top; // the surface itself may move
      if (keys.down || robot.x < robot.ground.left - 8 || robot.x > robot.ground.right + 8) {
        robot.y += keys.down ? 6 : 0;
        robot.ground = null;
      }
    }
    if (!robot.ground) robot.vy = Math.min(900, robot.vy + GRAVITY * dt);

    const before = robot.y;
    robot.x = Math.max(ROBOT.w / 2, Math.min(this.width - ROBOT.w / 2, robot.x + robot.vx * dt));
    if (!robot.ground) robot.y = Math.max(CEILING, robot.y + robot.vy * dt);
    robot.safe = Math.max(0, robot.safe - dt);
    robot.landed = Math.max(0, robot.landed - dt);

    // Land only when falling onto a surface from above, so nothing blocks the way up.
    if (!robot.ground && robot.vy >= 0) {
      const surface = this.near.find(
        (s) => before <= s.top + 3 && robot.y >= s.top && robot.x > s.left - 8 && robot.x < s.right + 8,
      );
      const floor = robot.y >= this.bottom && { top: this.bottom, left: -1e4, right: 1e4, el: document.body };
      if (surface || floor) {
        robot.ground = surface || floor;
        robot.y = robot.ground.top;
        if (robot.vy > 350) robot.landed = 0.15;
        robot.vy = 0;
      }
    }
  }

  moveBugs(dt) {
    const { robot } = this;
    for (const bug of this.bugs) {
      if (bug.fixed) continue;
      const width = bug.surface.right - bug.surface.left;
      bug.walk += bug.dir * BUG.speed * dt;
      if (bug.walk < BUG.w / 2 || bug.walk > width - BUG.w / 2) {
        bug.dir = bug.walk < BUG.w / 2 ? 1 : -1;
        bug.walk = Math.max(BUG.w / 2, Math.min(width - BUG.w / 2, bug.walk));
      }
      const at = this.bugPosition(bug);
      const touching = Math.abs(robot.x - at.x) < (ROBOT.w + BUG.w) / 2 - 4 && robot.y > at.y - BUG.h && robot.y - ROBOT.h < at.y;
      if (!touching) continue;
      if (robot.vy > 60 && robot.y < at.y - 1) {
        bug.fixed = true;
        robot.vy = -430;
        this.burst(at.x, at.y - 8, 12, "good");
        this.changed();
      } else if (!robot.safe) {
        this.hearts -= 1;
        robot.safe = 1.6;
        robot.vx = robot.x < at.x ? -340 : 340;
        robot.vy = -330;
        robot.ground = null;
        this.burst(robot.x, robot.y - 16, 12, "bad");
        if (this.hearts === 0) this.state = "lost";
        this.changed();
      }
    }
  }

  takeSkills() {
    const { robot } = this;
    for (const skill of this.skills) {
      if (skill.taken || !skill.surface) continue;
      const at = this.skillPosition(skill);
      if (Math.abs(robot.x - at.x) > 34 || Math.abs(robot.y - ROBOT.h / 2 - at.y) > 40) continue;
      skill.taken = true;
      this.burst(at.x, at.y, 16, "good");
      if (this.skills.every((s) => s.taken)) {
        this.state = "won";
        for (let i = 0; i < 6; i++) this.burst(robot.x + (i - 2.5) * 60, robot.y - 120, 12, i % 2 ? "good" : "flame");
      }
      this.changed();
    }
  }

  nextSkill() {
    const { robot } = this;
    return this.skills
      .filter((s) => !s.taken && s.surface)
      .map((s) => this.skillPosition(s))
      .sort((a, b) => Math.abs(a.y - robot.y) - Math.abs(b.y - robot.y))[0];
  }

  spark(x, y, kind) {
    this.sparks.push({ x, y, kind, vx: (Math.random() - 0.5) * 60, vy: 90 + Math.random() * 120, life: 0.35 });
  }

  burst(x, y, count, kind) {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const speed = kind === "dust" ? 50 : 90 + Math.random() * 130;
      this.sparks.push({ x, y, kind, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 0.35 + Math.random() * 0.35 });
    }
  }
}
