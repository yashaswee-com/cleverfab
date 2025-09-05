import { ChatMessage, LLMResponse, APIError } from "@/types/clever-fab";
import { BaseLanguageModel } from "@langchain/core/language_models/base";

export interface StreamingCallback {
  onChunk: (chunk: string) => void;
  onComplete: (fullText: string, metadata: any) => void;
  onError: (error: APIError) => void;
}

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

export class AgentService {
  private config: AgentConfig;
  private state: AgentState;
  private llm: BaseLanguageModel | null = null;

  constructor(config: AgentConfig) {
    this.config = config;
    this.state = {
      isEnabled: false,
      isProcessing: false,
      agentLoaded: false,
      agentName: config.agentName,
    };
  }

  /**
   * Set the LLM for the agent service
   */
  setLLM(llm: BaseLanguageModel): void {
    this.llm = llm;
  }

  /**
   * Initialize the agent service by checking API availability
   */
  async initialize(): Promise<void> {
    try {
      this.state.isProcessing = true;
      this.state.error = undefined;

      // Test the agent API endpoint
      await this.testAgentAPI();

      this.state.agentLoaded = true;
      this.state.isEnabled = true;
    } catch (error) {
      this.state.error =
        error instanceof Error ? error.message : "Unknown error";
      throw error;
    } finally {
      this.state.isProcessing = false;
    }
  }

  /**
   * Send a message to the agent and get a response
   */
  async sendMessage(
    content: string,
    conversationHistory: ChatMessage[] = []
  ): Promise<LLMResponse> {
    if (!this.state.agentLoaded) {
      throw new Error("Agent not initialized");
    }

    try {
      const startTime = Date.now();

      // Call the agent API endpoint
      const response = await fetch("/api/agent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: content,
          conversationHistory,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Agent API request failed");
      }

      const result = await response.json();

      return {
        text: result.text,
        metadata: {
          ...result.metadata,
          model: this.config.agentName || "agent",
          temperature: this.config.temperature || 0.7,
          maxTokens: this.config.maxTokens || 1000,
          processingTime: Date.now() - startTime,
          agentEnabled: true,
        },
      };
    } catch (error) {
      throw new Error(
        `Agent query failed: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Send a message to the agent with streaming response
   */
  async sendMessageStreaming(
    content: string,
    conversationHistory: ChatMessage[] = [],
    callback: StreamingCallback
  ): Promise<void> {
    if (!this.state.agentLoaded) {
      callback.onError({
        message: "Agent not initialized",
        code: "AGENT_NOT_INITIALIZED",
        status: 500,
      });
      return;
    }

    try {
      const startTime = Date.now();

      // For now, we'll use non-streaming since the API endpoint doesn't support streaming yet
      // This can be enhanced later with Server-Sent Events or WebSockets
      const response = await fetch("/api/agent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: content,
          conversationHistory,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Agent API request failed");
      }

      const result = await response.json();

      // Simulate streaming by sending the response in chunks
      if (this.config.enableStreaming && result.text) {
        const text = result.text;
        const chunkSize = 10; // Characters per chunk
        let index = 0;

        const streamInterval = setInterval(() => {
          if (index < text.length) {
            const chunk = text.slice(index, index + chunkSize);
            callback.onChunk(chunk);
            index += chunkSize;
          } else {
            clearInterval(streamInterval);
            callback.onComplete(text, {
              ...result.metadata,
              model: this.config.agentName || "agent",
              temperature: this.config.temperature || 0.7,
              maxTokens: this.config.maxTokens || 1000,
              processingTime: Date.now() - startTime,
              agentEnabled: true,
            });
          }
        }, 50); // 50ms delay between chunks
      } else {
        // Non-streaming fallback
        callback.onChunk(result.text);
        callback.onComplete(result.text, {
          ...result.metadata,
          model: this.config.agentName || "agent",
          temperature: this.config.temperature || 0.7,
          maxTokens: this.config.maxTokens || 1000,
          processingTime: Date.now() - startTime,
          agentEnabled: true,
        });
      }
    } catch (error) {
      callback.onError({
        message: `Agent streaming failed: ${error instanceof Error ? error.message : "Unknown error"}`,
        code: "AGENT_STREAMING_ERROR",
        status: 500,
      });
    }
  }

  /**
   * Get the current agent state
   */
  getState(): AgentState {
    return { ...this.state };
  }

  /**
   * Toggle agent on/off
   */
  toggle(): void {
    this.state.isEnabled = !this.state.isEnabled;
  }

  /**
   * Check if agent is ready to use
   */
  isReady(): boolean {
    return this.state.isEnabled && this.state.agentLoaded;
  }

  /**
   * Test the agent API endpoint
   */
  private async testAgentAPI(): Promise<void> {
    try {
      const response = await fetch("/api/agent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: "test",
          conversationHistory: [],
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Agent API test failed");
      }

      console.log("✅ Agent API endpoint is working");
    } catch (error) {
      throw new Error(
        `Agent API test failed: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }
}
