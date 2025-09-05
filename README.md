# CleverFAB - AI Agent for Your Landing Page

Turn your impression → product conversations in 30 seconds or less. Float a clever AI agent onto your landing page today.

## Overview

CleverFAB is a modern, feature-rich AI chatbot component for React applications that transforms your landing page into an interactive conversation hub. Built with React 19, TypeScript, and LangChain, it provides a complete solution for integrating conversational AI into web applications with voice input, text-to-speech, file upload, and seamless AI interactions.

**🚀 New in v2.1**: Enhanced with RAG (Retrieval-Augmented Generation), Agent integration, improved error handling, better TypeScript support, and production-ready optimizations. Full LangChain integration with support for multiple LLM providers (OpenAI, Anthropic, Groq, Mistral, Ollama, Google Gemini) and advanced customization options including custom widgets, components, and styling.

## ✨ Key Features

### 🎯 Core Functionality

- **AI-Powered Conversations**: Powered by LangChain with support for multiple LLM providers (OpenAI, Anthropic, Groq, Mistral, Ollama, Google)
- **RAG Integration**: Retrieval-Augmented Generation for context-aware responses
- **Agent System**: Custom LangGraph agents for complex workflows
- **Voice Input & Output**: Speech-to-text and text-to-speech capabilities
- **File Upload Support**: Images, documents, and multimedia files with RAG processing
- **Rich Markdown Rendering**: Code highlighting and formatted responses
- **Conversation History**: Persistent chat with local storage
- **Real-time Analytics**: Built-in usage tracking and insights
- **Widget System**: Interactive components within chat messages

### 🎨 User Experience

- **Responsive Design**: Mobile-first with touch support
- **Modern UI**: Tailwind CSS with dark/light theme support
- **Keyboard Shortcuts**: Cmd/Ctrl+C to toggle, Escape to close
- **Accessibility**: WCAG compliant with screen reader support
- **Floating Action Button**: Non-intrusive, always accessible

### 🔧 Technical Excellence

- **React 19 Ready**: Latest React features and performance
- **TypeScript**: Full type safety with comprehensive definitions
- **Modular Architecture**: Loosely coupled, easily customizable
- **Zustand State Management**: Efficient and predictable state handling
- **Audio Visualization**: Real-time audio feedback for voice input
- **Production Optimized**: Clean console output, better error handling, and performance improvements

## 🚀 Quick Start

### Installation

```bash
npm install clever-fab
```

**Prerequisites**: React 19+ as a peer dependency.

### Basic Implementation

```tsx
import { CleverFAB } from "clever-fab";
import "clever-fab/styles";

function App() {
  return (
    <div>
      <h1>My Landing Page</h1>
      <CleverFAB
        geminiApiKey="your-gemini-api-key"
        title="Let's Chat!"
        subtitle="Ask me anything about our product"
      />
    </div>
  );
}
```

### Advanced Configuration

```tsx
import { CleverFAB, CleverFABProvider } from "clever-fab";
import "clever-fab/styles";

const config = {
  geminiApiKey: process.env.REACT_APP_GEMINI_API_KEY,
  title: "Product Assistant",
  subtitle: "How can I help you today?",
  welcomeMessage: "Hi! I'm here to answer your questions about our product.",
  enableVoiceInput: true,
  enableTTS: true,
  enableFileUpload: true,
  enableMarkdown: true,
  theme: "auto",
  position: {
    desktop: { bottom: "2rem", right: "2rem" },
    mobile: { bottom: "1rem", right: "1rem" },
  },
  customPrompt: "You are a helpful product assistant for a SaaS company.",
  temperature: 0.7,
  maxTokens: 1000,
};

function App() {
  return (
    <CleverFABProvider config={config}>
      <div>
        <h1>Our Amazing Product</h1>
        <CleverFAB />
      </div>
    </CleverFABProvider>
  );
}
```

## 🧠 RAG (Retrieval-Augmented Generation)

