import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiArrowUpRight, FiGithub } from "react-icons/fi";
import answerLight from "../images/projects/policypadho-answer-light.webp";
import answerDark from "../images/projects/policypadho-answer-dark.webp";
import policiesLight from "../images/projects/policypadho-policies-light.webp";
import policiesDark from "../images/projects/policypadho-policies-dark.webp";
import homeLight from "../images/projects/policypadho-home-light.webp";
import homeDark from "../images/projects/policypadho-home-dark.webp";
import billResult from "../images/projects/billmilan-result.webp";
import billCheck from "../images/projects/billmilan-check.webp";
import billHome from "../images/projects/billmilan-home.webp";
import kaamToday from "../images/projects/kaamdiary-today.webp";
import kaamQuestions from "../images/projects/kaamdiary-questions.webp";
import kaamNotes from "../images/projects/kaamdiary-notes.webp";
import ticTacToe from "../images/projects/games-tic-tac-toe.webp";
import mindGame from "../images/projects/games-mind.webp";
import memoryGame from "../images/projects/games-memory.webp";
import SectionHeading from "./ui/SectionHeading";
import Reveal from "./ui/Reveal";
import { EASE } from "../lib/motion";

const policyPadho = {
  name: "PolicyPadho",
  intro:
    "Ask an insurance policy a question in plain words. Get the answer, the page, and the exact sentence that proves it.",
  detail:
    "It reads 15 real health and term policies from Indian insurers, or one you upload privately. In 72 of 72 test questions, the search found the right clause.",
  live: "https://policypadho.vercel.app",
  code: "https://github.com/Shashi5657/policypadho#readme",
  tech: ["Next.js", "TypeScript", "Python", "FastAPI", "PostgreSQL + pgvector", "RAG", "Docker"],
  // Each view has a light and a dark picture, so it matches the theme of this site.
  views: [
    {
      name: "The answer",
      light: answerLight,
      dark: answerDark,
      alt: "PolicyPadho answers whether knee surgery is covered, next to the policy page with the exact sentence highlighted",
    },
    {
      name: "The policies",
      light: policiesLight,
      dark: policiesDark,
      alt: "The PolicyPadho library of health and term insurance policies",
    },
    {
      name: "The home page",
      light: homeLight,
      dark: homeDark,
      alt: "The PolicyPadho home page: ask your policy, read the clause",
    },
  ],
  steps: [
    {
      title: "Find",
      text: "Several searches run together: by meaning, by rare words, and one that looks for waiting periods and exclusions.",
    },
    {
      title: "Answer",
      text: "The AI answers only from those clauses and must copy the exact words behind every point.",
    },
    {
      title: "Check",
      text: "Code looks for each quote in the policy itself. If it isn't there, the point is removed.",
    },
  ],
};

const billMilan = {
  name: "BillMilan",
  intro:
    "Small shops in India can lose tax credit when a supplier doesn't report a bill. BillMilan reads photos of the bills and shows what is missing or wrong.",
  detail:
    "In a test with 13 invented bills, the AI misread two tax numbers. The checks caught both, and no wrong bill got through.",
  live: "https://billmilan.vercel.app",
  code: "https://github.com/Shashi5657/billmilan#readme",
  tech: ["Next.js", "TypeScript", "Python", "FastAPI", "PostgreSQL", "Vision AI", "GitHub Actions"],
  // BillMilan has one look, so there is one picture for both themes.
  views: [
    {
      name: "The result",
      light: billResult,
      alt: "BillMilan shows ₹26,421 of tax credit at risk and asks whether two similar bills are the same",
    },
    {
      name: "The check",
      light: billCheck,
      alt: "A bill photo next to the values the AI read, with a wrong GST number marked in red",
    },
    {
      name: "The home page",
      light: billHome,
      alt: "The BillMilan home page: did your supplier report your bill?",
    },
  ],
  steps: [
    {
      title: "Read",
      text: "The AI only copies what is printed on the photo. Photos wait in a queue that survives a server crash.",
    },
    {
      title: "Check",
      text: "Code checks the tax number, the date and the sums. If something is off, a person decides.",
    },
    {
      title: "Compare",
      text: "Clear rules, not AI, compare the bills with the government's list and give a reason for every result.",
    },
  ],
};

