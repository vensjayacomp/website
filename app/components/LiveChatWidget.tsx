"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import type { RealtimeChannel } from "@supabase/supabase-js";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
type ChatMessage = {
  id: string;
  session_id: string;
  sender_type: "visitor" | "admin";
  content: string;
  is_read: boolean;
  created_at: string;
};

// ---------------------------------------------------------------------------
// Supabase client (anon / browser)
// ---------------------------------------------------------------------------
const supabase = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function generateUUID(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback for older environments
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function getOrCreateVisitorId(): string {
  const key = "vjc_visitor_id";
  let id = localStorage.getItem(key);
  if (!id) {
    id = generateUUID();
    localStorage.setItem(key, id);
  }
  return id;
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function LiveChatWidget() {
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const [visitorId, setVisitorId] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [sessionError, setSessionError] = useState<string | null>(null);

  const channelRef = useRef<RealtimeChannel | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // ---------- Mount: delayed entrance + visitor ID ----------
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 1500);
    setVisitorId(getOrCreateVisitorId());
    return () => clearTimeout(t);
  }, []);

  // ---------- Auto-scroll to bottom on new messages ----------
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ---------- Focus input when chat opens ----------
  useEffect(() => {
    if (open) {
      setUnreadCount(0);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  // ---------- Subscribe to Realtime once session exists ----------
  useEffect(() => {
    if (!sessionId) return;

    const channel = supabase
      .channel(`chat:${sessionId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
          filter: `session_id=eq.${sessionId}`,
        },
        (payload) => {
          const newMsg = payload.new as ChatMessage;
          // Only handle admin messages arriving via realtime
          // (visitor messages we add optimistically)
          if (newMsg.sender_type === "admin") {
            setMessages((prev) => {
              // Avoid duplicates
              if (prev.some((m) => m.id === newMsg.id)) return prev;
              return [...prev, newMsg];
            });
            if (!open) {
              setUnreadCount((c) => c + 1);
            }
          }
        }
      )
      .subscribe();

    channelRef.current = channel;

    return () => {
      supabase.removeChannel(channel);
      channelRef.current = null;
    };
  }, [sessionId, open]);

  // ---------- Create session + send first message ----------
  const createSession = useCallback(
    async (firstMessage: string, optimisticId: string): Promise<string | null> => {
      if (!visitorId) return null;
      setSessionError(null);

      const { data: session, error: sessionErr } = await supabase
        .from("chat_sessions")
        .insert({ visitor_id: visitorId, status: "open" })
        .select("id")
        .single();

      if (sessionErr || !session) {
        setSessionError("Gagal memulai sesi chat. Coba lagi.");
        return null;
      }

      setSessionId(session.id);

      const { error: msgErr } = await supabase.from("chat_messages").insert({
        session_id: session.id,
        sender_type: "visitor",
        content: firstMessage,
      });

      if (msgErr) {
        setSessionError("Gagal mengirim pesan. Coba lagi.");
        return null;
      }

      // Fetch the real record and replace the optimistic so the clock → done_all
      const { data: real } = await supabase
        .from("chat_messages")
        .select("*")
        .eq("session_id", session.id)
        .eq("sender_type", "visitor")
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

      if (real) {
        setMessages((prev) =>
          prev.map((m) => (m.id === optimisticId ? (real as ChatMessage) : m))
        );
      }

      return session.id;
    },
    [visitorId]
  );

  // ---------- Send a message ----------
  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text || sending) return;

    setSending(true);
    const optimisticId = `opt-${Date.now()}`;
    const optimistic: ChatMessage = {
      id: optimisticId,
      session_id: sessionId ?? "",
      sender_type: "visitor",
      content: text,
      is_read: false,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);
    setInput("");

    try {
      if (!sessionId) {
        // First message → create session (passes optimisticId so it can swap)
        const newSessionId = await createSession(text, optimisticId);
        if (!newSessionId) {
          // Rollback optimistic message
          setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
          setInput(text);
        }
      } else {
        const { error } = await supabase.from("chat_messages").insert({
          session_id: sessionId,
          sender_type: "visitor",
          content: text,
        });
        if (error) {
          setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
          setInput(text);
          setSessionError("Gagal mengirim pesan. Coba lagi.");
        } else {
          // Fetch the real record and swap out the optimistic clock icon → done_all
          const { data: real } = await supabase
            .from("chat_messages")
            .select("*")
            .eq("session_id", sessionId)
            .eq("sender_type", "visitor")
            .order("created_at", { ascending: false })
            .limit(1)
            .single();

          if (real) {
            setMessages((prev) =>
              prev.map((m) => (m.id === optimisticId ? (real as ChatMessage) : m))
            );
          }
        }
      }
    } finally {
      setSending(false);
    }
  }, [input, sending, sessionId, createSession]);

  // ---------- Enter key handling ----------
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  return (
    <>
      {/* ── Floating toggle button ── */}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Tutup live chat" : "Buka live chat"}
        className={`fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 group
          bg-primary hover:bg-primary-dark text-white
          hover:shadow-[0_0_20px_rgba(28,7,131,0.45)]
          ${visible ? "translate-y-0 opacity-100" : "translate-y-16 opacity-0"}
          ${open ? "rotate-90" : "rotate-0"}
        `}
      >
        {/* Unread badge */}
        {!open && unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-secondary rounded-full text-[10px] font-bold text-white flex items-center justify-center animate-bounce">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}

        {/* Tooltip */}
        <span className="absolute right-full mr-3 bg-white text-gray-800 px-3 py-2 rounded-lg text-xs font-bold shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none">
          {open ? "Tutup Chat" : "Live Chat"}
          <span className="absolute top-1/2 -right-1 -translate-y-1/2 w-2 h-2 bg-white rotate-45" />
        </span>

        <span
          className={`material-symbols-outlined icon-filled text-2xl transition-all duration-300 ${open ? "opacity-0 scale-50 absolute" : "opacity-100 scale-100"}`}
        >
          chat_bubble
        </span>
        <span
          className={`material-symbols-outlined text-2xl transition-all duration-300 ${open ? "opacity-100 scale-100" : "opacity-0 scale-50 absolute"}`}
        >
          close
        </span>
      </button>

      {/* ── Chat window ── */}
      <div
        className={`fixed bottom-24 right-6 z-50 w-[340px] max-w-[calc(100vw-1.5rem)] rounded-2xl shadow-2xl flex flex-col overflow-hidden
          border border-surface-container-highest
          bg-surface
          transition-all duration-300 origin-bottom-right
          ${open ? "opacity-100 scale-100 pointer-events-auto" : "opacity-0 scale-90 pointer-events-none"}
        `}
        style={{ height: "480px" }}
      >
        {/* Header */}
        <div className="bg-primary px-4 py-3 flex items-center gap-3 shrink-0">
          {/* Avatar */}
          <div className="w-9 h-9 rounded-full bg-primary-fixed flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined icon-filled text-xl text-primary">
              support_agent
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white font-bold text-sm leading-tight">
              Tim Vens Jaya
            </p>
            <p className="text-primary-fixed text-xs font-medium flex items-center gap-1">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
              Online — biasanya membalas cepat
            </p>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="text-white/70 hover:text-white transition-colors ml-auto shrink-0"
            aria-label="Tutup"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Messages area */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-surface-container-low">
          {/* Welcome bubble */}
          {messages.length === 0 && (
            <div className="flex items-end gap-2">
              <div className="w-7 h-7 rounded-full bg-primary-fixed flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined icon-filled text-sm text-primary">
                  support_agent
                </span>
              </div>
              <div className="bg-white rounded-2xl rounded-bl-sm px-4 py-2.5 shadow-soft max-w-[75%]">
                <p className="text-on-surface text-sm leading-relaxed">
                  Halo! 👋 Selamat datang di{" "}
                  <strong className="text-primary">Vens Jaya Computindo</strong>
                  . Ada yang bisa kami bantu?
                </p>
                <p className="text-xs text-on-surface-variant mt-1 text-right">
                  {formatTime(new Date().toISOString())}
                </p>
              </div>
            </div>
          )}

          {/* Render messages */}
          {messages.map((msg) => {
            const isVisitor = msg.sender_type === "visitor";
            return (
              <div
                key={msg.id}
                className={`flex items-end gap-2 ${isVisitor ? "flex-row-reverse" : "flex-row"}`}
              >
                {!isVisitor && (
                  <div className="w-7 h-7 rounded-full bg-primary-fixed flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined icon-filled text-sm text-primary">
                      support_agent
                    </span>
                  </div>
                )}
                <div
                  className={`px-4 py-2.5 rounded-2xl shadow-soft max-w-[75%] ${
                    isVisitor
                      ? "bg-primary text-white rounded-br-sm"
                      : "bg-white text-on-surface rounded-bl-sm"
                  }`}
                >
                  <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                    {msg.content}
                  </p>
                  <p
                    className={`text-xs mt-1 text-right ${isVisitor ? "text-primary-fixed/70" : "text-on-surface-variant"}`}
                  >
                    {formatTime(msg.created_at)}
                    {isVisitor && (
                      <span className="ml-1 material-symbols-outlined icon-filled text-[10px] align-middle">
                        {msg.id.startsWith("opt-") ? "schedule" : "done_all"}
                      </span>
                    )}
                  </p>
                </div>
              </div>
            );
          })}

          {/* Error notice */}
          {sessionError && (
            <p className="text-center text-xs text-error bg-error-container rounded-lg px-3 py-2">
              {sessionError}
            </p>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input area */}
        <div className="px-3 py-3 border-t border-surface-container-highest bg-surface shrink-0">
          <div className="flex items-end gap-2">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              placeholder="Ketik pesan…"
              disabled={sending}
              className="flex-1 resize-none rounded-xl border border-outline-variant bg-surface-container-low px-3 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all duration-200 leading-normal max-h-24 overflow-y-auto disabled:opacity-60"
              style={{ minHeight: "40px" }}
              onInput={(e) => {
                const el = e.currentTarget;
                el.style.height = "auto";
                el.style.height = `${Math.min(el.scrollHeight, 96)}px`;
              }}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || sending}
              aria-label="Kirim pesan"
              className="w-10 h-10 rounded-xl bg-primary hover:bg-primary-dark text-white flex items-center justify-center shrink-0 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-glow active:scale-95"
            >
              {sending ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <span className="material-symbols-outlined icon-filled text-xl">
                  send
                </span>
              )}
            </button>
          </div>
          <p className="text-[10px] text-on-surface-variant/60 text-center mt-2">
            Enter untuk kirim · Shift+Enter untuk baris baru
          </p>
        </div>
      </div>
    </>
  );
}