CleverFAB includes built-in RAG capabilities that allow you to provide context from documents and files to enhance AI responses.

### RAG Configuration

```tsx
import { CleverFAB } from "clever-fab";

const config = {
  llmProvider: "openai",
  apiKey: "your-openai-api-key",
  enableRAG: true,
  ragConfig: {
    vectorStore: {
      type: "memory", // or "chroma" for persistent storage
    },
    embeddings: {
      provider: "openai",
      model: "text-embedding-3-small",
    },
    textSplitter: {
      type: "recursive",
      chunkSize: 1000,
      chunkOverlap: 200,
    },
  },
};

<CleverFAB {...config} />;
```

### Document Processing

```tsx
// Process documents for RAG
const { processDocument } = useCleverFABStore();

const handleFileUpload = async (file: File) => {
  try {
    await processDocument(file);
    // Document is now available for RAG queries
  } catch (error) {
    console.error("Failed to process document:", error);
  }
};
```

## 🤖 Agent Integration

CleverFAB supports custom LangGraph agents for complex workflows and tool usage.

### Agent Configuration

```tsx
import { CleverFAB } from "clever-fab";

const config = {
  llmProvider: "openai",
  apiKey: "your-openai-api-key",
  enableAgent: true,
  agentConfig: {
    agentPath: "agents/search-agent", // Path to your agent
    enableStreaming: true,
    maxIterations: 10,
  },
};

<CleverFAB {...config} />;
```

### Creating Custom Agents

```typescript
// agents/my-agent.mts
import { StateGraph, Annotation } from "@langchain/langgraph";
import { BaseMessage } from "@langchain/core/messages";

const MessagesAnnotation = Annotation<BaseMessage[]>({
  reducer: (x, y) => x.concat(y),
  default: () => [],
});

const workflow = new StateGraph(MessagesAnnotation)
  .addNode("agent", callModel)
  .addNode("tools", callTools)
  .addEdge("agent", "tools")
  .addEdge("tools", "agent");

export default workflow.compile();
```

## 🔗 LangChain Integration

CleverFAB now supports multiple LLM providers through LangChain, giving you the flexibility to choose the best AI model for your needs.

### Supported Providers

#### OpenAI

```tsx
import { CleverFAB } from "clever-fab";

const config = {
  llmProvider: "openai",
  apiKey: "your-openai-api-key",
  model: "gpt-4", // or gpt-3.5-turbo, gpt-4-turbo, etc.
  temperature: 0.7,
  maxTokens: 1000,
};

<CleverFAB {...config} />;
```

#### Anthropic (Claude)

```tsx
const config = {
  llmProvider: "anthropic",
  apiKey: "your-anthropic-api-key",
  model: "claude-3-sonnet-20240229", // or claude-3-haiku-20240307, claude-3-opus-20240229
  temperature: 0.7,
  maxTokens: 1000,
};
```

#### Groq (Fast Inference)

```tsx
const config = {
  llmProvider: "groq",
  apiKey: "your-groq-api-key",
  model: "llama3-8b-8192", // or llama3-70b-8192, mixtral-8x7b-32768
  temperature: 0.7,
  maxTokens: 1000,
};
```

#### Mistral

```tsx
const config = {
  llmProvider: "mistral",
  apiKey: "your-mistral-api-key",
  model: "mistral-small-latest", // or mistral-large-latest, mistral-nemo
  temperature: 0.7,
  maxTokens: 1000,
};
```

#### Ollama (Local Models)

```tsx
const config = {
  llmProvider: "ollama",
  model: "llama2", // or any model you have installed locally
  apiEndpoint: "http://localhost:11434", // Default Ollama endpoint
  temperature: 0.7,
  maxTokens: 1000,
};
```

#### Google Gemini (Legacy Support)

```tsx
const config = {
  llmProvider: "google",
  apiKey: "your-google-api-key",
  model: "gemini-2.0-flash", // or gemini-1.5-pro, gemini-1.5-flash
  temperature: 0.7,
  maxTokens: 1000,
};
```

