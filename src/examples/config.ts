export const config = {
  llmProvider: "google" as const,
  apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY,
  model: "gemini-2.0-flash",
  title: "Test CleverFAB",
  subtitle: "Testing in Next.js with React 19",
  welcomeMessage:
    "Hello! This is a test of our CleverFAB component in a Next.js project.",
  enableVoiceInput: true,
  enableFileUpload: true,
  enableMarkdown: true,
  theme: "auto" as const,
  position: {
    desktop: { bottom: "2rem", right: "2rem" },
    mobile: { bottom: "1rem", right: "1rem" },
  },

  // Enable RAG for testing
  //   enableRAG: false,
  //   ragConfig: {
  //     vectorStore: {
  //       type: "chroma" as const,
  //       config: {
  //         chroma: {
  //           url: "http://localhost:8000",
  //           collectionName: "cleverfab",
  //           apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY,
  //         },
  //       },
  //     },
  //     embeddings: {
  //       provider: "google" as const,
  //       apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY,
  //       model: "gemini-2.0-flash",
  //     },
  //     documentProcessing: {
  //       chunkSize: 1000,
  //       chunkOverlap: 200,
  //       splitter: "recursive" as const,
  //     },
  //     retrieval: {
  //       k: 5,
  //       searchType: "similarity" as const,
  //     },
  //     ragChain: {
  //       promptTemplate: `Use the following pieces of context to answer the question at the end. If you don't know the answer, just say that you don't know, don't try to make up an answer. Use three sentences maximum and keep the answer as concise as possible.
  // Context: {context}

  // Question: {question}

  // Helpful Answer:`,
  //       temperature: 0.7,
  //       maxTokens: 1000,
  //     },
  //     features: {
  //       enableMemory: false,
  //       enableContext: false,
  //       enableHybridSearch: false,
  //       enableReRanking: false,
  //     },
  //   },

  // Enable Agent for testing
  enableAgent: true,
  agentConfig: {
    agentPath: "agents/agent.ts",
    agentName: "Tavily Search Agent",
    // systemMessage:
    //   "You are a helpful AI assistant with access to web search capabilities. Use the search tool when you need current information.",
    temperature: 0.7,
    maxTokens: 1000,
    enableStreaming: true,
  },
};
