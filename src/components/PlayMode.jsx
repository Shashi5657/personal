import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiArrowDown, FiArrowLeft, FiArrowRight, FiArrowUp, FiHeart, FiX } from "react-icons/fi";
import { SiAmazon, SiLangchain, SiNextdotjs, SiNodedotjs, SiPostgresql, SiPython, SiRedis, SiStripe } from "react-icons/si";
import { Game } from "../game/engine";
import { draw, readColors } from "../game/draw";
import { EASE } from "../lib/motion";

const SKILLS = [
  { name: "LangGraph", section: "home", at: 0.62, icon: <SiLangchain />, color: "#14b8a6", text: "runs the support agent in ScalexOps AI." },
  { name: "Redis", section: "about", at: 0.5, icon: <SiRedis />, color: "#ff4438", text: "keeps the APIs at Cagen fast." },
  { name: "AWS", section: "skills", at: 0.45, icon: <SiAmazon />, color: "#ff9900", text: "is where Elite is deployed." },
  { name: "Node.js", section: "experience", at: 0.2, icon: <SiNodedotjs />, color: "#3c873a", text: "is behind 50+ REST APIs at Cagen." },
  { name: "Stripe", section: "experience", at: 0.65, icon: <SiStripe />, color: "#635bff", text: "takes payments and subscriptions in Elite." },
  { name: "Next.js", section: "portfolio", at: 0.25, icon: <SiNextdotjs />, color: "var(--text)", text: "runs the PolicyPadho and BillMilan websites." },
  { name: "PostgreSQL", section: "portfolio", at: 0.6, icon: <SiPostgresql />, color: "#4169e1", text: "keeps each BillMilan shop's data separate." },
  { name: "Python", section: "contact", at: 0.5, icon: <SiPython />, color: "#4b8bbe", text: "powers the APIs of PolicyPadho and BillMilan." },
];

const KEYS = {
  ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", Space: "up",
  KeyA: "left", KeyD: "right", KeyW: "up", KeyS: "down",
};

const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

const readBest = () => {
  try {
    return Number(localStorage.getItem("play-best")) || null;
  } catch {
    return null;
  }
};

