"use client";

import {
  createContext,
  useContext,
  useEffect,
  ReactNode,
  useCallback,
} from "react";
import { useChatbotStore } from "@/store/chatbot-store";
import { ChatbotConfig } from "@/types/chatbot";

interface ChatbotContextType {
  initialize: (config?: Partial<ChatbotConfig>) => void;
  updateConfig: (config: Partial<ChatbotConfig>) => void;
}

const ChatbotContext = createContext<ChatbotContextType | undefined>(undefined);

interface ChatbotProviderProperties {
  children: ReactNode;
  config?: Partial<ChatbotConfig>;
}

export function ChatbotProvider({
  children,
  config = {},
}: ChatbotProviderProperties) {
  const { initialize: storeInitialize, updateConfig } = useChatbotStore();

  const initialize = useCallback(
    (configOverride?: Partial<ChatbotConfig>) => {
      storeInitialize(configOverride);
    },
    [storeInitialize]
  );

  useEffect(() => {
    // Only initialize if we have an API key
    if (config.geminiApiKey && config.geminiApiKey.trim() !== "") {
      initialize(config);
    }
  }, [config, initialize]);

  const contextValue: ChatbotContextType = {
    initialize,
    updateConfig,
  };

  return (
    <ChatbotContext.Provider value={contextValue}>
      {children}
    </ChatbotContext.Provider>
  );
}

export function useChatbotContext() {
  const context = useContext(ChatbotContext);
  if (context === undefined) {
    throw new Error("useChatbotContext must be used within a ChatbotProvider");
  }
  return context;
}
