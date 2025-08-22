"use client";

import { motion } from "framer-motion";
import { useEffect } from "react";
import { audioManager } from "@/lib/audio";
import { ChatbotAvatar } from "./chatbot-avatar";
import { useChatbotStore } from "@/store/chatbot-store";

export function ChatbotTypingIndicator() {
  const { config } = useChatbotStore();

  useEffect(() => {
    const playTypingSound = async () => {
      await audioManager.playTyping();
    };

    const interval = setInterval(playTypingSound, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      className="chatbot-typing-indicator"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      <div className="chatbot-message assistant">
        <div className="chatbot-message-content">
          <div className="flex items-start gap-3">
            <ChatbotAvatar
              avatar={config.avatar}
              name={config.name}
              role="assistant"
              size="sm"
            />
            <div className="flex items-center gap-1">
              {[0, 1, 2].map(index => (
                <motion.div
                  key={index}
                  className="chatbot-typing-dot"
                  animate={{
                    y: [0, -8, 0],
                    scale: [1, 1.2, 1],
                  }}
                  transition={{
                    duration: 0.6,
                    repeat: Infinity,
                    delay: index * 0.2,
                    ease: "easeInOut",
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
