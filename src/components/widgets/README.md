# Widget System Documentation

This document explains how to use the widget system in CleverFAB, which allows you to create interactive components that can be rendered within chatbot messages.

## Overview

The widget system is inspired by react-chatbot-kit and provides a flexible way to create custom interactive components that can be triggered by user messages or included in bot responses.

## Features

- **Custom Widgets**: Create your own interactive components
- **Message Integration**: Widgets can be attached to chatbot messages
- **State Management**: Widgets have access to chatbot state and actions
- **Custom Styling**: Override default styles for messages and components
- **Custom Messages**: Create custom message types with special formatting
- **Action System**: Define custom actions that can be triggered by user input

## Basic Usage

### 1. Create a Widget

```tsx
import React, { useState } from "react";
import { WidgetProps } from "@/types/clever-fab";

export const MyWidget: React.FC<WidgetProps> = (props) => {
  const [count, setCount] = useState(0);

  return (
    <div className="widget-container p-4 bg-gray-50 rounded-lg">
      <h3>My Widget</h3>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>
    </div>
  );
};
```

### 2. Register the Widget

```tsx
import { useCleverFABStore } from "@/store/clever-fab-store";
import { MyWidget } from "./MyWidget";

const { registerWidget } = useCleverFABStore();

// Register the widget
registerWidget({
  widgetName: "myWidget",
  widgetFunc: (props) => <MyWidget {...props} />,
});
```

### 3. Use the Widget in Messages

```tsx
import { createChatBotMessage } from "@/lib/message-utils";

// Create a message with a widget
const message = createChatBotMessage("Here's my widget!", {
  widget: "myWidget",
});
```

## Widget Props

Widgets receive the following props:

```tsx
interface WidgetProps {
  scrollIntoView: () => void;        // Scroll to bottom function
  setState: (updater) => void;       // Update chatbot state
  actionProvider: any;               // Access to action provider
  actions: any;                     // Available actions
  state: any;                       // Current chatbot state
  payload?: any;                    // Additional data
  [key: string]: any;              // Additional props from config
}
```

## Configuration

### Widget Configuration

```tsx
const config: Partial<CleverFABConfig> = {
  widgets: [
    {
      widgetName: "myWidget",
      widgetFunc: (props) => <MyWidget {...props} />,
      props: { initialValue: 10 },           // Static props
      mapStateToProps: ["user", "messages"], // State to pass to widget
    },
  ],
};
```

### Custom Styles

```tsx
const config: Partial<CleverFABConfig> = {
  customStyles: {
    botMessageBox: {
      backgroundColor: "#3b82f6",
      color: "white",
      borderRadius: "0.5rem",
    },
    userMessageBox: {
      backgroundColor: "#f3f4f6",
      color: "#374151",
    },
    chatButton: {
      backgroundColor: "#10b981",
    },
  },
};
```

### Custom Components

```tsx
const config: Partial<CleverFABConfig> = {
  customComponents: {
    header: (props) => <CustomHeader {...props} />,
    botAvatar: (props) => <CustomBotAvatar {...props} />,
    botChatMessage: (props) => <CustomBotMessage {...props} />,
    userAvatar: (props) => <CustomUserAvatar {...props} />,
    userChatMessage: (props) => <CustomUserMessage {...props} />,
  },
};
```

### Custom Messages

```tsx
const config: Partial<CleverFABConfig> = {
  customMessages: {
    welcome: (props) => <WelcomeMessage {...props} />,
    error: (props) => <ErrorMessage {...props} />,
  },
};

// Use custom message
const message = createCustomMessage("Welcome!", "welcome");
```

## Action System

### Creating Actions

```tsx
import { useCleverFABStore } from "@/store/clever-fab-store";

const { addAction } = useCleverFABStore();

// Add a custom action
addAction("handleCustomAction", (param1, param2) => {
  // Your action logic here
  console.log("Custom action triggered:", param1, param2);
});
```

### Message Parser Integration

The message parser automatically checks for keywords and triggers appropriate actions:

```tsx
// Built-in triggers
"hello" -> handleHello()
"goodbye" -> handleGoodbye()
"help" -> handleHelp()
"dog" -> handleDogPicture()
"calculator" -> handleCalculator()
"weather" -> handleWeather()
```

### Custom Parsing Rules

```tsx
import { MessageParser } from "@/lib/message-parser";

const messageParser = new MessageParser(actionProvider, stateRef);

// Add custom parsing rules
messageParser.addRule("custom", "handleCustomAction", "param1", "param2");
```

## Built-in Widgets

### Dog Picture Widget

Fetches random dog pictures from the Dog API.

**Trigger**: "dog", "puppy"
**Widget Name**: "dogPicture"

### Calculator Widget

Interactive calculator with basic arithmetic operations.

**Trigger**: "calculator", "calculate", "math"
**Widget Name**: "calculator"

### Custom Message Widget

Template for creating custom message types.

**Widget Name**: "customMessage"

## Examples

### Complete Example

```tsx
import { useCleverFABStore } from "@/store/clever-fab-store";
import { widgetConfigExample } from "@/examples/widget-config-example";

function App() {
  const { initialize } = useCleverFABStore();

  useEffect(() => {
    // Initialize with widget configuration
    initialize(widgetConfigExample);
  }, []);

  return <div>Your app content</div>;
}
```

### Custom Widget Example

```tsx
import React, { useState, useEffect } from "react";
import { WidgetProps } from "@/types/clever-fab";

export const WeatherWidget: React.FC<WidgetProps> = (props) => {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch weather data
    fetchWeatherData().then(setWeather).finally(() => setLoading(false));
  }, []);

  if (loading) return <div>Loading weather...</div>;

  return (
    <div className="widget-container p-4 bg-blue-50 rounded-lg">
      <h3>🌤️ Weather</h3>
      <p>Temperature: {weather?.temp}°C</p>
      <p>Condition: {weather?.condition}</p>
    </div>
  );
};
```

## Best Practices

1. **Keep widgets focused**: Each widget should have a single responsibility
2. **Handle loading states**: Show loading indicators while fetching data
3. **Error handling**: Provide fallbacks for failed operations
4. **Responsive design**: Ensure widgets work on mobile devices
5. **Accessibility**: Include proper ARIA labels and keyboard navigation
6. **Performance**: Optimize widgets to avoid unnecessary re-renders

## Troubleshooting

### Widget not rendering
- Check if the widget is properly registered
- Verify the widget name matches in the message
- Check browser console for errors

### Actions not triggering
- Ensure the action is properly registered
- Check if the message parser is initialized
- Verify the trigger keywords are correct

### Styling issues
- Check if custom styles are properly applied
- Verify CSS classes are available
- Ensure responsive design considerations

## API Reference

### WidgetRegistry
- `addWidget(widget, parentProps)`: Register a new widget
- `getWidget(widgetName, options)`: Get a widget instance
- `hasWidget(widgetName)`: Check if widget exists
- `getWidgetNames()`: Get all registered widget names

### ActionProvider
- `addAction(name, action)`: Register a new action
- `getActions()`: Get all registered actions
- `addChatBotMessage(content, options)`: Add a bot message
- `addCustomMessage(content, type, options)`: Add a custom message

### MessageParser
- `parse(message)`: Parse user message and trigger actions
- `addRule(pattern, action, ...args)`: Add custom parsing rule
- `updateActions(actions)`: Update available actions
