import { NextRequest, NextResponse } from "next/server";
import { ChatMessage } from "@/types/clever-fab";

// Import the agent - this will run on the server side
// Note: We need to use a different approach for .mts files
let agent: any;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, conversationHistory = [] } = body;

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    // Dynamically import the agent
    if (!agent) {
      try {
        const agentModule = await import("@/agents/agent");
        agent = agentModule.default || agentModule.app;
      } catch (importError) {
        console.error("Failed to import agent:", importError);
        return NextResponse.json(
          {
            error: "Failed to load agent module",
            code: "AGENT_IMPORT_ERROR",
          },
          { status: 500 }
        );
      }
    }

    // Convert conversation history to LangChain messages
    const messages = conversationHistory.map((msg: ChatMessage) => {
      if (msg.role === "user") {
        return { role: "user", content: msg.content };
      } else if (msg.role === "assistant") {
        return { role: "assistant", content: msg.content };
      }
      return { role: "user", content: msg.content };
    });

    // Add the current user message
    messages.push({ role: "user", content: message });

    // Invoke the agent
    const result = await agent.invoke({ messages });

    // Extract the response
    let response = "";
    if (result && typeof result === "object") {
      if (result.messages && Array.isArray(result.messages)) {
        const lastMessage = result.messages.at(-1);
        if (lastMessage && lastMessage.content) {
          // Handle different content types
          if (typeof lastMessage.content === "string") {
            response = lastMessage.content;
          } else if (Array.isArray(lastMessage.content)) {
            // Handle complex content (e.g., with images)
            response = lastMessage.content
              .filter((item: any) => typeof item === "string")
              .join(" ");
          }
        }
      } else if (result.content) {
        response =
          typeof result.content === "string"
            ? result.content
            : JSON.stringify(result.content);
      } else if (result.text) {
        response = result.text;
      }
    }

    if (!response) {
      response = JSON.stringify(result);
    }

    return NextResponse.json({
      text: response,
      metadata: {
        model: "agent",
        processingTime: Date.now(),
        agentEnabled: true,
      },
    });
  } catch (error) {
    console.error("Agent API error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unknown error",
        code: "AGENT_API_ERROR",
      },
      { status: 500 }
    );
  }
}
