import { Runnable } from "@langchain/core/runnables";

export interface AgentModule {
  default?: Runnable;
  app?: Runnable;
  agent?: Runnable;
  [key: string]: any;
}

export interface AgentLoaderOptions {
  agentPath: string;
  fallbackExports?: string[];
  timeout?: number;
}

export class AgentLoader {
  private static cache = new Map<string, Runnable>();

  /**
   * Load an agent from the specified path
   */
  static async loadAgent(options: AgentLoaderOptions): Promise<Runnable> {
    const {
      agentPath,
      fallbackExports = ["app", "agent"],
      timeout = 10_000,
    } = options;

    // Check cache first
    if (this.cache.has(agentPath)) {
      return this.cache.get(agentPath)!;
    }

    try {
      // Create a timeout promise
      const timeoutPromise = new Promise<never>((_resolve, reject) => {
        setTimeout(() => {
          reject(new Error(`Agent loading timeout after ${timeout}ms`));
        }, timeout);
      });

      // Load the agent module
      const loadPromise = this.loadAgentModule(agentPath, fallbackExports);
      const agent = await Promise.race([loadPromise, timeoutPromise]);

      // Cache the loaded agent
      this.cache.set(agentPath, agent);

      return agent;
    } catch (error) {
      throw new Error(
        `Failed to load agent from ${agentPath}: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Load agent module and extract the Runnable
   */
  private static async loadAgentModule(
    agentPath: string,
    fallbackExports: string[]
  ): Promise<Runnable> {
    try {
      console.log("🔍 Loading agent from path:", agentPath);
      console.log("🔍 Full import path:", `@/${agentPath}`);

      // Try different import paths for better compatibility
      let agentModule: AgentModule;
      try {
        // First try with @/ alias
        agentModule = await import(`@/${agentPath}`);
      } catch (error) {
        console.log(
          "🔍 Failed with @/ alias, trying relative path with error:",
          error
        );
        // Fallback to relative path from src
        const relativePath = `../${agentPath}`;
        console.log("🔍 Trying relative path:", relativePath);
        agentModule = await import(relativePath);
      }

      // Try to find a valid Runnable export
      let agent: Runnable | undefined;

      // First, try the default export
      if (agentModule.default && this.isRunnable(agentModule.default)) {
        agent = agentModule.default;
      }

      // If no default export or it's not a Runnable, try fallback exports
      if (!agent) {
        for (const exportName of fallbackExports) {
          if (
            agentModule[exportName] &&
            this.isRunnable(agentModule[exportName])
          ) {
            agent = agentModule[exportName];
            break;
          }
        }
      }

      // If still no agent found, try to find any Runnable export
      if (!agent) {
        for (const [, value] of Object.entries(agentModule)) {
          if (this.isRunnable(value)) {
            agent = value;
            break;
          }
        }
      }

      if (!agent) {
        throw new Error(
          `No valid Runnable found in ${agentPath}. Expected default export or one of: ${fallbackExports.join(", ")}`
        );
      }

      return agent;
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.includes("Failed to load agent")
      ) {
        throw error;
      }
      throw new Error(
        `Failed to import agent module from ${agentPath}: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Check if an object is a valid LangChain Runnable
   */
  private static isRunnable(obj: any): obj is Runnable {
    return (
      obj &&
      typeof obj === "object" &&
      typeof obj.invoke === "function" &&
      (typeof obj.stream === "function" || obj.stream === undefined)
    );
  }

  /**
   * Clear the agent cache
   */
  static clearCache(): void {
    this.cache.clear();
  }

  /**
   * Remove a specific agent from cache
   */
  static removeFromCache(agentPath: string): void {
    this.cache.delete(agentPath);
  }

  /**
   * Get cache size
   */
  static getCacheSize(): number {
    return this.cache.size;
  }

  /**
   * List cached agent paths
   */
  static getCachedPaths(): string[] {
    return [...this.cache.keys()];
  }

  /**
   * Validate agent path format
   */
  static validateAgentPath(agentPath: string): boolean {
    // Basic validation for agent path
    if (!agentPath || typeof agentPath !== "string") {
      return false;
    }

    // Should not start with / or contain .. for security
    if (agentPath.startsWith("/") || agentPath.includes("..")) {
      return false;
    }

    // Should have a valid file extension
    const validExtensions = [".mts", ".ts", ".js", ".mjs"];
    const hasValidExtension = validExtensions.some(ext =>
      agentPath.endsWith(ext)
    );

    return hasValidExtension;
  }

  /**
   * Get agent info from module (if available)
   */
  static async getAgentInfo(agentPath: string): Promise<{
    name?: string;
    description?: string;
    version?: string;
    [key: string]: any;
  }> {
    try {
      const agentModule: AgentModule = await import(`@/${agentPath}`);

      return {
        name: agentModule.name || agentModule.agentName,
        description: agentModule.description || agentModule.agentDescription,
        version: agentModule.version || agentModule.agentVersion,
        ...agentModule.metadata,
      };
    } catch {
      return {};
    }
  }
}
