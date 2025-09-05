// conversational-agent.mts - A simple conversational LangGraph agent

// IMPORTANT - Add your API keys here. Be careful not to publish them.
process.env.GOOGLE_API_KEY = "AIzaSyB08EQOnpDadZaS8d1XN7s_cyAn1EKqPfY";

import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { HumanMessage, AIMessage } from "@langchain/core/messages";
import { StateGraph, MessagesAnnotation } from "@langchain/langgraph";

// Create a model for conversation
const model = new ChatGoogleGenerativeAI({
  model: "gemini-2.0-flash",
  apiKey: process.env.GOOGLE_API_KEY,
  temperature: 0.7,
});

// Define the function that calls the model
async function callModel(state: typeof MessagesAnnotation.State) {
  const response = await model.invoke(state.messages);

  // We return a list, because this will get added to the existing list
  return { messages: [response] };
}

// Define a simple graph for conversation
const workflow = new StateGraph(MessagesAnnotation)
  .addNode("agent", callModel)
  .addEdge("__start__", "agent")
  .addEdge("agent", "__end__"); // Always end after one response

// Compile the workflow
const app = workflow.compile();

// Export the agent as the default export
export default app;

// Also export as 'app' for compatibility
export { app };
