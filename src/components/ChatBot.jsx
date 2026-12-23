import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiSend, FiX } from "react-icons/fi";
import { HiSparkles } from "react-icons/hi2";
import { EASE } from "../lib/motion";

const WELCOME = "Hi! I'm Shashidhar's AI assistant. Ask me about his skills, experience or AI work.";
const SUGGESTIONS = ["What AI work has he done?", "What's his tech stack?", "How can I contact him?"];
const MAX_LENGTH = 500;
const MAX_HISTORY = 8;

const EMAIL = "sangepushashidhar@gmail.com";
const ERRORS = {
  daily_limit: `I've reached my message limit for today. Please email Shashidhar at ${EMAIL}.`,
  busy: "I'm getting a lot of messages right now. Please try again in a minute.",
  unavailable: `Sorry, I can't answer right now. Please try again, or email Shashidhar at ${EMAIL}.`,
};

/** Sends the conversation to netlify/functions/chat.mjs and returns the reply. */
const askAssistant = async (messages) => {
  const history = messages
    .filter((m) => !m.local)
    .slice(-MAX_HISTORY)
    .map((m) => ({ role: m.sender === "user" ? "user" : "assistant", content: m.text }));
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: history }),
  });
  const data = await res.json().catch(() => ({}));
  if (res.ok && data.reply) return data.reply;
  // Netlify's own rate limiter replies with a 429 and no JSON body
  throw new Error(data.error ?? (res.status === 429 ? "busy" : "unavailable"));
};

/**
 * Floating AI assistant. Messages marked `local` (welcome and errors) are
 * shown to the visitor but never sent to the AI.
 */
const ChatBot = ({ isOpen, setIsOpen }) => {
  const [messages, setMessages] = useState([
    { sender: "bot", text: WELCOME, local: true },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing, isOpen]);

  const send = async (rawText) => {
    const text = rawText.trim();
    if (!text || typing) return;
    const next = [...messages, { sender: "user", text }];
    setMessages(next);
    setInputValue("");
    setTyping(true);
    try {
      const reply = await askAssistant(next);
      setMessages([...next, { sender: "bot", text: reply }]);
    } catch (err) {
      const message = ERRORS[err.message] ?? ERRORS.unavailable;
      setMessages([...next, { sender: "bot", text: message, local: true }]);
    } finally {
      setTyping(false);
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    send(inputValue);
  };

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="glass-strong fixed bottom-8 right-24 z-[60] hidden rounded-full border border-[var(--border-strong)] px-4 py-2 text-sm font-medium text-[var(--text)] shadow-lg transition-colors hover:border-[var(--accent)] sm:block"
        >
          Ask my AI about me
        </button>
      )}
      <motion.button
        onClick={() => setIsOpen((o) => !o)}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        aria-label={isOpen ? "Close AI assistant" : "Open AI assistant"}
        className="fixed bottom-6 right-6 z-[60] grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-[var(--accent)] to-[var(--accent-3)] text-black shadow-[0_10px_30px_-6px_rgba(var(--accent-rgb),0.6)]"
      >
        <AnimatePresence mode="wait">
          <motion.span
            key={isOpen ? "x" : "chat"}
            initial={{ rotate: -90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: 90, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {isOpen ? <FiX size={22} /> : <HiSparkles size={22} />}
          </motion.span>
        </AnimatePresence>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="fixed bottom-24 right-6 z-[60] flex h-[26rem] w-[calc(100vw-3rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-[var(--border-strong)] glass-strong shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-[var(--border)] bg-gradient-to-r from-[var(--accent)]/10 to-[var(--accent-3)]/10 p-4">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-[var(--accent)] to-[var(--accent-3)] text-black">
                <HiSparkles size={16} />
              </span>
              <div>
                <div className="text-sm font-semibold text-[var(--text)]">AI Assistant</div>
                <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Answers can be wrong
                </div>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 text-sm ${
                      msg.sender === "user"
                        ? "rounded-br-sm bg-[var(--text)] text-[var(--bg)]"
                        : "rounded-bl-sm border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {messages.length === 1 && (
                <div className="flex flex-wrap gap-2">
                  {SUGGESTIONS.map((question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => send(question)}
                      className="rounded-full border border-[var(--border-strong)] px-3 py-1.5 text-xs text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text)]"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              )}
              {typing && (
                <div className="flex justify-start">
                  <div className="flex gap-1 rounded-2xl rounded-bl-sm border border-[var(--border)] bg-[var(--surface)] px-3.5 py-3">
                    {[0, 1, 2].map((d) => (
                      <motion.span
                        key={d}
                        className="h-1.5 w-1.5 rounded-full bg-[var(--text-muted)]"
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 0.9, repeat: Infinity, delay: d * 0.15 }}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-[var(--border)] p-3">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                maxLength={MAX_LENGTH}
                aria-label="Message"
                placeholder="Ask about Shashidhar..."
                className="w-full rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm text-[var(--text)] outline-none placeholder:text-[var(--text-faint)] focus:border-[var(--accent)]"
              />
              <button
                type="submit"
                aria-label="Send"
                disabled={typing}
                className="disabled:opacity-50 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--text)] text-[var(--bg)] transition-transform hover:scale-105"
              >
                <FiSend size={15} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ChatBot;
