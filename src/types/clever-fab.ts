export interface ChatMessage {
  id: string;
  content: string;
  role: "user" | "assistant" | "error" | "custom";
  timestamp: Date;
  isVoice?: boolean;
  attachments?: Attachment[];
  metadata?: MessageMetadata;
  errorCode?: string;
  errorTitle?: string;
  widget?: string;
  widgetProps?: Record<string, any>;
  delay?: number;
  withAvatar?: boolean;
  customType?: string;
}

export interface Attachment {
  id: string;
  name: string;
  type: "image" | "document" | "audio" | "video";
  url: string;
  size: number;
  mimeType: string;
}

export interface MessageMetadata {
  tokens?: number;
  processingTime?: number;
  model?: string;
  temperature?: number;
  maxTokens?: number;
  ragEnabled?: boolean;
  agentEnabled?: boolean;
}

export interface CleverFABConfig {
  // API Configuration
  llmProvider:
    | "openai"
    | "anthropic"
    | "groq"
    | "mistral"
    | "ollama"
    | "google";
  apiKey?: string;
  chatEndpoint?: string;
  demoMode?: boolean;
  apiEndpoint?: string;
  model?: string;

  // RAG Configuration
  enableRAG?: boolean;
  ragConfig?: RAGConfig;

  // Agent Configuration
  enableAgent?: boolean;
  agentConfig?: AgentConfig;

  // UI Configuration
  position: {
    desktop: {
      bottom: string;
      right: string;
    };
    mobile: {
      bottom: string;
      right: string;
    };
  };

  // Chatbot Settings
  title?: string;
  subtitle?: string;
  placeholder?: string;
  welcomeMessage?: string;
  name?: string;
  avatar?: string;

  // Features
  enableVoiceInput?: boolean;
  enableConversationHistory?: boolean;
  maxHistoryLength?: number;
  enableFileUpload?: boolean;
  enableRichFormatting?: boolean;
  enableMarkdown?: boolean;
  enableAnalytics?: boolean;

  // AI Configuration
  customPrompt?: string;
  systemMessage?: string;
  temperature?: number;
  maxTokens?: number;

  // File Upload Settings
  maxFileSize?: number; // in MB
  allowedFileTypes?: string[];
  enableImageUpload?: boolean;
  enableDocumentUpload?: boolean;

  // Styling
  theme?: "light" | "dark" | "auto";
  primaryColor?: string;
  accentColor?: string;
  borderRadius?: string;
  fontSize?: string;

  // Analytics
  enableUsageTracking?: boolean;
  analyticsEndpoint?: string;

  // Widget System Configuration
  widgets?: Widget[];
  customComponents?: CustomComponents;
  customStyles?: CustomStyles;
  customMessages?: CustomMessages;
  state?: Record<string, any>;
  initialMessages?: ChatMessage[];
}

// Widget System Types
export interface Widget {
  widgetName: string;
  widgetFunc: (props: WidgetProps) => React.ReactElement;
  props?: Record<string, any>;
  mapStateToProps?: string[];
}

export interface WidgetProps {
  scrollIntoView: () => void;
  setState: (stateUpdater: (prevState: any) => any) => void;
  actionProvider: any;
  actions: any;
  state: any;
  payload?: any;
  [key: string]: any;
}

export interface CustomComponents {
  header?: (props?: any) => React.ReactElement;
  botAvatar?: (props?: any) => React.ReactElement;
  botChatMessage?: (props?: any) => React.ReactElement;
  userAvatar?: (props?: any) => React.ReactElement;
  userChatMessage?: (props?: any) => React.ReactElement;
}

export interface CustomStyles {
  botMessageBox?: {
    backgroundColor?: string;
    color?: string;
    borderRadius?: string;
    padding?: string;
    margin?: string;
  };
  chatButton?: {
    backgroundColor?: string;
    color?: string;
    borderRadius?: string;
    padding?: string;
  };
  userMessageBox?: {
    backgroundColor?: string;
    color?: string;
    borderRadius?: string;
    padding?: string;
    margin?: string;
  };
  header?: {
    backgroundColor?: string;
    color?: string;
    padding?: string;
  };
}

export interface CustomMessages {
  [key: string]: (props: any) => React.ReactElement;
}

