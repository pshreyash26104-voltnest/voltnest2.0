"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { X, Send, Mic, MicOff, Bot, Volume2 } from "lucide-react";
import type { Dictionary } from "@/i18n/get-dictionary";
import type { Locale } from "@/i18n/config";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  mode?: "live_ai" | "local_verified_fallback";
  suggestedLinks?: Array<{ label: string; href: string }>;
}

interface VoltNestAssistantDrawerProps {
  open: boolean;
  onClose: () => void;
  locale: Locale;
  dict: Dictionary;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
}

export function VoltNestAssistantDrawer({
  open,
  onClose,
  locale,
  dict,
}: VoltNestAssistantDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: dict.assistant.welcomeMessage,
      mode: "local_verified_fallback",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [activeMode, setActiveMode] = useState<"live_ai" | "local_verified_fallback">(
    "local_verified_fallback"
  );
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    setSpeechSupported(Boolean(win.SpeechRecognition || win.webkitSpeechRecognition));
  }, []);

  // Keep welcome message synchronized with active language if no chat history yet
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0]?.role === "assistant") {
        return [
          {
            role: "assistant",
            content: dict.assistant.welcomeMessage,
            mode: prev[0].mode || "local_verified_fallback",
          },
        ];
      }
      return prev;
    });
  }, [dict.assistant.welcomeMessage]);

  useEffect(() => {
    if (!open) return;
    endRef.current?.scrollIntoView({ behavior: "smooth" });
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [messages, open, onClose]);

  if (!open) return null;

  const sendMessage = async (textToSend?: string) => {
    const clean = (textToSend ?? input).trim();
    if (!clean || loading) return;

    setVoiceNotice(null);
    const nextUserMsg: ChatMessage = { role: "user", content: clean };
    const updatedHistory = [...messages, nextUserMsg];
    setMessages(updatedHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: clean,
          locale,
          history: updatedHistory.slice(-8).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.error || "Unable to reach assistant right now.",
            mode: "local_verified_fallback",
          },
        ]);
      } else {
        setActiveMode(data.mode || "local_verified_fallback");
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.reply,
            mode: data.mode,
            suggestedLinks: data.suggestedLinks,
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Connection interrupted. You can still browse Products, Compare, or Documentation directly.",
          mode: "local_verified_fallback",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const toggleVoice = () => {
    if (!speechSupported) return;
    setVoiceNotice(null);

    if (listening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Ctor) return;

    try {
      const rec = new Ctor();
      rec.lang = locale === "hi" ? "hi-IN" : locale === "mr" ? "mr-IN" : "en-IN";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript;
        if (transcript) {
          setInput(transcript);
          void sendMessage(transcript);
        }
      };
      rec.onerror = (ev) => {
        setListening(false);
        setVoiceNotice(
          ev?.error === "not-allowed"
            ? "Microphone permission denied. Please type your question."
            : "Voice input could not capture audio. Please try again or type."
        );
      };
      rec.onend = () => setListening(false);
      recognitionRef.current = rec;
      setListening(true);
      rec.start();
    } catch {
      setListening(false);
      setVoiceNotice("Voice recognition could not start in this browser.");
    }
  };

  const speakText = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(text);
      utt.lang = locale === "hi" ? "hi-IN" : locale === "mr" ? "mr-IN" : "en-IN";
      window.speechSynthesis.speak(utt);
    } catch {
      // Ignore synthesis playback failures
    }
  };

  return (
    <aside
      role="dialog"
      aria-label={dict.assistant.title}
      className="fixed bottom-4 right-4 z-50 flex h-[540px] max-h-[85vh] w-[calc(100vw-2rem)] max-w-md flex-col overflow-hidden rounded-3xl border border-[var(--vn-border)] bg-[#151518] text-[var(--vn-warm-white)] shadow-2xl"
    >
      {/* Header */}
      <div className="flex items-start justify-between border-b border-white/10 px-5 py-4">
        <div>
          <div className="flex items-center gap-2">
            <Bot className="h-4 w-4 text-[var(--vn-lavender)]" />
            <h3 className="font-editorial text-xl font-semibold">
              {dict.assistant.title}
            </h3>
          </div>
          <span className="mt-1 inline-block rounded-full border border-[var(--vn-lavender)]/35 bg-[var(--vn-lavender)]/10 px-2.5 py-0.5 font-spec text-[10px] uppercase tracking-wider text-[var(--vn-lavender)]">
            {activeMode === "live_ai"
              ? dict.assistant.liveBadge
              : dict.assistant.fallbackBadge}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={dict.nav.closeLabel}
          className="rounded-full border border-white/15 p-1.5 hover:border-[var(--vn-lavender)]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-4 overflow-y-auto p-4 text-sm">
        <p className="font-spec text-[11px] text-[var(--vn-warm-white)]/60">
          {dict.assistant.subtitle}
        </p>

        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex flex-col ${
              m.role === "user" ? "items-end" : "items-start"
            }`}
          >
            <div
              className={`max-w-[88%] rounded-2xl px-4 py-3 leading-relaxed ${
                m.role === "user"
                  ? "bg-[var(--vn-lavender)] text-[var(--vn-obsidian)] font-medium"
                  : "border border-white/10 bg-white/[0.06] text-[var(--vn-warm-white)]"
              }`}
            >
              <p>{m.content}</p>
              {m.role === "assistant" &&
              typeof window !== "undefined" &&
              "speechSynthesis" in window ? (
                <button
                  type="button"
                  onClick={() => speakText(m.content)}
                  className="mt-2 inline-flex items-center gap-1 font-spec text-[10px] uppercase tracking-wider text-[var(--vn-lavender)] hover:underline"
                >
                  <Volume2 className="h-3 w-3" /> Read aloud
                </button>
              ) : null}
            </div>
            {m.suggestedLinks && m.suggestedLinks.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {m.suggestedLinks.map((lnk) => (
                  <Link
                    key={lnk.href}
                    href={lnk.href}
                    onClick={onClose}
                    className="rounded-full border border-[var(--vn-lavender)]/35 px-3 py-1 font-spec text-[11px] text-[var(--vn-lavender)] hover:bg-[var(--vn-lavender)] hover:text-[var(--vn-obsidian)]"
                  >
                    {lnk.label}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        ))}
        {loading ? (
          <div className="font-spec text-xs text-[var(--vn-lavender)]">
            Processing query...
          </div>
        ) : null}
        {voiceNotice ? (
          <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 px-3 py-2 font-spec text-[11px] text-amber-200">
            {voiceNotice}
          </div>
        ) : null}
        <div ref={endRef} />
      </div>

      {/* Quick Prompts */}
      <div className="flex gap-1.5 overflow-x-auto border-t border-white/10 px-4 py-2">
        {[
          "Recommend for 3 rooms",
          "Compare Basic vs Pro",
          "How do lights & fans work?",
          "ESP32 vs ESP8266?",
          "Local-first privacy?",
          "Who founded VoltNest?",
        ].map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => void sendMessage(q)}
            className="shrink-0 rounded-full border border-white/15 px-2.5 py-1 font-spec text-[10px] text-[var(--vn-warm-white)]/80 hover:border-[var(--vn-lavender)]"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage();
        }}
        className="flex items-center gap-2 border-t border-white/10 p-3"
      >
        <button
          type="button"
          onClick={toggleVoice}
          disabled={!speechSupported}
          title={
            speechSupported
              ? listening
                ? dict.assistant.voiceStop
                : dict.assistant.voiceListen
              : dict.assistant.voiceUnsupported
          }
          className={`rounded-full border p-2.5 transition ${
            listening
              ? "border-red-400 bg-red-500/20 text-red-300"
              : "border-white/15 text-[var(--vn-warm-white)]/75 hover:border-[var(--vn-lavender)] disabled:opacity-35"
          }`}
        >
          {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={dict.assistant.placeholder}
          className="flex-1 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-sm text-[var(--vn-warm-white)] placeholder:text-white/40 focus:border-[var(--vn-lavender)] focus:outline-none"
        />

        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label={dict.assistant.sendLabel}
          className="rounded-full bg-[var(--vn-lavender)] p-2.5 text-[var(--vn-obsidian)] transition hover:bg-[var(--vn-warm-white)] disabled:opacity-40"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </aside>
  );
}
