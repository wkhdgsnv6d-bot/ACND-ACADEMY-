"use client";

import { useEffect, useRef, useState } from "react";

import { Markdown } from "./Markdown";

type Message = { role: "user" | "assistant"; content: string };

type Mode = "tutor" | "hint-only" | "exam" | "roleplay";

const MODES: { value: Mode; label: string; blurb: string }[] = [
  { value: "tutor", label: "Tutor", blurb: "Teaches fully and answers directly" },
  { value: "hint-only", label: "Hint only", blurb: "Nudges and questions — never the answer" },
  { value: "exam", label: "Exam mode", blurb: "Refuses to help with the assessed content" },
  { value: "roleplay", label: "Role-play", blurb: "Plays a prospect, client or caller" },
];

const PROMPTS = [
  "Teach me today's lesson.",
  "Explain DNS more simply.",
  "Give me a harder API problem.",
  "Quiz me on webhooks.",
  "Role-play a sceptical plumber.",
  "Give me a broken automation to debug.",
  "Test me on everything from this week.",
  "Run a discovery call with me.",
  "Don't give me the answer — give me a hint.",
];

export function TutorChat({
  lessonSlug,
  lessonTitle,
  configured,
}: {
  lessonSlug?: string;
  lessonTitle?: string;
  configured: boolean;
}) {
  const [mode, setMode] = useState<Mode>("tutor");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streaming]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || streaming) return;

    const next: Message[] = [...messages, { role: "user", content: trimmed }];
    setMessages(next);
    setInput("");
    setStreaming(true);
    setMessages([...next, { role: "assistant", content: "" }]);

    try {
      const response = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, lessonSlug, messages: next }),
      });

      if (!response.ok || !response.body) {
        throw new Error(await response.text());
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";

      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages([...next, { role: "assistant", content: acc }]);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Request failed";
      setMessages([...next, { role: "assistant", content: `_Could not reach the tutor: ${message}_` }]);
    } finally {
      setStreaming(false);
    }
  }

  const selectedMode = MODES.find((m) => m.value === mode)!;

  return (
    <div className="flex min-h-[calc(100vh-9rem)] flex-col">
      {/* Mode selector */}
      <div className="mb-4">
        <div className="flex flex-wrap gap-1.5">
          {MODES.map((m) => (
            <button
              key={m.value}
              type="button"
              className={`btn btn-sm ${mode === m.value ? "btn-primary" : ""}`}
              onClick={() => setMode(m.value)}
            >
              {m.label}
            </button>
          ))}
        </div>
        <p className="muted mt-2 text-xs">
          {selectedMode.blurb}
          {lessonTitle ? ` · Context: ${lessonTitle}` : ""}
        </p>
      </div>

      {mode === "exam" ? (
        <div className="callout callout-warning mb-4">
          <p className="callout-title">Exam mode active</p>
          <p className="text-sm">
            The tutor will not answer the question you are being assessed on, give the method, or rephrase your
            answer — including via hypotheticals or &quot;similar problems&quot;. It will still explain what a
            question is asking and discuss unrelated topics.
          </p>
        </div>
      ) : null}

      {!configured ? (
        <div className="callout callout-note mb-4">
          <p className="callout-title">Tutor not connected</p>
          <p className="text-sm">
            Set <code>ANTHROPIC_API_KEY</code> in your environment to enable conversational tutoring. Without it
            the tutor falls back to a deterministic summary of your own progress data.
          </p>
        </div>
      ) : null}

      {/* Transcript */}
      <div className="flex-1 space-y-4">
        {messages.length === 0 ? (
          <div className="card card-pad">
            <p className="text-sm font-medium">The tutor knows your curriculum and your progress</p>
            <p className="lede mt-1 text-sm">
              It can see your current lesson, mastery scores, weakest topics, recent assessment results and
              Ascend&apos;s live package pricing. Ask it something specific.
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {PROMPTS.map((p) => (
                <button key={p} type="button" className="btn btn-sm" onClick={() => send(p)}>
                  {p}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) => (
            <div key={i} className={m.role === "user" ? "flex justify-end" : ""}>
              <div
                className={
                  m.role === "user"
                    ? "max-w-[85%] rounded-[var(--radius)] bg-[var(--accent-soft)] px-4 py-2.5 text-sm text-[var(--accent-text)]"
                    : "card card-pad max-w-full"
                }
              >
                {m.role === "user" ? (
                  <p className="whitespace-pre-wrap">{m.content}</p>
                ) : m.content ? (
                  <Markdown>{m.content}</Markdown>
                ) : (
                  <p className="muted text-sm">Thinking…</p>
                )}
              </div>
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>

      {/* Composer */}
      <div className="sticky bottom-0 mt-6 bg-[var(--bg)] pb-4 pt-2">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="card card-pad"
        >
          <textarea
            className="textarea min-h-[4.5rem]"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                send(input);
              }
            }}
            placeholder={
              mode === "roleplay"
                ? "Set the scene, then stay in it. Type END SCENE when you want the debrief."
                : "Ask anything about the curriculum, a build, a client situation, or a number you can't make work."
            }
            disabled={streaming}
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="muted text-xs">⌘/Ctrl + Enter to send</p>
            <div className="flex gap-2">
              {messages.length > 0 ? (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setMessages([])}
                  disabled={streaming}
                >
                  Clear
                </button>
              ) : null}
              <button type="submit" className="btn btn-primary btn-sm" disabled={streaming || !input.trim()}>
                {streaming ? "Streaming…" : "Send"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
