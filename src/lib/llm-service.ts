import { ChatMessage, LLMResponse, APIError } from "@/types/clever-fab";
import { BaseLanguageModel } from "@langchain/core/language_models/base";
import { ChatOpenAI } from "@langchain/openai";
import { ChatAnthropic } from "@langchain/anthropic";
import { ChatGroq } from "@langchain/groq";
import { ChatMistralAI } from "@langchain/mistralai";
import { ChatOllama } from "@langchain/ollama";
import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  HumanMessage,
  AIMessage,
  SystemMessage,
} from "@langchain/core/messages";
import { RAGService } from "./rag-service";
import { AgentService } from "./agent-service";

export interface StreamingCallback {
  onChunk: (chunk: string) => void;
  onComplete: (fullText: string, metadata: any) => void;
  onError: (error: APIError) => void;
}

export interface LLMConfig {
  provider: "openai" | "anthropic" | "groq" | "mistral" | "ollama" | "google";
  apiKey: string;
  model?: string;
  apiEndpoint?: string;
  temperature?: number;
  maxTokens?: number;
  customPrompt?: string;
  systemMessage?: string;
}

export class LLMService {
  private model: BaseLanguageModel | GoogleGenerativeAI;
  private config: LLMConfig;
  private isGoogleProvider: boolean;
  private ragService: RAGService | null = null;
  private agentService: AgentService | null = null;

  constructor(config: LLMConfig) {
    this.config = config;
    this.isGoogleProvider = config.provider === "google";

    if (!config.apiKey) {
      throw new Error(`${config.provider} API key is required`);
    }

    this.model = this.createModel();
  }

