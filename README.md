# CleverFAB React Component

A modern, feature-rich AI chatbot component for React applications with voice input, file upload, and Gemini AI integration.

## Overview

This repository contains a comprehensive React component library for building AI-powered chatbots. The component provides a complete solution for integrating conversational AI into web applications, featuring voice input capabilities, file upload support, and seamless integration with Google's Gemini AI platform.

## Features

### Core Functionality

- **Voice Input**: Speech-to-text functionality with real-time audio visualization
- **File Upload**: Support for images, documents, and other file types
- **Markdown Support**: Rich text formatting with code highlighting
- **Conversation History**: Persistent chat history with local storage
- **Analytics**: Built-in usage tracking and analytics capabilities

### User Experience

- **Responsive Design**: Mobile-first design with touch support
- **Customizable UI**: Tailwind CSS with dark/light theme support
- **Keyboard Shortcuts**: Cmd/Ctrl+C to toggle, Escape to close
- **Accessibility**: WCAG compliant with screen reader support

### Technical Features

- **TypeScript**: Full TypeScript support with comprehensive type definitions
- **React 19 Compatible**: Updated to support React 19 and React DOM 19
- **Modular Architecture**: Loosely coupled components for easy customization
- **State Management**: Zustand-based store for efficient state handling

## Installation

```bash
npm install clever-fab
```

**Prerequisites**: This package requires React 19+ as a peer dependency.

## Quick Start

### Basic Implementation

```tsx
import { CleverFAB } from "clever-fab";
import "clever-fab/styles";

function App() {
  return (
    <div>
      <h1>My Application</h1>
      <CleverFAB
        geminiApiKey="your-gemini-api-key"
        title="Chat with me"
        subtitle="Ask me anything!"
      />
    </div>
  );
}
```

### Advanced Configuration

```tsx
import { Chatbot, ChatbotProvider } from "ai-chatbot-react";
import "ai-chatbot-react/styles";

const config = {
  geminiApiKey: process.env.REACT_APP_GEMINI_API_KEY,
  title: "AI Assistant",
  subtitle: "How can I help you today?",
  welcomeMessage: "Hello! I'm here to help with any questions you have.",
  enableVoiceInput: true,
  enableFileUpload: true,
  enableMarkdown: true,
  theme: "auto",
  position: {
    desktop: { bottom: "2rem", right: "2rem" },
    mobile: { bottom: "1rem", right: "1rem" },
  },
  customPrompt: "You are a helpful AI assistant for a portfolio website.",
  temperature: 0.7,
  maxTokens: 1000,
};

function App() {
  return (
    <CleverFABProvider config={config}>
      <div>
        <h1>My Portfolio</h1>
        <CleverFAB />
      </div>
    </CleverFABProvider>
  );
}
```

### Direct Store Usage

```tsx
import { useCleverFABStore } from "clever-fab";

function MyComponent() {
  const { messages, sendMessage, isOpen, toggleChat, initialize } =
    useCleverFABStore();

  useEffect(() => {
    initialize({
      geminiApiKey: "your-api-key",
      title: "Custom CleverFAB",
    });
  }, []);

  const handleSendMessage = async () => {
    await sendMessage("Hello, how are you?");
  };

  return (
    <div>
      <button onClick={toggleChat}>
        {isOpen ? "Close Chat" : "Open Chat"}
      </button>
      <button onClick={handleSendMessage}>Send Message</button>
    </div>
  );
}
```

## Configuration Reference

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

### UI Configuration

| Parameter      | Type                          | Default     | Description      |
| -------------- | ----------------------------- | ----------- | ---------------- |
| `position`     | `object`                      | See below   | Chatbot position |
| `theme`        | `"light" \| "dark" \| "auto"` | `"auto"`    | UI theme         |
| `primaryColor` | `string`                      | `"#3b82f6"` | Primary color    |
| `accentColor`  | `string`                      | `"#1d4ed8"` | Accent color     |
| `borderRadius` | `string`                      | `"0.5rem"`  | Border radius    |
| `fontSize`     | `string`                      | `"14px"`    | Font size        |

