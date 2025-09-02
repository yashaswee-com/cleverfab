import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Volume2, VolumeX } from "lucide-react";
import { useCleverFABStore } from "@/store/clever-fab-store";
import { CleverFABAnalytics } from "./analytics";
import { CleverFABAvatar } from "./avatar";
import { CleverFABRAGToggle } from "./rag-toggle";
import { audioManager } from "@/lib/audio";

export function CleverFABHeader() {
  const { config, clearConversation, messages } = useCleverFABStore();

  const [showAnalytics, setShowAnalytics] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const hasMessages = messages.length > 0;

  // Sync mute state with audio manager
  useEffect(() => {
    setIsMuted(audioManager.getMuted());
  }, []);

  const handleMuteToggle = () => {
    const newMutedState = audioManager.toggleMute();
    setIsMuted(newMutedState);
  };

  return (
    <>
      <div className="clever-fab-header">
        <div className="flex items-center gap-3 flex-1">
          <CleverFABAvatar
            avatar={config.avatar}
            name={config.name}
            role="assistant"
            size="md"
          />
          <div>
            <h3 className="font-semibold text-foreground">
              {config.name || config.title || "Chat with me"}
            </h3>
            {config.subtitle && (
              <p className="text-xs text-muted-foreground">{config.subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* RAG Toggle */}
          <CleverFABRAGToggle />

          {/* Mute Button */}
          <motion.button
            onClick={handleMuteToggle}
            className="clever-fab-clear-button p-1"
            title={isMuted ? "Unmute sounds" : "Mute sounds"}
            aria-label={isMuted ? "Unmute sounds" : "Mute sounds"}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <AnimatePresence mode="wait">
              {isMuted ? (
                <motion.div
                  key="muted"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.2 }}
                >
                  <VolumeX className="h-4 w-4 text-destructive" />
                </motion.div>
              ) : (
                <motion.div
                  key="unmuted"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.2 }}
                >
                  <Volume2 className="h-4 w-4" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>

          {/* Analytics Button */}
          {/* {config.enableAnalytics && (
            <button
              onClick={() => setShowAnalytics(true)}
              className="clever-fab-clear-button p-1"
              title="View analytics"
              aria-label="View analytics"
            >
              <BarChart3 className="h-4 w-4" />
            </button>
          )} */}

          {hasMessages && (
            <button
              onClick={clearConversation}
              className="clever-fab-clear-button p-1"
              title="Clear conversation"
              aria-label="Clear conversation"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Analytics Modal */}
      <CleverFABAnalytics
        isOpen={showAnalytics}
        onClose={() => setShowAnalytics(false)}
      />
    </>
  );
}
