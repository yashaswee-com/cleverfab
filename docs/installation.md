# Installation Guide for @ai-chatbot/react

## Quick Start

### 1. Install the Package

```bash
npm install ai-chatbot-react
```

### 2. Import and Use

```jsx
import React from "react";
import { Chatbot } from "ai-chatbot-react";
import "ai-chatbot-react/react/styles";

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

export default App;
```

### 3. Get Your Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Add it to your environment variables:
   ```bash
   REACT_APP_GEMINI_API_KEY=your-api-key
   ```

## File Structure

After installation, your project should look like this:

```
your-project/
├── node_modules/
│   └── @ai-chatbot/
│       └── react/
│           ├── dist/
│           │   ├── bundle.js          # Main JavaScript bundle
│           │   ├── src/
│           │   │   └── index.d.ts     # TypeScript declarations
│           │   └── styles.css         # CSS styles
│           ├── README.md
│           └── package.json
├── src/
│   └── App.jsx                        # Your app file
└── package.json
```

## Import Options

```jsx
// Basic usage
import { Chatbot } from '@ai-chatbot/react';

// Advanced usage with provider
import { Chatbot, ChatbotProvider } from '@ai-chatbot/react';

// Using the store directly
import { useChatbotStore } from '@ai-chatbot/react';

// All types for TypeScript
import type { ChatbotConfig, ChatMessage } from '@ai-chatbot/react';

// CSS styles
import '@ai-chatbot/react/styles';
```

## Next Steps

- Check out the [examples/](examples/) folder for more usage patterns
- Read the full documentation in [README.md](README.md)
- See [chatbot.config.js](chatbot.config.js) for configuration options

## Bundle Size

- **JavaScript Bundle**: ~1.24 MB (includes all dependencies)
- **CSS Styles**: ~17.6 KB
- **TypeScript Declarations**: Included

## Browser Support

- Chrome 88+
- Firefox 85+
- Safari 14+
- Edge 88+

## Troubleshooting

### Common Issues

1. **"Module not found" error**

   ```bash
   npm install @ai-chatbot/react
   ```

2. **Styles not loading**

   ```jsx
   import "@ai-chatbot/react/styles";
   ```

3. **TypeScript errors**

   ```jsx
   import type { ChatbotConfig } from '@ai-chatbot/react';
   ```

4. **API key not working**
   - Make sure your API key is valid
   - Check environment variable name: `REACT_APP_GEMINI_API_KEY`
   - Restart your development server

### Need Help?

- 📧 Email: support@ai-chatbot.com
- 🐛 Issues: [GitHub Issues](https://github.com/your-username/ai-chatbot/issues)
- 📖 Documentation: [GitHub Wiki](https://github.com/your-username/ai-chatbot/wiki)
