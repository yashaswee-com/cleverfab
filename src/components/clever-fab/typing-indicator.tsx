import { motion } from "framer-motion";
import { useEffect } from "react";
import { audioManager } from "@/lib/audio";
import { CleverFABAvatar } from "./avatar";
import { useCleverFABStore } from "@/store/clever-fab-store";

export function CleverFABTypingIndicator() {
  const { config } = useCleverFABStore();

  useEffect(() => {
    const playTypingSound = async () => {
      await audioManager.playTyping();
    };

    const interval = setInterval(playTypingSound, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      className="clever-fab-typing-indicator"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      <div className="clever-fab-message assistant">
        <div className="clever-fab-message-content">
          <div className="flex items-start gap-3">
            <CleverFABAvatar
              avatar={config.avatar}
              name={config.name}
              role="assistant"
              size="sm"
            />
            <div className="flex items-center gap-1">
              {[0, 1, 2].map((_, index) => (
                <motion.div
                  key={`typing-dot-${index}`}
                  className="clever-fab-typing-dot"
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
