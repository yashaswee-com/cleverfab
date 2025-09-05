# LangGraph Agent Integration for CleverFAB

This directory contains LangGraph-based agents that can be integrated with CleverFAB. The agent service allows you to define complex agent logic using LangGraph and seamlessly integrate it with your chatbot.

## How It Works

1. **Agent Definition**: Define your agent logic in a `.mts` file in the `src/agents/` directory
2. **Configuration**: Configure the agent in your CleverFAB config by specifying the agent path
3. **Automatic Integration**: The agent service automatically loads and executes your agent when users send messages

## Creating an Agent

### Basic Structure

Your agent file should export a LangGraph Runnable as the default export or as `app`:

```typescript
// agents/my-agent.mts
import { StateGraph, MessagesAnnotation } from "@langchain/langgraph";
import { ChatOpenAI } from "@langchain/openai";

// Define your agent logic
const model = new ChatOpenAI({
  model: "gpt-3.5-turbo",
  apiKey: process.env.OPENAI_API_KEY,
});

async function callModel(state: typeof MessagesAnnotation.State) {
  const response = await model.invoke(state.messages);
  return { messages: [response] };
}

// Create the workflow
const workflow = new StateGraph(MessagesAnnotation)
  .addNode("agent", callModel)
  .addEdge("__start__", "agent")
  .addEdge("agent", "__end__");

// Compile and export
const app = workflow.compile();
export default app;
```

### Agent with Tools

```typescript
// agents/search-agent.mts
import { TavilySearchResults } from "@langchain/community/tools/tavily_search";
import { ChatOpenAI } from "@langchain/openai";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { StateGraph, MessagesAnnotation } from "@langchain/langgraph";

const tools = [new TavilySearchResults({ maxResults: 3 })];
const toolNode = new ToolNode(tools);

const model = new ChatOpenAI({
  model: "gpt-3.5-turbo",
  apiKey: process.env.OPENAI_API_KEY,
}).bindTools(tools);

function shouldContinue({ messages }: typeof MessagesAnnotation.State) {
  const lastMessage = messages.at(-1);
  if (lastMessage.tool_calls?.length) {
    return "tools";
  }
  return "__end__";
}

async function callModel(state: typeof MessagesAnnotation.State) {
  const response = await model.invoke(state.messages);
  return { messages: [response] };
}

const workflow = new StateGraph(MessagesAnnotation)
  .addNode("agent", callModel)
  .addEdge("__start__", "agent")
  .addNode("tools", toolNode)
  .addEdge("tools", "agent")
  .addConditionalEdges("agent", shouldContinue);

const app = workflow.compile();
export default app;
```

## Configuration

Configure your agent in the CleverFAB config:

```typescript
// src/examples/config.ts
export const config = {
  // ... other config
  enableAgent: true,
  agentConfig: {
    agentPath: "agents/my-agent.mts", // Path to your agent file
    agentName: "My Custom Agent",
    systemMessage: "You are a helpful assistant.",
    temperature: 0.7,
    maxTokens: 1000,
    enableStreaming: true,
  },
};
```

## Agent Service Features

### Automatic Loading
- Agents are automatically loaded when CleverFAB initializes
- Supports caching for better performance
- Handles loading errors gracefully

### Streaming Support
- Agents can stream responses in real-time
- Falls back to non-streaming if not supported
- Integrates seamlessly with CleverFAB's streaming UI

### Error Handling
- Comprehensive error handling and fallbacks
- Graceful degradation to regular LLM if agent fails
- Detailed error messages for debugging

### Integration Priority
The service follows this priority order:
1. **Agent** (if enabled and ready)
2. **RAG** (if enabled and ready)
3. **Regular LLM** (fallback)

## Examples

### 1. Search Agent (`search-agent.mts`)
A web search agent using Tavily API that can search for current information.

### 2. Conversational Agent (`conversational-agent.mts`)
A simple conversational agent without tools for basic chat interactions.

### 3. Original Agent (`agent.mts`)
The original example agent with search capabilities.

## Best Practices

1. **Environment Variables**: Store API keys in environment variables
2. **Error Handling**: Include proper error handling in your agent logic
3. **Streaming**: Enable streaming for better user experience
4. **Testing**: Test your agents thoroughly before deploying
5. **Documentation**: Document your agent's capabilities and limitations

## Troubleshooting

### Agent Not Loading
- Check that the agent path is correct
- Ensure the agent exports a valid LangChain Runnable
- Check browser console for import errors

### Agent Not Responding
- Verify API keys are set correctly
- Check that the agent is properly initialized
- Look for errors in the browser console

### Streaming Issues
- Ensure your agent supports streaming
- Check that `enableStreaming` is set to `true`
- Verify the agent returns proper streaming responses

## Advanced Usage

### Custom State Management
You can define custom state for your agents:

```typescript
import { Annotation } from "@langchain/langgraph";

const CustomState = Annotation.Root({
  messages: Annotation<BaseMessage[]>({
    reducer: (x, y) => x.concat(y),
    default: () => [],
  }),
  customData: Annotation<string>({
    reducer: (x, y) => y ?? x,
    default: () => "",
  }),
});

const workflow = new StateGraph(CustomState)
  .addNode("agent", callModel)
  // ... rest of your workflow
```

### Memory and Persistence
For agents that need memory across conversations, you can implement custom memory solutions or use LangGraph's built-in memory features.

## Support

For issues or questions about agent integration, please check the CleverFAB documentation or create an issue in the repository.
