/* eslint-disable @next/next/no-img-element -- The library must work outside Next.js. */
import React from "react";
import { WidgetProps } from "@/types/clever-fab";

export interface CustomMessageWidgetProps extends WidgetProps {
  content?: string;
  imageUrl?: string;
  title?: string;
}

export const CustomMessageWidget: React.FC<
  CustomMessageWidgetProps
> = props => {
  const { content, imageUrl, title } = props;

  return (
    <div className="widget-container p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200">
      <div className="text-center">
        {title && (
          <h3 className="text-lg font-semibold mb-3 text-purple-800">
            {title}
          </h3>
        )}

        {imageUrl && (
          <div className="mb-3">
            <img
              src={imageUrl}
              alt="Custom message"
              className="max-w-full h-auto rounded-lg shadow-md mx-auto"
              style={{ maxHeight: "200px" }}
            />
          </div>
        )}

        {content && <div className="text-gray-700 mb-3">{content}</div>}

        <div className="text-xs text-purple-600">✨ Custom Message Widget</div>
      </div>
    </div>
  );
};

// Example usage component
export const WelcomeMessageWidget: React.FC<WidgetProps> = props => {
  return (
    <CustomMessageWidget
      {...props}
      title="🎉 Welcome!"
      content="This is a custom welcome message with special styling and formatting."
      imageUrl="https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=400&h=300&fit=crop"
    />
  );
};

export const InfoMessageWidget: React.FC<WidgetProps> = props => {
  return (
    <CustomMessageWidget
      {...props}
      title="ℹ️ Information"
      content="This is an informational message with custom styling."
    />
  );
};
