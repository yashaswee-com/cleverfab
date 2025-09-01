import { CleverFABStore } from "@/types/clever-fab";
import { ActionProvider } from "./action-provider";

export class MessageParser {
  private actions: Record<string, (...args: any[]) => void> = {};
  private stateRef: React.MutableRefObject<CleverFABStore>;

  constructor(
    actionProvider: ActionProvider,
    stateRef: React.MutableRefObject<CleverFABStore>
  ) {
    this.actions = actionProvider.getActions();
    this.stateRef = stateRef;
  }

  // Parse user message and trigger appropriate actions
  parse(message: string): void {
    const lowerMessage = message.toLowerCase().trim();

    // Default message parsing logic
    if (lowerMessage.includes("hello") || lowerMessage.includes("hi")) {
      this.actions.handleHello?.();
      return;
    }

    if (lowerMessage.includes("goodbye") || lowerMessage.includes("bye")) {
      this.actions.handleGoodbye?.();
      return;
    }

    if (
      lowerMessage.includes("help") ||
      lowerMessage.includes("what can you do")
    ) {
      this.actions.handleHelp?.();
      return;
    }

    // Check for widget triggers
    this.checkWidgetTriggers(lowerMessage);

    // If no specific action is triggered, send to AI
    this.actions.sendMessage?.(message);
  }

  // Check for widget-specific triggers
  private checkWidgetTriggers(message: string): void {
    // Example: Check for dog picture widget
    if (message.includes("dog") || message.includes("puppy")) {
      this.actions.handleDogPicture?.();
      return;
    }

    // Example: Check for weather widget
    if (message.includes("weather") || message.includes("temperature")) {
      this.actions.handleWeather?.();
      return;
    }

    // Example: Check for calculator widget
    if (message.includes("calculate") || message.includes("math")) {
      this.actions.handleCalculator?.();
      return;
    }

    // Add more widget triggers as needed
  }

  // Add custom parsing rules
  addRule(pattern: string | RegExp, action: string, ...args: any[]) {
    const rule = {
      pattern,
      action,
      args,
    };

    // Store the rule for later use
    if (!this.customRules) {
      this.customRules = [];
    }
    this.customRules.push(rule);
  }

  // Apply custom parsing rules
  private applyCustomRules(message: string): boolean {
    if (!this.customRules) return false;

    for (const rule of this.customRules) {
      const isMatch =
        typeof rule.pattern === "string"
          ? message.includes(rule.pattern)
          : rule.pattern.test(message);

      if (isMatch) {
        const action = this.actions[rule.action];
        if (action) {
          action(...rule.args);
          return true;
        }
      }
    }

    return false;
  }

  // Update actions (called when action provider changes)
  updateActions(actions: Record<string, (...args: any[]) => void>) {
    this.actions = actions;
  }

  // Get current actions
  getActions() {
    return this.actions;
  }

  // Custom rules storage
  private customRules?: Array<{
    pattern: string | RegExp;
    action: string;
    args: any[];
  }>;
}
