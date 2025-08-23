import { motion } from "framer-motion";
import { useCleverFABStore } from "@/store/clever-fab-store";
import { CleverFABAvatar } from "./clever-fab-avatar";
import { CleverFABMarkdown } from "./clever-fab-markdown";
import { CleverFABCopyButton } from "./clever-fab-copy-button";

export function CleverFABWelcome() {
  const { config } = useCleverFABStore();

  return (
    <motion.div
      className="clever-fab-message assistant"
      initial={{ opacity: 0, y: 30, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.5,
        ease: "easeOut",
        type: "spring",
        stiffness: 100,
        damping: 15,
      }}
    >
      <motion.div
        className="clever-fab-message-content"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.3 }}
      >
        <div className="flex items-start gap-3">
          <CleverFABAvatar
            avatar={config.avatar}
            name={config.name}
            role="assistant"
            size="sm"
          />
          <div className="flex-1">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                {config.enableMarkdown ? (
                  <CleverFABMarkdown
                    content={
                      config.welcomeMessage ||
                      "Hello! I'm here to help. What would you like to know?"
                    }
                    className="text-muted-foreground"
                  />
                ) : (
                  <motion.p
                    className="text-muted-foreground"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4, duration: 0.4 }}
                  >
                    {config.welcomeMessage ||
                      "Hello! I'm here to help. What would you like to know?"}
                  </motion.p>
                )}
              </div>
              <CleverFABCopyButton
                content={
                  config.welcomeMessage ||
                  "Hello! I'm here to help. What would you like to know?"
                }
                className="flex-shrink-0 mt-1"
              />
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