### Environment Variables

For production deployments, use environment variables for API keys:

```bash
# .env.local
OPENAI_API_KEY=your-openai-api-key
ANTHROPIC_API_KEY=your-anthropic-api-key
GROQ_API_KEY=your-groq-api-key
MISTRAL_API_KEY=your-mistral-api-key
GOOGLE_API_KEY=your-google-api-key
```

```tsx
const config = {
  llmProvider: "openai",
  apiKey: process.env.OPENAI_API_KEY || "",
  model: "gpt-4",
  // ... other config
};
```

### Provider-Specific Notes

- **OpenAI**: Models: `gpt-3.5-turbo`, `gpt-4`, `gpt-4-turbo`, `gpt-4o` - Good balance of cost and performance
- **Anthropic**: Models: `claude-3-haiku-20240307`, `claude-3-sonnet-20240229`, `claude-3-opus-20240229` - Excellent for complex reasoning
- **Groq**: Models: `llama3-8b-8192`, `llama3-70b-8192`, `mixtral-8x7b-32768` - Very fast inference
- **Mistral**: Models: `mistral-small-latest`, `mistral-large-latest`, `mistral-nemo` - Good performance/cost ratio
- **Ollama**: Run models locally - No API costs, requires local installation
- **Google Gemini**: Models: `gemini-2.0-flash`, `gemini-1.5-pro`, `gemini-1.5-flash` - Good for multimodal tasks

## 🎛️ Configuration Options

### Core Configuration

| Parameter        | Type     | Default                           | Description                                                                  |
| ---------------- | -------- | --------------------------------- | ---------------------------------------------------------------------------- |
| `llmProvider`    | `string` | `"google"`                        | **Required** LLM provider (openai, anthropic, groq, mistral, ollama, google) |
| `apiKey`         | `string` | `""`                              | **Required** API key for the selected provider                               |
| `model`          | `string` | Provider default                  | Model name (provider-specific)                                               |
| `apiEndpoint`    | `string` | Provider default                  | Custom API endpoint                                                          |
| `title`          | `string` | `"Chat with me"`                  | Chatbot title                                                                |
| `subtitle`       | `string` | `"Ask me anything about my work"` | Chatbot subtitle                                                             |
| `welcomeMessage` | `string` | `"Hello! I'm here to help..."`    | Initial welcome message                                                      |
| `name`           | `string` | `"AI Assistant"`                  | Bot name                                                                     |
| `avatar`         | `string` | `""`                              | Bot avatar URL                                                               |

### Legacy Configuration (Deprecated)

| Parameter      | Type     | Default | Description                                                     |
| -------------- | -------- | ------- | --------------------------------------------------------------- |
| `geminiApiKey` | `string` | `""`    | **Deprecated** Use `llmProvider: "google"` and `apiKey` instead |

### Voice & Audio Features

| Parameter          | Type      | Default | Description           |
| ------------------ | --------- | ------- | --------------------- |
| `enableVoiceInput` | `boolean` | `true`  | Enable speech-to-text |
| `enableTTS`        | `boolean` | `true`  | Enable text-to-speech |
| `ttsVoice`         | `string`  | `auto`  | TTS voice selection   |
| `ttsRate`          | `number`  | `1.0`   | TTS speech rate       |
| `ttsPitch`         | `number`  | `1.0`   | TTS pitch adjustment  |

### File Upload & Media

| Parameter              | Type       | Default   | Description             |
| ---------------------- | ---------- | --------- | ----------------------- |
| `enableFileUpload`     | `boolean`  | `true`    | Enable file uploads     |
| `maxFileSize`          | `number`   | `10`      | Max file size in MB     |
| `allowedFileTypes`     | `string[]` | See below | Allowed file extensions |
| `enableImageUpload`    | `boolean`  | `true`    | Allow image uploads     |
| `enableDocumentUpload` | `boolean`  | `true`    | Allow document uploads  |

