import React from "react";
import { CleverFABConfig } from "@/types/clever-fab";
import { createChatBotMessage } from "@/lib/message-utils";
import {
  DogPictureWidget,
  CalculatorWidget,
  WelcomeMessageWidget,
} from "@/components/widgets";

// Example configuration with widgets
export const widgetConfigExample: Partial<CleverFABConfig> = {
  llmProvider: "openai",
  apiKey: "your-api-key-here",
  model: "gpt-3.5-turbo",

  // Initial messages with widgets
  initialMessages: [
    createChatBotMessage("Hello! I'm your AI assistant with widgets!"),
    createChatBotMessage("Try asking me for a dog picture or a calculator!", {
      widget: "welcomeMessage",
    }),
  ],

  // Custom widgets
  widgets: [
    {
      widgetName: "dogPicture",
      widgetFunc: props => React.createElement(DogPictureWidget, props),
    },
    {
      widgetName: "calculator",
      widgetFunc: props => React.createElement(CalculatorWidget, props),
    },
    {
      widgetName: "welcomeMessage",
      widgetFunc: props => React.createElement(WelcomeMessageWidget, props),
    },
  ],

  // Custom styles
  customStyles: {
    botMessageBox: {
      backgroundColor: "#3b82f6",
      color: "white",
      borderRadius: "0.5rem",
      padding: "0.75rem",
    },
    userMessageBox: {
      backgroundColor: "#f3f4f6",
      color: "#374151",
      borderRadius: "0.5rem",
      padding: "0.75rem",
    },
    chatButton: {
      backgroundColor: "#10b981",
      color: "white",
      borderRadius: "50%",
    },
  },

  // Custom components (optional)
  customComponents: {
    // You can override default components here
    // header: (props) => <CustomHeader {...props} />,
    // botAvatar: (props) => <CustomBotAvatar {...props} />,
  },

  // Custom messages (optional)
  customMessages: {
    // You can define custom message types here
    // customType: (props) => <CustomMessageComponent {...props} />,
  },

  // Custom state
  state: {
    userPreferences: {
      theme: "light",
      language: "en",
    },
    sessionData: {
      startTime: new Date(),
      interactions: 0,
    },
  },

  // Other configuration
  title: "Widget Chatbot",
  subtitle: "Try the interactive widgets!",
  placeholder: "Type your message or ask for a widget...",
  enableVoiceInput: true,
  enableFileUpload: true,
  enableMarkdown: true,
  enableConversationHistory: true,
  maxHistoryLength: 50,
};

// Example usage:
// import { useCleverFABStore } from "@/store/clever-fab-store";
//
// const { initialize } = useCleverFABStore();
//
// // Initialize with widget configuration
// initialize(widgetConfigExample);