const kaamDiary = {
  name: "KaamDiary",
  intro:
    "Every new client project gave me notes, questions for the client, work for the day and small fixes for later. They ended up in different apps, so I built one place for all of them, project by project.",
  detail:
    "You can try it without an account. Each visitor gets a private demo with sample projects, and it ends after a day.",
  live: "https://kaamdiary.vercel.app",
  code: "https://github.com/Shashi5657/KaamDiary#readme",
  tech: ["Next.js", "TypeScript", "PostgreSQL", "Drizzle ORM", "Better Auth", "Tailwind CSS", "Playwright"],
  // KaamDiary has one look, so there is one picture for both themes.
  views: [
    {
      name: "Today",
      light: kaamToday,
      alt: "The KaamDiary Today page, with late and due to-dos from three projects",
    },
    {
      name: "The questions",
      light: kaamQuestions,
      alt: "Open questions in a bakery project, with filters for the client, the designer and a senior developer",
    },
    {
      name: "The notes",
      light: kaamNotes,
      alt: "Meeting notes, brand details and an order table saved in a project",
    },
  ],
  steps: [
    {
      title: "Note",
      text: "Save what was agreed in a meeting as simple text or markdown, by typing or by speaking.",
    },
    {
      title: "Ask",
      text: "Keep each open question with the person who can answer it. Before a call, show only theirs.",
    },
    {
      title: "Do",
      text: "Low priority fixes wait in a long term list. Today shows what is late or due in every project.",
    },
  ],
};

const gameHub = {
  live: "https://tict-tact-toet.netlify.app",
  code: "https://github.com/Shashi5657/tic-tac-toe#readme",
  tech: ["React", "React Router", "Framer Motion", "GSAP", "Vite"],
  games: [
    {
      name: "Tic-Tac-Toe",
      image: ticTacToe,
      text: "The board, the turn and the winner all come from one list of moves.",
    },
    {
      name: "Mind Game",
      image: mindGame,
      text: "Binary search finds your number from 1 to 100 in 7 guesses or fewer.",
    },
    {
      name: "Memory Game",
      image: memoryGame,
      text: "Match pairs against a clock and a move limit, with five card themes.",
    },
  ],
};

const Links = ({ name, live, code }) => (
  <div className="flex flex-wrap gap-3">
    <a
      href={live}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Open ${name}`}
      className="inline-flex items-center gap-2 rounded-full bg-[var(--text)] px-5 py-2.5 text-sm font-semibold text-[var(--bg)] transition-transform hover:-translate-y-0.5"
    >
      Open it live <FiArrowUpRight aria-hidden />
    </a>
    <a
      href={code}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${name} code and README on GitHub`}
      className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] px-5 py-2.5 text-sm font-semibold text-[var(--text)] transition-colors hover:text-[var(--accent)]"
    >
      <FiGithub aria-hidden /> Code and README
    </a>
  </div>
);

const Tech = ({ items }) => (
  <ul aria-label="Built with" className="flex flex-wrap gap-2">
    {items.map((item) => (
      <li
        key={item}
        className="rounded-md bg-[var(--surface-hover)] px-2.5 py-1 text-xs text-[var(--text-muted)]"
      >
        {item}
      </li>
    ))}
  </ul>
);

