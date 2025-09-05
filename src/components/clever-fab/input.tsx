import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Mic, MicOff, Loader2, Paperclip } from "lucide-react";
import { useCleverFABStore } from "@/store/clever-fab-store";
import { CleverFABFileUpload } from "./file-upload";
import { CleverFABScrollButton } from "./scroll-button";
import { CleverFABAudioVisualizer } from "./audio-visualizer";
import { Attachment } from "@/types/clever-fab";
import { cn } from "@/lib/utils";
import { audioManager } from "@/lib/audio";

export function CleverFABInput() {
  const {
    sendMessageStreaming,
    startListening,
    stopListening,
    microphoneState,
    isLoading,
    config,
    isOpen,
  } = useCleverFABStore();

  const [inputValue, setInputValue] = useState("");
  const [isComposing, setIsComposing] = useState(false);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const textareaReference = useRef<HTMLTextAreaElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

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

  // Auto-focus textarea when chat opens
  useEffect(() => {
    if (isOpen && textareaReference.current) {
      // Small delay to ensure the component is fully rendered
      const timer = setTimeout(() => {
        textareaReference.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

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

    try {
      await sendMessageStreaming(message, false, attachments);
      await audioManager.playMessageSent();
    } catch {
      await audioManager.playError();
    }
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
      setIsRecording(false);
      await audioManager.playRecordingStop();
    } else {
      setIsRecording(true);
      await startListening();
      await audioManager.playRecordingStart();
    }
  };

  const handleStopRecording = () => {
    stopListening();
    setIsRecording(false);
  };

  const handleSendRecording = async () => {
    // Here you would typically send the audio blob to your backend
    // For now, we'll just stop recording
    setIsRecording(false);
    stopListening();
    await audioManager.playMessageSent();
  };

  const handleCancelRecording = async () => {
    setIsRecording(false);
    stopListening();
    await audioManager.playError();
  };

  const handleFileUploadToggle = () => {
    setShowFileUpload(!showFileUpload);
  };

  const handleAttachmentsChange = (newAttachments: Attachment[]) => {
    setAttachments(newAttachments);
  };

  return (
    <div className="clever-fab-input-container relative">
      {/* File Upload Section */}
      {showFileUpload && (
        <div className="mb-4">
          <CleverFABFileUpload
            onAttachmentsChange={handleAttachmentsChange}
            disabled={isLoading}
          />
        </div>
      )}

      <AnimatePresence mode="wait">
        {isRecording && config.enableVoiceInput && isVoiceSupported ? (
          <CleverFABAudioVisualizer
            isRecording={isRecording}
            onStopRecording={handleStopRecording}
            onSendRecording={handleSendRecording}
            onCancelRecording={handleCancelRecording}
          />
        ) : (
          <motion.div
            className="clever-fab-input"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <textarea
              ref={textareaReference}
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              onCompositionStart={() => setIsComposing(true)}
              onCompositionEnd={() => setIsComposing(false)}
              placeholder={config.placeholder || "Type your message..."}
              className="clever-fab-textarea"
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
                    "clever-fab-voice-button",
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
                <motion.button
                  onClick={handleVoiceToggle}
                  disabled={isLoading}
                  className={cn(
                    "clever-fab-voice-button",
                    isListening && "listening"
                  )}
                  title={isListening ? "Stop listening" : "Start voice input"}
                  aria-label={
                    isListening ? "Stop listening" : "Start voice input"
                  }
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  animate={isListening ? { scale: [1, 1.1, 1] } : {}}
                  transition={{
                    scale: { duration: 0.2 },
                    repeat: isListening ? Infinity : 0,
                    duration: 1.5,
                  }}
                >
                  <AnimatePresence mode="wait">
                    {isListening ? (
                      <motion.div
                        key="mic-off"
                        initial={{ rotate: -90, opacity: 0 }}
                        animate={{ rotate: 0, opacity: 1 }}
                        exit={{ rotate: 90, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <MicOff className="h-4 w-4" />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="mic"
                        initial={{ rotate: 90, opacity: 0 }}
                        animate={{ rotate: 0, opacity: 1 }}
                        exit={{ rotate: -90, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <Mic className="h-4 w-4" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.button>
              )}

              {/* Send Button */}
              <motion.button
                onClick={handleSend}
                disabled={!canSend}
                className={cn(
                  "clever-fab-send-button",
                  !canSend && "opacity-50 cursor-not-allowed"
                )}
                title="Send message"
                aria-label="Send message"
                whileHover={canSend ? { scale: 1.1 } : {}}
                whileTap={canSend ? { scale: 0.95 } : {}}
              >
                <AnimatePresence mode="wait">
                  {isLoading ? (
                    <motion.div
                      key="loading"
                      initial={{ rotate: 0 }}
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 1,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    >
                      <Loader2 className="h-4 w-4" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="send"
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Send className="h-4 w-4" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scroll to bottom button */}
      <CleverFABScrollButton messagesContainerRef={messagesContainerRef} />
    </div>
  );
}
