import { ChatMessage, STORAGE_KEYS, CleverFABConfig } from "@/types/clever-fab";

export class StorageManager {
  private static isAvailable(): boolean {
    try {
      const test = "__storage_test__";
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  }

  static saveChatHistory(messages: ChatMessage[]): void {
    if (!this.isAvailable()) {
      console.warn("localStorage is not available");
      return;
    }

    try {
      const serializedMessages = messages.map(msg => ({
        ...msg,
        timestamp:
          msg.timestamp instanceof Date
            ? msg.timestamp.toISOString()
            : msg.timestamp,
      }));
      localStorage.setItem(
        STORAGE_KEYS.CHAT_HISTORY,
        JSON.stringify(serializedMessages)
      );
    } catch (error) {
      console.error("Failed to save chat history:", error);
    }
  }

  static loadChatHistory(): ChatMessage[] {
    if (!this.isAvailable()) {
      console.warn("localStorage is not available");
      return [];
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CHAT_HISTORY);
      if (!stored) return [];

      const parsedMessages = JSON.parse(stored);
      return parsedMessages.map((msg: any) => ({
        ...msg,
        timestamp: new Date(msg.timestamp),
      }));
    } catch (error) {
      console.error("Failed to load chat history:", error);
      return [];
    }
  }

  static clearChatHistory(): void {
    if (!this.isAvailable()) {
      console.warn("localStorage is not available");
      return;
    }

    try {
      localStorage.removeItem(STORAGE_KEYS.CHAT_HISTORY);
    } catch (error) {
      console.error("Failed to clear chat history:", error);
    }
  }

  static saveConfig(config: CleverFABConfig): void {
    if (!this.isAvailable()) {
      console.warn("localStorage is not available");
      return;
    }

    try {
      const safeConfig = { ...config };
      delete safeConfig.apiKey;
      localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(safeConfig));
    } catch (error) {
      console.error("Failed to save config:", error);
    }
  }

  static loadConfig(): CleverFABConfig | null {
    if (!this.isAvailable()) {
      console.warn("localStorage is not available");
      return null;
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CONFIG);
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.error("Failed to load config:", error);
      return null;
    }
  }
}
