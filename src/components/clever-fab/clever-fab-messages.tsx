import { useEffect, useRef } from "react";
import { useCleverFABStore } from "@/store/clever-fab-store";
import { CleverFABMessage } from "./clever-fab-message";
import { CleverFABTypingIndicator } from "./clever-fab-typing-indicator";
import { CleverFABWelcome } from "./clever-fab-welcome";

export function CleverFABMessages() {
  const { messages, aiState, interimTranscript } = useCleverFABStore();

  const messagesEndReference = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndReference.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, aiState, interimTranscript]);

  return (
    <div className="clever-fab-messages-container">
      {messages.length === 0 && aiState !== "thinking" && <CleverFABWelcome />}

      {messages.map(message => (
        <CleverFABMessage key={message.id} message={message} />
      ))}

      {/* Show interim transcript while voice input is active */}
      {interimTranscript && (
        <div className="clever-fab-message user">
          <div className="clever-fab-message-content">
            <p className="text-muted-foreground italic">
              &quot;{interimTranscript}&quot;
            </p>
            <p className="text-xs text-muted-foreground mt-1">Listening...</p>
          </div>
        </div>
      )}

      {/* Show typing indicator when AI is thinking */}
      {aiState === "thinking" && <CleverFABTypingIndicator />}

      {/* Invisible div for auto-scrolling */}
      <div ref={messagesEndReference} />
    </div>
  );
}
