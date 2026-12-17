import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MessageSquare, RotateCcw, Send, Shield, X } from "lucide-react";
import { matchFaqQuestion } from "../matching/faqMatcher";
import {
  clearChatSessionHistory,
  loadChatSessionHistory,
  saveChatSessionHistory,
  type ChatMessage,
} from "../storage/chatSessionStorage";

export function FaqChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    loadChatSessionHistory()
  );
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    saveChatSessionHistory(messages);
    if (open) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  function askQuestion(questionText: string) {
    const clean = questionText.trim();
    if (!clean) return;

    const now = new Date().toISOString();
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: clean,
      timestamp: now,
    };

    const result = matchFaqQuestion(clean);
    const botMsg: ChatMessage = {
      id: `bot-${Date.now() + 1}`,
      sender: "bot",
      text: result.answer,
      timestamp: new Date().toISOString(),
      category: result.category,
      matched: result.matched,
      followUpSuggestions: result.followUpSuggestions,
      actionLink: result.actionLink,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput("");
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    askQuestion(input);
  }

  return (
    <div
      style={{
        position: "fixed",
        right: "20px",
        bottom: "20px",
        zIndex: 60,
        maxWidth: "calc(100vw - 32px)",
      }}
    >
      {!open ? (
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setOpen(true)}
          aria-label="Open School FAQ Assistant"
          style={{
            borderRadius: "3px",
            padding: "11px 16px",
            border: "1px solid var(--color-navy-dark)",
          }}
        >
          <MessageSquare size={17} />
          <span>School FAQ</span>
        </button>
      ) : (
        <section
          aria-label="Thiruvalluvar Vidhyashram Approved FAQ Assistant"
          className="wing-panel-animated"
          style={{
            width: "min(390px, calc(100vw - 24px))",
            height: "min(540px, calc(100vh - 96px))",
            background: "var(--color-surface)",
            border: "1px solid var(--color-navy)",
            borderRadius: "3px",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          {/* Header */}
          <div
            style={{
              background: "var(--color-navy)",
              color: "#fff",
              padding: "13px 16px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: "14.5px" }}>
                School FAQ Assistant
              </div>
              <div style={{ fontSize: "11.5px", color: "#cbd8e5", display: "flex", alignItems: "center", gap: "4px" }}>
                <Shield size={12} />
                Verified FAQ only · Tab session only
              </div>
            </div>
            <div style={{ display: "flex", gap: "6px" }}>
              <button
                type="button"
                title="Clear session chat"
                aria-label="Clear session chat"
                onClick={() => setMessages(clearChatSessionHistory())}
                style={{
                  background: "rgba(255,255,255,0.12)",
                  border: "none",
                  color: "#fff",
                  borderRadius: "4px",
                  padding: "6px",
                  cursor: "pointer",
                }}
              >
                <RotateCcw size={15} />
              </button>
              <button
                type="button"
                aria-label="Close FAQ Assistant"
                onClick={() => setOpen(false)}
                style={{
                  background: "rgba(255,255,255,0.12)",
                  border: "none",
                  color: "#fff",
                  borderRadius: "4px",
                  padding: "6px",
                  cursor: "pointer",
                }}
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "14px",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              background: "var(--color-surface-muted)",
            }}
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                style={{
                  alignSelf: msg.sender === "user" ? "flex-end" : "flex-start",
                  maxWidth: "88%",
                }}
              >
                <div
                  style={{
                    background:
                      msg.sender === "user" ? "var(--color-navy)" : "#ffffff",
                    color: msg.sender === "user" ? "#ffffff" : "var(--color-ink)",
                    border:
                      msg.sender === "user"
                        ? "none"
                        : "1px solid var(--color-border)",
                    borderRadius: "3px",
                    padding: "10px 12px",
                    fontSize: "13.5px",
                    lineHeight: 1.55,
                  }}
                >
                  {msg.text}

                  {msg.actionLink && (
                    <div style={{ marginTop: "8px" }}>
                      <Link
                        to={msg.actionLink.to}
                        onClick={() => setOpen(false)}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "5px",
                          fontSize: "12.5px",
                          fontWeight: 600,
                          color: "var(--color-accent)",
                          textDecoration: "underline",
                        }}
                      >
                        {msg.actionLink.label}
                        <ArrowRight size={13} />
                      </Link>
                    </div>
                  )}
                </div>

                {msg.sender === "bot" &&
                  msg.followUpSuggestions &&
                  msg.followUpSuggestions.length > 0 && (
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "6px",
                        marginTop: "6px",
                      }}
                    >
                      {msg.followUpSuggestions.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => askQuestion(suggestion)}
                          style={{
                            fontSize: "12px",
                            padding: "5px 10px",
                            borderRadius: "2px",
                            border: "1px solid var(--color-border-strong)",
                            background: "#fff",
                            color: "var(--color-navy)",
                            cursor: "pointer",
                          }}
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            ))}
            <div ref={endRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            style={{
              padding: "10px 12px",
              borderTop: "1px solid var(--color-border)",
              background: "#fff",
              display: "flex",
              gap: "8px",
            }}
          >
            <input
              type="text"
              className="form-input"
              placeholder="Ask about admissions, classes, facilities..."
              aria-label="Ask a school FAQ question"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={240}
            />
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              aria-label="Send question"
            >
              <Send size={15} />
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
