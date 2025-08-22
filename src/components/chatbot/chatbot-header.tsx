'use client'

import { useState } from 'react'
import { Trash2, X, BarChart3 } from 'lucide-react'
import { useChatbotStore } from '@/store/chatbot-store'
import { ChatbotAnalytics } from './chatbot-analytics'
import { cn } from '@/lib/utils'

export function ChatbotHeader() {
  const {
    config,
    closeChat,
    clearConversation,
    messages,
  } = useChatbotStore()

  const [showAnalytics, setShowAnalytics] = useState(false)
  const hasMessages = messages.length > 0

  return (
    <>
      <div className="chatbot-header">
        <div className="flex-1">
          <h3 className="font-semibold text-foreground">
            {config.title || 'Chat with me'}
          </h3>
          {config.subtitle && (
            <p className="text-xs text-muted-foreground">
              {config.subtitle}
            </p>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {/* Analytics Button */}
          {config.enableAnalytics && (
            <button
              onClick={() => setShowAnalytics(true)}
              className="chatbot-clear-button p-1"
              title="View analytics"
              aria-label="View analytics"
            >
              <BarChart3 className="h-4 w-4" />
            </button>
          )}

          {hasMessages && (
            <button
              onClick={clearConversation}
              className="chatbot-clear-button p-1"
              title="Clear conversation"
              aria-label="Clear conversation"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
          
          <button
            onClick={closeChat}
            className="chatbot-clear-button p-1"
            title="Close chat"
            aria-label="Close chat"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Analytics Modal */}
      <ChatbotAnalytics
        isOpen={showAnalytics}
        onClose={() => setShowAnalytics(false)}
      />
    </>
  )
}