  /**
   * Set the RAG service for this LLM service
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
    return this.model as BaseLanguageModel;
  }

  private createModel(): BaseLanguageModel | GoogleGenerativeAI {
    const { provider, apiKey, model, apiEndpoint, temperature, maxTokens } =
      this.config;

    switch (provider) {
      case "openai": {
        return new ChatOpenAI({
          apiKey,
          model: model || "gpt-3.5-turbo",
          temperature: temperature || 0.7,
          maxTokens: maxTokens || 1000,
          ...(apiEndpoint && { configuration: { baseURL: apiEndpoint } }),
        });
      }

      case "anthropic": {
        return new ChatAnthropic({
          apiKey,
          model: model || "claude-3-haiku-20240307",
          temperature: temperature || 0.7,
          maxTokens: maxTokens || 1000,
        });
      }

      case "groq": {
        return new ChatGroq({
          apiKey,
          model: model || "llama3-8b-8192",
          temperature: temperature || 0.7,
          maxTokens: maxTokens || 1000,
        });
      }

      case "mistral": {
        return new ChatMistralAI({
          apiKey,
          model: model || "mistral-small-latest",
          temperature: temperature || 0.7,
          maxTokens: maxTokens || 1000,
        });
      }

      case "ollama": {
        return new ChatOllama({
          model: model || "llama2",
          baseUrl: apiEndpoint || "http://localhost:11434",
          temperature: temperature || 0.7,
        });
      }

      case "google": {
        return new GoogleGenerativeAI(apiKey);
      }

      default: {
        throw new Error(`Unsupported LLM provider: ${provider}`);
      }
    }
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

  private formatMessagesForGoogle(messages: ChatMessage[]): any[] {
    return messages.map(message => ({
      role: message.role === "user" ? "user" : "model",
      parts: [{ text: message.content }],
    }));
  }

  async sendMessage(
    content: string,
    conversationHistory: ChatMessage[] = [],
    customPrompt?: string
  ): Promise<LLMResponse> {
    try {
      const startTime = Date.now();

      // Check if Agent is enabled and ready (highest priority)
      if (this.agentService && this.agentService.isReady()) {
        try {
          console.log("🤖 Using Agent Service for query:", content);
          // Use Agent to get response
          const agentResponse = await this.agentService.sendMessage(
            content,
            conversationHistory
          );
          console.log("✅ Agent response received");
          return {
            ...agentResponse,
            metadata: {
              ...agentResponse.metadata,
              processingTime: Date.now() - startTime,
              agentEnabled: true,
            },
          };
        } catch (agentError) {
          console.warn(
            "Agent query failed, falling back to RAG or regular LLM:",
            agentError
          );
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
        } catch (ragError) {
          console.warn(
            "RAG query failed, falling back to regular LLM:",
            ragError
          );
          // Fall back to regular LLM if RAG fails
        }
      }

      // Prepare the message content with custom prompt if provided
      let messageContent = content;
      if (customPrompt || this.config.customPrompt) {
        messageContent = `${customPrompt || this.config.customPrompt}\n\nUser: ${content}`;
      }

      return await (this.isGoogleProvider
        ? this.sendGoogleMessage(messageContent, conversationHistory)
        : this.sendLangChainMessage(messageContent, conversationHistory));
    } catch (error: any) {
      console.error(`${this.config.provider} API error:`, error);
      throw this.handleError(error);
    }
  }

  private async sendGoogleMessage(
    content: string,
    conversationHistory: ChatMessage[]
  ): Promise<LLMResponse> {
    const googleModel = this.model as GoogleGenerativeAI;
    const model = googleModel.getGenerativeModel({
      model: this.config.model || "gemini-2.0-flash",
    });

    // Format conversation history for Google
    const formattedHistory = this.formatMessagesForGoogle(conversationHistory);

    // Add system message if configured
    if (this.config.systemMessage) {
      formattedHistory.unshift({
        role: "user",
        parts: [{ text: `System: ${this.config.systemMessage}` }],
      });
    }

    const chat = model.startChat({
      history: formattedHistory,
      generationConfig: {
        maxOutputTokens: this.config.maxTokens || 1000,
        temperature: this.config.temperature || 0.7,
      },
    });

    const result = await chat.sendMessage(content);
    const response = await result.response;
    const text = response.text();
    const processingTime = Date.now() - Date.now();

    return {
      text,
      usage: {
        promptTokens:
          (result.response as any).usageMetadata?.promptTokenCount || 0,
        responseTokens:
          (result.response as any).usageMetadata?.candidatesTokenCount || 0,
        totalTokens:
          (result.response as any).usageMetadata?.totalTokenCount || 0,
      },
      metadata: {
        processingTime,
        model: this.config.model || "gemini-2.0-flash",
        temperature: this.config.temperature || 0.7,
        maxTokens: this.config.maxTokens || 1000,
      },
    };
  }

  private async sendLangChainMessage(
    content: string,
    conversationHistory: ChatMessage[]
  ): Promise<LLMResponse> {
    const langChainModel = this.model as BaseLanguageModel;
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
      // Check if Agent is enabled and ready (highest priority)
      if (this.agentService && this.agentService.isReady()) {
        try {
          console.log("🤖 Using Agent Service for streaming query:", content);
          // Use Agent to get streaming response
          await this.agentService.sendMessageStreaming(
            content,
            conversationHistory,
            callback
          );
          console.log("✅ Agent streaming response completed");
          return;
        } catch (agentError) {
          console.warn(
            "Agent streaming failed, falling back to regular LLM:",
            agentError
          );
          // Fall back to regular LLM if agent fails
        }
      }

      // Prepare the message content with custom prompt if provided
      let messageContent = content;
      if (customPrompt || this.config.customPrompt) {
        messageContent = `${customPrompt || this.config.customPrompt}\n\nUser: ${content}`;
      }

      await (this.isGoogleProvider
        ? this.sendGoogleMessageStreaming(
            messageContent,
            conversationHistory,
            callback
          )
        : this.sendLangChainMessageStreaming(
            messageContent,
            conversationHistory,
            callback
          ));
    } catch (error: any) {
      console.error(`${this.config.provider} API streaming error:`, error);
      callback.onError(this.handleError(error));
    }
  }

  private async sendGoogleMessageStreaming(
    content: string,
    conversationHistory: ChatMessage[],
    callback: StreamingCallback
  ): Promise<void> {
    const googleModel = this.model as GoogleGenerativeAI;
    const model = googleModel.getGenerativeModel({
      model: this.config.model || "gemini-2.0-flash",
    });

    // Format conversation history for Google
    const formattedHistory = this.formatMessagesForGoogle(conversationHistory);

    // Add system message if configured
    if (this.config.systemMessage) {
      formattedHistory.unshift({
        role: "user",
        parts: [{ text: `System: ${this.config.systemMessage}` }],
      });
    }

    const chat = model.startChat({
      history: formattedHistory,
      generationConfig: {
        maxOutputTokens: this.config.maxTokens || 1000,
        temperature: this.config.temperature || 0.7,
      },
    });

    const result = await chat.sendMessageStream(content);
    let fullText = "";

    for await (const chunk of result.stream) {
      const chunkText = chunk.text();
      if (chunkText) {
        fullText += chunkText;
        callback.onChunk(chunkText);
      }
    }

    const processingTime = Date.now() - Date.now();

    const metadata = {
      processingTime,
      model: this.config.model || "gemini-2.0-flash",
      temperature: this.config.temperature || 0.7,
      maxTokens: this.config.maxTokens || 1000,
      usage: {
        promptTokens:
          (result.response as any)?.usageMetadata?.promptTokenCount || 0,
        responseTokens:
          (result.response as any)?.usageMetadata?.candidatesTokenCount || 0,
        totalTokens:
          (result.response as any)?.usageMetadata?.totalTokenCount || 0,
      },
    };

    callback.onComplete(fullText, metadata);
  }

  private async sendLangChainMessageStreaming(
    content: string,
    conversationHistory: ChatMessage[],
    callback: StreamingCallback
  ): Promise<void> {
    const langChainModel = this.model as BaseLanguageModel;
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
    } catch (error: any) {
      console.error("API key validation failed:", error);
      return false;
    }
  }
}
