# CleverFAB

[![npm version](https://img.shields.io/npm/v/clever-fab.svg)](https://www.npmjs.com/package/clever-fab)
[![CI](https://github.com/yashaswee-com/cleverfab/actions/workflows/ci.yml/badge.svg)](https://github.com/yashaswee-com/cleverfab/actions/workflows/ci.yml)

A customizable floating AI assistant for React applications. CleverFAB gives
product websites a polished chat interface while keeping provider credentials
on the server.

## Why CleverFAB

- Works with React 18 and 19, including Next.js App Router.
- Includes a no-key preview mode for evaluating the interface immediately.
- Uses a server endpoint by default, so API keys are not shipped to the browser.
- Supports Markdown, conversation history, voice input, text-to-speech, local
  file attachments, custom widgets, and theme customization.
- Uses interchangeable transports for HTTP, demo responses, and direct
  LangChain providers.

## Install

```bash
npm install clever-fab
```

Import the component stylesheet once:

```tsx
import "clever-fab/styles.css";
```

## Next.js quick start

Create `app/api/clever-fab/route.ts`:

```ts
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const { message, conversationHistory = [] } = await request.json();

  if (typeof message !== "string" || !message.trim()) {
    return NextResponse.json(
      { error: "A message is required.", code: "MESSAGE_REQUIRED" },
      { status: 400 }
    );
  }

  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        text: "CleverFAB is connected. Add GOOGLE_API_KEY on the server to enable model replies.",
        metadata: { model: "preview" },
      },
      { status: 200 }
    );
  }

  const model = new ChatGoogleGenerativeAI({
    apiKey,
    model: "gemini-2.0-flash",
  });
  const response = await model.invoke(message);

  return NextResponse.json({
    text:
      typeof response.content === "string"
        ? response.content
        : JSON.stringify(response.content),
    metadata: { model: "gemini-2.0-flash" },
  });
}
```

Add the widget in a client component:

```tsx
"use client";

import { CleverFAB, CleverFABProvider } from "clever-fab";
import "clever-fab/styles.css";

export default function App() {
  return (
    <CleverFABProvider
      config={{
        llmProvider: "google",
        chatEndpoint: "/api/clever-fab",
        title: "Product assistant",
        subtitle: "Ask about features and setup",
      }}
    >
      <YourSite />
      <CleverFAB />
    </CleverFABProvider>
  );
}
```

Store the provider key in `.env.local`:

```env
GOOGLE_API_KEY=your-server-side-key
```

Do not prefix provider keys with `NEXT_PUBLIC_`. Client-side keys can be read
by every visitor.

## Preview without a key

Use the built-in demo transport when building a component preview:

```tsx
<CleverFABProvider
  config={{
    demoMode: true,
    llmProvider: "google",
    title: "Preview assistant",
  }}
>
  <CleverFAB />
</CleverFABProvider>
```

The demo accepts messages locally and never calls an external AI provider.

## Configuration

```tsx
const config = {
  llmProvider: "google",
  chatEndpoint: "/api/clever-fab",
  title: "Product assistant",
  subtitle: "Ask us anything",
  placeholder: "What would you like to know?",
  welcomeMessage: "How can I help you today?",
  enableVoiceInput: true,
  enableFileUpload: true,
  enableMarkdown: true,
  enableConversationHistory: true,
  maxHistoryLength: 20,
  theme: "auto",
  position: {
    desktop: { bottom: "2rem", right: "2rem" },
    mobile: { bottom: "1rem", right: "1rem" },
  },
};
```

`apiKey` is retained as a deprecated compatibility field and is never
persisted. Browser packages require a `chatEndpoint` or `demoMode`.

## Endpoint contract

CleverFAB sends:

```json
{
  "message": "How do I get started?",
  "conversationHistory": []
}
```

The endpoint should return:

```json
{
  "text": "Start by installing clever-fab...",
  "metadata": {
    "model": "your-model"
  }
}
```

Return a JSON error with a non-2xx status for failed requests:

```json
{
  "error": "The provider is unavailable.",
  "code": "PROVIDER_UNAVAILABLE"
}
```

## Custom widgets

Register React components through the provider configuration:

```tsx
function ProductCard({ payload }) {
  return <a href={payload.url}>{payload.name}</a>;
}

const config = {
  chatEndpoint: "/api/clever-fab",
  llmProvider: "openai",
  widgets: [
    {
      widgetName: "productCard",
      widgetFunc: ProductCard,
    },
  ],
};
```

The transport, provider, and widget boundaries are intentionally small so an
application can replace one without changing the UI.

## Feature status

| Feature | Status |
| --- | --- |
| Floating chat UI | Ready |
| Server HTTP transport | Ready |
| No-key demo transport | Ready |
| Markdown and history | Ready |
| Voice input and browser TTS | Ready in supported browsers |
| Custom widgets and components | Ready |
| Local file attachments | Ready |
| Server file upload pipeline | Application-defined |
| PDF and DOCX extraction | Not included |
| RAG and LangGraph agents | Server-side integration points |

## Development

```bash
npm install
npm run dev
npm run type-check
npm run lint
npm test
npm run build:package
```

## Security

Provider keys must remain on the server. Validate, authorize, and rate-limit
your chat endpoint before production use. See [SECURITY.md](SECURITY.md) for
reporting guidance.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Keep changes focused, add tests for
behavior changes, and make the first-install experience better with every
release.

## License

MIT. See [license.txt](license.txt).
