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
  Widget,
  CustomComponents,
  CustomMessages,
  WidgetProps,
} from "@/types/clever-fab";
import { StorageManager } from "@/utils/storage";
import { LLMService } from "@/lib/llm-service";
import { MicrophoneService } from "@/lib/microphone";
import { AnalyticsService } from "@/lib/analytics";
import { FileUploadService } from "@/lib/file-upload";
import { ttsService } from "@/lib/tts";
import { WidgetRegistry } from "@/lib/widget-registry";
import { ActionProvider } from "@/lib/action-provider";
import { MessageParser } from "@/lib/message-parser";
import { createChatBotMessage, createCustomMessage } from "@/lib/message-utils";
import { WIDGET_REGISTRY } from "@/components/widgets";
import { RAGService } from "@/lib/rag-service";
import { CleverFABService } from "@/lib/clever-fab-service";
import { AgentService } from "@/lib/agent-service";

interface CleverFABStoreState extends CleverFABStore {
  config: CleverFABConfig;
  cleverFABService: CleverFABService | null;
  llmService: LLMService | null;
  microphoneService: MicrophoneService | null;
  ragService: RAGService | null;
  agentService: AgentService | null;
  analyticsService: AnalyticsService | null;
  fileUploadService: FileUploadService | null;
  widgetRegistry: WidgetRegistry | null;
  actionProvider: ActionProvider | null;
  messageParser: MessageParser | null;
  customComponents: CustomComponents | null;
  customMessages: CustomMessages | null;
  interimTranscript: string;
  pendingAttachments: Attachment[];
  initialize: (config?: Partial<CleverFABConfig>) => Promise<void>;
  updateConfig: (config: Partial<CleverFABConfig>) => Promise<void>;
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
  // Widget system methods
  registerWidget: (widget: Widget) => void;
  getWidget: (widgetName: string) => React.ReactElement | null;
  addAction: (name: string, action: (...args: any[]) => void) => void;
  parseMessage: (message: string) => void;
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
      cleverFABService: null,
      llmService: null,
      microphoneService: null,
      ragService: null,
      agentService: null,
      analyticsService: null,
      fileUploadService: null,
      widgetRegistry: null,
      actionProvider: null,
      messageParser: null,
      customComponents: null,
      customMessages: null,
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
      ragState: {
        isEnabled: false,
        isProcessing: false,
        documentsCount: 0,
        vectorStoreReady: false,
      },
      agentState: {
        isEnabled: false,
        isProcessing: false,
        agentLoaded: false,
      },

