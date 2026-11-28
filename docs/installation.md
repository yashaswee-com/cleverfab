# Installation

Install CleverFAB:

```bash
npm install clever-fab
```

Import the stylesheet once:

```tsx
import "clever-fab/styles.css";
```

Render the provider and widget:

```tsx
"use client";

import { CleverFAB, CleverFABProvider } from "clever-fab";
import "clever-fab/styles.css";

export default function Page() {
  return (
    <CleverFABProvider
      config={{
        llmProvider: "google",
        chatEndpoint: "/api/clever-fab",
      }}
    >
      <CleverFAB />
    </CleverFABProvider>
  );
}
```

The endpoint receives a JSON message and conversation history and returns
`{ "text": "response", "metadata": {} }`.

For a local UI preview without a backend:

```tsx
const config = {
  llmProvider: "google",
  demoMode: true,
};
```

React 18.2 or newer is required. The package supports Next.js and other
client-rendered React applications.