### AI & Response Settings

| Parameter       | Type     | Default         | Description             |
| --------------- | -------- | --------------- | ----------------------- |
| `customPrompt`  | `string` | `""`            | Custom system prompt    |
| `systemMessage` | `string` | Default message | System message          |
| `temperature`   | `number` | `0.7`           | AI response randomness  |
| `maxTokens`     | `number` | `1000`          | Maximum response length |

### Customization & Widgets

| Parameter          | Type     | Default | Description                |
| ------------------ | -------- | ------- | -------------------------- |
| `customComponents` | `object` | `{}`    | Custom component overrides |
| `widgets`          | `array`  | `[]`    | Custom widgets for chat    |
| `customMessages`   | `object` | `{}`    | Custom message types       |
| `customStyles`     | `object` | `{}`    | Custom CSS style overrides |
| `state`            | `object` | `{}`    | Custom state properties    |

### UI & Styling

| Parameter      | Type                          | Default     | Description      |
| -------------- | ----------------------------- | ----------- | ---------------- |
| `position`     | `object`                      | See below   | Chatbot position |
| `theme`        | `"light" \| "dark" \| "auto"` | `"auto"`    | UI theme         |
| `primaryColor` | `string`                      | `"#3b82f6"` | Primary color    |
| `accentColor`  | `string`                      | `"#1d4ed8"` | Accent color     |
| `borderRadius` | `string`                      | `"0.5rem"`  | Border radius    |
| `fontSize`     | `string`                      | `"14px"`    | Font size        |

## 🎯 Use Cases

### E-commerce Landing Pages

```tsx
import { CleverFAB } from "clever-fab";

// Product recommendation widget
const ProductCard = ({ product }) => (
  <div className="product-card">
    <img src={product.image} alt={product.name} />
    <h4>{product.name}</h4>
    <p>${product.price}</p>
    <button onClick={() => window.open(product.url, "_blank")}>
      View Product
    </button>
  </div>
);

const config = {
  llmProvider: "openai",
  apiKey: process.env.OPENAI_API_KEY,
  model: "gpt-4",
  title: "Shopping Assistant",
  subtitle: "Need help finding something?",
  customPrompt:
    "You are a helpful shopping assistant. Help customers find products, answer questions about shipping and returns, and provide product recommendations.",
  widgets: [
    {
      widgetName: "productCard",
      widgetFunc: props => <ProductCard {...props} />,
      mapStateToProps: ["selectedProduct"],
    },
  ],
  state: {
    selectedProduct: null,
  },
  enableAnalytics: true,
  enableTTS: true,
};

<CleverFAB {...config} />;
```

### SaaS Product Demos

```tsx
import { CleverFAB } from "clever-fab";

// Feature showcase widget
const FeatureDemo = ({ feature }) => (
  <div className="feature-demo">
    <h4>{feature.title}</h4>
    <p>{feature.description}</p>
    <button onClick={() => window.open(feature.demoUrl, "_blank")}>
      Try Demo
    </button>
  </div>
);

const config = {
  llmProvider: "anthropic",
  apiKey: process.env.ANTHROPIC_API_KEY,
  model: "claude-3-sonnet-20240229",
  title: "Product Demo",
  subtitle: "Let me show you around!",
  customPrompt:
    "You are a product demo assistant. Help visitors understand features, pricing, and how to get started. Be enthusiastic and conversion-focused.",
  widgets: [
    {
      widgetName: "featureDemo",
      widgetFunc: props => <FeatureDemo {...props} />,
      mapStateToProps: ["selectedFeature"],
    },
  ],
  state: {
    selectedFeature: null,
  },
  enableFileUpload: true,
  enableVoiceInput: true,
};

<CleverFAB {...config} />;
```

### Portfolio Websites