      // Initialize services
      initialize: async (config: Partial<CleverFABConfig> = {}) => {
        const mergedConfig = { ...DEFAULT_CONFIG, ...config };
        if (
          config.chatEndpoint === undefined &&
          (config.apiKey || config.llmProvider === "ollama")
        ) {
          mergedConfig.chatEndpoint = undefined;
        }

        if (
          !mergedConfig.apiKey &&
          !mergedConfig.chatEndpoint &&
          !mergedConfig.demoMode &&
          mergedConfig.llmProvider !== "ollama"
        ) {
          get().addErrorMessage(
            `${mergedConfig.llmProvider} API key or chat endpoint is required`,
            "API_KEY_MISSING",
            "Configuration Error"
          );
          return;
        }

        try {
          // Create and initialize CleverFABService
          const cleverFABService = new CleverFABService(mergedConfig);
          await cleverFABService.initialize();

          // Get services from CleverFABService
          const llmService = cleverFABService.getLLMService();
          const ragService = cleverFABService.getRAGService();
          const agentService = cleverFABService.getAgentService();

          if (!llmService) {
            throw new Error("Failed to initialize LLM service");
          }

          const microphoneService = new MicrophoneService();
          const analyticsService = new AnalyticsService();
          const fileUploadService = new FileUploadService(mergedConfig);

          // Create action provider first
          const actionProvider = new ActionProvider(
            createChatBotMessage,
            setStateFunc => set(setStateFunc as any),
            createCustomMessage,
            { current: get() } as any
          );

          // Initialize widget system
          const widgetRegistry = new WidgetRegistry(
            setStateFunc => set(setStateFunc),
            actionProvider
          );

          // Register default widgets
          for (const [name, widgetFunc] of Object.entries(WIDGET_REGISTRY)) {
            widgetRegistry.addWidget({
              widgetName: name,
              widgetFunc: widgetFunc as (
                props: WidgetProps
              ) => React.ReactElement,
            });
          }

          // Register custom widgets from config
          if (mergedConfig.widgets) {
            for (const widget of mergedConfig.widgets) {
              widgetRegistry.addWidget(widget);
            }
          }

          // Add default actions
          actionProvider.addAction("handleHello", () => {
            actionProvider.addChatBotMessage("Hello! Nice to meet you.");
          });

          actionProvider.addAction("handleGoodbye", () => {
            actionProvider.addChatBotMessage("Goodbye! Have a great day!");
          });

          actionProvider.addAction("handleHelp", () => {
            actionProvider.addChatBotMessage(
              "I'm here to help! What can I assist you with?"
            );
          });

          actionProvider.addAction("handleDogPicture", () => {
            actionProvider.addChatBotMessage(
              "Here's a nice dog picture for you!",
              {
                widget: "dogPicture",
              }
            );
          });

          actionProvider.addAction("handleCalculator", () => {
            actionProvider.addChatBotMessage("Here's a calculator for you!", {
              widget: "calculator",
            });
          });

          actionProvider.addAction("handleWeather", () => {
            actionProvider.addChatBotMessage(
              "I can help you with weather information!",
              {
                widget: "customMessage",
                widgetProps: {
                  title: "🌤️ Weather",
                  content: "Weather widget functionality coming soon!",
                },
              }
            );
          });

          // Add sendMessage action
          actionProvider.addAction("sendMessage", (message: string) => {
            get().sendMessage(message);
          });

          // Create message parser
          const messageParser = new MessageParser(actionProvider, {
            current: get(),
          } as any);

          set({
            config: mergedConfig,
            cleverFABService,
            llmService,
            microphoneService,
            ragService,
            agentService,
            analyticsService,
            fileUploadService,
            widgetRegistry,
            actionProvider,
            messageParser,
            customComponents: mergedConfig.customComponents || null,
            customMessages: mergedConfig.customMessages || null,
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

          // Add initial messages if configured
          if (mergedConfig.initialMessages) {
            const initialMessages = mergedConfig.initialMessages.map(msg => ({
              ...msg,
              id: uuidv4(),
              timestamp: new Date(),
            }));
            set({ messages: [...get().messages, ...initialMessages] });
          }
        } catch (error: any) {
          const errorMessage =
            error.message || "Failed to initialize CleverFAB";
          const errorCode = error.code || "INITIALIZATION_ERROR";
          get().addErrorMessage(
            errorMessage,
            errorCode,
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
        const { llmService, config, messages, analyticsService } = get();

        if (!llmService) {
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
          const response = await llmService.sendMessage(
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
        const { llmService, config, messages, analyticsService } = get();

        if (!llmService) {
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

          await llmService.sendMessageStreaming(content, conversationHistory, {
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
          });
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
      updateConfig: async (newConfig: Partial<CleverFABConfig>) => {
        const currentConfig = get().config;
        const updatedConfig = { ...currentConfig, ...newConfig };

        set({ config: updatedConfig });
        StorageManager.saveConfig(updatedConfig);

        const transportChanged =
          newConfig.apiKey !== undefined &&
          newConfig.apiKey !== currentConfig.apiKey;
        const endpointChanged =
          newConfig.chatEndpoint !== undefined &&
          newConfig.chatEndpoint !== currentConfig.chatEndpoint;
        const modeChanged =
          newConfig.demoMode !== undefined &&
          newConfig.demoMode !== currentConfig.demoMode;

        if (
          transportChanged ||
          endpointChanged ||
          modeChanged ||
          (newConfig.llmProvider !== undefined &&
            newConfig.llmProvider !== currentConfig.llmProvider)
        ) {
          await get().initialize(updatedConfig);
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

      // Widget system methods
      registerWidget: (widget: Widget) => {
        const { widgetRegistry } = get();
        if (widgetRegistry) {
          widgetRegistry.addWidget(widget);
        }
      },

      getWidget: (widgetName: string) => {
        const { widgetRegistry, messages, aiState } = get();
        if (!widgetRegistry) return null;

        return widgetRegistry.getWidget(widgetName, {
          messages,
          aiState,
          scrollIntoView: () => {
            // Scroll to bottom implementation
            const messagesContainer = document.querySelector(
              ".messages-container"
            );
            if (messagesContainer) {
              messagesContainer.scrollTop = messagesContainer.scrollHeight;
            }
          },
        });
      },

      addAction: (name: string, action: (...args: any[]) => void) => {
        const { actionProvider } = get();
        if (actionProvider) {
          actionProvider.addAction(name, action);
        }
      },

      parseMessage: (message: string) => {
        const { messageParser } = get();
        if (messageParser) {
          messageParser.parse(message);
        } else {
          // Fallback to direct AI processing
          get().sendMessage(message);
        }
      },

      // RAG Actions
      toggleRAG: () => {
        const { ragService } = get();
        if (ragService) {
          ragService.toggle();
          set({ ragState: ragService.getState() });
        }
      },

      processDocument: async (file: File) => {
        const { ragService } = get();
        if (!ragService) {
          throw new Error("RAG service not available");
        }

        try {
          set(state => ({
            ragState: { ...state.ragState, isProcessing: true },
          }));

          await ragService.processDocument(file);

          set({ ragState: ragService.getState() });
        } catch (error) {
          set(state => ({
            ragState: {
              ...state.ragState,
              isProcessing: false,
              error: error instanceof Error ? error.message : "Unknown error",
            },
          }));
          throw error;
        }
      },

      clearRAGDocuments: async () => {
        const { ragService } = get();
        if (!ragService) {
          throw new Error("RAG service not available");
        }

        try {
          await ragService.clearDocuments();
          set({ ragState: ragService.getState() });
        } catch (error) {
          set(state => ({
            ragState: {
              ...state.ragState,
              error: error instanceof Error ? error.message : "Unknown error",
            },
          }));
          throw error;
        }
      },

      getRAGState: () => {
        const { ragService } = get();
        return ragService ? ragService.getState() : get().ragState;
      },

      // Agent Actions
      toggleAgent: () => {
        const { agentService } = get();
        if (agentService) {
          agentService.toggle();
          set({ agentState: agentService.getState() });
        }
      },

      getAgentState: () => {
        const { agentService } = get();
        return agentService ? agentService.getState() : get().agentState;
      },
    }),
    {
      name: "clever-fab-storage",
      partialize: state => ({
        messages: state.messages,
        config: {
          ...state.config,
          apiKey: undefined,
        },
        ragState: state.ragState,
      }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<CleverFABStoreState>;
        return {
          ...currentState,
          ...persisted,
          messages: (persisted.messages ?? []).map(message => ({
            ...message,
            timestamp: new Date(message.timestamp),
          })),
        };
      },
    }
  )
);