const PlayMode = ({ onStop }) => {
  const canvas = useRef(null);
  const icons = useRef({});
  const game = useRef(null);
  const [view, setView] = useState(null);
  const [best, setBest] = useState(readBest);

  useEffect(() => {
    const root = document.documentElement;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.activeElement?.blur(); // or the space key would press the Play button again
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    game.current = new Game(SKILLS, setView);
    if (import.meta.env.DEV) window.game = game.current; // for tests

    const ctx = canvas.current.getContext("2d");
    let colors = readColors();
    const resize = () => {
      const sharp = Math.min(window.devicePixelRatio || 1, 2);
      canvas.current.width = root.clientWidth * sharp;
      canvas.current.height = window.innerHeight * sharp;
      ctx.setTransform(sharp, 0, 0, sharp, 0, 0);
      game.current.rescan();
    };
    resize();
    const theme = new MutationObserver(() => (colors = readColors()));
    theme.observe(root, { attributeFilter: ["data-theme"] });

    const press = (event) => {
      if (event.target.closest?.("input, textarea, select")) return;
      if (event.code === "Escape" && event.type === "keydown") onStop();
      const key = KEYS[event.code];
      if (!key || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.code === "Space" && event.target.closest?.("a, button")) return;
      event.preventDefault(); // the arrows and the space key would scroll the page
      game.current.keys[key] = event.type === "keydown";
    };
    const release = () => Object.keys(game.current.keys).forEach((key) => (game.current.keys[key] = false));

    let frame;
    let before = performance.now();
    const loop = (now) => {
      const g = game.current;
      g.update(Math.min((now - before) / 1000, 0.05));
      before = now;
      if (calm) g.sparks = [];

      // The page follows the robot, but stays still while the robot is near the middle.
      const inView = g.robot.y - window.scrollY;
      const [high, low] = [window.innerHeight * 0.38, window.innerHeight * 0.62];
      const off = inView < high ? inView - high : inView > low ? inView - low : 0;
      if (off && g.state === "playing") window.scrollBy(0, Math.abs(off) < 2 ? off : off * 0.14);

      draw(ctx, g, now / 1000, colors);
      for (const skill of g.skills) {
        const node = icons.current[skill.name];
        if (!node || !skill.surface) continue;
        const { x, y } = g.skillPosition(skill);
        const float = calm ? 0 : Math.sin(now / 400 + x) * 4;
        node.style.transform = `translate(${x - 21}px, ${y - 21 - window.scrollY + float}px) scale(${skill.taken ? 0 : 1})`;
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    window.addEventListener("keydown", press);
    window.addEventListener("keyup", press);
    window.addEventListener("blur", release);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      theme.disconnect();
      window.removeEventListener("keydown", press);
      window.removeEventListener("keyup", press);
      window.removeEventListener("blur", release);
      window.removeEventListener("resize", resize);
      root.style.scrollBehavior = "";
    };
  }, [onStop]);

  const state = view?.state;
  useEffect(() => {
    if (state !== "won") return;
    const time = game.current.time;
    setBest((old) => {
      const next = old ? Math.min(old, time) : time;
      try {
        localStorage.setItem("play-best", String(next));
      } catch {
        /* private window */
      }
      return next;
    });
  }, [state]);

  const last = SKILLS.find((s) => s.name === view?.skills.at(-1));
  const hold = (key) => ({
    onPointerDown: (event) => {
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      game.current.keys[key] = true;
    },
    onPointerUp: () => (game.current.keys[key] = false),
    onPointerCancel: () => (game.current.keys[key] = false),
    onContextMenu: (event) => event.preventDefault(),
  });
  const pad =
    "grid h-16 w-16 touch-none select-none place-items-center rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-solid)] text-2xl text-[var(--text)] shadow-lg active:border-[var(--accent)] active:text-[var(--accent)]";

  return (
    <div className="pointer-events-none fixed inset-0 z-[55]">
      <div aria-hidden className="absolute inset-0 overflow-hidden">
        {SKILLS.map(({ name, icon, color }) => (
          <span
            key={name}
            ref={(node) => (icons.current[name] = node)}
            className="absolute left-0 top-0 grid h-[42px] w-[42px] place-items-center rounded-xl bg-[var(--surface-solid)] text-xl shadow-[0_0_0_2px_var(--accent),0_0_24px_rgba(var(--accent-rgb),0.55)]"
            style={{ color, transform: "scale(0)" }}
          >
            {icon}
          </span>
        ))}
      </div>
      <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full" />

      {/* The score */}
      <div className="pointer-events-auto absolute left-1/2 top-[84px] flex -translate-x-1/2 items-center gap-4 whitespace-nowrap rounded-full border border-[var(--border-strong)] bg-[var(--surface-solid)] py-1.5 pl-5 pr-1.5 text-sm font-semibold text-[var(--text)] shadow-lg">
        <span role="img" aria-label={`${view?.hearts ?? 3} hearts left`} className="flex gap-1">
          {[1, 2, 3].map((n) => (
            <FiHeart key={n} className={n <= (view?.hearts ?? 3) ? "fill-[#f43f5e] text-[#f43f5e]" : "text-[var(--text-faint)]"} />
          ))}
        </span>
        <span>{view?.skills.length ?? 0} of {SKILLS.length} skills</span>
        <button
          type="button"
          onClick={onStop}
          aria-label="Stop playing"
          className="grid h-8 w-8 place-items-center rounded-full bg-[var(--surface-hover)] hover:text-[var(--accent)]"
        >
          <FiX />
        </button>
      </div>

      {/* How to play, then what each skill was used for */}
      <div aria-live="polite" className="absolute inset-x-4 bottom-8 flex justify-center [@media(hover:none)]:bottom-28">
        <AnimatePresence mode="wait">
          {state === "playing" && (!view.moved || last) && (
            <motion.p
              key={last?.name ?? "help"}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: EASE }}
              className="max-w-md rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-5 py-3 text-center text-sm leading-relaxed text-[var(--text)] shadow-lg"
            >
              {last ? (
                <>
                  <strong>{last.name}</strong> {last.text}
                </>
              ) : (
                <>
                  Collect my skills and jump on the bugs. Hold jump to fly.
                  <span className="mt-1 hidden text-[var(--text-muted)] [@media(hover:hover)]:block">
                    Move with the arrow keys, drop with the down key, stop with Esc.
                  </span>
                </>
              )}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Buttons for touch screens */}
      {state === "playing" && (
        <div className="absolute inset-x-4 bottom-5 hidden justify-between [@media(hover:none)]:flex">
          <div className="pointer-events-auto flex gap-3">
            <button type="button" aria-label="Left" className={pad} {...hold("left")}><FiArrowLeft /></button>
            <button type="button" aria-label="Right" className={pad} {...hold("right")}><FiArrowRight /></button>
          </div>
          <div className="pointer-events-auto flex gap-3">
            <button type="button" aria-label="Drop" className={pad} {...hold("down")}><FiArrowDown /></button>
            <button type="button" aria-label="Jump, hold to fly" className={pad} {...hold("up")}><FiArrowUp /></button>
          </div>
        </div>
      )}

      <AnimatePresence>
        {(state === "won" || state === "lost") && (
          <motion.div
            role="dialog"
            tabIndex={-1}
            ref={(node) => node?.focus({ preventScroll: true })} // not a button: a held space key would press it
            aria-label={state === "won" ? "You collected every skill" : "The bugs won"}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="pointer-events-auto absolute inset-0 m-auto h-fit w-[min(24rem,calc(100%-2rem))] rounded-3xl border border-[var(--border-strong)] bg-[var(--surface-solid)] p-8 text-[var(--text)] shadow-2xl outline-none"
          >
            <h2 className="font-display text-2xl font-bold">
              {state === "won" ? "You collected every skill" : "The bugs won this time"}
            </h2>
            <p className="mt-3 leading-relaxed text-[var(--text-muted)]">
              {state === "won"
                ? `Time ${clock(view.time)}${best ? `, best ${clock(best)}` : ""}. You fixed ${view.fixed} of ${view.bugs} bugs.`
                : `You found ${view.skills.length} of ${SKILLS.length} skills. Land on a bug from above to fix it.`}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  window.scrollTo(0, 0);
                  game.current.restart();
                }}
                className="rounded-full bg-[var(--text)] px-5 py-2.5 text-sm font-semibold text-[var(--bg)]"
              >
                Play again
              </button>
              <a
                href="#contact"
                onClick={onStop}
                className="rounded-full border border-[var(--border-strong)] px-5 py-2.5 text-sm font-semibold hover:text-[var(--accent)]"
              >
                Write to me
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PlayMode;