```tsx
import { CleverFAB } from "clever-fab";

// Project showcase widget
const ProjectShowcase = ({ project }) => (
  <div className="project-showcase">
    <img src={project.thumbnail} alt={project.title} />
    <h4>{project.title}</h4>
    <p>{project.description}</p>
    <div className="tech-stack">
      {project.technologies.map(tech => (
        <span key={tech} className="tech-tag">
          {tech}
        </span>
      ))}
    </div>
    <button onClick={() => window.open(project.url, "_blank")}>
      View Project
    </button>
  </div>
);

const config = {
  llmProvider: "groq",
  apiKey: process.env.GROQ_API_KEY,
  model: "llama3-8b-8192",
  title: "Let's Connect!",
  subtitle: "Ask me about my work",
  customPrompt:
    "You are an AI assistant for a creative portfolio. Help visitors learn about projects, skills, and experience. Be friendly and professional.",
  widgets: [
    {
      widgetName: "projectShowcase",
      widgetFunc: props => <ProjectShowcase {...props} />,
      mapStateToProps: ["selectedProject"],
    },
  ],
  state: {
    selectedProject: null,
  },
  enableTTS: false,
  theme: "dark",
  customStyles: {
    botMessageBox: {
      backgroundColor: "#1a1a1a",
      color: "#ffffff",
    },
    chatButton: {
      backgroundColor: "#6366f1",
    },
  },
};

<CleverFAB {...config} />;
```

### Local Development with Ollama

```tsx
import { CleverFAB } from "clever-fab";

const config = {
  llmProvider: "ollama",
  model: "llama2", // or any model you have installed
  apiEndpoint: "http://localhost:11434",
  title: "Local AI Assistant",
  subtitle: "Powered by your local model",
  customPrompt: "You are a helpful local AI assistant. Be concise and helpful.",
  temperature: 0.7,
  maxTokens: 1000,
  enableFileUpload: false, // Disable for local development
  enableAnalytics: false, // Disable for local development
};

<CleverFAB {...config} />;
```

## 🎨 Widget System

CleverFAB includes a powerful widget system that allows you to create interactive components within chat messages.

### Built-in Widgets

- **Dog Picture Widget**: Fetches random dog pictures
- **Calculator Widget**: Interactive calculator
- **Custom Message Widget**: Template for custom messages
- **Welcome Message Widget**: Customizable welcome messages
- **Info Message Widget**: Information display widget

### Creating Custom Widgets

```tsx
import React from "react";
import { WidgetProps } from "clever-fab";

const ProductCard: React.FC<WidgetProps> = ({ product }) => (
  <div className="product-card p-4 border rounded-lg">
    <img src={product.image} alt={product.name} className="w-full h-32 object-cover" />
    <h3 className="font-semibold mt-2">{product.name}</h3>
    <p className="text-gray-600">{product.description}</p>
    <button 
      onClick={() => window.open(product.url, "_blank")}
      className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
    >
      View Product
    </button>
  </div>
);

const config = {
  llmProvider: "openai",
  apiKey: "your-api-key",
  widgets: [
    {
      widgetName: "productCard",
      widgetFunc: (props) => <ProductCard {...props} />,
      mapStateToProps: ["selectedProduct"],
    },
  ],
  state: {
    selectedProduct: null,
  },
};
```

### Widget Actions

```tsx
// In your ActionProvider
const handleShowProduct = (product) => {
  const message = createChatBotMessage("Here's a product you might like:", {
    widget: "productCard",
    delay: 500,
  });
  setState(prev => ({
    ...prev,
    messages: [...prev.messages, message],
    selectedProduct: product,
  }));
};
```

## 🎨 Advanced Customization

CleverFAB provides extensive customization options to match your brand and requirements.

### Custom Components

Replace default components with your own:

