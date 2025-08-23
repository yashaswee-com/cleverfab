import { create } from "zustand";
import { persist } from "zustand/middleware";
import { v4 as uuidv4 } from "uuid";
import {
  CleverFABStore,
  ChatMessage,
  CleverFABConfig,
  DEFAULT_CONFIG,
  Attachment,
  APIError,
} from "@/types/clever-fab";
import { StorageManager } from "@/utils/storage";
import { GeminiService } from "@/lib/gemini";
import { MicrophoneService } from "@/lib/microphone";
import { AnalyticsService } from "@/lib/analytics";
import { FileUploadService } from "@/lib/file-upload";
import { ttsService } from "@/lib/tts";

interface CleverFABStoreState extends CleverFABStore {
  config: CleverFABConfig;
  geminiService: GeminiService | null;
  microphoneService: MicrophoneService | null;
  analyticsService: AnalyticsService | null;
  fileUploadService: FileUploadService | null;
  interimTranscript: string;
  pendingAttachments: Attachment[];
  initialize: (config?: Partial<CleverFABConfig>) => void;
  updateConfig: (config: Partial<CleverFABConfig>) => void;
  clearMessages: () => void;
  clearAnalytics: () => void;
  resetConfig: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  addErrorMessage: (
    error: string,
    errorCode?: string,
    errorTitle?: string
  ) => void;
}

