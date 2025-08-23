# CleverFAB - AI Agent for Your Landing Page

Turn your impression → product conversations in 30 seconds or less. Float a clever AI agent onto your landing page today.

## Overview

CleverFAB is a modern, feature-rich AI chatbot component for React applications that transforms your landing page into an interactive conversation hub. Built with React 19, TypeScript, and Google's Gemini AI, it provides a complete solution for integrating conversational AI into web applications with voice input, text-to-speech, file upload, and seamless AI interactions.

## ✨ Key Features

### 🎯 Core Functionality
- **AI-Powered Conversations**: Powered by Google's Gemini 2.0 Flash model
- **Voice Input & Output**: Speech-to-text and text-to-speech capabilities
- **File Upload Support**: Images, documents, and multimedia files
- **Rich Markdown Rendering**: Code highlighting and formatted responses
- **Conversation History**: Persistent chat with local storage
- **Real-time Analytics**: Built-in usage tracking and insights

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

## 🎛️ Configuration Options

### Core Configuration

| Parameter        | Type     | Default                           | Description                      |
| ---------------- | -------- | --------------------------------- | -------------------------------- |
| `geminiApiKey`   | `string` | `""`                              | **Required** Your Gemini API key |
| `apiEndpoint`    | `string` | `undefined`                       | Custom API endpoint              |
| `title`          | `string` | `"Chat with me"`                  | Chatbot title                    |
| `subtitle`       | `string` | `"Ask me anything about my work"` | Chatbot subtitle                 |
| `welcomeMessage` | `string` | `"Hello! I'm here to help..."`    | Initial welcome message          |
| `name`           | `string` | `"AI Assistant"`                  | Bot name                         |
| `avatar`         | `string` | `""`                              | Bot avatar URL                   |

### Voice & Audio Features

| Parameter           | Type      | Default | Description                    |
| ------------------- | --------- | ------- | ------------------------------ |
| `enableVoiceInput`  | `boolean` | `true`  | Enable speech-to-text          |
| `enableTTS`         | `boolean` | `true`  | Enable text-to-speech          |
| `ttsVoice`          | `string`  | `auto`  | TTS voice selection            |
| `ttsRate`           | `number`  | `1.0`   | TTS speech rate                |
| `ttsPitch`          | `number`  | `1.0`   | TTS pitch adjustment           |

### File Upload & Media

| Parameter              | Type       | Default   | Description             |
| ---------------------- | ---------- | --------- | ----------------------- |
| `enableFileUpload`     | `boolean`  | `true`    | Enable file uploads     |
| `maxFileSize`          | `number`   | `10`      | Max file size in MB     |
| `allowedFileTypes`     | `string[]` | See below | Allowed file extensions |
| `enableImageUpload`    | `boolean`  | `true`    | Allow image uploads     |
| `enableDocumentUpload` | `boolean`  | `true`    | Allow document uploads  |

### AI & Response Settings

| Parameter       | Type     | Default              | Description             |
| --------------- | -------- | -------------------- | ----------------------- |
| `customPrompt`  | `string` | `""`                 | Custom system prompt    |
| `systemMessage` | `string` | Default message      | System message          |
| `temperature`   | `number` | `0.7`                | AI response randomness  |
| `maxTokens`     | `number` | `1000`               | Maximum response length |
| `model`         | `string` | `"gemini-2.0-flash"` | AI model to use         |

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
<CleverFAB
  geminiApiKey={process.env.REACT_APP_GEMINI_API_KEY}
  title="Shopping Assistant"
  subtitle="Need help finding something?"
  customPrompt="You are a helpful shopping assistant. Help customers find products, answer questions about shipping and returns, and provide product recommendations."
  enableAnalytics={true}
  enableTTS={true}
/>
```

### SaaS Product Demos
```tsx
<CleverFAB
  geminiApiKey={process.env.REACT_APP_GEMINI_API_KEY}
  title="Product Demo"
  subtitle="Let me show you around!"
  customPrompt="You are a product demo assistant. Help visitors understand features, pricing, and how to get started. Be enthusiastic and conversion-focused."
  enableFileUpload={true}
  enableVoiceInput={true}
/>
```

### Portfolio Websites
```tsx
<CleverFAB
  geminiApiKey={process.env.REACT_APP_GEMINI_API_KEY}
  title="Let's Connect!"
  subtitle="Ask me about my work"
  customPrompt="You are an AI assistant for a creative portfolio. Help visitors learn about projects, skills, and experience. Be friendly and professional."
  enableTTS={false}
  theme="dark"
/>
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
  uploadFile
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
    <button 
      onClick={toggleChat}
      className="custom-chat-button"
    >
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
