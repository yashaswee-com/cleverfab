"use client";

import { useEffect, useRef } from "react";
import { useChatbotStore } from "@/store/chatbot-store";
import { ChatbotMessage } from "./chatbot-message";
import { ChatbotTypingIndicator } from "./chatbot-typing-indicator";
import { ChatbotWelcome } from "./chatbot-welcome";

export function ChatbotMessages() {
  const { messages, aiState, interimTranscript } = useChatbotStore();

  const messagesEndReference = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndReference.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, aiState, interimTranscript]);

  return (
    <div className="chatbot-messages-container">
      {messages.length === 0 && aiState !== "thinking" && <ChatbotWelcome />}

      {messages.map(message => (
        <ChatbotMessage key={message.id} message={message} />
      ))}

      {/* Show interim transcript while voice input is active */}
      {interimTranscript && (
        <div className="chatbot-message user">
          <div className="chatbot-message-content">
            <p className="text-muted-foreground italic">
              &quot;{interimTranscript}&quot;
            </p>
            <p className="text-xs text-muted-foreground mt-1">Listening...</p>
          </div>
        </div>
      )}

      {/* Show typing indicator when AI is thinking */}
      {aiState === "thinking" && <ChatbotTypingIndicator />}

      {/* Invisible div for auto-scrolling */}
      <div ref={messagesEndReference} />
    </div>
  );
}
