# Provider integration

Browser applications should call a server endpoint rather than passing an AI
provider key to the client component.

```tsx
<CleverFABProvider
  config={{
    llmProvider: "openai",
    chatEndpoint: "/api/clever-fab",
  }}
>
  <CleverFAB />
</CleverFABProvider>
```

The server endpoint chooses the provider and keeps the corresponding key in
server-side environment variables:

```env
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
GROQ_API_KEY=
MISTRAL_API_KEY=
GOOGLE_API_KEY=
```

Only configure variables for providers your application uses.

## Browser provider security

Direct browser providers are intentionally unsupported. Client variables and
component props are visible to visitors, and provider keys must remain on the
server.

## Extending transports

Implement the `ChatTransport` interface to integrate a custom gateway:

```ts
interface ChatTransport {
  send(content, conversationHistory): Promise<LLMResponse>;
  stream(content, conversationHistory, callbacks): Promise<void>;
}
```

This strategy boundary keeps endpoint behavior, provider selection, and widget
rendering independent.
