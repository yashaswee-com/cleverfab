import { ChatMessage, LLMResponse, APIError } from "@/types/clever-fab";
import type { BaseLanguageModel } from "@langchain/core/language_models/base";
import {
  HumanMessage,
  AIMessage,
  SystemMessage,
} from "@langchain/core/messages";
import { RAGService } from "./rag-service";
import { AgentService } from "./agent-service";
import {
  ChatTransport,
  DemoChatTransport,
  HttpChatTransport,
} from "./chat-transport";

export interface StreamingCallback {
  onChunk: (chunk: string) => void;
  onComplete: (fullText: string, metadata: any) => void;
  onError: (error: APIError) => void;
}

export interface LLMConfig {
  provider: "openai" | "anthropic" | "groq" | "mistral" | "ollama" | "google";
  apiKey?: string;
  chatEndpoint?: string;
  demoMode?: boolean;
  model?: string;
  apiEndpoint?: string;
  temperature?: number;
  maxTokens?: number;
  customPrompt?: string;
  systemMessage?: string;
}

/**
 * LLMService handles communication with various language model providers
 * through LangChain, providing a unified interface for different AI models.
 */
export class LLMService {
  private model: BaseLanguageModel | null;
  private config: LLMConfig;
  private ragService: RAGService | null = null;
  private agentService: AgentService | null = null;
  private transport: ChatTransport | null = null;

  constructor(config: LLMConfig) {
    this.config = config;

    if (
      !config.apiKey &&
      !config.chatEndpoint &&
      !config.demoMode &&
      config.provider !== "ollama"
    ) {
      throw new Error(`${config.provider} API key is required`);
    }

    if (config.demoMode) {
      this.transport = new DemoChatTransport();
      this.model = null;
    } else if (config.chatEndpoint) {
      this.transport = new HttpChatTransport(config.chatEndpoint);
      this.model = null;
    } else {
      throw new Error(
        "Direct browser providers are unsupported. Configure chatEndpoint and keep provider credentials on your server."
      );
    }
  }

  /**
   * Set the RAG service for this LLM service
   * @param ragService - The RAG service instance
   */
  setRAGService(ragService: RAGService): void {
    this.ragService = ragService;
  }

  /**
   * Get the RAG service
   */
  getRAGService(): RAGService | null {
    return this.ragService;
  }

  /**
   * Set the Agent service for this LLM service
   */
  setAgentService(agentService: AgentService): void {
    this.agentService = agentService;
  }

  /**
   * Get the Agent service
   */
  getAgentService(): AgentService | null {
    return this.agentService;
  }

  /**
   * Get the language model
   */
  getModel(): BaseLanguageModel {
    if (!this.model) {
      throw new Error(
        "A local LangChain model is unavailable when using a chat endpoint or demo mode."
      );
    }
    return this.model;
  }

  getLocalModel(): BaseLanguageModel | null {
    return this.model;
  }

  private formatMessagesForLangChain(
    messages: ChatMessage[]
  ): (HumanMessage | AIMessage | SystemMessage)[] {
    return messages.map(message => {
      if (message.role === "user") {
        return new HumanMessage(message.content);
      } else if (message.role === "assistant") {
        return new AIMessage(message.content);
      } else {
        return new HumanMessage(message.content);
      }
    });
  }

  async sendMessage(
    content: string,
    conversationHistory: ChatMessage[] = [],
    customPrompt?: string
  ): Promise<LLMResponse> {
    try {
      const startTime = Date.now();

      if (this.transport) {
        return await this.transport.send(content, conversationHistory);
      }

      // Check if Agent is enabled and ready (highest priority)
      if (this.agentService && this.agentService.isReady()) {
        try {
          // Use Agent to get response
          const agentResponse = await this.agentService.sendMessage(
            content,
            conversationHistory
          );
          return {
            ...agentResponse,
            metadata: {
              ...agentResponse.metadata,
              processingTime: Date.now() - startTime,
              agentEnabled: true,
            },
          };
        } catch {
          // Agent query failed, falling back to RAG or regular LLM
          // Fall back to RAG or regular LLM if agent fails
        }
      }

      // Check if RAG is enabled and ready (second priority)
      if (this.ragService && this.ragService.isReady()) {
        try {
          // Use RAG to get context-aware response
          const ragResponse = await this.ragService.query(content);
          return {
            text: ragResponse,
            metadata: {
              model: this.config.model || "unknown",
              temperature: this.config.temperature || 0.7,
              maxTokens: this.config.maxTokens || 1000,
              processingTime: Date.now() - startTime,
              ragEnabled: true,
            },
          };
        } catch {
          // RAG query failed, falling back to regular LLM
          // Fall back to regular LLM if RAG fails
        }
      }

      // Prepare the message content with custom prompt if provided
      let messageContent = content;
      if (customPrompt || this.config.customPrompt) {
        messageContent = `${customPrompt || this.config.customPrompt}\n\nUser: ${content}`;
      }

      return await this.sendLangChainMessage(
        messageContent,
        conversationHistory
      );
    } catch (error: any) {
      // API error occurred
      throw this.handleError(error);
    }
  }

