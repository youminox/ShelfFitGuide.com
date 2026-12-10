"use client";

import { useState, useEffect, useRef, type FormEvent } from "react";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  suggestedOptions?: string[];
}

const STORAGE_VISITOR = "shfg_chat_visitor_v1";
const STORAGE_SESSION = "shfg_chat_session_v1";
const STORAGE_MESSAGES = "shfg_chat_messages_v1";

const DEFAULT_PROMPTS = [
  "What fits a 5.5-inch pantry gap with a 0.75-inch baseboard?",
  "How many slim carts fit side by side in a 13-inch laundry alcove?",
  "Best adjustable shelf for a 15-inch reach-in closet return",
];

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isEnabled, setIsEnabled] = useState(true);
  const [visitorId, setVisitorId] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [welcome, setWelcome] = useState(
    "Hi! Share your available gap width, height, and depth (plus obstacles like baseboards, hinges, or hoses), and I'll calculate max outer shelf sizes and side-by-side capacity."
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      let vid = localStorage.getItem(STORAGE_VISITOR);
      if (!vid) {
        vid =
          "shfg-" +
          Math.random().toString(36).slice(2, 10) +
          "-" +
          Date.now().toString(36);
        localStorage.setItem(STORAGE_VISITOR, vid);
      }
      setVisitorId(vid);

      const savedSession = localStorage.getItem(STORAGE_SESSION);
      if (savedSession) setSessionId(savedSession);

      const savedMsgs = localStorage.getItem(STORAGE_MESSAGES);
      if (savedMsgs) {
        const parsed = JSON.parse(savedMsgs);
        if (Array.isArray(parsed)) setMessages(parsed);
      }
    } catch {
      // ignore storage access issues
    }

    fetch(CHAT_ENDPOINT, { method: "GET" })
      .then((r) => r.json())
      .then((data) => {
        if (data?.config) {
          if (typeof data.config.is_enabled === "boolean") {
            setIsEnabled(data.config.is_enabled);
          }
          if (data.config.welcome_message) {
            setWelcome(data.config.welcome_message);
          }
        }
      })
      .catch(() => {});

    const onOpen = (e: Event) => {
      setIsOpen(true);
      const custom = e as CustomEvent<{ prompt?: string }>;
      if (custom.detail?.prompt) {
        setInput(custom.detail.prompt);
      }
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpen);
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: clean,
    };
    const nextMsgs = [...messages, userMsg];
    setMessages(nextMsgs);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          visitor_id: visitorId || "anon",
          session_id: sessionId,
          page_url: window.location.href,
          message: clean,
        }),
      });
      const data = await res.json();
      if (data?.session_id) {
        setSessionId(data.session_id);
        try {
          localStorage.setItem(STORAGE_SESSION, data.session_id);
        } catch {}
      }
      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content:
          data?.reply ||
          "Please try again or use our Narrow Gap Fit Calculator at the top of the page.",
        suggestedOptions: Array.isArray(data?.suggested_options)
          ? data.suggested_options
          : undefined,
      };
      const updated = [...nextMsgs, assistantMsg];
      setMessages(updated);
      try {
        localStorage.setItem(STORAGE_MESSAGES, JSON.stringify(updated.slice(-20)));
      } catch {}
    } catch {
      setMessages([
        ...nextMsgs,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content:
            "Connection hiccup — please resend your gap dimensions or try the calculator above.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    sendMessage(input);
  }

  if (!isEnabled) return null;

  return (
    <div className="fixed right-4 bottom-4 z-50">
      {!isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 rounded-full bg-[#0f2744] px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-[#193b66]"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-[#22c55e]" />
          <span>Shelf Fit AI Advisor</span>
        </button>
      ) : (
        <div className="flex h-[480px] w-[350px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-[#d6d3cb] bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-[#0f2744] px-4 py-3 text-white">
            <div>
              <div className="text-sm font-bold">ShelfFitGuide AI Advisor</div>
              <div className="text-[11px] text-[#cbd5e1]">
                Narrow gap clearance &amp; shelf sizing help
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              className="rounded-md px-2 py-1 text-xs text-white/80 hover:bg-white/10 hover:text-white"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-[#faf9f6] p-3.5 text-xs">
            <div className="rounded-xl border border-[#e5e2db] bg-white p-3 leading-relaxed text-[#1f2937]">
              {welcome}
            </div>

            {messages.length === 0 ? (
              <div className="space-y-1.5">
                {DEFAULT_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="block w-full rounded-lg border border-[#d6d3cb] bg-white px-3 py-2 text-left text-[11px] font-medium text-[#0f2744] transition hover:border-[#c26a19] hover:bg-[#fdf3e7]"
                  >
                    {q}
                  </button>
                ))}
              </div>
            ) : null}

            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[88%] whitespace-pre-wrap rounded-xl px-3 py-2 leading-relaxed ${
                    m.role === "user"
                      ? "bg-[#0f2744] text-white"
                      : "border border-[#e5e2db] bg-white text-[#1f2937]"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}

            {loading ? (
              <div className="text-[11px] italic text-[#6b7280]">
                Calculating net clearances...
              </div>
            ) : null}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#e5e2db] bg-white p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. 6.2 in wide × 24 in deep pantry gap..."
              className="flex-1 rounded-lg border border-[#d6d3cb] px-3 py-2 text-xs text-[#14181f] focus:border-[#0f2744] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-lg bg-[#c26a19] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#a65712] disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