```tsx
import { CleverFAB } from "clever-fab";

const CustomHeader = () => (
  <div style={{ backgroundColor: "#your-brand-color", padding: "10px" }}>
    <h3>Your Custom Header</h3>
  </div>
);

const CustomBotAvatar = props => (
  <img src="/your-bot-avatar.png" alt="Bot" {...props} />
);

const config = {
  llmProvider: "openai",
  apiKey: "your-api-key",
  customComponents: {
    header: CustomHeader,
    botAvatar: CustomBotAvatar,
    botChatMessage: props => <YourCustomMessage {...props} />,
    userAvatar: props => <YourUserAvatar {...props} />,
    userChatMessage: props => <YourUserMessage {...props} />,
  },
};

<CleverFAB {...config} />;
```

### Custom Widgets

Create interactive widgets that can be rendered within chat messages:

```tsx
import React from "react";

const ProductCard = ({ product }) => (
  <div style={{ border: "1px solid #ccc", padding: "10px", margin: "5px" }}>
    <h4>{product.name}</h4>
    <p>{product.description}</p>
    <button onClick={() => console.log("Add to cart", product.id)}>
      Add to Cart
    </button>
  </div>
);

const config = {
  llmProvider: "openai",
  apiKey: "your-api-key",
  widgets: [
    {
      widgetName: "productCard",
      widgetFunc: props => <ProductCard {...props} />,
      props: {},
      mapStateToProps: ["selectedProduct"],
    },
  ],
  state: {
    selectedProduct: null,
  },
};

// Usage in your ActionProvider
const handleShowProduct = product => {
  const message = createChatBotMessage("Here's a product you might like:", {
    widget: "productCard",
    delay: 500,
  });
  setState(prev => ({
    ...prev,
    messages: [...prev.messages, message],
    selectedProduct: product,
  }));
};
```

### Custom Messages

Define custom message types for specialized content:

```tsx
const CustomVideoMessage = ({ message }) => (
  <div className="custom-video-message">
    <video controls width="300">
      <source src={message.videoUrl} type="video/mp4" />
    </video>
    <p>{message.caption}</p>
  </div>
);

const config = {
  llmProvider: "openai",
  apiKey: "your-api-key",
  customMessages: {
    video: CustomVideoMessage,
  },
};
```

### Custom Styling

Override default styles with CSS variables or custom styles:

```tsx
const config = {
  llmProvider: "openai",
  apiKey: "your-api-key",
  customStyles: {
    botMessageBox: {
      backgroundColor: "#your-brand-color",
      borderRadius: "10px",
    },
    chatButton: {
      backgroundColor: "#your-accent-color",
      borderRadius: "50%",
    },
    header: {
      backgroundColor: "#your-header-color",
      color: "#white",
    },
  },
};
```

### CSS Variables

Use CSS variables for consistent theming:

```css
.clever-fab-container {
  --clever-fab-primary-color: #your-brand-color;
  --clever-fab-accent-color: #your-accent-color;
  --clever-fab-border-radius: 1rem;
  --clever-fab-font-size: 16px;
  --clever-fab-font-family: "Your Font", sans-serif;
  --clever-fab-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
```

### State Management

Add custom state properties that can be accessed by widgets and components:

```tsx
const config = {
  llmProvider: "openai",
  apiKey: "your-api-key",
  state: {
    userPreferences: {},
    cartItems: [],
    currentStep: 1,
    formData: {},
  },
  widgets: [
    {
      widgetName: "checkoutForm",
      widgetFunc: props => <CheckoutForm {...props} />,
      mapStateToProps: ["formData", "currentStep"],
    },
  ],
};
```

## 🔧 API Reference

### Components

#### `CleverFAB`

The main component that renders the complete chat interface.

```tsx
<CleverFAB config={config} />
```

#### `CleverFABProvider`

Provider for global configuration management.

```tsx
<CleverFABProvider config={config}>
  <YourApp />
</CleverFABProvider>
```

### Hooks

#### `useCleverFABStore()`

Access the complete CleverFAB state and actions.

```tsx
const {
  messages,
  isOpen,
  isLoading,
  sendMessage,
  toggleChat,
  startListening,
  stopTTS,
  uploadFile,
} = useCleverFABStore();
```