  private async sendLangChainMessage(
    content: string,
    conversationHistory: ChatMessage[]
  ): Promise<LLMResponse> {
    const langChainModel = this.getModel();
    const startTime = Date.now();

    // Format conversation history for LangChain
    const formattedHistory =
      this.formatMessagesForLangChain(conversationHistory);

    // Add system message if configured
    if (this.config.systemMessage) {
      formattedHistory.unshift(new SystemMessage(this.config.systemMessage));
    }

    // Add the current user message
    formattedHistory.push(new HumanMessage(content));

    const response = await langChainModel.invoke(formattedHistory);
    const processingTime = Date.now() - startTime;

    return {
      text: response.content as string,
      usage: {
        promptTokens: response.response_metadata?.tokenUsage?.promptTokens || 0,
        responseTokens:
          response.response_metadata?.tokenUsage?.completionTokens || 0,
        totalTokens: response.response_metadata?.tokenUsage?.totalTokens || 0,
      },
      metadata: {
        processingTime,
        model: this.config.model || "gpt-3.5-turbo",
        temperature: this.config.temperature || 0.7,
        maxTokens: this.config.maxTokens || 1000,
      },
    };
  }

  async sendMessageStreaming(
    content: string,
    conversationHistory: ChatMessage[] = [],
    callback: StreamingCallback,
    customPrompt?: string
  ): Promise<void> {
    try {
      if (this.transport) {
        await this.transport.stream(content, conversationHistory, callback);
        return;
      }

      // Check if Agent is enabled and ready (highest priority)
      if (this.agentService && this.agentService.isReady()) {
        try {
          // Use Agent to get streaming response
          await this.agentService.sendMessageStreaming(
            content,
            conversationHistory,
            callback
          );
          return;
        } catch {
          // Agent streaming failed, falling back to regular LLM
          // Fall back to regular LLM if agent fails
        }
      }

      // Prepare the message content with custom prompt if provided
      let messageContent = content;
      if (customPrompt || this.config.customPrompt) {
        messageContent = `${customPrompt || this.config.customPrompt}\n\nUser: ${content}`;
      }

      await this.sendLangChainMessageStreaming(
        messageContent,
        conversationHistory,
        callback
      );
    } catch (error: any) {
      // API streaming error occurred
      callback.onError(this.handleError(error));
    }
  }

  private async sendLangChainMessageStreaming(
    content: string,
    conversationHistory: ChatMessage[],
    callback: StreamingCallback
  ): Promise<void> {
    const langChainModel = this.getModel();
    const startTime = Date.now();

    // Format conversation history for LangChain
    const formattedHistory =
      this.formatMessagesForLangChain(conversationHistory);

    // Add system message if configured
    if (this.config.systemMessage) {
      formattedHistory.unshift(new SystemMessage(this.config.systemMessage));
    }

    // Add the current user message
    formattedHistory.push(new HumanMessage(content));

    let fullText = "";

    // Check if the model supports streaming
    if (
      "stream" in langChainModel &&
      typeof langChainModel.stream === "function"
    ) {
      const stream = await langChainModel.stream(formattedHistory);

      for await (const chunk of stream) {
        const chunkText = chunk.content as string;
        if (chunkText) {
          fullText += chunkText;
          callback.onChunk(chunkText);
        }
      }
    } else {
      // Fallback to non-streaming for models that don't support it
      const response = await langChainModel.invoke(formattedHistory);
      const text = response.content as string;
      fullText = text;
      callback.onChunk(text);
    }

    const processingTime = Date.now() - startTime;

    const metadata = {
      processingTime,
      model: this.config.model || "gpt-3.5-turbo",
      temperature: this.config.temperature || 0.7,
      maxTokens: this.config.maxTokens || 1000,
      usage: {
        promptTokens: 0, // LangChain doesn't always provide token usage
        responseTokens: 0,
        totalTokens: 0,
      },
    };

    callback.onComplete(fullText, metadata);
  }

  private handleError(error: any): APIError {
    const provider = this.config.provider;

    // Handle specific API errors
    if (
      error.message?.includes("API_KEY_INVALID") ||
      error.message?.includes("Invalid API key")
    ) {
      return {
        message: `Invalid ${provider} API key. Please check your API key.`,
        code: "API_KEY_INVALID",
        status: 401,
      };
    }

    if (
      error.message?.includes("QUOTA_EXCEEDED") ||
      error.message?.includes("quota")
    ) {
      return {
        message: `${provider} API quota exceeded. Please try again later.`,
        code: "QUOTA_EXCEEDED",
        status: 429,
      };
    }

    if (
      error.message?.includes("SAFETY") ||
      error.message?.includes("safety")
    ) {
      return {
        message:
          "Message blocked due to safety concerns. Please rephrase your question.",
        code: "SAFETY_BLOCKED",
        status: 400,
      };
    }

    if (error.status === 429) {
      return {
        message:
          "Rate limit exceeded. Please wait a moment before trying again.",
        code: "RATE_LIMIT_EXCEEDED",
        status: 429,
      };
    }

    if (error.status >= 500) {
      return {
        message: `${provider} server error. Please try again later.`,
        code: "SERVER_ERROR",
        status: error.status,
      };
    }

    return {
      message:
        error.message ||
        `An unexpected error occurred with ${provider}. Please try again.`,
      code: "UNKNOWN_ERROR",
      status: error.status || 500,
    };
  }

  async validateApiKey(): Promise<boolean> {
    try {
      const testMessage = "Hello";
      await this.sendMessage(testMessage);
      return true;
    } catch {
      // API key validation failed
      return false;
    }
  }
}
