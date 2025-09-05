import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, Pause } from "lucide-react";
import { cn } from "@/lib/utils";
import { ttsService } from "@/lib/tts";

interface CleverFABTTSButtonProps {
  content: string;
  messageId: string;
  className?: string;
  disabled?: boolean;
}

export function CleverFABTTSButton({
  content,
  messageId,
  className,
  disabled = false,
}: CleverFABTTSButtonProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    // Check if TTS is supported
    setIsSupported(ttsService.isSupported());

    // Set up interval to check playing state
    const interval = setInterval(() => {
      const state = ttsService.getPlayingState();
      const isThisMessageActive = ttsService.isMessageActive(messageId);

      setIsPlaying(state.isPlaying && isThisMessageActive);
      setIsPaused(!state.isPlaying && isThisMessageActive);
    }, 100);

    return () => clearInterval(interval);
  }, [messageId]);

  const handleTogglePlayPause = () => {
    if (!isSupported || disabled || !content.trim()) return;

    ttsService.togglePlayPause(content, messageId, {
      rate: 1,
      pitch: 1,
      volume: 1,
    });
  };

  if (!isSupported) {
    return null;
  }

  const isActive = isPlaying || isPaused;

  return (
    <motion.button
      onClick={handleTogglePlayPause}
      disabled={disabled || !content.trim()}
      className={cn(
        "p-1.5 rounded-md transition-colors",
        isActive
          ? "bg-blue-100 hover:bg-blue-200 text-blue-600 dark:bg-blue-900/30 dark:hover:bg-blue-900/50 dark:text-blue-300"
          : "hover:bg-muted/80 text-muted-foreground hover:text-foreground",
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
      whileHover={{ scale: disabled ? 1 : 1.05 }}
      whileTap={{ scale: disabled ? 1 : 0.95 }}
      title={
        isPlaying ? "Pause audio" : isPaused ? "Resume audio" : "Play audio"
      }
      aria-label={
        isPlaying ? "Pause audio" : isPaused ? "Resume audio" : "Play audio"
      }
    >
      <AnimatePresence mode="wait">
        {isPlaying ? (
          <motion.div
            key="pause"
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 90 }}
            transition={{ duration: 0.2 }}
            className="text-blue-600 dark:text-blue-300"
          >
            <Pause className="h-3 w-3" />
          </motion.div>
        ) : isPaused ? (
          <motion.div
            key="resume"
            initial={{ scale: 0, rotate: 90 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: -90 }}
            transition={{ duration: 0.2 }}
            className="text-blue-600 dark:text-blue-300"
          >
            <Volume2 className="h-3 w-3" />
          </motion.div>
        ) : (
          <motion.div
            key="play"
            initial={{ scale: 0, rotate: 90 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: -90 }}
            transition={{ duration: 0.2 }}
            className="text-muted-foreground hover:text-foreground"
          >
            <Volume2 className="h-3 w-3" />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