### Services

#### `TTSService`

Text-to-speech functionality.

```tsx
import { ttsService } from "clever-fab";

// Speak text
ttsService.speak("Hello world", "message-id");

// Stop TTS
ttsService.stop();

// Check if supported
ttsService.isSupported();
```

## 🎨 Customization

### Styling with CSS Variables

```css
.clever-fab-container {
  --clever-fab-primary-color: #your-brand-color;
  --clever-fab-accent-color: #your-accent-color;
  --clever-fab-border-radius: 1rem;
  --clever-fab-font-size: 16px;
}
```

### Custom Components

```tsx
import { useCleverFABStore } from "clever-fab";

function CustomChatButton() {
  const { toggleChat, isOpen } = useCleverFABStore();

  return (
    <button onClick={toggleChat} className="custom-chat-button">
      {isOpen ? "Close Chat" : "Open Chat"}
    </button>
  );
}
```

## 🚀 Getting Started

### 1. Get a Gemini API Key

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Add to your environment variables:
   ```bash
   REACT_APP_GEMINI_API_KEY=your-api-key
   ```

### 2. Install CleverFAB

```bash
npm install clever-fab
```

### 3. Add to Your App

```tsx
import { CleverFAB } from "clever-fab";
import "clever-fab/styles";

function App() {
  return (
    <div>
      <h1>Welcome to Our Product</h1>
      <CleverFAB
        geminiApiKey={process.env.REACT_APP_GEMINI_API_KEY}
        title="Product Assistant"
        subtitle="How can I help you today?"
      />
    </div>
  );
}
```

## 🆕 What's New in v2.1

### 🚀 Major Features
- **RAG Integration**: Built-in Retrieval-Augmented Generation for context-aware responses
- **Agent System**: Custom LangGraph agents for complex workflows and tool usage
- **Widget System**: Interactive components within chat messages
- **Enhanced Error Handling**: Better error messages and recovery mechanisms
- **Production Optimizations**: Clean console output and performance improvements

### 🔧 Improvements
- **TypeScript**: Enhanced type safety and better IntelliSense support
- **Code Quality**: Improved code organization and maintainability
- **Documentation**: Comprehensive JSDoc comments and examples
- **Testing**: Enhanced test coverage and reliability
- **Performance**: Optimized rendering and state management

### 🐛 Bug Fixes
- Fixed TypeScript compilation errors in test files
- Improved error handling in LLM service
- Enhanced microphone permission handling
- Better file upload error recovery

## 🔄 Migration Guide

### From v1.x (Gemini-only) to v2.0 (Multi-provider)

If you're upgrading from the previous Gemini-only implementation, follow these steps:

#### 1. Update Configuration

**Before (v1.x):**

```tsx
const config = {
  geminiApiKey: "your-gemini-api-key",
  model: "gemini-2.0-flash",
  title: "My Assistant",
};
```

**After (v2.0):**

```tsx
const config = {
  llmProvider: "google",
  apiKey: "your-gemini-api-key",
  model: "gemini-2.0-flash",
  title: "My Assistant",
};
```

#### 2. Update Imports

**Before:**

```tsx
import { GeminiService } from "clever-fab";
```

**After:**

```tsx
import { LLMService } from "clever-fab";
```

#### 3. Update Types

**Before:**

```tsx
import { GeminiResponse } from "clever-fab";
```

**After:**

```tsx
import { LLMResponse } from "clever-fab";
```

#### 4. Environment Variables

Update your environment variables:

**Before:**

```bash
REACT_APP_GEMINI_API_KEY=your-gemini-api-key
```

**After:**

```bash
# For Google Gemini (legacy support)
GOOGLE_API_KEY=your-gemini-api-key

# Or switch to a different provider
OPENAI_API_KEY=your-openai-api-key
ANTHROPIC_API_KEY=your-anthropic-api-key
```