const Screens = ({ name, views, live }) => {
  const [current, setCurrent] = useState(0);
  const view = views[current];

  return (
    <div>
      <a
        href={live}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open ${name}`}
        className="relative block aspect-[8/5] overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-2)] shadow-2xl"
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={view.name}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="absolute inset-0"
          >
            <img src={view.light} alt={view.alt} loading="lazy" className={`h-full w-full object-cover ${view.dark ? "dark:hidden" : ""}`} />
            {view.dark && (
              <img src={view.dark} alt={view.alt} loading="lazy" className="hidden h-full w-full object-cover dark:block" />
            )}
          </motion.div>
        </AnimatePresence>
      </a>

      <div role="group" aria-label={`${name} pictures`} className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
        {views.map((v, i) => (
          <button
            key={v.name}
            type="button"
            aria-pressed={i === current}
            onClick={() => setCurrent(i)}
            className={`py-2 text-sm font-medium transition-colors ${
              i === current
                ? "text-[var(--text)] shadow-[inset_0_-2px_0_var(--accent)]"
                : "text-[var(--text-muted)] hover:text-[var(--text)]"
            }`}
          >
            {v.name}
          </button>
        ))}
      </div>
    </div>
  );
};

const Project = ({ name, intro, detail, live, code, tech, views, steps, flip }) => (
  <Reveal as="article" className="mt-16 md:mt-28 md:first-of-type:mt-20">
    <div
      className={`grid items-center gap-10 lg:gap-14 ${
        flip ? "lg:grid-cols-[1fr_1.45fr]" : "lg:grid-cols-[1.45fr_1fr]"
      }`}
    >
      <div className={flip ? "lg:order-last" : ""}>
        <Screens name={name} views={views} live={live} />
      </div>

      <div>
        <h3 className="font-display text-3xl font-bold text-[var(--text)] md:text-4xl">{name}</h3>
        <p className="mt-4 text-lg leading-relaxed text-[var(--text)]">{intro}</p>
        <p className="mt-3 leading-relaxed text-[var(--text-muted)]">{detail}</p>
        <div className="mt-6">
          <Tech items={tech} />
        </div>
        <div className="mt-8">
          <Links name={name} live={live} code={code} />
        </div>
      </div>
    </div>

    <ol className="mt-12 grid gap-8 border-t border-[var(--border-strong)] pt-8 md:grid-cols-3 md:gap-10">
      {steps.map(({ title, text }, i) => (
        <li key={title}>
          <h4 className="font-display text-lg font-semibold text-[var(--text)]">
            <span className="text-[var(--accent)]">{i + 1}.</span> {title}
          </h4>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{text}</p>
        </li>
      ))}
    </ol>
  </Reveal>
);

const GameHub = () => (
  <Reveal
    as="article"
    className="mt-20 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 md:mt-28 md:p-10"
  >
    <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-xl">
        <h3 className="font-display text-3xl font-bold text-[var(--text)]">Game Hub</h3>
        <p className="mt-3 leading-relaxed text-[var(--text-muted)]">
          Three small games in one React app, with animated page changes and sound.
        </p>
        <div className="mt-5">
          <Tech items={gameHub.tech} />
        </div>
      </div>
      <Links name="Game Hub" live={gameHub.live} code={gameHub.code} />
    </div>

    <ul className="mt-10 grid gap-8 sm:grid-cols-3 sm:gap-6">
      {gameHub.games.map(({ name, image, text }) => (
        <li key={name} className="grid grid-cols-[6.5rem_1fr] items-center gap-4 sm:block">
          <img
            src={image}
            alt={`${name} being played`}
            loading="lazy"
            className="aspect-[8/9] w-full rounded-2xl border border-[var(--border)] object-cover object-top"
          />
          <div className="sm:mt-4">
            <h4 className="font-display font-semibold text-[var(--text)]">{name}</h4>
            <p className="mt-1 text-sm leading-relaxed text-[var(--text-muted)]">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  </Reveal>
);

const Portfolio = () => (
  <section id="portfolio" className="relative w-full px-6 py-24 md:px-16 md:py-32">
    <div className="mx-auto max-w-6xl">
      <SectionHeading
        eyebrow="Projects"
        title="Things I've built"
        subtitle="All four are live. Open them, or read how they work on GitHub."
      />
      <Project {...policyPadho} />
      <Project {...billMilan} flip />
      <Project {...kaamDiary} />
      <GameHub />
      <Reveal className="mt-12 text-center">
        <a
          href="https://github.com/Shashi5657?tab=repositories"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-muted)] transition-colors hover:text-[var(--accent)]"
        >
          More code on my GitHub <FiArrowUpRight aria-hidden />
        </a>
      </Reveal>
    </div>
  </section>
);

export default Portfolio;
