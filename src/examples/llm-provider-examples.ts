import { CleverFABConfig } from "@/types/clever-fab";

// OpenAI Configuration
export const openaiConfig: Partial<CleverFABConfig> = {
  llmProvider: "openai",
  apiKey: "your-openai-api-key-here",
  model: "gpt-3.5-turbo",
  temperature: 0.7,
  maxTokens: 1000,
  systemMessage: "You are a helpful AI assistant. Be concise and friendly.",
};

// Anthropic Configuration
export const anthropicConfig: Partial<CleverFABConfig> = {
  llmProvider: "anthropic",
  apiKey: "your-anthropic-api-key-here",
  model: "claude-3-haiku-20240307",
  temperature: 0.7,
  maxTokens: 1000,
  systemMessage: "You are a helpful AI assistant. Be concise and friendly.",
};

// Groq Configuration (Fast inference)
export const groqConfig: Partial<CleverFABConfig> = {
  llmProvider: "groq",
  apiKey: "your-groq-api-key-here",
  model: "llama3-8b-8192",
  temperature: 0.7,
  maxTokens: 1000,
  systemMessage: "You are a helpful AI assistant. Be concise and friendly.",
};

// Mistral Configuration
export const mistralConfig: Partial<CleverFABConfig> = {
  llmProvider: "mistral",
  apiKey: "your-mistral-api-key-here",
  model: "mistral-small-latest",
  temperature: 0.7,
  maxTokens: 1000,
  systemMessage: "You are a helpful AI assistant. Be concise and friendly.",
};

// Ollama Configuration (Local models)
export const ollamaConfig: Partial<CleverFABConfig> = {
  llmProvider: "ollama",
  apiKey: "", // Not needed for local Ollama
  model: "llama2",
  apiEndpoint: "http://localhost:11434", // Default Ollama endpoint
  temperature: 0.7,
  maxTokens: 1000,
  systemMessage: "You are a helpful AI assistant. Be concise and friendly.",
};

// Google Gemini Configuration (Legacy support)
export const googleConfig: Partial<CleverFABConfig> = {
  llmProvider: "google",
  apiKey: "your-google-api-key-here",
  model: "gemini-2.0-flash",
  temperature: 0.7,
  maxTokens: 1000,
  systemMessage: "You are a helpful AI assistant. Be concise and friendly.",
};

// Advanced Configuration with Custom Endpoint
export const customEndpointConfig: Partial<CleverFABConfig> = {
  llmProvider: "openai",
  apiKey: "your-api-key-here",
  model: "gpt-4",
  apiEndpoint: "https://your-custom-endpoint.com/v1", // Custom OpenAI-compatible endpoint
  temperature: 0.5,
  maxTokens: 2000,
  systemMessage:
    "You are an expert AI assistant specialized in technical support.",
  customPrompt: "Please provide detailed, step-by-step solutions.",
};

// Production Configuration Example
export const productionConfig: Partial<CleverFABConfig> = {
  llmProvider: "openai",
  apiKey: process.env.OPENAI_API_KEY || "",
  model: "gpt-4",
  temperature: 0.3, // Lower temperature for more consistent responses
  maxTokens: 1500,
  systemMessage:
    "You are a professional AI assistant for our company. Provide accurate, helpful, and professional responses.",
  enableConversationHistory: true,
  maxHistoryLength: 20,
  enableAnalytics: true,
  enableVoiceInput: true,
  enableFileUpload: true,
  enableMarkdown: true,
  theme: "auto",
  position: {
    desktop: { bottom: "2rem", right: "2rem" },
    mobile: { bottom: "1rem", right: "1rem" },
  },
};

// Development Configuration Example
export const developmentConfig: Partial<CleverFABConfig> = {
  llmProvider: "openai",
  apiKey: process.env.OPENAI_API_KEY || "your-dev-api-key",
  model: "gpt-3.5-turbo", // Cheaper model for development
  temperature: 0.7,
  maxTokens: 500,
  systemMessage: "You are a helpful development assistant.",
  enableConversationHistory: false, // Disable for development
  enableAnalytics: false, // Disable for development
  enableVoiceInput: false, // Disable for development
  enableFileUpload: false, // Disable for development
  theme: "light",
  position: {
    desktop: { bottom: "1rem", right: "1rem" },
    mobile: { bottom: "0.5rem", right: "0.5rem" },
  },
};