// RAG Configuration Types
export interface RAGConfig {
  // Vector Store Configuration
  vectorStore: {
    type: "chroma" | "memory" | "pinecone" | "weaviate";
    config: VectorStoreConfig;
  };

  // Embedding Configuration
  embeddings: {
    provider: "openai" | "cohere" | "huggingface" | "google";
    model?: string;
    apiKey?: string;
  };

  // Document Processing Configuration
  documentProcessing: {
    chunkSize: number;
    chunkOverlap: number;
    splitter: "recursive" | "character" | "token";
  };

  // Retrieval Configuration
  retrieval: {
    k: number; // Number of documents to retrieve
    searchType: "similarity" | "mmr" | "similarity_score_threshold";
    filter?: Record<string, any>;
  };

  // RAG Chain Configuration
  ragChain: {
    promptTemplate?: string;
    temperature?: number;
    maxTokens?: number;
  };

  // Advanced Features (for future extension)
  features?: {
    enableMemory?: boolean;
    enableContext?: boolean;
    enableHybridSearch?: boolean;
    enableReRanking?: boolean;
  };
}

export interface VectorStoreConfig {
  // ChromaDB Configuration
  chroma?: {
    url: string;
    collectionName: string;
    apiKey?: string;
  };

  // Memory Vector Store (no additional config needed)
  memory?: Record<string, never>;

  // Pinecone Configuration
  pinecone?: {
    apiKey: string;
    environment: string;
    indexName: string;
    namespace?: string;
  };

  // Weaviate Configuration
  weaviate?: {
    url: string;
    apiKey?: string;
    className: string;
  };
}

export type AIState = "idle" | "thinking" | "error" | "retry" | "success";

export interface MicrophoneState {
  isListening: boolean;
  isPaused: boolean;
  isPermissionGranted: boolean;
  isSupported: boolean;
}

export interface CleverFABState {
  messages: ChatMessage[];
  aiState: AIState;
  microphoneState: MicrophoneState;
  isOpen: boolean;
  isLoading: boolean;
  error: string | null;
  uploadProgress: UploadProgress[];
  analytics: AnalyticsData;

  // RAG State
  ragState: RAGState;

  // Agent State
  agentState: AgentState;
}

export interface UploadProgress {
  id: string;
  fileName: string;
  progress: number;
  status: "uploading" | "processing" | "completed" | "error";
  error?: string;
}

export interface AnalyticsData {
  totalMessages: number;
  totalTokens: number;
  averageResponseTime: number;
  voiceMessages: number;
  fileUploads: number;
  sessionStartTime: Date;
  lastActivity: Date;
}

export interface RAGState {
  isEnabled: boolean;
  isProcessing: boolean;
  documentsCount: number;
  lastProcessedDocument?: string;
  vectorStoreReady: boolean;
  error?: string;
}

// Agent Configuration Types
export interface AgentConfig {
  agentPath: string; // Path to the agent file (e.g., "agents/agent.mts")
  agentName?: string; // Optional name for the agent
  systemMessage?: string; // Optional system message to prepend
  temperature?: number;
  maxTokens?: number;
  enableStreaming?: boolean;
}

export interface AgentState {
  isEnabled: boolean;
  isProcessing: boolean;
  agentLoaded: boolean;
  agentName?: string;
  error?: string;
}

export interface CleverFABActions {
  // Message actions
  sendMessage: (
    content: string,
    isVoice?: boolean,
    attachments?: Attachment[]
  ) => Promise<void>;
  sendMessageStreaming: (
    content: string,
    isVoice?: boolean,
    attachments?: Attachment[]
  ) => Promise<void>;
  clearConversation: () => void;

  // UI actions
  toggleChat: () => void;
  openChat: () => void;
  closeChat: () => void;

  // Voice actions
  startListening: () => Promise<void>;
  stopListening: () => void;
  pauseListening: () => void;
  resumeListening: () => void;

  // File upload actions
  uploadFile: (
    file: File,
    onProgress?: (progress: number) => void
  ) => Promise<Attachment>;
  removeAttachment: (attachmentId: string) => void;

  // Error handling
  retryLastMessage: () => Promise<void>;
  clearError: () => void;

