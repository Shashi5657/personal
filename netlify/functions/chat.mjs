import Anthropic from "@anthropic-ai/sdk";
import { getStore } from "@netlify/blobs";
import { SYSTEM_PROMPT } from "../lib/profile.mjs";

const MODEL = "claude-haiku-5-5";
const MAX_MESSAGE_CHARS = 500;
const MAX_REPLY_CHARS = 4000;
const MAX_HISTORY = 8;

// AI usage is paid from the same Netlify credits that keep the site online,
// so this site-wide cap stops the chatbot from taking the portfolio down.
const DAILY_LIMIT = Number(process.env.CHAT_DAILY_LIMIT) || 40;

const json = (body, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Returns clean messages, or null when the request isn't a valid chat. */
const parseMessages = (body) => {
  if (!Array.isArray(body?.messages) || body.messages.length === 0) return null;

  const messages = [];
  for (const m of body.messages.slice(-MAX_HISTORY)) {
    if (m?.role !== "user" && m?.role !== "assistant") return null;
    if (typeof m.content !== "string" || !m.content.trim()) return null;
    const limit = m.role === "user" ? MAX_MESSAGE_CHARS : MAX_REPLY_CHARS;
    if (m.content.length > limit) return null;
    messages.push({ role: m.role, content: m.content.trim() });
  }

  while (messages[0]?.role === "assistant") messages.shift();
  return messages.at(-1)?.role === "user" ? messages : null;
};

/** Claims one of today's numbered slots. Each slot can only be created once,
 *  so visitors chatting at the same time can't push past the limit. */
const reserveDailySlot = async () => {
  const store = getStore({ name: "chatbot", consistency: "strong" });
  const prefix = `usage/${new Date().toISOString().slice(0, 10)}/`;
  const { blobs } = await store.list({ prefix });

  for (let slot = blobs.length; slot < DAILY_LIMIT; slot++) {
    const { modified } = await store.set(`${prefix}${slot}`, "1", { onlyIfNew: true });
    if (modified) return true;
  }
  return false;
};

export default async (req) => {
  let messages;
  try {
    messages = parseMessages(await req.json());
  } catch {
    messages = null;
  }
  if (!messages) return json({ error: "invalid_request" }, 400);

  try {
    if (!(await reserveDailySlot())) return json({ error: "daily_limit" }, 429);

    // Netlify's AI Gateway supplies the API key and base URL
    const client = new Anthropic({ timeout: 20_000, maxRetries: 1 });
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 1000,
      output_config: { effort: "low" },
      system: SYSTEM_PROMPT,
      messages,
    });

    const reply = response.content
      .filter((block) => block.type === "text")
      .map((block) => block.text)
      .join("")
      .trim();
    if (response.stop_reason === "refusal" || !reply) {
      return json({
        reply: "Sorry, I can't help with that. Ask me about Shashidhar's skills, experience or AI work!",
      });
    }
    return json({ reply });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      console.error("Chat: AI rate limit reached");
      return json({ error: "busy" }, 429);
    }
    if (error instanceof Anthropic.APIError) {
      console.error(`Chat: AI request failed (${error.status}):`, error.message);
    } else {
      console.error("Chat: unexpected error:", error);
    }
    return json({ error: "unavailable" }, 502);
  }
};

export const config = {
  path: "/api/chat",
  method: "POST",
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
