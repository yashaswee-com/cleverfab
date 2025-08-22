"use client";

import { ChatbotHeader } from "@/components/chatbot/chatbot-header";
import { ChatbotMessages } from "@/components/chatbot/chatbot-messages";
import { ChatbotInput } from "@/components/chatbot/chatbot-input";

export function ChatbotWindow() {
  return (
    <div className="chatbot-window chatbot-slide-in">
      <div className="chatbot-messages">
        <ChatbotHeader />
        <ChatbotMessages />
        <ChatbotInput />
      </div>
    </div>
  );
}
