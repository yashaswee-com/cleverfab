import {
  APIError,
  ChatMessage,
  LLMResponse,
  MessageMetadata,
} from "@/types/clever-fab";

export interface StreamingCallbacks {
  onChunk: (chunk: string) => void;
  onComplete: (fullText: string, metadata: MessageMetadata) => void;
  onError: (error: APIError) => void;
}

export interface ChatTransport {
  send(
    content: string,
    conversationHistory: ChatMessage[]
  ): Promise<LLMResponse>;
  stream(
    content: string,
    conversationHistory: ChatMessage[],
    callbacks: StreamingCallbacks
  ): Promise<void>;
}

interface ChatEndpointResponse {
  text: string;
  usage?: LLMResponse["usage"];
  metadata?: MessageMetadata;
  error?: string;
  code?: string;
}

export class HttpChatTransport implements ChatTransport {
  constructor(private readonly endpoint: string) {}

  async send(
    content: string,
    conversationHistory: ChatMessage[]
  ): Promise<LLMResponse> {
    const response = await this.request(content, conversationHistory);
    return {
      text: response.text,
      usage: response.usage,
      metadata: response.metadata,
    };
  }

  async stream(
    content: string,
    conversationHistory: ChatMessage[],
    callbacks: StreamingCallbacks
  ): Promise<void> {
    try {
      const response = await this.request(content, conversationHistory);
      const chunks = response.text.match(/.{1,24}/gs) ?? [response.text];

      for (const chunk of chunks) {
        callbacks.onChunk(chunk);
      }

      callbacks.onComplete(response.text, response.metadata ?? {});
    } catch (error) {
      callbacks.onError(toAPIError(error));
    }
  }

  private async request(
    content: string,
    conversationHistory: ChatMessage[]
  ): Promise<ChatEndpointResponse> {
    const response = await fetch(this.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: content, conversationHistory }),
    });

    const data = (await response.json()) as ChatEndpointResponse;
    if (!response.ok) {
      throw {
        message: data.error ?? "The chat endpoint returned an error.",
        code: data.code,
        status: response.status,
      } satisfies APIError;
    }

    return data;
  }
}

export class DemoChatTransport implements ChatTransport {
  async send(
    content: string,
    conversationHistory: ChatMessage[]
  ): Promise<LLMResponse> {
    return {
      text: this.createResponse(content, conversationHistory),
      metadata: {
        model: "clever-fab-demo",
        processingTime: 0,
      },
    };
  }

  async stream(
    content: string,
    conversationHistory: ChatMessage[],
    callbacks: StreamingCallbacks
  ): Promise<void> {
    const text = this.createResponse(content, conversationHistory);
    for (const chunk of text.match(/.{1,12}/gs) ?? [text]) {
      callbacks.onChunk(chunk);
      await new Promise(resolve => setTimeout(resolve, 20));
    }
    callbacks.onComplete(text, { model: "clever-fab-demo", processingTime: 0 });
  }

  private createResponse(
    content: string,
    conversationHistory: ChatMessage[]
  ): string {
    const previousMessages = conversationHistory.length;
    return [
      "CleverFAB is running in preview mode.",
      `I received: "${content}"`,
      previousMessages > 0
        ? `This conversation already contains ${previousMessages} earlier message${previousMessages === 1 ? "" : "s"}.`
        : "Configure a server endpoint to connect your own model.",
    ].join("\n\n");
  }
}

function toAPIError(error: unknown): APIError {
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error as APIError;
  }

  return {
    message: "Unable to contact the chat endpoint.",
    code: "CHAT_ENDPOINT_ERROR",
    status: 500,
  };
}