export const useCleverFABStore = create<CleverFABStoreState>()(
  persist(
    (set, get) => ({
      // Initial state
      messages: [],
      aiState: "idle",
      microphoneState: {
        isListening: false,
        isPaused: false,
        isPermissionGranted: false,
        isSupported: false,
      },
      isOpen: false,
      isLoading: false,
      error: null,
      config: DEFAULT_CONFIG,
      geminiService: null,
      microphoneService: null,
      analyticsService: null,
      fileUploadService: null,
      interimTranscript: "",
      pendingAttachments: [],
      uploadProgress: [],
      analytics: {
        totalMessages: 0,
        totalTokens: 0,
        averageResponseTime: 0,
        voiceMessages: 0,
        fileUploads: 0,
        sessionStartTime: new Date(),
        lastActivity: new Date(),
      },

      // Initialize services
      initialize: (config: Partial<CleverFABConfig> = {}) => {
        const mergedConfig = { ...DEFAULT_CONFIG, ...config };

        if (!mergedConfig.geminiApiKey) {
          get().addErrorMessage(
            "Gemini API key is required",
            "API_KEY_MISSING",
            "Configuration Error"
          );
          return;
        }

        try {
          const geminiService = new GeminiService(
            mergedConfig.geminiApiKey,
            mergedConfig
          );
          const microphoneService = new MicrophoneService();
          const analyticsService = new AnalyticsService();
          const fileUploadService = new FileUploadService(mergedConfig);

          set({
            config: mergedConfig,
            geminiService,
            microphoneService,
            analyticsService,
            fileUploadService,
            microphoneState: microphoneService.getCurrentState(),
            error: null,
          });

          // Track session start
          analyticsService.trackSessionStart();

          // Load conversation history if enabled
          if (mergedConfig.enableConversationHistory) {
            const history = StorageManager.loadChatHistory();
            if (history.length > 0) {
              set({ messages: history });
            }
          }
        } catch (error: any) {
          get().addErrorMessage(
            error.message,
            "INITIALIZATION_ERROR",
            "Initialization Error"
          );
        }
      },

      // Message actions
      sendMessage: async (
        content: string,
        isVoice = false,
        attachments?: Attachment[]
      ) => {
        const { geminiService, config, messages, analyticsService } = get();

        if (!geminiService) {
          get().addErrorMessage(
            "Chatbot not initialized. Please check your API key.",
            "SERVICE_NOT_INITIALIZED",
            "Service Error"
          );
          return;
        }

        if (!content.trim() && (!attachments || attachments.length === 0))
          return;

        const userMessage: ChatMessage = {
          id: uuidv4(),
          content: content.trim(),
          role: "user",
          timestamp: new Date(),
          isVoice,
          attachments,
        };

        set({
          messages: [...messages, userMessage],
          aiState: "thinking",
          isLoading: true,
          error: null,
          interimTranscript: "",
          pendingAttachments: [],
        });

        try {
          // Track message sent
          analyticsService?.trackMessageSent(isVoice, attachments);

          // Get conversation history for context
          const conversationHistory = config.enableConversationHistory
            ? messages.slice(-config.maxHistoryLength!)
            : [];

          const startTime = Date.now();
          const response = await geminiService.sendMessage(
            content,
            conversationHistory
          );
          const processingTime = Date.now() - startTime;

          const assistantMessage: ChatMessage = {
            id: uuidv4(),
            content: response.text,
            role: "assistant",
            timestamp: new Date(),
            metadata: response.metadata,
          };

          const updatedMessages = [...get().messages, assistantMessage];

          set({
            messages: updatedMessages,
            aiState: "success",
            isLoading: false,
          });

          // Track AI response
          analyticsService?.trackAIResponse(
            processingTime,
            response.usage?.totalTokens || 0,
            response.metadata?.model || "unknown"
          );

          // Save to localStorage if enabled
          if (config.enableConversationHistory) {
            StorageManager.saveChatHistory(updatedMessages);
          }
        } catch (error: any) {
          set({
            aiState: "error",
            isLoading: false,
          });

          // Add error message to chat
          get().addErrorMessage(
            error.message || "Failed to send message",
            error.code || "SEND_MESSAGE_ERROR",
            "Message Error"
          );

          // Track error
          analyticsService?.trackError(error.message, "send_message");
        }
      },

      sendMessageStreaming: async (
        content: string,
        isVoice = false,
        attachments?: Attachment[]
      ) => {
        const { geminiService, config, messages, analyticsService } = get();

        if (!geminiService) {
          set({ error: "Chatbot not initialized. Please check your API key." });
          return;
        }

        if (!content.trim() && (!attachments || attachments.length === 0))
          return;

        const userMessage: ChatMessage = {
          id: uuidv4(),
          content: content.trim(),
          role: "user",
          timestamp: new Date(),
          isVoice,
          attachments,
        };

        const assistantMessageId = uuidv4();
        const assistantMessage: ChatMessage = {
          id: assistantMessageId,
          content: "",
          role: "assistant",
          timestamp: new Date(),
        };

        set({
          messages: [...messages, userMessage, assistantMessage],
          aiState: "thinking",
          isLoading: true,
          error: null,
          interimTranscript: "",
          pendingAttachments: [],
        });

        try {
          // Track message sent
          analyticsService?.trackMessageSent(isVoice, attachments);

          // Get conversation history for context
          const conversationHistory = config.enableConversationHistory
            ? messages.slice(-config.maxHistoryLength!)
            : [];

          const startTime = Date.now();
          let fullText = "";

          await geminiService.sendMessageStreaming(
            content,
            conversationHistory,
            {
              onChunk: (chunk: string) => {
                fullText += chunk;
                set(state => ({
                  messages: state.messages.map(msg =>
                    msg.id === assistantMessageId
                      ? { ...msg, content: fullText }
                      : msg
                  ),
                }));
              },
              onComplete: (text: string, metadata: any) => {
                const processingTime = Date.now() - startTime;
                const finalMessage: ChatMessage = {
                  id: assistantMessageId,
                  content: text,
                  role: "assistant",
                  timestamp: new Date(),
                  metadata: {
                    ...metadata,
                    processingTime,
                  },
                };

                set(state => ({
                  messages: state.messages.map(msg =>
                    msg.id === assistantMessageId ? finalMessage : msg
                  ),
                  aiState: "success",
                  isLoading: false,
                }));

                // Track AI response
                analyticsService?.trackAIResponse(
                  processingTime,
                  metadata.usage?.totalTokens || 0,
                  metadata.model || "unknown"
                );

                // Save to localStorage if enabled
                if (config.enableConversationHistory) {
                  const updatedMessages = get().messages.map(msg =>
                    msg.id === assistantMessageId ? finalMessage : msg
                  );
                  StorageManager.saveChatHistory(updatedMessages);
                }
              },
              onError: (error: APIError) => {
                set({
                  aiState: "error",
                  isLoading: false,
                });

                // Add error message to chat
                get().addErrorMessage(
                  error.message || "Failed to send message",
                  error.code || "STREAMING_ERROR",
                  "Streaming Error"
                );

                // Track error
                analyticsService?.trackError(
                  error.message,
                  "send_message_streaming"
                );
              },
            }
          );
        } catch (error: any) {
          set({
            aiState: "error",
            isLoading: false,
          });

          // Add error message to chat
          get().addErrorMessage(
            error.message || "Failed to send message",
            error.code || "STREAMING_ERROR",
            "Streaming Error"
          );

          // Track error
          analyticsService?.trackError(error.message, "send_message_streaming");
        }
      },

      clearConversation: () => {
        const { config } = get();
        set({ messages: [] });

        if (config.enableConversationHistory) {
          StorageManager.clearChatHistory();
        }
      },

      clearMessages: () => {
        set({ messages: [] });
      },

      clearAnalytics: () => {
        const { analyticsService } = get();
        analyticsService?.clearAnalytics();
      },

      resetConfig: () => {
        set({ config: DEFAULT_CONFIG });
        StorageManager.saveConfig(DEFAULT_CONFIG);
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      setError: (error: string | null) => {
        set({ error });
      },

      addErrorMessage: (
        error: string,
        errorCode?: string,
        errorTitle?: string
      ) => {
        const errorMessage: ChatMessage = {
          id: uuidv4(),
          content: error,
          role: "error",
          timestamp: new Date(),
          errorCode,
          errorTitle,
        };

        set(state => ({
          messages: [...state.messages, errorMessage],
          error: null, // Clear the global error state
        }));
      },

      // UI actions
      toggleChat: () => {
        set(state => ({ isOpen: !state.isOpen }));
      },

      openChat: () => {
        set({ isOpen: true });
      },

      closeChat: () => {
        // Stop any playing TTS when closing chat
        ttsService.stop();
        set({ isOpen: false });
      },

      // Voice actions
      startListening: async () => {
        const { microphoneService } = get();

        if (!microphoneService) {
          get().addErrorMessage(
            "Microphone service not available",
            "MICROPHONE_SERVICE_UNAVAILABLE",
            "Voice Service Error"
          );
          return;
        }

        const onTranscript = (transcript: string, isFinal: boolean) => {
          if (isFinal) {
            get().sendMessage(transcript, true);
          } else {
            set({ interimTranscript: transcript });
          }
        };

        const onError = (error: string) => {
          set({ error });
        };

        const newState = await microphoneService.startListening(
          onTranscript,
          onError
        );
        set({ microphoneState: newState });
      },

      stopListening: () => {
        const { microphoneService } = get();

        if (microphoneService) {
          const newState = microphoneService.stopListening();
          set({
            microphoneState: newState,
            interimTranscript: "",
          });
        }
      },

      pauseListening: () => {
        const { microphoneService } = get();

        if (microphoneService) {
          const newState = microphoneService.pauseListening();
          set({ microphoneState: newState });
        }
      },

      resumeListening: async () => {
        const { microphoneService } = get();

        if (!microphoneService) return;

        const onTranscript = (transcript: string, isFinal: boolean) => {
          if (isFinal) {
            get().sendMessage(transcript, true);
          } else {
            set({ interimTranscript: transcript });
          }
        };

        const onError = (error: string) => {
          get().addErrorMessage(error, "VOICE_ERROR", "Voice Input Error");
        };

        const newState = await microphoneService.resumeListening(
          onTranscript,
          onError
        );
        set({ microphoneState: newState });
      },

      // Error handling
      retryLastMessage: async () => {
        const { messages } = get();
        let lastUserMessage: ChatMessage | undefined;
        for (let i = messages.length - 1; i >= 0; i--) {
          if (messages[i].role === "user") {
            lastUserMessage = messages[i];
            break;
          }
        }

        if (lastUserMessage) {
          set({ error: null });
          await get().sendMessage(
            lastUserMessage.content,
            lastUserMessage.isVoice
          );
        }
      },

      clearError: () => {
        set({ error: null });
      },

      // Configuration
      updateConfig: (newConfig: Partial<CleverFABConfig>) => {
        const currentConfig = get().config;
        const updatedConfig = { ...currentConfig, ...newConfig };

        set({ config: updatedConfig });
        StorageManager.saveConfig(updatedConfig);

        // Reinitialize if API key changed and is not empty
        if (
          newConfig.geminiApiKey &&
          newConfig.geminiApiKey.trim() !== "" &&
          newConfig.geminiApiKey !== currentConfig.geminiApiKey
        ) {
          get().initialize(updatedConfig);
        }
      },

      // File upload actions
      uploadFile: async (
        file: File,
        onProgress?: (progress: number) => void
      ) => {
        const { fileUploadService, analyticsService } = get();

        if (!fileUploadService) {
          const errorMessage = "File upload service not available";
          get().addErrorMessage(
            errorMessage,
            "FILE_UPLOAD_SERVICE_UNAVAILABLE",
            "File Service Error"
          );
          throw new Error(errorMessage);
        }

        try {
          const attachment = await fileUploadService.uploadFile(
            file,
            progress => {
              // Update upload progress
              set(state => ({
                uploadProgress: state.uploadProgress.map(up =>
                  up.fileName === file.name ? { ...up, progress } : up
                ),
              }));
              // Call the provided progress callback
              onProgress?.(progress);
            }
          );

          // Track file upload
          analyticsService?.trackFileUpload(file.type, file.size);

          return attachment;
        } catch (error: any) {
          const errorMessage = `Upload failed: ${error.message}`;
          get().addErrorMessage(
            errorMessage,
            "UPLOAD_ERROR",
            "File Upload Error"
          );
          throw new Error(errorMessage);
        }
      },

      removeAttachment: (attachmentId: string) => {
        set(state => ({
          pendingAttachments: state.pendingAttachments.filter(
            att => att.id !== attachmentId
          ),
        }));
      },

      // Analytics
      trackEvent: (event: string, data?: any) => {
        const { analyticsService } = get();
        analyticsService?.trackEvent(event, data);
      },

      getAnalytics: () => {
        const { analyticsService } = get();
        return analyticsService?.getAnalytics() || get().analytics;
      },

      // TTS actions
      stopTTS: () => {
        ttsService.stop();
      },

      getTTSState: () => {
        return ttsService.getPlayingState();
      },

      isTTSSupported: () => {
        return ttsService.isSupported();
      },
    }),
    {
      name: "clever-fab-storage",
      partialize: state => ({
        messages: state.messages,
        config: state.config,
      }),
    }
  )
);
