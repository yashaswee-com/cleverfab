// Main Chatbot Component
export { Chatbot } from "./components/chatbot/chatbot";

// Provider Component
export { ChatbotProvider } from "./components/chatbot/chatbot-provider";

// Individual Components (for advanced usage)
export { ChatbotButton } from "./components/chatbot/chatbot-button";
export { ChatbotWindow } from "./components/chatbot/chatbot-window";
export { ChatbotMessages } from "./components/chatbot/chatbot-messages";
export { ChatbotMessage } from "./components/chatbot/chatbot-message";
export { ChatbotInput } from "./components/chatbot/chatbot-input";
export { ChatbotHeader } from "./components/chatbot/chatbot-header";
export { ChatbotAvatar } from "./components/chatbot/chatbot-avatar";
export { ChatbotTypingIndicator } from "./components/chatbot/chatbot-typing-indicator";
export { ChatbotScrollButton } from "./components/chatbot/chatbot-scroll-button";
export { ChatbotCopyButton } from "./components/chatbot/chatbot-copy-button";
export { ChatbotTTSButton } from "./components/chatbot/chatbot-tts-button";
export { ChatbotFileUpload } from "./components/chatbot/chatbot-file-upload";
export { ChatbotAudioVisualizer } from "./components/chatbot/chatbot-audio-visualizer";
export { ChatbotWelcome } from "./components/chatbot/chatbot-welcome";
export { ChatbotMarkdown } from "./components/chatbot/chatbot-markdown";
export { ChatbotAnalytics } from "./components/chatbot/chatbot-analytics";
export { ChatbotErrorMessage } from "./components/chatbot/chatbot-error-message";

// Store and Hooks
export { useChatbotStore } from "./store/chatbot-store";

// Types
export type {
  ChatMessage,
  Attachment,
  MessageMetadata,
  ChatbotConfig,
  AIState,
  MicrophoneState,
  ChatbotState,
  UploadProgress,
  AnalyticsData,
  ChatbotActions,
  ChatbotStore,
  GeminiResponse,
  APIError,
  UploadResponse,
  AnalyticsEvent,
} from "./types/chatbot";

// Constants
export { DEFAULT_CONFIG, STORAGE_KEYS } from "./types/chatbot";

// Services
export { GeminiService } from "./lib/gemini";
export type { StreamingCallback } from "./lib/gemini";
export { MicrophoneService } from "./lib/microphone";
export { AnalyticsService } from "./lib/analytics";
export { FileUploadService } from "./lib/file-upload";
export { TTSService, ttsService } from "./lib/tts";
export { StorageManager } from "./utils/storage";

// Utilities
export * from "./lib/utils";
