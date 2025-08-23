import { GoogleGenerativeAI } from "@google/generative-ai";
import { ChatMessage, GeminiResponse, APIError } from "@/types/clever-fab";

export interface StreamingCallback {
  onChunk: (chunk: string) => void;
  onComplete: (fullText: string, metadata: any) => void;
  onError: (error: APIError) => void;
}

export class GeminiService {
  private genAI: GoogleGenerativeAI;
  private model: any;
  private chat: any;
  private config: any;

  constructor(apiKey: string, config?: any) {
    if (!apiKey) {
      throw new Error("Gemini API key is required");
    }

    this.config = config || {};
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({
      model: config?.model || "gemini-2.0-flash",
    });
    this.chat = this.model.startChat({
      history: [],
      generationConfig: {
        maxOutputTokens: config?.maxTokens || 1000,
        temperature: config?.temperature || 0.7,
      },
    });
  }

  private formatMessagesForGemini(messages: ChatMessage[]): any[] {
    return messages.map(message => ({
      role: message.role === "user" ? "user" : "model",
      parts: [{ text: message.content }],
    }));
  }

  async sendMessage(
    content: string,
    conversationHistory: ChatMessage[] = [],
    customPrompt?: string
  ): Promise<GeminiResponse> {
    try {
      const startTime = Date.now();

      // Format conversation history for Gemini
      const formattedHistory =
        this.formatMessagesForGemini(conversationHistory);

      // Prepare the message content with custom prompt if provided
      let messageContent = content;
      if (customPrompt || this.config.customPrompt) {
        messageContent = `${customPrompt || this.config.customPrompt}\n\nUser: ${content}`;
      }

      // Add system message if configured
      if (this.config.systemMessage) {
        formattedHistory.unshift({
          role: "user",
          parts: [{ text: `System: ${this.config.systemMessage}` }],
        });
      }

      // Start a new chat with the conversation history
      this.chat = this.model.startChat({
        history: formattedHistory,
        generationConfig: {
          maxOutputTokens: this.config.maxTokens || 1000,
          temperature: this.config.temperature || 0.7,
        },
      });

      // Send the current message
      const result = await this.chat.sendMessage(messageContent);
      const response = await result.response;
      const text = response.text();
      const processingTime = Date.now() - startTime;

      return {
        text,
        usage: {
          promptTokens: result.response.usageMetadata?.promptTokenCount || 0,
          responseTokens:
            result.response.usageMetadata?.candidatesTokenCount || 0,
          totalTokens: result.response.usageMetadata?.totalTokenCount || 0,
        },
        metadata: {
          processingTime,
          model: this.config.model || "gemini-2.0-flash",
          temperature: this.config.temperature || 0.7,
          maxTokens: this.config.maxTokens || 1000,
        },
      };
    } catch (error: any) {
      console.error("Gemini API error:", error);

      const apiError: APIError = {
        message: this.handleGeminiError(error),
        code: error.code || "UNKNOWN_ERROR",
        status: error.status || 500,
      };

      throw apiError;
    }
  }

  async sendMessageStreaming(
    content: string,
    conversationHistory: ChatMessage[] = [],
    callback: StreamingCallback,
    customPrompt?: string
  ): Promise<void> {
    try {
      const startTime = Date.now();

      // Format conversation history for Gemini
      const formattedHistory =
        this.formatMessagesForGemini(conversationHistory);

      // Prepare the message content with custom prompt if provided
      let messageContent = content;
      if (customPrompt || this.config.customPrompt) {
        messageContent = `${customPrompt || this.config.customPrompt}\n\nUser: ${content}`;
      }

      // Add system message if configured
      if (this.config.systemMessage) {
        formattedHistory.unshift({
          role: "user",
          parts: [{ text: `System: ${this.config.systemMessage}` }],
        });
      }

      // Start a new chat with the conversation history
      this.chat = this.model.startChat({
        history: formattedHistory,
        generationConfig: {
          maxOutputTokens: this.config.maxTokens || 1000,
          temperature: this.config.temperature || 0.7,
        },
      });

      // Send the current message and get streaming response
      const result = await this.chat.sendMessageStream(messageContent);
      let fullText = "";

      for await (const chunk of result.stream) {
        const chunkText = chunk.text();
        if (chunkText) {
          fullText += chunkText;
          callback.onChunk(chunkText);
        }
      }

      const processingTime = Date.now() - startTime;

      const metadata = {
        processingTime,
        model: this.config.model || "gemini-2.0-flash",
        temperature: this.config.temperature || 0.7,
        maxTokens: this.config.maxTokens || 1000,
        usage: {
          promptTokens: result.response?.usageMetadata?.promptTokenCount || 0,
          responseTokens:
            result.response?.usageMetadata?.candidatesTokenCount || 0,
          totalTokens: result.response?.usageMetadata?.totalTokenCount || 0,
        },
      };

      callback.onComplete(fullText, metadata);
    } catch (error: any) {
      console.error("Gemini API streaming error:", error);

      const apiError: APIError = {
        message: this.handleGeminiError(error),
        code: error.code || "UNKNOWN_ERROR",
        status: error.status || 500,
      };

      callback.onError(apiError);
    }
  }

  private handleGeminiError(error: any): string {
    // Handle specific Gemini API errors
    if (error.message?.includes("API_KEY_INVALID")) {
      return "Invalid API key. Please check your Gemini API key.";
    }

    if (error.message?.includes("QUOTA_EXCEEDED")) {
      return "API quota exceeded. Please try again later.";
    }

    if (error.message?.includes("SAFETY")) {
      return "Message blocked due to safety concerns. Please rephrase your question.";
    }

    if (error.message?.includes("BLOCKED")) {
      return "Message blocked. Please try a different approach.";
    }

    if (error.status === 429) {
      return "Rate limit exceeded. Please wait a moment before trying again.";
    }

    if (error.status >= 500) {
      return "Server error. Please try again later.";
    }

    return error.message || "An unexpected error occurred. Please try again.";
  }

  async validateApiKey(apiKey: string): Promise<boolean> {
    try {
      const testGenAI = new GoogleGenerativeAI(apiKey);
      const testModel = testGenAI.getGenerativeModel({
        model: "gemini-2.0-flash",
      });
      const testChat = testModel.startChat();

      const result = await testChat.sendMessage("Hello");
      await result.response.text();

      return true;
    } catch (error: any) {
      console.error("API key validation failed:", error);
      return false;
    }
  }
}
