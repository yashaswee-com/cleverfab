import { useState, useEffect, useCallback, RefObject } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { audioManager } from "@/lib/audio";

interface CleverFABScrollButtonProps {
  messagesContainerRef?: RefObject<HTMLDivElement | null>;
}

export function CleverFABScrollButton({
  messagesContainerRef,
}: CleverFABScrollButtonProps) {
  const [isVisible, setIsVisible] = useState(false);

  const scrollToBottom = useCallback(async () => {
    const container =
      messagesContainerRef?.current ||
      (document.querySelector(
        ".clever-fab-messages-container"
      ) as HTMLDivElement);
    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth",
      });
      await audioManager.playScroll();
    }
  }, [messagesContainerRef]);

  useEffect(() => {
    // Find the messages container from the parent
    const container =
      messagesContainerRef?.current ||
      (document.querySelector(
        ".clever-fab-messages-container"
      ) as HTMLDivElement);
    if (!container) return;

    const checkScrollPosition = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const isScrolledUp = scrollTop + clientHeight < scrollHeight - 200;
      setIsVisible(isScrolledUp);
    };

    // Check initial position
    checkScrollPosition();

    // Add scroll listener
    container.addEventListener("scroll", checkScrollPosition);

    // Check on resize
    window.addEventListener("resize", checkScrollPosition);

    return () => {
      container.removeEventListener("scroll", checkScrollPosition);
      window.removeEventListener("resize", checkScrollPosition);
    };
  }, [messagesContainerRef]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          onClick={scrollToBottom}
          className="clever-fab-scroll-button"
          aria-label="Scroll to bottom"
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 20 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 20,
          }}
        >
          <motion.div
            animate={{ y: [0, -2, 0] }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <ChevronDown className="h-4 w-4" />
          </motion.div>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