  // Configuration
  initialize: (config?: Partial<CleverFABConfig>) => void;
  updateConfig: (config: Partial<CleverFABConfig>) => void;

  // Analytics
  trackEvent: (event: string, data?: any) => void;
  getAnalytics: () => AnalyticsData;

  // RAG Actions
  toggleRAG: () => void;
  processDocument: (file: File) => Promise<void>;
  clearRAGDocuments: () => void;
  getRAGState: () => RAGState;

  // Agent Actions
  toggleAgent: () => void;
  getAgentState: () => AgentState;
}

export interface CleverFABStore extends CleverFABState, CleverFABActions {}

// API Response types
export interface LLMResponse {
  text: string;
  usage?: {
    promptTokens: number;
    responseTokens: number;
    totalTokens: number;
  };
  metadata?: MessageMetadata;
}

export interface APIError {
  message: string;
  code?: string;
  status?: number;
}

// File upload types
export interface UploadResponse {
  id: string;
  url: string;
  name: string;
  size: number;
  mimeType: string;
}

// Analytics types
export interface AnalyticsEvent {
  event: string;
  timestamp: Date;
  data?: any;
  sessionId: string;
}

// Local Storage keys
export const STORAGE_KEYS = {
  CHAT_HISTORY: "clever-fab-history",
  CONFIG: "clever-fab-config",
  ANALYTICS: "clever-fab-analytics",
} as const;

// Default configuration
export const DEFAULT_CONFIG: CleverFABConfig = {
  llmProvider: "openai",
  apiKey: undefined,
  chatEndpoint: "/api/clever-fab",
  demoMode: false,
  model: "gpt-3.5-turbo",
  position: {
    desktop: {
      bottom: "2rem",
      right: "2rem",
    },
    mobile: {
      bottom: "1rem",
      right: "1rem",
    },
  },
  title: "Chat with me",
  subtitle: "Ask me anything about my work",
  placeholder: "Type your message...",
  welcomeMessage:
    "Hello! I'm here to help. What would you like to know about my work?",
  name: "AI Assistant",
  avatar: "",
  enableVoiceInput: true,
  enableConversationHistory: true,
  maxHistoryLength: 50,
  enableFileUpload: true,
  enableRichFormatting: true,
  enableMarkdown: true,
  enableAnalytics: false,
  customPrompt: "",
  systemMessage:
    "You are a helpful AI assistant for a portfolio website. Be friendly, professional, and concise in your responses.",
  temperature: 0.7,
  maxTokens: 1000,
  maxFileSize: 10, // 10MB
  allowedFileTypes: [
    ".jpg",
    ".jpeg",
    ".png",
    ".gif",
    ".pdf",
    ".doc",
    ".docx",
    ".txt",
  ],
  enableImageUpload: true,
  enableDocumentUpload: true,
  theme: "auto",
  primaryColor: "#3b82f6",
  accentColor: "#1d4ed8",
  borderRadius: "0.5rem",
  fontSize: "14px",
  enableUsageTracking: false,
  analyticsEndpoint: "",

  // RAG Configuration
  enableRAG: false,
  ragConfig: {
    vectorStore: {
      type: "memory",
      config: {
        memory: {} as Record<string, never>,
      },
    },
    embeddings: {
      provider: "openai",
      model: "text-embedding-3-small",
    },
    documentProcessing: {
      chunkSize: 1000,
      chunkOverlap: 200,
      splitter: "recursive",
    },
    retrieval: {
      k: 5,
      searchType: "similarity",
    },
    ragChain: {
      promptTemplate: `Use the following pieces of context to answer the question at the end.
If you don't know the answer, just say that you don't know, don't try to make up an answer.
Use three sentences maximum and keep the answer as concise as possible.

Context: {context}

Question: {question}

Helpful Answer:`,
      temperature: 0.7,
      maxTokens: 1000,
    },
    features: {
      enableMemory: false,
      enableContext: false,
      enableHybridSearch: false,
      enableReRanking: false,
    },
  },

  // Agent Configuration
  enableAgent: false,
  agentConfig: {
    agentPath: "agents/agent.mts",
    agentName: "Default Agent",
    systemMessage: "You are a helpful AI assistant.",
    temperature: 0.7,
    maxTokens: 1000,
    enableStreaming: true,
  },
};
