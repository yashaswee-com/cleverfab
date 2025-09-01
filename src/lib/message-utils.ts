import { ChatMessage } from "@/types/clever-fab";
import { v4 as uuidv4 } from "uuid";

export const createChatBotMessage = (
  content: string,
  options: {
    widget?: string;
    widgetProps?: Record<string, any>;
    delay?: number;
    withAvatar?: boolean;
  } = {}
): ChatMessage => {
  return {
    id: uuidv4(),
    content,
    role: "assistant",
    timestamp: new Date(),
    widget: options.widget,
    widgetProps: options.widgetProps,
    delay: options.delay,
    withAvatar: options.withAvatar,
  };
};

export const createUserMessage = (
  content: string,
  options: {
    isVoice?: boolean;
    attachments?: any[];
  } = {}
): ChatMessage => {
  return {
    id: uuidv4(),
    content,
    role: "user",
    timestamp: new Date(),
    isVoice: options.isVoice,
    attachments: options.attachments,
  };
};

export const createCustomMessage = (
  content: string,
  customType: string,
  options: {
    widget?: string;
    widgetProps?: Record<string, any>;
    delay?: number;
    withAvatar?: boolean;
  } = {}
): ChatMessage => {
  return {
    id: uuidv4(),
    content,
    role: "custom",
    timestamp: new Date(),
    customType,
    widget: options.widget,
    widgetProps: options.widgetProps,
    delay: options.delay,
    withAvatar: options.withAvatar,
  };
};

export const createErrorMessage = (
  content: string,
  options: {
    errorCode?: string;
    errorTitle?: string;
  } = {}
): ChatMessage => {
  return {
    id: uuidv4(),
    content,
    role: "error",
    timestamp: new Date(),
    errorCode: options.errorCode,
    errorTitle: options.errorTitle,
  };
};
