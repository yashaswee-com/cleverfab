# AI Chatbot React Component

A modern, feature-rich AI chatbot component for React applications with voice input, file upload, and Gemini AI integration.

## Recent Updates (v1.2.0)

- ✅ **React 19 Compatibility**: Updated to support React 19 and React DOM 19
- ✅ **Fixed Packaging Issues**: Resolved module resolution and export configuration
- ✅ **TypeScript Improvements**: Fixed type definitions and build configuration
- ✅ **Removed Next.js Dependencies**: Cleaned up "use client" directives for better library compatibility

## Features
- 🎤 **Voice Input**: Speech-to-text functionality with real-time audio visualization
- 📁 **File Upload**: Support for images, documents, and other file types
- 📝 **Markdown Support**: Rich text formatting with code highlighting
- 🎨 **Customizable UI**: Tailwind CSS with dark/light theme support
- 📊 **Analytics**: Built-in usage tracking and analytics
- 🔄 **Conversation History**: Persistent chat history with local storage
- 📱 **Responsive Design**: Mobile-first design with touch support
- ⌨️ **Keyboard Shortcuts**: Cmd/Ctrl+C to toggle, Escape to close
- 🎯 **TypeScript**: Full TypeScript support with comprehensive types

## Installation

```bash
npm install ai-chatbot-react
```

**Note**: This package is compatible with React 19 and requires React 19+ as a peer dependency.

## Quick Start

### 1. Basic Usage

```tsx
import { Chatbot } from 'ai-chatbot-react';
import 'ai-chatbot-react/styles';

function App() {
  return (
    <div>
      <h1>My Website</h1>
      <Chatbot 
        geminiApiKey="your-gemini-api-key"
        title="Chat with me"
        subtitle="Ask me anything!"
      />
    </div>
  );
}
```

### 2. Advanced Configuration

```tsx
import { Chatbot, ChatbotProvider } from 'ai-chatbot-react';
import 'ai-chatbot-react/styles';

const config = {
  geminiApiKey: process.env.REACT_APP_GEMINI_API_KEY,
  title: "AI Assistant",
  subtitle: "How can I help you today?",
  welcomeMessage: "Hello! I'm here to help with any questions you have.",
  enableVoiceInput: true,
  enableFileUpload: true,
  enableMarkdown: true,
  theme: "auto", // "light" | "dark" | "auto"
  position: {
    desktop: { bottom: "2rem", right: "2rem" },
    mobile: { bottom: "1rem", right: "1rem" }
  },
  customPrompt: "You are a helpful AI assistant for a portfolio website.",
  temperature: 0.7,
  maxTokens: 1000
};

function App() {
  return (
    <ChatbotProvider config={config}>
      <div>
        <h1>My Portfolio</h1>
        <Chatbot />
      </div>
    </ChatbotProvider>
  );
}
```

### 3. Using the Store Directly

```tsx
import { useChatbotStore } from 'ai-chatbot-react';

function MyComponent() {
  const { 
    messages, 
    sendMessage, 
    isOpen, 
    toggleChat,
    initialize 
  } = useChatbotStore();

  useEffect(() => {
    initialize({
      geminiApiKey: "your-api-key",
      title: "Custom Chatbot"
    });
  }, []);

  const handleSendMessage = async () => {
    await sendMessage("Hello, how are you?");
  };

  return (
    <div>
      <button onClick={toggleChat}>
        {isOpen ? 'Close Chat' : 'Open Chat'}
      </button>
      <button onClick={handleSendMessage}>Send Message</button>
    </div>
  );
}
```

## Configuration Options

### Core Configuration

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `geminiApiKey` | `string` | `""` | **Required** Your Gemini API key |
| `apiEndpoint` | `string` | `undefined` | Custom API endpoint |
| `title` | `string` | `"Chat with me"` | Chatbot title |
| `subtitle` | `string` | `"Ask me anything about my work"` | Chatbot subtitle |
| `welcomeMessage` | `string` | `"Hello! I'm here to help..."` | Initial welcome message |
| `name` | `string` | `"AI Assistant"` | Bot name |
| `avatar` | `string` | `""` | Bot avatar URL |

### UI Configuration

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `position` | `object` | See below | Chatbot position |
| `theme` | `"light" \| "dark" \| "auto"` | `"auto"` | UI theme |
| `primaryColor` | `string` | `"#3b82f6"` | Primary color |
| `accentColor` | `string` | `"#1d4ed8"` | Accent color |
| `borderRadius` | `string` | `"0.5rem"` | Border radius |
| `fontSize` | `string` | `"14px"` | Font size |

