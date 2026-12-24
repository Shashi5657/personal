// Draws one picture of the game on a canvas that lies over the page.

const box = (ctx, x, y, w, h, r, color) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
};

export const readColors = () => {
  const css = getComputedStyle(document.documentElement);
  const get = (name) => css.getPropertyValue(name).trim();
  const dark = document.documentElement.dataset.theme !== "light";
  return {
    accent: get("--accent"), rgb: get("--accent-rgb"), violet: get("--accent-3"),
    shell: dark ? "#eef2f9" : "#ffffff", line: dark ? "#05060a" : "#16203a", joint: dark ? "#94a0b8" : "#5b6882",
    bad: "#f43f5e", good: dark ? "#34d399" : "#059669",
  };
};

function drawRobot(ctx, robot, time, c) {
  const running = robot.ground && Math.abs(robot.vx) > 20;
  const swing = running ? Math.sin(time * 18) * 5 : 0;
  const bob = running ? Math.abs(Math.sin(time * 18)) * 1.5 : Math.sin(time * 3) * 0.6;
  ctx.save();
  ctx.translate(robot.x, robot.y);
  ctx.scale(robot.face, 1);
  if (robot.landed) ctx.scale(1.12, 0.88);
  if (!robot.ground) ctx.rotate(Math.max(-0.2, Math.min(0.2, (robot.vx / 270) * robot.face * 0.16)));
  if (robot.safe && Math.floor(robot.safe * 12) % 2) ctx.globalAlpha = 0.35;

  if (robot.flying) { // the flame
    const long = 12 + Math.random() * 9;
    const flame = ctx.createLinearGradient(0, -10, 0, long - 6);
    flame.addColorStop(0, c.accent);
    flame.addColorStop(1, "transparent");
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(-15, -9);
    ctx.lineTo(-7, -9);
    ctx.lineTo(-11, long - 6);
    ctx.fill();
  }
  // A dark outline keeps the robot visible on any part of the page.
  ctx.strokeStyle = c.line;
  ctx.lineWidth = 1.5;
  const part = (x, y, w, h, r, color) => {
    box(ctx, x, y, w, h, r, color);
    ctx.stroke();
  };
  part(-16, -21 - bob, 9, 13, 3, c.violet); // the jetpack
  part(-7 + swing, -7, 6, 7, 2, c.joint); // the feet
  part(2 - swing, -7, 6, 7, 2, c.joint);
  part(-9, -19 - bob, 19, 14, 5, c.shell); // the body
  box(ctx, -3, -14 - bob, 8, 3, 1.5, c.accent);
  ctx.beginPath(); // the antenna
  ctx.moveTo(0, -36 - bob);
  ctx.lineTo(0, -41 - bob);
  ctx.stroke();
  ctx.fillStyle = c.accent;
  ctx.beginPath();
  ctx.arc(0, -42 - bob, 2.6, 0, 7);
  ctx.fill();
  part(-12, -37 - bob, 26, 19, 7, c.shell); // the head
  box(ctx, -5, -33 - bob, 17, 11, 4.5, "#0b1220"); // the visor
  const blink = time % 3.4 < 0.12 ? 1 : 4.5;
  box(ctx, 0, -27.5 - bob - blink / 2, 3, blink, 1.5, c.accent);
  box(ctx, 6, -27.5 - bob - blink / 2, 3, blink, 1.5, c.accent);
  ctx.restore();
}

function drawBug(ctx, at, bug, time, c) {
  ctx.save();
  ctx.translate(at.x, at.y);
  ctx.scale(bug.dir, 1);
  ctx.strokeStyle = c.bad;
  ctx.lineWidth = 1.8;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (const [i, x] of [-7, -1, 5].entries()) {
    ctx.moveTo(x, -5);
    ctx.lineTo(x + Math.sin(time * 14 + i * 2) * 3, 0);
  }
  ctx.moveTo(9, -11);
  ctx.quadraticCurveTo(12, -17, 15, -16);
  ctx.stroke();
  ctx.fillStyle = c.bad;
  ctx.beginPath();
  ctx.ellipse(-1, -8, 11, 7, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = "#3b0713";
  ctx.beginPath();
  ctx.arc(9, -9, 4.5, 0, 7);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-3, -11, 1.8, 0, 7);
  ctx.arc(-6, -6, 1.8, 0, 7);
  ctx.arc(2, -6, 1.8, 0, 7);
  ctx.fill();
  ctx.restore();
}

export function draw(ctx, game, time, c) {
  const { robot } = game;
  const top = window.scrollY;
  const height = window.innerHeight;
  ctx.clearRect(0, 0, game.width, height);
  ctx.save();
  ctx.translate(0, -top);

  // Show what the robot can stand on, only close to it.
  ctx.lineWidth = 2;
  for (const s of game.near ?? []) {
    const far = Math.hypot(Math.max(s.left - robot.x, 0, robot.x - s.right), s.top - robot.y);
    if (far > 280) continue;
    ctx.strokeStyle = `rgba(${c.rgb}, ${0.75 * (1 - far / 280)})`;
    ctx.beginPath();
    ctx.moveTo(s.left, s.top);
    ctx.lineTo(s.right, s.top);
    ctx.stroke();
  }

  for (const bug of game.bugs) if (!bug.fixed) drawBug(ctx, game.bugPosition(bug), bug, time, c);
  drawRobot(ctx, robot, time, c);
  if (robot.fuel < 1.28) { // the tank, only while it isn't full
    box(ctx, robot.x - 15, robot.y - 56, 30, 4, 2, "rgba(120, 130, 150, 0.45)");
    box(ctx, robot.x - 15, robot.y - 56, Math.max(0, 30 * (robot.fuel / 1.3)), 4, 2, robot.fuel < 0.35 ? c.bad : c.accent);
  }
  const colors = { good: c.good, bad: c.bad, flame: c.accent, dust: "rgba(140, 150, 170, 0.8)" };
  for (const s of game.sparks) {
    ctx.globalAlpha = Math.min(1, s.life * 3);
    ctx.fillStyle = colors[s.kind];
    ctx.fillRect(s.x - 2, s.y - 2, 4, 4);
  }
  ctx.globalAlpha = 1;

  // An arrow to the next skill while it is out of view.
  const next = game.state === "playing" && game.nextSkill();
  if (next && (next.y < top + 90 || next.y > top + height - 20)) {
    ctx.translate(robot.x, robot.y - 18);
    ctx.rotate(Math.atan2(next.y - robot.y, next.x - robot.x));
    ctx.translate(48 + Math.sin(time * 6) * 4, 0);
    ctx.fillStyle = c.accent;
    ctx.beginPath();
    ctx.moveTo(11, 0);
    ctx.lineTo(-5, -8);
    ctx.lineTo(-1, 0);
    ctx.lineTo(-5, 8);
    ctx.fill();
  }
  ctx.restore();
}
