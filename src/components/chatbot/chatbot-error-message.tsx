import { motion } from "framer-motion";
import { AlertCircle, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ChatbotAvatar } from "./chatbot-avatar";
import { useChatbotStore } from "@/store/chatbot-store";

interface ChatbotErrorMessageProperties {
  error: string;
  errorCode?: string;
  errorTitle?: string;
  onDismiss?: () => void;
}

export function ChatbotErrorMessage({ 
  error, 
  errorCode, 
  errorTitle = "Error",
  onDismiss 
}: ChatbotErrorMessageProperties) {
  const { config } = useChatbotStore();

  return (
    <motion.div
      className="chatbot-message assistant"
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.3,
        ease: "easeOut",
        type: "spring",
        stiffness: 100,
        damping: 15,
      }}
      layout
    >
      <motion.div
        className="chatbot-message-content"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1, duration: 0.2 }}
      >
        <div className="flex items-start gap-3">
          <ChatbotAvatar
            avatar={config.avatar}
            name={config.name}
            role="assistant"
            size="sm"
          />
          <div className="flex items-start gap-2 flex-1">
            <div className="flex-1">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="text-sm font-medium text-red-700 dark:text-red-300">
                            {errorTitle}
                          </h4>
                          {errorCode && (
                            <span className="text-xs bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-2 py-0.5 rounded font-mono">
                              {errorCode}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-red-600 dark:text-red-400 whitespace-pre-wrap">
                          {error}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                {onDismiss && (
                  <button
                    onClick={onDismiss}
                    className="p-1 text-red-400 hover:text-red-600 dark:hover:text-red-300 rounded transition-colors"
                    aria-label="Dismiss error"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