### Feature Configuration

| Parameter                   | Type      | Default | Description               |
| --------------------------- | --------- | ------- | ------------------------- |
| `enableVoiceInput`          | `boolean` | `true`  | Enable voice input        |
| `enableFileUpload`          | `boolean` | `true`  | Enable file upload        |
| `enableMarkdown`            | `boolean` | `true`  | Enable markdown rendering |
| `enableConversationHistory` | `boolean` | `true`  | Save chat history         |
| `enableAnalytics`           | `boolean` | `false` | Enable analytics          |
| `enableRichFormatting`      | `boolean` | `true`  | Enable rich text          |

### AI Configuration

| Parameter       | Type     | Default              | Description             |
| --------------- | -------- | -------------------- | ----------------------- |
| `customPrompt`  | `string` | `""`                 | Custom system prompt    |
| `systemMessage` | `string` | Default message      | System message          |
| `temperature`   | `number` | `0.7`                | AI response randomness  |
| `maxTokens`     | `number` | `1000`               | Maximum response length |
| `model`         | `string` | `"gemini-2.0-flash"` | AI model to use         |

### File Upload Configuration

| Parameter              | Type       | Default   | Description             |
| ---------------------- | ---------- | --------- | ----------------------- |
| `maxFileSize`          | `number`   | `10`      | Max file size in MB     |
| `allowedFileTypes`     | `string[]` | See below | Allowed file extensions |
| `enableImageUpload`    | `boolean`  | `true`    | Allow image uploads     |
| `enableDocumentUpload` | `boolean`  | `true`    | Allow document uploads  |

## Default Values

### Position Configuration

```typescript
position: {
  desktop: { bottom: "2rem", right: "2rem" },
  mobile: { bottom: "1rem", right: "1rem" }
}
```

### Supported File Types

```typescript
allowedFileTypes: [
  ".jpg",
  ".jpeg",
  ".png",
  ".gif",
  ".pdf",
  ".doc",
  ".docx",
  ".txt",
];
```

## API Reference

### Components

#### `CleverFAB`

The main CleverFAB component that renders the complete chat interface.

**Props:**

- `config?: Partial<CleverFABConfig>` - Configuration object

#### `CleverFABProvider`

Provider component for global configuration management.

**Props:**

- `config: CleverFABConfig` - Configuration object
- `children: ReactNode` - Child components

### Hooks

#### `useCleverFABStore()`

Returns the CleverFAB store with all state and actions.

**Returns:**

```typescript
{
  // State
  messages: ChatMessage[]
  isOpen: boolean
  isLoading: boolean
  error: string | null
  aiState: AIState
  microphoneState: MicrophoneState

  // Actions
  sendMessage: (content: string, isVoice?: boolean) => Promise<void>
  toggleChat: () => void
  openChat: () => void
  closeChat: () => void
  clearConversation: () => void
  startListening: () => Promise<void>
  stopListening: () => void
  uploadFile: (file: File) => Promise<Attachment>
  initialize: (config?: Partial<CleverFABConfig>) => void
  updateConfig: (config: Partial<CleverFABConfig>) => void
}
```

### Services

#### `GeminiService`

Handles AI interactions with the Gemini API.

#### `MicrophoneService`

Manages voice input functionality and audio processing.

#### `AnalyticsService`

Tracks usage analytics and user interactions.

#### `FileUploadService`

Handles file uploads and attachment management.

#### `StorageManager`

Manages local storage operations for conversation history.

## Project Structure

