import {
  AIMessage,
  HumanMessage,
  SystemMessage,
} from "@langchain/core/messages";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { NextRequest, NextResponse } from "next/server";

const MAX_MESSAGE_LENGTH = 4e3;
const MAX_HISTORY_MESSAGES = 20;

interface RequestMessage {
  content?: unknown;
  role?: unknown;
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "The request body must be valid JSON.", code: "INVALID_JSON" },
      { status: 400 }
    );
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("message" in body) ||
    typeof body.message !== "string"
  ) {
    return NextResponse.json(
      { error: "A message is required.", code: "MESSAGE_REQUIRED" },
      { status: 400 }
    );
  }

  const message = body.message.trim();
  if (!message || message.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json(
      {
        error: `Messages must contain between 1 and ${MAX_MESSAGE_LENGTH} characters.`,
        code: "INVALID_MESSAGE_LENGTH",
      },
      { status: 400 }
    );
  }

  const history =
    "conversationHistory" in body && Array.isArray(body.conversationHistory)
      ? body.conversationHistory
          .filter(value => isRequestMessage(value))
          .slice(-MAX_HISTORY_MESSAGES)
      : [];

  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    return NextResponse.json({
      text: [
        "CleverFAB is running in no-key preview mode.",
        `You sent: "${message}"`,
        "Add GOOGLE_API_KEY to .env.local and restart the development server to receive live model responses. The key remains on the server.",
      ].join("\n\n"),
      metadata: {
        model: "clever-fab-preview",
        processingTime: 0,
      },
    });
  }

  try {
    const startedAt = Date.now();
    const model = new ChatGoogleGenerativeAI({
      apiKey,
      model: "gemini-2.0-flash",
      temperature: 0.7,
    });
    const messages = [
      new SystemMessage(
        "You are the assistant inside the CleverFAB product demo. Be concise, useful, and friendly."
      ),
      ...history.map(message => toLangChainMessage(message)),
      new HumanMessage(message),
    ];
    const response = await model.invoke(messages);

    return NextResponse.json({
      text:
        typeof response.content === "string"
          ? response.content
          : JSON.stringify(response.content),
      metadata: {
        model: "gemini-2.0-flash",
        processingTime: Date.now() - startedAt,
      },
    });
  } catch (error) {
    console.error("CleverFAB chat request failed:", error);
    return NextResponse.json(
      {
        error:
          "The AI provider could not complete this request. Check the server configuration and try again.",
        code: "PROVIDER_REQUEST_FAILED",
      },
      { status: 502 }
    );
  }
}

function isRequestMessage(value: unknown): value is RequestMessage {
  return (
    typeof value === "object" &&
    value !== null &&
    "role" in value &&
    "content" in value &&
    (value.role === "user" || value.role === "assistant") &&
    typeof value.content === "string"
  );
}

function toLangChainMessage(message: RequestMessage) {
  const content = message.content as string;
  return message.role === "assistant"
    ? new AIMessage(content)
    : new HumanMessage(content);
}
