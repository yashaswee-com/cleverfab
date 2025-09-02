// Main CleverFAB Component
export { CleverFAB } from "./components/clever-fab/clever-fab";

// Provider Component
export { CleverFABProvider } from "./components/clever-fab/clever-fab-provider";

// Individual Components (for advanced usage)
export { CleverFABButton } from "./components/clever-fab/clever-fab-button";
export { CleverFABWindow } from "./components/clever-fab/clever-fab-window";
export { CleverFABMessages } from "./components/clever-fab/clever-fab-messages";
export { CleverFABMessage } from "./components/clever-fab/clever-fab-message";
export { CleverFABInput } from "./components/clever-fab/clever-fab-input";
export { CleverFABHeader } from "./components/clever-fab/clever-fab-header";
export { CleverFABAvatar } from "./components/clever-fab/clever-fab-avatar";
export { CleverFABTypingIndicator } from "./components/clever-fab/clever-fab-typing-indicator";
export { CleverFABScrollButton } from "./components/clever-fab/clever-fab-scroll-button";
export { CleverFABCopyButton } from "./components/clever-fab/clever-fab-copy-button";
export { CleverFABTTSButton } from "./components/clever-fab/clever-fab-tts-button";
export { CleverFABFileUpload } from "./components/clever-fab/clever-fab-file-upload";
export { CleverFABAudioVisualizer } from "./components/clever-fab/clever-fab-audio-visualizer";
export { CleverFABWelcome } from "./components/clever-fab/clever-fab-welcome";
export { CleverFABMarkdown } from "./components/clever-fab/clever-fab-markdown";
export { CleverFABAnalytics } from "./components/clever-fab/clever-fab-analytics";
export { CleverFABErrorMessage } from "./components/clever-fab/clever-fab-error-message";

// Store and Hooks
export { useCleverFABStore } from "./store/clever-fab-store";

// Types
export type {
  ChatMessage,
  Attachment,
  MessageMetadata,
  CleverFABConfig,
  AIState,
  MicrophoneState,
  CleverFABState,
  UploadProgress,
  AnalyticsData,
  CleverFABActions,
  CleverFABStore,
  LLMResponse,
  APIError,
  UploadResponse,
  AnalyticsEvent,
  // Widget system types
  Widget,
  WidgetProps,
  CustomComponents,
  CustomStyles,
  CustomMessages,
} from "./types/clever-fab";

// Constants
export { DEFAULT_CONFIG, STORAGE_KEYS } from "./types/clever-fab";

// Widget System
export { WidgetRegistry } from "./lib/widget-registry";
export { ActionProvider } from "./lib/action-provider";
export { MessageParser } from "./lib/message-parser";
export {
  createChatBotMessage,
  createUserMessage,
  createCustomMessage,
  createErrorMessage,
} from "./lib/message-utils";

// Built-in Widgets
export {
  DogPictureWidget,
  CalculatorWidget,
  CustomMessageWidget,
  WelcomeMessageWidget,
  InfoMessageWidget,
  WIDGET_REGISTRY,
} from "./components/widgets";

// Example Configuration
export { widgetConfigExample } from "./examples/widget-config-example";
export {
  openaiConfig,
  anthropicConfig,
  groqConfig,
  mistralConfig,
  ollamaConfig,
  googleConfig,
  customEndpointConfig,
  productionConfig,
  developmentConfig,
} from "./examples/llm-provider-examples";

// Services
export { LLMService } from "./lib/llm-service";
export type { StreamingCallback, LLMConfig } from "./lib/llm-service";
export { MicrophoneService } from "./lib/microphone";
export { AnalyticsService } from "./lib/analytics";
export { FileUploadService } from "./lib/file-upload";
export { TTSService, ttsService } from "./lib/tts";
export { StorageManager } from "./utils/storage";

// Utilities
export * from "./lib/utils";

// Legacy exports for backward compatibility
export { CleverFAB as Chatbot } from "./components/clever-fab/clever-fab";
export { CleverFABProvider as ChatbotProvider } from "./components/clever-fab/clever-fab-provider";
export { useCleverFABStore as useChatbotStore } from "./store/clever-fab-store";
