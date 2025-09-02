# LangChain Integration Guide

CleverFAB now supports multiple LLM providers through LangChain, giving you the flexibility to choose the best AI model for your needs.

## Supported Providers

### OpenAI

```typescript
import { openaiConfig } from "clever-fab";

const config = {
  ...openaiConfig,
  apiKey: "your-openai-api-key",
  model: "gpt-4", // or gpt-3.5-turbo, gpt-4-turbo, etc.
};
```

### Anthropic (Claude)

```typescript
import { anthropicConfig } from "clever-fab";

const config = {
  ...anthropicConfig,
  apiKey: "your-anthropic-api-key",
  model: "claude-3-sonnet-20240229", // or claude-3-haiku-20240307, claude-3-opus-20240229
};
```

### Groq (Fast Inference)

```typescript
import { groqConfig } from "clever-fab";

const config = {
  ...groqConfig,
  apiKey: "your-groq-api-key",
  model: "llama3-8b-8192", // or llama3-70b-8192, mixtral-8x7b-32768
};
```

### Mistral

```typescript
import { mistralConfig } from "clever-fab";

const config = {
  ...mistralConfig,
  apiKey: "your-mistral-api-key",
  model: "mistral-small-latest", // or mistral-large-latest, mistral-nemo
};
```

### Ollama (Local Models)

```typescript
import { ollamaConfig } from "clever-fab";

const config = {
  ...ollamaConfig,
  model: "llama2", // or any model you have installed locally
  apiEndpoint: "http://localhost:11434", // Default Ollama endpoint
};
```

### Google Gemini (Legacy Support)

```typescript
import { googleConfig } from "clever-fab";

const config = {
  ...googleConfig,
  apiKey: "your-google-api-key",
  model: "gemini-2.0-flash", // or gemini-1.5-pro, gemini-1.5-flash
};
```

## Configuration Options

### Basic Configuration

```typescript
const config = {
  llmProvider: "openai", // Required: Provider name
  apiKey: "your-api-key", // Required: API key for the provider
  model: "gpt-3.5-turbo", // Optional: Model name (provider-specific)
  apiEndpoint: "https://api.openai.com/v1", // Optional: Custom endpoint
  temperature: 0.7, // Optional: Response creativity (0-1)
  maxTokens: 1000, // Optional: Maximum response length
  systemMessage: "You are a helpful assistant.", // Optional: System prompt
  customPrompt: "Please be concise.", // Optional: Additional prompt context
};
```

### Advanced Configuration

```typescript
const config = {
  llmProvider: "openai",
  apiKey: process.env.OPENAI_API_KEY,
  model: "gpt-4",
  apiEndpoint: "https://your-custom-endpoint.com/v1", // Custom OpenAI-compatible endpoint
  temperature: 0.3,
  maxTokens: 2000,
  systemMessage: "You are an expert in technical support.",
  customPrompt: "Provide step-by-step solutions.",

  // UI Configuration
  title: "AI Assistant",
  enableVoiceInput: true,
  enableFileUpload: true,
  enableConversationHistory: true,
  maxHistoryLength: 50,
  enableAnalytics: true,

  // Styling
  theme: "auto",
  primaryColor: "#3b82f6",
  position: {
    desktop: { bottom: "2rem", right: "2rem" },
    mobile: { bottom: "1rem", right: "1rem" },
  },
};
```

## Environment Variables

For production deployments, use environment variables for API keys:

```bash
# .env.local
OPENAI_API_KEY=your-openai-api-key
ANTHROPIC_API_KEY=your-anthropic-api-key
GROQ_API_KEY=your-groq-api-key
MISTRAL_API_KEY=your-mistral-api-key
GOOGLE_API_KEY=your-google-api-key
```

```typescript
const config = {
  llmProvider: "openai",
  apiKey: process.env.OPENAI_API_KEY || "",
  // ... other config
};
```

## Provider-Specific Notes

### OpenAI

- Models: `gpt-3.5-turbo`, `gpt-4`, `gpt-4-turbo`, `gpt-4o`
- Supports streaming
- Good balance of cost and performance

### Anthropic

- Models: `claude-3-haiku-20240307`, `claude-3-sonnet-20240229`, `claude-3-opus-20240229`
- Excellent for complex reasoning
- Supports streaming

### Groq

- Models: `llama3-8b-8192`, `llama3-70b-8192`, `mixtral-8x7b-32768`
- Very fast inference
- Good for real-time applications

### Mistral

- Models: `mistral-small-latest`, `mistral-large-latest`, `mistral-nemo`
- Good performance/cost ratio
- Supports streaming

### Ollama

- Run models locally
- No API costs
- Requires local installation
- Models: Any model you install (llama2, codellama, mistral, etc.)

### Google Gemini

- Models: `gemini-2.0-flash`, `gemini-1.5-pro`, `gemini-1.5-flash`
- Good for multimodal tasks
- Supports streaming

## Error Handling

The LLM service includes comprehensive error handling for common issues:

- **API Key Invalid**: Clear error message for invalid API keys
- **Quota Exceeded**: Handles rate limits and quota issues
- **Safety Blocks**: Handles content policy violations
- **Server Errors**: Graceful handling of provider outages

## Migration from Gemini

If you're migrating from the previous Gemini-only implementation:

1. Update your configuration:

```typescript
// Old
const config = {
  geminiApiKey: "your-key",
  model: "gemini-2.0-flash",
};

// New
const config = {
  llmProvider: "google",
  apiKey: "your-key",
  model: "gemini-2.0-flash",
};
```

2. Update imports:

```typescript
// Old
import { GeminiService } from "clever-fab";

// New
import { LLMService } from "clever-fab";
```

3. Update types:

```typescript
// Old
import { GeminiResponse } from "clever-fab";

// New
import { LLMResponse } from "clever-fab";
```

## Best Practices

1. **Use environment variables** for API keys in production
2. **Choose the right model** for your use case (cost vs. performance)
3. **Set appropriate temperature** (0.3 for consistent, 0.7 for creative)
4. **Monitor token usage** with analytics enabled
5. **Handle errors gracefully** with proper error boundaries
6. **Use streaming** for better user experience with long responses
7. **Test with different providers** to find the best fit

## Troubleshooting

### Common Issues

1. **"API key is required" error**
   - Ensure your API key is correctly set
   - Check that the provider matches your API key

2. **"Unsupported LLM provider" error**
   - Verify the provider name is correct
   - Check that the required LangChain package is installed

3. **Streaming not working**
   - Some models don't support streaming
   - The service will fallback to non-streaming mode

4. **Rate limit errors**
   - Implement exponential backoff
   - Consider using a different provider or model

### Getting Help

- Check the [LangChain documentation](https://js.langchain.com/docs/)
- Review provider-specific documentation
- Check the CleverFAB examples in `src/examples/`
