"use client";

export function ChatbotTypingIndicator() {
  return (
    <div className="chatbot-typing-indicator">
      <div className="chatbot-message assistant">
        <div className="chatbot-message-content">
          <div className="flex items-center gap-1">
            <div className="chatbot-typing-dot"></div>
            <div className="chatbot-typing-dot"></div>
            <div className="chatbot-typing-dot"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