```
src/
├── components/clever-fab/      # CleverFAB UI components
│   ├── clever-fab.tsx         # Main CleverFAB component
│   ├── clever-fab-provider.tsx # Context provider
│   ├── clever-fab-window.tsx  # Chat window container
│   ├── clever-fab-messages.tsx # Messages display
│   ├── clever-fab-input.tsx   # Input interface
│   ├── clever-fab-file-upload.tsx # File upload component
│   └── ...                    # Additional UI components
├── lib/                       # Core services
│   ├── gemini.ts             # Gemini AI integration
│   ├── microphone.ts         # Voice input handling
│   ├── analytics.ts          # Analytics service
│   ├── file-upload.ts        # File upload service
│   └── utils.ts              # Utility functions
├── store/                    # State management
│   └── clever-fab-store.ts    # Zustand store
├── types/                     # TypeScript definitions
│   └── clever-fab.ts          # Core types
├── utils/                     # Utilities
│   └── storage.ts             # Storage utilities
└── index.ts                   # Public API exports
```

## Styling

The component uses Tailwind CSS for styling. Import the required styles:

```tsx
import "clever-fab/styles";
```

### Custom Styling

Customize the appearance using CSS custom properties:

```css
.clever-fab-container {
  --clever-fab-primary-color: #your-color;
  --clever-fab-accent-color: #your-accent;
}
```

## Keyboard Shortcuts

- `Cmd/Ctrl + C`: Toggle chat window
- `Escape`: Close chat window
- `Enter`: Send message (when input is focused)

## Browser Support

- Chrome 88+
- Firefox 85+
- Safari 14+
- Edge 88+

## Getting a Gemini API Key

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Add it to your environment variables:
   ```bash
   REACT_APP_GEMINI_API_KEY=your-api-key
   ```

## Examples

### Portfolio Website Integration

```tsx
<CleverFAB
  geminiApiKey={process.env.REACT_APP_GEMINI_API_KEY}
  title="Let's Chat!"
  subtitle="Ask me about my projects and experience"
  customPrompt="You are an AI assistant for a software developer's portfolio. Help visitors learn about the developer's skills, projects, and experience."
  enableFileUpload={false}
/>
```

### Customer Support Implementation

```tsx
<CleverFAB
  geminiApiKey={process.env.REACT_APP_GEMINI_API_KEY}
  title="Customer Support"
  subtitle="How can we help you today?"
  customPrompt="You are a helpful customer support representative. Be friendly, professional, and provide accurate information about our products and services."
  enableVoiceInput={true}
  enableFileUpload={true}
  maxTokens={500}
/>
```

### E-commerce Assistant

```tsx
<CleverFAB
  geminiApiKey={process.env.REACT_APP_GEMINI_API_KEY}
  title="Shopping Assistant"
  subtitle="Need help finding something?"
  customPrompt="You are a helpful shopping assistant. Help customers find products, answer questions about shipping and returns, and provide product recommendations."
  enableAnalytics={true}
  theme="light"
/>
```

## Development

### Prerequisites

- Node.js 18+
- npm or yarn
- React 19+

### Setup

```bash
# Clone the repository
git clone https://github.com/career-yashaswee/clever-fab.git
cd clever-fab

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
- `npm run type-check` - Run TypeScript type checking

## Contributing

We welcome contributions from the community. Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow the existing code style and conventions
- Add tests for new features
- Update documentation as needed
- Ensure all tests pass before submitting

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Troubleshooting

### React Version Issues

If you encounter React version conflicts, ensure you're using React 19:

```bash
npm install react@19 react-dom@19
```

### Import Issues

Verify you're importing from the correct package:

```tsx
// Correct
import { CleverFAB } from "clever-fab";
import "clever-fab/styles";

// Incorrect
import { CleverFAB } from "@clever-fab/react";
```

### Build Issues

If you encounter build issues, try:

```bash
npm install --legacy-peer-deps
```

## Support

For support and questions:

- Email: career.yashaswee@gmail.com
- Issues: [GitHub Issues](https://github.com/career-yashaswee/clever-fab/issues)
- Documentation: [GitHub Wiki](https://github.com/career-yashaswee/clever-fab/wiki)

## Acknowledgments

This project builds upon the work of the open-source community and integrates with Google's Gemini AI platform. Special thanks to all contributors and the React ecosystem.
