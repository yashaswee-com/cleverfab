"use client";

import { useChatbotStore } from "@/store/chatbot-store";

export function ChatbotWelcome() {
  const { config } = useChatbotStore();

  return (
    <div className="chatbot-message assistant">
      <div className="chatbot-message-content">
        <p className="text-muted-foreground">
          {config.welcomeMessage ||
            "Hello! I'm here to help. What would you like to know?"}
        </p>
      </div>
    </div>
  );
}
