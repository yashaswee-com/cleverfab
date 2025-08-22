# Portfolio Chatbot

A WhatsApp-style chatbot component for portfolio websites with voice input and Gemini AI integration. Built with Next.js, Zustand, shadcn/ui, and Google's Gemini AI.

## Features

- 🤖 **AI-Powered**: Powered by Google's Gemini AI for intelligent conversations
- 🎤 **Voice Input**: Speech-to-text functionality with microphone support
- 💾 **Persistent Memory**: Conversation history saved to localStorage
- 📱 **Responsive Design**: Optimized for desktop and mobile devices
- 🌙 **Dark Mode**: Automatic dark/light mode support
- ⚡ **Real-time**: Instant responses with typing indicators
- 🎨 **Customizable**: Configurable positioning, colors, and behavior
- 🔒 **Privacy**: All data stored locally, no external tracking

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Set up Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
```

Get your Gemini API key from [Google AI Studio](https://makersuite.google.com/app/apikey).

### 3. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the demo.

### 4. Run Tests

```bash
npm test
```

## Usage

### Basic Implementation

```tsx
import { ChatbotProvider, Chatbot } from '@/components/chatbot'

export default function MyPortfolio() {
  return (
    <div>
      {/* Your portfolio content */}
      
      <ChatbotProvider>
        <Chatbot />
      </ChatbotProvider>
    </div>
  )
}
```

### Custom Configuration

```tsx
import { ChatbotProvider, Chatbot } from '@/components/chatbot'

const chatbotConfig = {
  geminiApiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY!,
  title: 'Chat with me',
  subtitle: 'Ask me anything about my work',
  placeholder: 'Type your message...',
  welcomeMessage: 'Hello! I\'m here to help. What would you like to know?',
  enableVoiceInput: true,
  enableConversationHistory: true,
  maxHistoryLength: 50,
  position: {
    desktop: { bottom: '2rem', right: '2rem' },
    mobile: { bottom: '1rem', right: '1rem' },
  },
  theme: 'auto',
  primaryColor: '#3b82f6',
  accentColor: '#1d4ed8',
}

export default function MyPortfolio() {
  return (
    <div>
      {/* Your portfolio content */}
      
      <ChatbotProvider config={chatbotConfig}>
        <Chatbot />
      </ChatbotProvider>
    </div>
  )
}
```

## Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `geminiApiKey` | `string` | `''` | Your Gemini API key (required) |
| `title` | `string` | `'Chat with me'` | Chat window title |
| `subtitle` | `string` | `'Ask me anything about my work'` | Chat window subtitle |
| `placeholder` | `string` | `'Type your message...'` | Input placeholder text |
| `welcomeMessage` | `string` | `'Hello! I\'m here to help...'` | Initial welcome message |
| `enableVoiceInput` | `boolean` | `true` | Enable voice input functionality |
| `enableConversationHistory` | `boolean` | `true` | Save conversation history |
| `maxHistoryLength` | `number` | `50` | Maximum number of messages to remember |
| `position.desktop` | `object` | `{ bottom: '2rem', right: '2rem' }` | Desktop positioning |
| `position.mobile` | `object` | `{ bottom: '1rem', right: '1rem' }` | Mobile positioning |
| `theme` | `'light' \| 'dark' \| 'auto'` | `'auto'` | Theme preference |
| `primaryColor` | `string` | `'#3b82f6'` | Primary color (hex) |
| `accentColor` | `string` | `'#1d4ed8'` | Accent color (hex) |

## Project Structure

```
src/
├── app/                    # Next.js app directory
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Demo page
├── components/
│   └── chatbot/           # Chatbot components
│       ├── chatbot.tsx
│       ├── chatbot-button.tsx
│       ├── chatbot-header.tsx
│       ├── chatbot-input.tsx
│       ├── chatbot-message.tsx
│       ├── chatbot-messages.tsx
│       ├── chatbot-provider.tsx
│       ├── chatbot-typing-indicator.tsx
│       ├── chatbot-welcome.tsx
│       └── chatbot-window.tsx
├── lib/                   # Utility libraries
│   ├── gemini.ts         # Gemini AI service
│   ├── microphone.ts     # Voice input service
│   └── utils.ts          # Utility functions
├── store/                # State management
│   └── chatbot-store.ts  # Zustand store
├── types/                # TypeScript types
│   └── chatbot.ts        # Chatbot type definitions
├── utils/                # Utilities
│   └── storage.ts        # localStorage utilities
└── test/                 # Test files
    ├── setup.ts          # Test setup
    ├── storage.test.ts   # Storage tests
    ├── gemini.test.ts    # Gemini service tests
    ├── microphone.test.ts # Microphone service tests
    └── utils.test.ts     # Utility function tests
```

## Testing

The project includes comprehensive tests for all core functionality:

```bash
# Run all tests
npm test

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage
```

## Browser Support

- Chrome 66+
- Firefox 60+
- Safari 12+
- Edge 79+

Voice input requires HTTPS in production (except for localhost).

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Run the test suite
6. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

For issues and questions, please open an issue on GitHub.

## Roadmap

### Phase 2 (Coming Soon)
- [ ] File upload support
- [ ] Rich message formatting
- [ ] Custom AI prompts
- [ ] Analytics dashboard
- [ ] Multi-language support

### Phase 3 (Future)
- [ ] Package distribution
- [ ] Backend API integration
- [ ] Advanced customization options
- [ ] Plugin system
