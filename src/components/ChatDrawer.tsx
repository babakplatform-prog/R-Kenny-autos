import React, { useEffect, useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import { useApp } from '../context/AppContext';
import { db, handleFirestoreError, OperationType } from '../services/firebase';
import { buildWhatsAppLink } from '../data/catalog';
import { ChatMessageRecord } from '../types';

export const ChatDrawer: React.FC = () => {
  const { chatOpen, closeChat, chatTopic, user, profile, authReady, setAuthModalOpen, toast } =
    useApp();
  const [messages, setMessages] = useState<ChatMessageRecord[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  const uid = user?.uid;

  useEffect(() => {
    if (!chatOpen || !authReady || !uid) return;
    const path = `users/${uid}/messages`;
    const q = query(collection(db, path), orderBy('createdAt', 'asc'), limit(50));
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        setMessages(
          snap.docs.map((d) => ({
            id: d.id,
            userId: String(d.data().userId || uid),
            senderName: String(d.data().senderName || 'You'),
            senderRole: d.data().senderRole === 'concierge' ? 'concierge' : 'customer',
            topic: String(d.data().topic || 'Enquiry'),
            text: String(d.data().text || ''),
            createdAt: d.data().createdAt,
          })),
        );
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, path);
      },
    );
    return unsubscribe;
  }, [chatOpen, authReady, uid]);

  if (!chatOpen) return null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    setSending(true);
    try {
      await addDoc(collection(db, `users/${user.uid}/messages`), {
        userId: user.uid,
        senderName: (profile?.displayName || user.displayName || 'Customer').slice(0, 100),
        senderRole: 'customer',
        topic: chatTopic.slice(0, 100),
        text: trimmed.slice(0, 1000),
        createdAt: serverTimestamp(),
      });
      setDraft('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/messages`);
      toast('Could not send message. Please try again.', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-[2px]">
      <div
        className="w-full max-w-md h-full bg-white/95 dark:bg-[#100E0C]/95 backdrop-blur-xl border-l border-neutral-200 dark:border-white/[0.12] flex flex-col shadow-2xl"
        role="dialog"
        aria-label="Concierge Enquiry Inbox"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-200 dark:border-white/10">
          <div className="min-w-0">
            <h3 className="font-display text-lg text-neutral-900 dark:text-[#F5F1E9] truncate">
              Concierge Desk
            </h3>
            <p className="text-xs text-neutral-500 dark:text-[#B5AFA2] truncate">{chatTopic}</p>
          </div>
          <button
            type="button"
            onClick={closeChat}
            aria-label="Close concierge drawer"
            className="p-2 text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          <div className="text-xs text-neutral-600 dark:text-[#B5AFA2] border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-white/[0.04] p-3.5 rounded-xl leading-relaxed">
            Direct desk for Dealership purchases &amp; swaps, Car Hire, Professional Drivers, Rides, and Nigeria–Saudi Arabia Logistics. For fastest live response, use WhatsApp below.
          </div>

          {!user ? (
            <div className="pt-8 text-center space-y-4">
              <p className="text-sm text-neutral-600 dark:text-[#B5AFA2]">
                Sign in to save your message history with our desk, or jump straight to WhatsApp.
              </p>
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="gold-button px-5 py-2.5 text-sm font-semibold rounded-full cursor-pointer"
              >
                Sign In with Google
              </button>
            </div>
          ) : messages.length === 0 ? (
            <p className="pt-8 text-sm text-center text-neutral-500 dark:text-neutral-400">
              No messages yet. Ask about vehicle availability, swap pricing, or shipping schedules.
            </p>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`max-w-[85%] p-3 rounded-2xl text-sm ${
                  msg.senderRole === 'concierge'
                    ? 'bg-neutral-100 dark:bg-white/[0.06] text-neutral-900 dark:text-[#F5F1E9] mr-auto border border-neutral-200 dark:border-white/10'
                    : 'bg-[#D4AF37]/15 dark:bg-[#D4AF37]/20 text-neutral-900 dark:text-[#F7E8B5] ml-auto border border-[#D4AF37]/30'
                }`}
              >
                <div className="text-[11px] opacity-70 mb-1">{msg.senderName} · {msg.topic}</div>
                <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
              </div>
            ))
          )}
        </div>

        <div className="p-4 border-t border-neutral-200 dark:border-white/10 space-y-3">
          <form onSubmit={handleSend} className="flex gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Write your enquiry..."
              className="flex-1 min-w-0 px-3.5 py-2.5 text-sm rounded-xl bg-white dark:bg-[#171411] border border-neutral-300 dark:border-white/15 text-neutral-900 dark:text-[#F5F1E9] placeholder:text-neutral-500 focus:outline-none focus:border-[#D4AF37]"
            />
            <button
              type="submit"
              disabled={sending}
              aria-label="Send message"
              className="gold-button px-4 py-2.5 rounded-xl flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          <a
            href={buildWhatsAppLink(`Hello R.KENNY AUTOS LTD, I have an enquiry about: ${chatTopic}`)}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 px-4 rounded-full border border-emerald-600/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-600/10 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Continue on WhatsApp (+234 813 627 2360)
          </a>
        </div>
      </div>
    </div>
  );
};
