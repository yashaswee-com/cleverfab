"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Mic, MicOff, Loader2, Paperclip } from "lucide-react";
import { useChatbotStore } from "@/store/chatbot-store";
import { ChatbotFileUpload } from "./chatbot-file-upload";
import { Attachment } from "@/types/chatbot";
import { cn } from "@/lib/utils";

export function ChatbotInput() {
  const {
    sendMessage,
    startListening,
    stopListening,
    microphoneState,
    isLoading,
    config,
  } = useChatbotStore();

  const [inputValue, setInputValue] = useState("");
  const [isComposing, setIsComposing] = useState(false);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const textareaReference = useRef<HTMLTextAreaElement>(null);

  const { isListening, isSupported: isVoiceSupported } = microphoneState;
  const canSend =
    (inputValue.trim() || attachments.length > 0) && !isLoading && !isComposing;

  // Auto-resize textarea
  useEffect(() => {
    if (textareaReference.current) {
      textareaReference.current.style.height = "auto";
      textareaReference.current.style.height = `${Math.min(textareaReference.current.scrollHeight, 120)}px`;
    }
  }, [inputValue]);

  const handleSend = async () => {
    if (!canSend) return;

    const message = inputValue.trim();
    setInputValue("");
    setAttachments([]);
    setShowFileUpload(false);

    // Reset textarea height
    if (textareaReference.current) {
      textareaReference.current.style.height = "auto";
    }

    await sendMessage(message, false, attachments);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleVoiceToggle = async () => {
    if (isListening) {
      stopListening();
    } else {
      await startListening();
    }
  };

  const handleFileUploadToggle = () => {
    setShowFileUpload(!showFileUpload);
  };

  const handleAttachmentsChange = (newAttachments: Attachment[]) => {
    setAttachments(newAttachments);
  };

  return (
    <div className="chatbot-input-container">
      {/* File Upload Section */}
      {showFileUpload && (
        <div className="mb-4">
          <ChatbotFileUpload
            onAttachmentsChange={handleAttachmentsChange}
            disabled={isLoading}
          />
        </div>
      )}

      <div className="chatbot-input">
        <textarea
          ref={textareaReference}
          value={inputValue}
          onChange={e => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onCompositionStart={() => setIsComposing(true)}
          onCompositionEnd={() => setIsComposing(false)}
          placeholder={config.placeholder || "Type your message..."}
          className="chatbot-textarea"
          rows={1}
          disabled={isLoading}
        />

        <div className="flex items-center gap-1">
          {/* File Upload Button */}
          {config.enableFileUpload && (
            <button
              onClick={handleFileUploadToggle}
              disabled={isLoading}
              className={cn(
                "chatbot-voice-button",
                showFileUpload && "bg-primary text-primary-foreground"
              )}
              title="Attach files"
              aria-label="Attach files"
            >
              <Paperclip className="h-4 w-4" />
            </button>
          )}

          {/* Voice Input Button */}
          {config.enableVoiceInput && isVoiceSupported && (
            <button
              onClick={handleVoiceToggle}
              disabled={isLoading}
              className={cn("chatbot-voice-button", isListening && "listening")}
              title={isListening ? "Stop listening" : "Start voice input"}
              aria-label={isListening ? "Stop listening" : "Start voice input"}
            >
              {isListening ? (
                <MicOff className="h-4 w-4" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </button>
          )}

          {/* Send Button */}
          <button
            onClick={handleSend}
            disabled={!canSend}
            className={cn(
              "chatbot-send-button",
              !canSend && "opacity-50 cursor-not-allowed"
            )}
            title="Send message"
            aria-label="Send message"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
