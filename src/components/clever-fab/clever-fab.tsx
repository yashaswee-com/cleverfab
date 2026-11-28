import { useState, useRef, useEffect } from "react";
import { useCleverFABStore } from "@/store/clever-fab-store";
import { CleverFABButton } from "@/components/clever-fab/button";
import { CleverFABWindow } from "@/components/clever-fab/window";
import { ttsService } from "@/lib/tts";

/**
 * CleverFAB - The main floating action button component
 * Provides a chat interface with AI capabilities, voice input/output, and file upload
 */
export function CleverFAB() {
  const { isOpen, toggleChat, config } = useCleverFABStore();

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

  // Error messages are now displayed in the chat, no need for auto-clearing

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Cmd/Ctrl + C to toggle chat
      if ((event.metaKey || event.ctrlKey) && event.key === "b") {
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

  const hasTransport =
    Boolean(config.chatEndpoint) || config.demoMode || Boolean(config.apiKey);

  if (!hasTransport) {
    return null;
  }

  const position = isMobile ? config.position.mobile : config.position.desktop;

  return (
    <div
      ref={containerReference}
      className="clever-fab-container"
      style={{
        bottom: position.bottom,
        right: position.right,
      }}
    >
      {/* Chat Window */}
      {isOpen && <CleverFABWindow />}

      {/* Floating Action Button */}
      <CleverFABButton onClick={toggleChat} isOpen={isOpen} />

      {/* Error messages are now displayed in the chat */}
    </div>
  );
}