#### 5. Breaking Changes

- `geminiApiKey` parameter is deprecated - use `llmProvider: "google"` and `apiKey` instead
- `GeminiService` class is deprecated - use `LLMService` instead
- `GeminiResponse` type is deprecated - use `LLMResponse` instead

#### 6. New Features Available

After migration, you can take advantage of:

- **Multiple LLM Providers**: Switch between OpenAI, Anthropic, Groq, Mistral, Ollama, and Google
- **Custom Widgets**: Create interactive components within chat messages
- **Custom Components**: Override default UI components
- **Advanced Styling**: More granular control over appearance
- **State Management**: Custom state properties for widgets

#### 7. Testing Your Migration

1. Update your configuration
2. Test with your existing Gemini setup first
3. Try switching to a different provider
4. Verify all features work as expected
5. Update your deployment environment variables

## 🛠️ Development

### Prerequisites

- Node.js 18+
- React 19+
- TypeScript 5+

### Setup

```bash
# Clone the repository
git clone https://github.com/cleverfab/agent.git
cd agent

# Install dependencies
npm install

# Start development server
npm run dev
```

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run test` - Run tests
- `npm run lint` - Run ESLint
- `npm run type-check` - TypeScript type checking

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🔧 Troubleshooting

### Common Issues

#### LangChain Integration

**"API key is required" error**

- Ensure your API key is correctly set in the `apiKey` parameter
- Check that the provider name matches your API key
- Verify environment variables are properly loaded

**"Unsupported LLM provider" error**

- Verify the provider name is correct: `openai`, `anthropic`, `groq`, `mistral`, `ollama`, `google`
- Check that the required LangChain package is installed
- Ensure you're using the latest version of CleverFAB

**Streaming not working**

- Some models don't support streaming - the service will fallback to non-streaming mode
- Check provider documentation for streaming support
- Verify your API key has the necessary permissions

**Rate limit errors**

- Implement exponential backoff in your error handling
- Consider using a different provider or model
- Check your API usage limits and quotas

#### Customization Issues

**Custom widgets not rendering**

- Ensure the widget is properly registered in the `widgets` array
- Check that the `widgetName` matches the reference in messages
- Verify the component is properly exported and imported

**Custom components not applying**

- Check that the component is properly defined in `customComponents`
- Ensure the component accepts the correct props
- Verify there are no console errors in the browser

**Styling not working**

- Check CSS specificity - custom styles might be overridden
- Use browser dev tools to inspect applied styles
- Ensure CSS variables are properly defined

**State not updating in widgets**

- Verify the state property is included in `mapStateToProps`
- Check that the state is being updated correctly in your ActionProvider
- Ensure the widget component is re-rendering when state changes

#### Migration Issues

**"geminiApiKey is deprecated" warning**

- Update your configuration to use `llmProvider: "google"` and `apiKey`
- Remove the deprecated `geminiApiKey` parameter
- Update your environment variables

**Import errors after migration**

- Update imports from `GeminiService` to `LLMService`
- Update type imports from `GeminiResponse` to `LLMResponse`
- Check that all LangChain dependencies are installed

### Getting Help

- **Documentation**: Check the [LangChain documentation](https://js.langchain.com/docs/)
- **Provider Docs**: Review provider-specific documentation for API details
- **Examples**: Check the CleverFAB examples in `src/examples/`
- **Community**: Join our Discord for community support

## 🆘 Support

- **Email**: acc.cleverfab@gmail.com
- **Issues**: [GitHub Issues](https://github.com/cleverfab/agent/issues)
- **Documentation**: [GitHub Wiki](https://github.com/cleverfab/agent/wiki)

## 🙏 Acknowledgments

Built with ❤️ by the CleverFAB team. Special thanks to:

- Google Gemini AI for powerful language models
- The React ecosystem for amazing tools
- The open-source community for inspiration

---

**Transform your landing page today with CleverFAB - where conversations convert! 🚀**
