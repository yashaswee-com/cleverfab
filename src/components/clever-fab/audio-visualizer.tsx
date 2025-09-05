import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import { Mic, MicOff, Send, X } from "lucide-react";
import { cn } from "@/lib/utils";

// Dynamically import AudioVisualizer to avoid SSR issues
const AudioVisualizer = dynamic(
  () =>
    import("react-audio-visualize").then(mod => ({
      default: mod.AudioVisualizer,
    })),
  { ssr: false }
);

interface CleverFABAudioVisualizerProps {
  isRecording: boolean;
  onStopRecording: () => void;
  onSendRecording: () => void;
  onCancelRecording: () => void;
  className?: string;
}

export function CleverFABAudioVisualizer({
  isRecording,
  onStopRecording,
  onSendRecording,
  onCancelRecording,
  className,
}: CleverFABAudioVisualizerProps) {
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Ensure we're on the client side
  useEffect(() => {
    setIsClient(true);
  }, []);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      const chunks: Blob[] = [];

      mediaRecorder.ondataavailable = event => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
      };

      mediaRecorder.start();
    } catch (error) {
      console.error("Failed to start recording:", error);
      onCancelRecording();
    }
  }, [onCancelRecording]);

  useEffect(() => {
    if (isRecording) {
      startRecording();
    } else {
      stopRecording();
    }

    return () => {
      if (streamRef.current) {
        for (const track of streamRef.current.getTracks()) {
          track.stop();
        }
      }
    };
  }, [isRecording, startRecording]);

  const stopRecording = () => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state === "recording"
    ) {
      mediaRecorderRef.current.stop();
    }

    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
  };

  const handleSend = () => {
    if (audioBlob) {
      onSendRecording();
      // Clean up
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
      setAudioBlob(null);
      setAudioUrl(null);
    }
  };

  const handleCancel = () => {
    onCancelRecording();
    // Clean up
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioBlob(null);
    setAudioUrl(null);
  };

  // Don't render anything on server side
  if (!isClient) {
    return null;
  }

  if (!isRecording && !audioBlob) {
    return null;
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        className={cn(
          "flex items-center gap-3 p-3 bg-muted/30 rounded-lg border",
          className
        )}
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.95 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        {/* Recording indicator */}
        <motion.div
          className="flex-shrink-0"
          animate={isRecording ? { scale: [1, 1.1, 1] } : {}}
          transition={{ duration: 1, repeat: Infinity }}
        >
          <div
            className={cn(
              "h-8 w-8 rounded-full flex items-center justify-center",
              isRecording
                ? "bg-destructive text-destructive-foreground"
                : "bg-primary text-primary-foreground"
            )}
          >
            {isRecording ? (
              <MicOff className="h-4 w-4" />
            ) : (
              <Mic className="h-4 w-4" />
            )}
          </div>
        </motion.div>

        {/* Audio visualizer */}
        <div className="flex-1 min-h-[40px] flex items-center">
          {isRecording ? (
            <div className="w-full h-8 flex items-center justify-center">
              <div className="flex items-center gap-1">
                {Array.from({ length: 20 }).map((_, index) => (
                  <motion.div
                    key={`audio-bar-${index}`}
                    className="w-1 bg-red-500 rounded-full"
                    animate={{
                      height: [4, 20, 4],
                    }}
                    transition={{
                      duration: 0.6,
                      repeat: Infinity,
                      delay: index * 0.1,
                      ease: "easeInOut",
                    }}
                  />
                ))}
              </div>
            </div>
          ) : audioBlob && isClient ? (
            <div className="w-full h-8 flex items-center">
              <AudioVisualizer
                blob={audioBlob}
                width={200}
                height={32}
                barWidth={2}
                gap={1}
                barColor="#3b82f6"
                barPlayedColor="#1d4ed8"
              />
            </div>
          ) : audioBlob ? (
            <div className="w-full h-8 flex items-center justify-center text-sm text-muted-foreground">
              Audio recorded
            </div>
          ) : null}
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          {audioBlob ? (
            <>
              <motion.button
                onClick={handleSend}
                className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                title="Send recording"
              >
                <Send className="h-4 w-4" />
              </motion.button>
              <motion.button
                onClick={handleCancel}
                className="h-8 w-8 rounded-full bg-muted text-muted-foreground flex items-center justify-center hover:bg-muted/80 transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                title="Cancel recording"
              >
                <X className="h-4 w-4" />
              </motion.button>
            </>
          ) : (
            <motion.button
              onClick={onStopRecording}
              className="h-8 w-8 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center hover:bg-destructive/90 transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              title="Stop recording"
            >
              <MicOff className="h-4 w-4" />
            </motion.button>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
