"use client";

import { useEffect } from "react";
import { ChatbotProvider } from "@/components/chatbot/chatbot-provider";
import { Chatbot } from "@/components/chatbot/chatbot";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
        <header className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Portfolio Chatbot Demo
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            A WhatsApp-style chatbot for portfolio websites with voice input and
            Gemini AI integration. Click the chat button in the bottom right to
            start a conversation!
          </p>
        </header>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              🤖 AI-Powered
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Powered by Google's Gemini AI with custom prompts and system
              messages for intelligent conversations.
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              🎤 Voice Input
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Speak naturally with voice-to-text functionality for hands-free
              interaction.
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              📎 File Upload
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Upload images, documents, and files with drag-and-drop support and
              progress tracking.
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              📊 Analytics
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Track usage statistics, response times, and session analytics with
              detailed insights.
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              💾 Smart History
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Conversation history with metadata tracking and intelligent
              context management.
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              ⚡ Real-time
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Instant responses with typing indicators, progress tracking, and
              real-time updates.
            </p>
          </div>
        </div>

        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Ready to Chat?
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mb-8">
            Look for the chat button in the bottom right corner to start your
            conversation!
          </p>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-8 shadow-lg max-w-2xl mx-auto">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Features to Try:
            </h3>
            <ul className="text-left text-gray-600 dark:text-gray-300 space-y-2">
              <li>• Ask about my work experience and projects</li>
              <li>• Use voice input by clicking the microphone button</li>
              <li>
                • Try asking follow-up questions to test conversation memory
              </li>
              <li>• Clear conversation history to start fresh</li>
              <li>• Test responsive design by resizing your browser</li>
            </ul>
          </div>
        </div>
      </div>

      <ChatbotProvider
        config={{
          geminiApiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY || "",
          enableFileUpload: true,
          enableAnalytics: true,
          enableRichFormatting: true,
          customPrompt:
            "You are a helpful AI assistant for a portfolio website. Be friendly, professional, and concise in your responses. Focus on helping visitors understand the portfolio owner's skills and experience.",
          systemMessage:
            "You are an AI assistant for a portfolio website. Help visitors learn about the portfolio owner's work, skills, and experience in a friendly and professional manner.",
          temperature: 0.7,
          maxTokens: 1000,
          model: "gemini-2.0-flash",
          maxFileSize: 10,
          allowedFileTypes: [
            ".jpg",
            ".jpeg",
            ".png",
            ".gif",
            ".pdf",
            ".doc",
            ".docx",
            ".txt",
          ],
          enableImageUpload: true,
          enableDocumentUpload: true,
        }}
      >
        <Chatbot />
      </ChatbotProvider>
    </div>
  );
}