### Feature Toggles

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `enableVoiceInput` | `boolean` | `true` | Enable voice input |
| `enableFileUpload` | `boolean` | `true` | Enable file upload |
| `enableMarkdown` | `boolean` | `true` | Enable markdown rendering |
| `enableConversationHistory` | `boolean` | `true` | Save chat history |
| `enableAnalytics` | `boolean` | `false` | Enable analytics |
| `enableRichFormatting` | `boolean` | `true` | Enable rich text |

### AI Configuration

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `customPrompt` | `string` | `""` | Custom system prompt |
| `systemMessage` | `string` | Default message | System message |
| `temperature` | `number` | `0.7` | AI response randomness |
| `maxTokens` | `number` | `1000` | Maximum response length |
| `model` | `string` | `"gemini-2.0-flash"` | AI model to use |

### File Upload Configuration

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `maxFileSize` | `number` | `10` | Max file size in MB |
| `allowedFileTypes` | `string[]` | See below | Allowed file extensions |
| `enableImageUpload` | `boolean` | `true` | Allow image uploads |
| `enableDocumentUpload` | `boolean` | `true` | Allow document uploads |

## Default Values

### Position
```typescript
position: {
  desktop: { bottom: "2rem", right: "2rem" },
  mobile: { bottom: "1rem", right: "1rem" }
}
```

### Allowed File Types
```typescript
allowedFileTypes: [
  ".jpg", ".jpeg", ".png", ".gif", 
  ".pdf", ".doc", ".docx", ".txt"
]
```

## API Reference

### Components

#### `Chatbot`
Main chatbot component.

**Props:**
- `config?: Partial<ChatbotConfig>` - Configuration object

#### `ChatbotProvider`
Provider component for global configuration.

**Props:**
- `config: ChatbotConfig` - Configuration object
- `children: ReactNode` - Child components

### Hooks

#### `useChatbotStore()`
Returns the chatbot store with all state and actions.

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
  initialize: (config?: Partial<ChatbotConfig>) => void
  updateConfig: (config: Partial<ChatbotConfig>) => void
}
```

### Services

#### `GeminiService`
Handles AI interactions.

#### `MicrophoneService`
Manages voice input functionality.

#### `AnalyticsService`
Tracks usage analytics.

#### `FileUploadService`
Handles file uploads.

#### `StorageManager`
Manages local storage operations.

## Styling

The component uses Tailwind CSS. Import the styles:

```tsx
import '@ai-chatbot/react/styles';
```

### Custom Styling

You can customize the appearance using CSS custom properties or by overriding Tailwind classes:

```css
.chatbot-container {
  --chatbot-primary-color: #your-color;
  --chatbot-accent-color: #your-accent;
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

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Add it to your environment variables:
   ```bash
   REACT_APP_GEMINI_API_KEY=your-api-key
   ```

## Examples

### Portfolio Website
```tsx
<Chatbot 
  geminiApiKey={process.env.REACT_APP_GEMINI_API_KEY}
  title="Let's Chat!"
  subtitle="Ask me about my projects and experience"
  customPrompt="You are an AI assistant for a software developer's portfolio. Help visitors learn about the developer's skills, projects, and experience."
  enableFileUpload={false}
/>
```

### Customer Support
```tsx
<Chatbot 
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
<Chatbot 
  geminiApiKey={process.env.REACT_APP_GEMINI_API_KEY}
  title="Shopping Assistant"
  subtitle="Need help finding something?"
  customPrompt="You are a helpful shopping assistant. Help customers find products, answer questions about shipping and returns, and provide product recommendations."
  enableAnalytics={true}
  theme="light"
/>
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License - see [LICENSE](LICENSE) file for details.

## Troubleshooting

### React Version Issues
If you encounter React version conflicts, ensure you're using React 19:
```bash
npm install react@19 react-dom@19
```

### Import Issues
Make sure you're importing from the correct package name:
```tsx
// ✅ Correct
import { Chatbot } from 'ai-chatbot-react';
import 'ai-chatbot-react/styles';

// ❌ Incorrect
import { Chatbot } from '@ai-chatbot/react';
```

### Build Issues
If you encounter build issues, try:
```bash
npm install --legacy-peer-deps
```

## Support

- 📧 Email: support@ai-chatbot.com
- 🐛 Issues: [GitHub Issues](https://github.com/your-username/ai-chatbot/issues)
- 📖 Documentation: [GitHub Wiki](https://github.com/your-username/ai-chatbot/wiki)
