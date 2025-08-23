import { useState, useRef, useEffect } from "react";
import { useChatbotStore } from "@/store/chatbot-store";
import { ChatbotButton } from "@/components/chatbot/chatbot-button";
import { ChatbotWindow } from "@/components/chatbot/chatbot-window";
import { ttsService } from "@/lib/tts";

export function Chatbot() {
  const { isOpen, toggleChat, config, error, clearError } = useChatbotStore();

  const [isMobile, setIsMobile] = useState(false);
  const containerReference = useRef<HTMLDivElement>(null);

  // Handle responsive design
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Clear error after 5 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        clearError();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, clearError]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Cmd/Ctrl + C to toggle chat
      if ((event.metaKey || event.ctrlKey) && event.key === "c") {
        event.preventDefault();
        toggleChat();
      }

      // Escape to close chat
      if (event.key === "Escape" && isOpen) {
        event.preventDefault();
        toggleChat();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, toggleChat]);

  // Cleanup TTS when component unmounts or chat closes
  useEffect(() => {
    return () => {
      ttsService.stop();
    };
  }, []);

  // Stop TTS when chat closes
  useEffect(() => {
    if (!isOpen) {
      ttsService.stop();
    }
  }, [isOpen]);

  // Don't render if no API key
  if (!config.geminiApiKey) {
    return null;
  }

  const position = isMobile ? config.position.mobile : config.position.desktop;

  return (
    <div
      ref={containerReference}
      className="chatbot-container"
      style={{
        bottom: position.bottom,
        right: position.right,
      }}
    >
      {/* Chat Window */}
      {isOpen && <ChatbotWindow />}

      {/* Floating Action Button */}
      <ChatbotButton onClick={toggleChat} isOpen={isOpen} />

      {/* Error Toast */}
      {error && (
        <div className="fixed top-4 right-4 z-50 max-w-sm">
          <div className="chatbot-error">
            <div className="flex items-center justify-between">
              <span>{error}</span>
              <button
                onClick={clearError}
                className="ml-2 text-destructive hover:text-destructive/80"
              >
                ×
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
