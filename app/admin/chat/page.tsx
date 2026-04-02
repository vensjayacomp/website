'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/database.types';
import type { RealtimeChannel } from '@supabase/supabase-js';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
type Session = Database['public']['Tables']['chat_sessions']['Row'];
type ChatMessage = Database['public']['Tables']['chat_messages']['Row'];

// Augment sessions with their unread count for the badge
type SessionWithMeta = Session & { unreadCount: number };

// ---------------------------------------------------------------------------
// Supabase client
// ---------------------------------------------------------------------------
const supabase = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function timeAgo(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60) return 'Baru saja';
  if (diff < 3600) return `${Math.floor(diff / 60)} mnt lalu`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`;
  return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

function statusColor(status: string) {
  if (status === 'open') return 'bg-secondary';
  if (status === 'pending') return 'bg-amber-400';
  return 'bg-slate-300';
}

function statusLabel(status: string) {
  if (status === 'open') return 'Open';
  if (status === 'pending') return 'Pending';
  return 'Closed';
}

// ---------------------------------------------------------------------------
// Empty state
// ---------------------------------------------------------------------------
function EmptyPane({ icon, title, sub }: { icon: string; title: string; sub: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3 text-slate-400">
      <span className="material-symbols-outlined text-5xl text-slate-300">{icon}</span>
      <p className="font-bold text-slate-500">{title}</p>
      <p className="text-sm text-center max-w-xs">{sub}</p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export default function AdminChatPage() {
  const [sessions, setSessions] = useState<SessionWithMeta[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const sessionChannelRef = useRef<RealtimeChannel | null>(null);
  const messageChannelRef = useRef<RealtimeChannel | null>(null);

  // Derived: currently selected session object
  const selectedSession = sessions.find((s) => s.id === selectedId) ?? null;

  // ---------- Auto-scroll messages to bottom ----------
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // ---------- Load all sessions (sorted newest message first) ----------
  const loadSessions = useCallback(async () => {
    const { data, error } = await supabase
      .from('chat_sessions')
      .select('*')
      .order('last_message_at', { ascending: false });

    if (error) { console.error(error); return; }

    // Fetch unread counts (messages from visitor, unread)
    const ids = (data ?? []).map((s) => s.id);
    let unreadMap: Record<string, number> = {};

    if (ids.length > 0) {
      const { data: unread } = await supabase
        .from('chat_messages')
        .select('session_id')
        .in('session_id', ids)
        .eq('sender_type', 'visitor')
        .eq('is_read', false);

      (unread ?? []).forEach((m) => {
        unreadMap[m.session_id] = (unreadMap[m.session_id] ?? 0) + 1;
      });
    }

    setSessions(
      (data ?? []).map((s) => ({ ...s, unreadCount: unreadMap[s.id] ?? 0 }))
    );
    setLoadingSessions(false);
  }, []);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  // ---------- Realtime: session list ----------
  useEffect(() => {
    const ch = supabase
      .channel('admin:sessions')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'chat_sessions' },
        () => { loadSessions(); }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'chat_messages' },
        () => { loadSessions(); } // recalculate unread counts & last_message_at order
      )
      .subscribe();

    sessionChannelRef.current = ch;
    return () => { supabase.removeChannel(ch); };
  }, [loadSessions]);

  // ---------- Load messages for selected session ----------
  useEffect(() => {
    if (!selectedId) { setMessages([]); return; }
    setLoadingMessages(true);

    supabase
      .from('chat_messages')
      .select('*')
      .eq('session_id', selectedId)
      .order('created_at', { ascending: true })
      .then(({ data }) => {
        setMessages(data ?? []);
        setLoadingMessages(false);
      });

    // Mark visitor messages as read
    supabase
      .from('chat_messages')
      .update({ is_read: true })
      .eq('session_id', selectedId)
      .eq('sender_type', 'visitor')
      .eq('is_read', false)
      .then(() => {
        setSessions((prev) =>
          prev.map((s) => (s.id === selectedId ? { ...s, unreadCount: 0 } : s))
        );
      });
  }, [selectedId]);

  // ---------- Realtime: messages in selected session ----------
  useEffect(() => {
    if (messageChannelRef.current) {
      supabase.removeChannel(messageChannelRef.current);
      messageChannelRef.current = null;
    }
    if (!selectedId) return;

    const ch = supabase
      .channel(`admin:messages:${selectedId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `session_id=eq.${selectedId}`,
        },
        (payload) => {
          const msg = payload.new as ChatMessage;

          // Only append visitor messages via Realtime.
          // Admin messages are handled optimistically then swapped with the real
          // record in sendReply — processing them here would cause duplicates.
          if (msg.sender_type !== 'visitor') return;

          setMessages((prev) => {
            if (prev.some((m) => m.id === msg.id)) return prev;
            return [...prev, msg];
          });

          // Auto-mark visitor messages as read when viewing session
          supabase
            .from('chat_messages')
            .update({ is_read: true })
            .eq('id', msg.id)
            .then(() => {});
        }
      )
      .subscribe();

    messageChannelRef.current = ch;
    return () => { supabase.removeChannel(ch); };
  }, [selectedId]);

  // ---------- Send admin reply ----------
  const sendReply = useCallback(async () => {
    const text = reply.trim();
    if (!text || !selectedId || sending) return;

    setSending(true);
    const optimisticId = `opt-${Date.now()}`;
    const optimistic: ChatMessage = {
      id: optimisticId,
      session_id: selectedId,
      sender_type: 'admin',
      content: text,
      is_read: true,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);
    setReply('');

    const { error } = await supabase.from('chat_messages').insert({
      session_id: selectedId,
      sender_type: 'admin',
      content: text,
    });

    if (error) {
      // Rollback optimistic message
      setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
      setReply(text);
      console.error('Failed to send reply:', error);
    } else {
      // Fetch the real DB record and swap the optimistic so clock → done_all.
      // We do NOT rely on Realtime for this — admin messages are skipped there
      // to prevent duplicates.
      const { data: real } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('session_id', selectedId)
        .eq('sender_type', 'admin')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (real) {
        setMessages((prev) =>
          prev.map((m) => (m.id === optimisticId ? real : m))
        );
      }

      // Also update last_message_at on the session
      await supabase
        .from('chat_sessions')
        .update({ last_message_at: new Date().toISOString() })
        .eq('id', selectedId);
    }

    setSending(false);
  }, [reply, selectedId, sending]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendReply();
    }
  };

  // ---------- Close / reopen session ----------
  const toggleSessionStatus = async () => {
    if (!selectedSession) return;
    const next = selectedSession.status === 'open' ? 'closed' : 'open';
    await supabase
      .from('chat_sessions')
      .update({ status: next })
      .eq('id', selectedSession.id);
    setSessions((prev) =>
      prev.map((s) => (s.id === selectedSession.id ? { ...s, status: next } : s))
    );
  };

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  return (
    // Break out of the p-8 from admin layout using -m-8 so the chat fills the pane
    <div className="-m-8 flex h-[calc(100vh-4rem)] overflow-hidden">

      {/* ══════════════════════════════════════════════════
          LEFT COLUMN — Session list
      ══════════════════════════════════════════════════ */}
      <div className="w-80 shrink-0 border-r border-slate-200 bg-white flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-indigo-900 tracking-tight">Live Chat</h2>
            <p className="text-xs text-slate-400 font-medium mt-0.5">
              {sessions.filter((s) => s.status === 'open').length} sesi aktif
            </p>
          </div>
          <span className="material-symbols-outlined icon-filled text-primary text-2xl">
            forum
          </span>
        </div>

        {/* Sessions list */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
          {loadingSessions ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : sessions.length === 0 ? (
            <EmptyPane
              icon="chat_bubble_outline"
              title="Belum ada sesi"
              sub="Pesan dari pengunjung akan muncul di sini."
            />
          ) : (
            sessions.map((s) => {
              const isActive = s.id === selectedId;
              return (
                <button
                  key={s.id}
                  onClick={() => setSelectedId(s.id)}
                  className={`w-full text-left px-5 py-4 flex items-start gap-3 transition-colors hover:bg-indigo-50/50 cursor-pointer ${
                    isActive ? 'bg-indigo-50 border-l-4 border-primary' : 'border-l-4 border-transparent'
                  }`}
                >
                  {/* Avatar */}
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    isActive ? 'bg-primary text-white' : 'bg-slate-100 text-slate-500'
                  }`}>
                    <span className="material-symbols-outlined icon-filled text-lg">person</span>
                  </div>

                  {/* Meta */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-700 truncate">
                        {s.visitor_id.slice(0, 8).toUpperCase()}
                      </span>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {timeAgo(s.last_message_at)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-bold text-white ${statusColor(s.status)}`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-white/70 inline-block" />
                        {statusLabel(s.status)}
                      </span>
                      {s.unreadCount > 0 && (
                        <span className="ml-auto min-w-5 h-5 px-1 bg-primary text-white rounded-full text-[10px] font-bold flex items-center justify-center">
                          {s.unreadCount > 9 ? '9+' : s.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════
          RIGHT COLUMN — Message thread
      ══════════════════════════════════════════════════ */}
      <div className="flex-1 flex flex-col bg-surface-container-low overflow-hidden">
        {!selectedSession ? (
          <EmptyPane
            icon="mark_unread_chat_alt"
            title="Pilih sesi untuk membalas"
            sub="Klik salah satu percakapan di sebelah kiri untuk membuka pesan."
          />
        ) : (
          <>
            {/* Thread header */}
            <div className="bg-white border-b border-slate-200 px-6 py-3.5 flex items-center gap-4 shrink-0">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <span className="material-symbols-outlined icon-filled text-lg text-primary">person</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-extrabold text-indigo-900 text-sm">
                  Visitor #{selectedSession.visitor_id.slice(0, 8).toUpperCase()}
                </p>
                <p className="text-xs text-slate-400 font-medium">
                  Mulai: {new Date(selectedSession.created_at).toLocaleString('id-ID', {
                    day: 'numeric', month: 'short', year: 'numeric',
                    hour: '2-digit', minute: '2-digit',
                  })}
                </p>
              </div>

              {/* Status badge */}
              <span
                className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-bold text-white ${statusColor(selectedSession.status)}`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-white/70 inline-block" />
                {statusLabel(selectedSession.status)}
              </span>

              {/* Toggle button */}
              <button
                onClick={toggleSessionStatus}
                title={selectedSession.status === 'open' ? 'Tutup sesi' : 'Buka kembali'}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${
                  selectedSession.status === 'open'
                    ? 'bg-red-50 text-red-600 hover:bg-red-100'
                    : 'bg-secondary-container text-on-secondary-container hover:bg-secondary/20'
                }`}
              >
                <span className="material-symbols-outlined text-sm">
                  {selectedSession.status === 'open' ? 'do_not_disturb_on' : 'restart_alt'}
                </span>
                {selectedSession.status === 'open' ? 'Tutup Sesi' : 'Buka Kembali'}
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {loadingMessages ? (
                <div className="flex items-center justify-center py-16">
                  <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              ) : messages.length === 0 ? (
                <EmptyPane
                  icon="chat_bubble_outline"
                  title="Belum ada pesan"
                  sub="Pengunjung belum mengirim pesan dalam sesi ini."
                />
              ) : (
                messages.map((msg) => {
                  const isAdmin = msg.sender_type === 'admin';
                  return (
                    <div
                      key={msg.id}
                      className={`flex items-end gap-2.5 ${isAdmin ? 'flex-row-reverse' : 'flex-row'}`}
                    >
                      {/* Avatar */}
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-white text-sm ${
                          isAdmin ? 'bg-primary' : 'bg-secondary'
                        }`}
                      >
                        <span className="material-symbols-outlined icon-filled text-sm">
                          {isAdmin ? 'support_agent' : 'person'}
                        </span>
                      </div>

                      {/* Bubble */}
                      <div
                        className={`max-w-[65%] px-4 py-2.5 rounded-2xl shadow-soft ${
                          isAdmin
                            ? 'bg-primary text-white rounded-br-sm'
                            : 'bg-white text-on-surface rounded-bl-sm border border-slate-100'
                        }`}
                      >
                        <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                          {msg.content}
                        </p>
                        <p
                          className={`text-[10px] mt-1 text-right flex items-center justify-end gap-1 ${
                            isAdmin ? 'text-primary-fixed/70' : 'text-slate-400'
                          }`}
                        >
                          {formatTime(msg.created_at)}
                          {isAdmin && (
                            <span className="material-symbols-outlined icon-filled text-[10px]">
                              {msg.id.startsWith('opt-') ? 'schedule' : 'done_all'}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            {/* Reply input */}
            <div className="bg-white border-t border-slate-200 px-5 py-4 shrink-0">
              {selectedSession.status === 'closed' ? (
                <p className="text-center text-sm text-slate-400 font-medium py-2">
                  Sesi ini telah ditutup. Buka kembali untuk membalas.
                </p>
              ) : (
                <>
                  <div className="flex items-end gap-3">
                    {/* Admin avatar */}
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0 mb-0.5">
                      <span className="material-symbols-outlined icon-filled text-sm text-white">
                        support_agent
                      </span>
                    </div>

                    <div className="flex-1 flex items-end gap-2 bg-surface-container-low rounded-2xl border border-slate-200 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all duration-200 px-3 py-2">
                      <textarea
                        ref={textareaRef}
                        value={reply}
                        onChange={(e) => setReply(e.target.value)}
                        onKeyDown={handleKeyDown}
                        rows={1}
                        placeholder="Tulis balasan…"
                        disabled={sending}
                        className="flex-1 resize-none bg-transparent text-sm text-on-surface placeholder:text-slate-400 focus:outline-none leading-normal max-h-32 overflow-y-auto disabled:opacity-60"
                        onInput={(e) => {
                          const el = e.currentTarget;
                          el.style.height = 'auto';
                          el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
                        }}
                      />
                      <button
                        onClick={sendReply}
                        disabled={!reply.trim() || sending}
                        aria-label="Kirim balasan"
                        className="w-9 h-9 rounded-xl bg-primary hover:bg-primary-dark text-white flex items-center justify-center shrink-0 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-glow active:scale-95"
                      >
                        {sending ? (
                          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                          <span className="material-symbols-outlined icon-filled text-[18px]">send</span>
                        )}
                      </button>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400 text-center mt-2.5">
                    Enter untuk kirim · Shift+Enter untuk baris baru
                  </p>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
