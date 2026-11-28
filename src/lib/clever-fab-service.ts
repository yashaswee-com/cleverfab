import { CleverFABConfig } from "@/types/clever-fab";
import { LLMService } from "./llm-service";
import { RAGService } from "./rag-service";
import { AgentService } from "./agent-service";

export interface CleverFABServiceConfig {
  config: CleverFABConfig;
}

export class CleverFABService {
  private config: CleverFABConfig;
  private llmService: LLMService | null = null;
  private ragService: RAGService | null = null;
  private agentService: AgentService | null = null;

  constructor(config: CleverFABConfig) {
    this.config = config;
  }

  /**
   * Initialize all services based on configuration
   */
  async initialize(): Promise<void> {
    try {
      // Initialize LLM Service
      this.llmService = new LLMService({
        provider: this.config.llmProvider,
        apiKey: this.config.apiKey,
        chatEndpoint: this.config.chatEndpoint,
        demoMode: this.config.demoMode,
        model: this.config.model,
        apiEndpoint: this.config.apiEndpoint,
        temperature: this.config.temperature,
        maxTokens: this.config.maxTokens,
        customPrompt: this.config.customPrompt,
        systemMessage: this.config.systemMessage,
      });

      // Initialize RAG Service if enabled
      if (
        this.config.enableRAG &&
        this.config.ragConfig &&
        !this.config.chatEndpoint &&
        !this.config.demoMode
      ) {
        this.ragService = new RAGService({
          ragConfig: this.config.ragConfig,
          llm: this.llmService.getModel(),
        });

        // Set RAG service in LLM service
        this.llmService.setRAGService(this.ragService);

        // Initialize RAG service
        await this.ragService.initialize();
      }

      // Initialize Agent Service if enabled
      if (
        this.config.enableAgent &&
        this.config.agentConfig &&
        !this.config.chatEndpoint &&
        !this.config.demoMode
      ) {
        // Initializing Agent Service
        this.agentService = new AgentService(this.config.agentConfig);

        // Set LLM in agent service
        this.agentService.setLLM(this.llmService.getModel());

        // Set agent service in LLM service
        this.llmService.setAgentService(this.agentService);

        // Initialize agent service
        await this.agentService.initialize();
        // Agent Service initialized successfully
      }
    } catch (error) {
      throw new Error(
        `Failed to initialize CleverFAB service: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get the LLM service
   */
  getLLMService(): LLMService | null {
    return this.llmService;
  }

  /**
   * Get the RAG service
   */
  getRAGService(): RAGService | null {
    return this.ragService;
  }

  /**
   * Get the Agent service
   */
  getAgentService(): AgentService | null {
    return this.agentService;
  }

  /**
   * Update configuration and reinitialize services
   */
  async updateConfig(newConfig: Partial<CleverFABConfig>): Promise<void> {
    this.config = { ...this.config, ...newConfig };
    await this.initialize();
  }

  /**
   * Check if the service is ready
   */
  isReady(): boolean {
    return this.llmService !== null;
  }

  /**
   * Get service status
   */
  getStatus(): {
    llmReady: boolean;
    ragReady: boolean;
    agentReady: boolean;
  } {
    return {
      llmReady: this.llmService !== null,
      ragReady: this.ragService?.isReady() || false,
      agentReady: this.agentService?.isReady() || false,
    };
  }
}
