import { ChatMessage, STORAGE_KEYS, ChatbotConfig } from "@/types/chatbot";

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
      const serializedMessages = messages.map(message => ({
        ...message,
        timestamp: message.timestamp.toISOString(),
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
      return parsedMessages.map((message: any) => ({
        ...message,
        timestamp: new Date(message.timestamp),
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

  static saveConfig(config: ChatbotConfig): void {
    if (!this.isAvailable()) {
      console.warn("localStorage is not available");
      return;
    }

    try {
      localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(config));
    } catch (error) {
      console.error("Failed to save config:", error);
    }
  }

  static loadConfig(): ChatbotConfig | null {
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
