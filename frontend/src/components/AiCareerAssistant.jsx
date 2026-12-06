import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { getApiBaseUrl } from "../config";

export default function AiCareerAssistant({
  studentId,
  token,
  selectedCareerId,
  isOpen,
  onClose,
  onNavigateSection,
}) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi! I'm your **AI Career Assistant**.\n\nI can help you understand IT careers, required skills, tools, curated learning resources, your 7-phase roadmap, and interview preparation.\n\nHow can I help you today?",
      actions: [
        { type: "NAVIGATE", target: "skills", label: "📊 View Skill Gap" },
        { type: "NAVIGATE", target: "roadmap", label: "🗺️ View Roadmap" },
        { type: "NAVIGATE", target: "resources", label: "📖 View Resources" },
      ],
      timestamp: Date.now(),
    },
  ]);

  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  // Position for dragging (null = use CSS default: right 24px, bottom 24px)
  const [position, setPosition] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const headerRef = useRef(null);
  const panelRef = useRef(null);
  const messagesEndRef = useRef(null);
  const cleanupDragRef = useRef(null);

  // 6 Compact, high-impact suggested questions (No nested horizontal scrollbars)
  const initialSuggestions = [
    { text: "🎯 What career suits me best?" },
    { text: "⚡ Which skills should I learn next?" },
    { text: "🗺️ Explain my 7-phase roadmap" },
    { text: "🎤 How should I prepare for interviews?" },
    { text: "💡 Suggest beginner projects" },
    { text: "📖 Which learning resources to use?" },
  ];

  // Auto-scroll inside chat body ONLY
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen && !isMinimized) {
      scrollToBottom();
    }
  }, [messages, isOpen, isMinimized]);

  // Clean up any lingering drag listeners on unmount
  useEffect(() => {
    return () => {
      if (cleanupDragRef.current) {
        cleanupDragRef.current();
      }
    };
  }, []);

  // Recalculate position on window resize if custom position is out of view
  useEffect(() => {
    const handleResize = () => {
      if (!position) return;
      const w = panelRef.current?.offsetWidth || 430;
      const h = panelRef.current?.offsetHeight || 620;
      const maxX = Math.max(8, window.innerWidth - w - 8);
      const maxY = Math.max(8, window.innerHeight - (isMinimized ? 50 : h) - 8);
      setPosition((prev) => {
        if (!prev) return null;
        return {
          x: Math.max(8, Math.min(maxX, prev.x)),
          y: Math.max(8, Math.min(maxY, prev.y)),
        };
      });
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [position, isMinimized]);

  // Direct, rock-solid drag handler on window
  const handlePointerDown = (e) => {
    if (e.target.closest("button") || e.target.closest("input") || e.target.closest("textarea")) {
      return;
    }
    e.preventDefault();

    const rect = panelRef.current ? panelRef.current.getBoundingClientRect() : { left: 0, top: 0 };
    const originX = rect.left;
    const originY = rect.top;
    const startX = e.clientX;
    const startY = e.clientY;

    setIsDragging(true);

    const onPointerMove = (moveEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaY = moveEvent.clientY - startY;

      const panelWidth = panelRef.current ? panelRef.current.offsetWidth : 430;
      const panelHeight = panelRef.current ? panelRef.current.offsetHeight : 620;

      const viewportW = window.innerWidth;
      const viewportH = window.innerHeight;

      const minX = 8;
      const maxX = Math.max(8, viewportW - panelWidth - 8);
      const minY = 8;
      const maxY = Math.max(8, viewportH - (isMinimized ? 50 : panelHeight) - 8);

      const newX = Math.max(minX, Math.min(maxX, originX + deltaX));
      const newY = Math.max(minY, Math.min(maxY, originY + deltaY));

      setPosition({ x: newX, y: newY });
    };

    const onPointerUp = () => {
      setIsDragging(false);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      cleanupDragRef.current = null;
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);

    cleanupDragRef.current = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  };

  const handleSendMessage = async (textToSend) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || loading) return;

    const userMsg = {
      role: "user",
      content: text,
      timestamp: Date.now(),
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInputMessage("");
    setLoading(true);

    try {
      const payload = {
        message: text,
        targetCareerId: selectedCareerId ? Number(selectedCareerId) : null,
        history: newHistory.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      };

      const res = await fetch(`${getApiBaseUrl()}/api/ai/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: "Bearer " + token } : {}),
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error("HTTP error " + res.status);
      }

      const data = await res.json();
      const assistantMsg = {
        role: "assistant",
        content: data.message || "I didn't receive a response. Please try again.",
        actions: data.actions || [],
        suggestions: data.suggestions || [],
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error("AI Chat Error:", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "AI service is temporarily unavailable. Please verify your connection or try again shortly.",
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleActionClick = (target) => {
    if (onNavigateSection) {
      onNavigateSection(target);
    }
  };

  const renderBoldMarkdown = (text) => {
    const parts = text.split(/(\*[^*]+\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={i}>{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  const renderFormattedContent = (content) => {
    if (!content) return null;
    const lines = content.split("\n");
    return lines.map((line, idx) => {
      if (line.startsWith("### ")) {
        return (
          <h4 key={idx} className="ai-msg-heading">
            {line.replace("### ", "")}
          </h4>
        );
      }
      if (line.trim().startsWith("- ") || line.trim().startsWith("• ")) {
        const bulletText = line.trim().replace(/^[-•]\s+/, "");
        return (
          <li key={idx} className="ai-msg-bullet">
            {renderBoldMarkdown(bulletText)}
          </li>
        );
      }
      if (/^\d+\.\s+/.test(line.trim())) {
        return (
          <div key={idx} className="ai-msg-numbered">
            {renderBoldMarkdown(line.trim())}
          </div>
        );
      }
      if (line.trim() === "") {
        return <div key={idx} className="ai-msg-spacer" />;
      }
      return (
        <p key={idx} className="ai-msg-p">
          {renderBoldMarkdown(line)}
        </p>
      );
    });
  };

  if (!isOpen) return null;

  // React Portal to document.body: Guarantees Dashboard never unmounts or gets obscured
  return createPortal(
    <>
      {/* Subtle backdrop overlay (Dashboard remains fully visible underneath, hidden when minimized) */}
      {!isMinimized && (
        <div
          className="ai-backdrop-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              onClose();
            }
          }}
          aria-hidden="true"
        />
      )}

      {/* Floating Movable AI Window */}
      <div
        ref={panelRef}
        className={`ai-movable-window ${isMinimized ? "ai-window-minimized" : ""}`}
        style={
          position
            ? {
                left: `${position.x}px`,
                top: `${position.y}px`,
                right: "auto",
                bottom: "auto",
              }
            : {}
        }
        role="dialog"
        aria-modal={!isMinimized}
        aria-label="AI Career Assistant"
      >
        {/* DRAGGABLE HEADER */}
        <div
          ref={headerRef}
          className={`ai-window-header ${isDragging ? "is-dragging" : ""}`}
          onPointerDown={handlePointerDown}
          title="Drag to reposition window"
        >
          <div className="ai-header-drag-handle">
            <span className="ai-header-robot">🤖</span>
            <div className="ai-header-titles">
              <h3 className="ai-header-title">AI Career Assistant</h3>
              {!isMinimized && (
                <span className="ai-header-subtitle">Career guidance assistant</span>
              )}
            </div>
          </div>

          <div className="ai-header-controls">
            <button
              type="button"
              className="ai-ctrl-btn"
              onClick={(e) => {
                e.stopPropagation();
                setIsMinimized((prev) => !prev);
              }}
              title={isMinimized ? "Expand window" : "Minimize window"}
              aria-label={isMinimized ? "Expand window" : "Minimize window"}
            >
              {isMinimized ? "▢" : "—"}
            </button>
            <button
              type="button"
              className="ai-ctrl-btn ai-close-ctrl"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              title="Close window"
              aria-label="Close window"
            >
              ✕
            </button>
          </div>
        </div>

        {/* FULL CHAT INTERFACE (Hidden when minimized) */}
        {!isMinimized && (
          <>
            {/* THE ONLY SCROLLABLE AREA: Chat Content Area */}
            <div className="ai-chat-body">
              {/* Initial Suggestions (Compact wrapped buttons, zero horizontal scrollbar) */}
              {messages.length <= 1 && (
                <div className="ai-welcome-card">
                  <span className="ai-welcome-chip-label">✨ Quick Questions to Start:</span>
                  <div className="ai-compact-suggestions">
                    {initialSuggestions.map((q, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className="ai-compact-chip-btn"
                        onClick={() => handleSendMessage(q.text)}
                        disabled={loading}
                      >
                        {q.text}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Message List */}
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`ai-msg-row ${
                    msg.role === "user" ? "ai-user-row" : "ai-assistant-row"
                  }`}
                >
                  {msg.role === "assistant" && (
                    <div className="ai-msg-avatar-icon">🤖</div>
                  )}

                  <div
                    className={`ai-bubble ${
                      msg.role === "user" ? "ai-user-bubble" : "ai-assistant-bubble"
                    }`}
                  >
                    <div className="ai-bubble-content">
                      {renderFormattedContent(msg.content)}
                    </div>

                    {/* Quick Action Navigation Buttons */}
                    {msg.actions && msg.actions.length > 0 && (
                      <div className="ai-action-btn-row">
                        {msg.actions.map((act, actIdx) => (
                          <button
                            key={actIdx}
                            type="button"
                            className="ai-action-btn"
                            onClick={() => handleActionClick(act.target)}
                          >
                            {act.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* Typing Indicator */}
              {loading && (
                <div className="ai-msg-row ai-assistant-row">
                  <div className="ai-msg-avatar-icon">🤖</div>
                  <div className="ai-bubble ai-assistant-bubble ai-typing-bubble">
                    <div className="ai-typing-dots">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                    <span className="ai-typing-text">
                      Analyzing your career context...
                    </span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* FIXED INPUT AREA AT BOTTOM (Never scrolls) */}
            <div className="ai-window-input-area">
              <form
                className="ai-input-wrapper"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
              >
                <input
                  type="text"
                  className="ai-text-input"
                  placeholder="Ask your career question... (e.g. Which skills to learn?)"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={loading}
                  aria-label="Ask your career question"
                />
                <button
                  type="submit"
                  className="ai-send-action-btn"
                  disabled={loading || !inputMessage.trim()}
                  aria-label="Send message"
                  title="Send message"
                >
                  Send ➤
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </>,
    document.body
  );
}
