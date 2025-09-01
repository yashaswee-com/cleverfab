import { ChatMessage, CleverFABStore } from "@/types/clever-fab";

export class ActionProvider {
  private createChatBotMessage: (content: string, options?: any) => ChatMessage;
  private setState: (
    stateUpdater: (prevState: CleverFABStore) => CleverFABStore
  ) => void;
  private createCustomMessage: (
    content: string,
    customType: string,
    options?: any
  ) => ChatMessage;
  private stateRef: React.MutableRefObject<CleverFABStore>;
  private actions: Record<string, (...args: any[]) => void> = {};

  constructor(
    createChatBotMessage: (content: string, options?: any) => ChatMessage,
    setState: (
      stateUpdater: (prevState: CleverFABStore) => CleverFABStore
    ) => void,
    createCustomMessage: (
      content: string,
      customType: string,
      options?: any
    ) => ChatMessage,
    stateRef: React.MutableRefObject<CleverFABStore>
  ) {
    this.createChatBotMessage = createChatBotMessage;
    this.setState = setState;
    this.createCustomMessage = createCustomMessage;
    this.stateRef = stateRef;
  }

  // Add custom actions
  addAction(name: string, action: (...args: any[]) => void) {
    this.actions[name] = action;
  }

  // Get all actions
  getActions() {
    return this.actions;
  }

  // Helper method to add a message to the chat
  addMessageToChat(message: ChatMessage) {
    this.setState(prev => ({
      ...prev,
      messages: [...prev.messages, message],
    }));
  }

  // Helper method to create and add a chatbot message
  addChatBotMessage(
    content: string,
    options: {
      widget?: string;
      widgetProps?: Record<string, any>;
      delay?: number;
      withAvatar?: boolean;
    } = {}
  ) {
    const message = this.createChatBotMessage(content, options);
    this.addMessageToChat(message);
    return message;
  }

  // Helper method to create and add a custom message
  addCustomMessage(
    content: string,
    customType: string,
    options: {
      widget?: string;
      widgetProps?: Record<string, any>;
      delay?: number;
      withAvatar?: boolean;
    } = {}
  ) {
    const message = this.createCustomMessage(content, customType, options);
    this.addMessageToChat(message);
    return message;
  }

  // Helper method to update state
  updateState(updater: (prevState: CleverFABStore) => Partial<CleverFABStore>) {
    this.setState(prev => ({
      ...prev,
      ...updater(prev),
    }));
  }

  // Helper method to get current state
  getState(): CleverFABStore {
    return this.stateRef.current;
  }

  // Example action methods that can be overridden or extended
  handleHello() {
    this.addChatBotMessage("Hello! Nice to meet you.");
  }

  handleGoodbye() {
    this.addChatBotMessage("Goodbye! Have a great day!");
  }

  handleHelp() {
    this.addChatBotMessage("I'm here to help! What can I assist you with?");
  }

  // Method to handle widget responses
  handleWidgetResponse(
    widgetName: string,
    content: string,
    widgetProps?: Record<string, any>
  ) {
    this.addChatBotMessage(content, {
      widget: widgetName,
      widgetProps,
    });
  }
}
