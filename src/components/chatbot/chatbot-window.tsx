"use client";

import { useChatbotStore } from "@/store/chatbot-store";
import { ChatbotHeader } from "@/components/chatbot/chatbot-header";
import { ChatbotMessages } from "@/components/chatbot/chatbot-messages";
import { ChatbotInput } from "@/components/chatbot/chatbot-input";
import { cn } from "@/lib/utils";

export function ChatbotWindow() {
  const { config } = useChatbotStore();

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
