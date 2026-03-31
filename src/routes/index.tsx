import { useEffect, useRef, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Send, Square, Sparkles, Plus } from 'lucide-react'
import { Streamdown } from 'streamdown'

import { useAIChat } from '@/lib/ai-hook'
import type { ChatMessages } from '@/lib/ai-hook'

const SUGGESTIONS = [
  { label: 'Explain quantum computing', icon: '⚛️' },
  { label: 'Write a short poem about the sea', icon: '🌊' },
  { label: 'What are some tips for productivity?', icon: '⚡' },
  { label: 'How does machine learning work?', icon: '🤖' },
]

function UserAvatar() {
  return (
    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-xs font-bold flex-shrink-0 select-none">
      Y
    </div>
  )
}

function AIAvatar() {
  return (
    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center flex-shrink-0 select-none">
      <Sparkles className="w-4 h-4 text-white" />
    </div>
  )
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 py-2">
      <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce [animation-delay:0ms]" />
      <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce [animation-delay:150ms]" />
      <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce [animation-delay:300ms]" />
    </div>
  )
}

function Messages({
  messages,
  isLoading,
}: {
  messages: ChatMessages
  isLoading: boolean
}) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-3xl mx-auto w-full px-4 py-6 space-y-6">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {message.role === 'assistant' && <AIAvatar />}
            <div
              className={`max-w-[80%] ${
                message.role === 'user'
                  ? 'bg-[#2d2e2f] rounded-3xl rounded-tr-sm px-5 py-3'
                  : 'flex-1'
              }`}
            >
              {message.parts.map((part, index) => {
                if (part.type === 'text' && part.content) {
                  return (
                    <div
                      key={index}
                      className={`prose prose-invert prose-sm max-w-none leading-relaxed ${
                        message.role === 'user' ? 'text-gray-100' : 'text-gray-200'
                      }`}
                    >
                      <Streamdown>{part.content}</Streamdown>
                    </div>
                  )
                }
                return null
              })}
            </div>
            {message.role === 'user' && <UserAvatar />}
          </div>
        ))}
        {isLoading && messages[messages.length - 1]?.role === 'user' && (
          <div className="flex gap-3 justify-start">
            <AIAvatar />
            <TypingIndicator />
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}

function WelcomeScreen({
  onSuggestion,
}: {
  onSuggestion: (text: string) => void
}) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 pb-8">
      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center mb-6">
        <Sparkles className="w-8 h-8 text-white" />
      </div>
      <h1 className="text-4xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300 mb-2">
        Hello there
      </h1>
      <p className="text-gray-400 text-lg mb-10">How can I help you today?</p>
      <div className="grid grid-cols-2 gap-3 max-w-2xl w-full">
        {SUGGESTIONS.map((s) => (
          <button
            key={s.label}
            onClick={() => onSuggestion(s.label)}
            className="text-left p-4 rounded-2xl bg-[#282a2c] hover:bg-[#303235] border border-white/5 transition-colors group"
          >
            <span className="text-xl mb-2 block">{s.icon}</span>
            <span className="text-sm text-gray-300 group-hover:text-white transition-colors">
              {s.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

function ChatInput({
  onSend,
  isLoading,
  onStop,
}: {
  onSend: (text: string) => void
  isLoading: boolean
  onStop: () => void
}) {
  const [input, setInput] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value)
    const ta = e.target
    ta.style.height = 'auto'
    ta.style.height = Math.min(ta.scrollHeight, 200) + 'px'
  }

  const handleSubmit = () => {
    if (input.trim() && !isLoading) {
      onSend(input.trim())
      setInput('')
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto'
      }
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="sticky bottom-0 px-4 pb-6 pt-2">
      <div className="max-w-3xl mx-auto">
        <div className="relative flex items-end gap-3 bg-[#282a2c] rounded-3xl border border-white/10 px-4 py-3 focus-within:border-blue-500/50 transition-colors">
          <button
            type="button"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center flex-shrink-0 transition-colors mb-0.5"
            title="New chat"
          >
            <Plus className="w-4 h-4 text-gray-400" />
          </button>
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            placeholder="Ask me anything..."
            disabled={isLoading}
            className="flex-1 bg-transparent resize-none text-sm text-gray-100 placeholder-gray-500 focus:outline-none leading-relaxed max-h-[200px] overflow-y-auto disabled:opacity-50"
          />
          <div className="flex-shrink-0 mb-0.5">
            {isLoading ? (
              <button
                onClick={onStop}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                title="Stop"
              >
                <Square className="w-3.5 h-3.5 fill-white text-white" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={!input.trim()}
                className="w-8 h-8 rounded-full bg-blue-500 hover:bg-blue-400 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                title="Send"
              >
                <Send className="w-3.5 h-3.5 text-white" />
              </button>
            )}
          </div>
        </div>
        <p className="text-center text-xs text-gray-600 mt-3">
          AI can make mistakes. Consider checking important information.
        </p>
      </div>
    </div>
  )
}

function Home() {
  const { messages, sendMessage, isLoading, stop } = useAIChat()

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-white/5 flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-semibold text-white">AI Chat</span>
        </div>
        <div className="text-xs text-gray-500 px-3 py-1.5 bg-white/5 rounded-full">
          Multi-provider AI
        </div>
      </header>

      {/* Content area */}
      {messages.length === 0 ? (
        <>
          <WelcomeScreen onSuggestion={(text) => sendMessage(text)} />
          <ChatInput onSend={sendMessage} isLoading={isLoading} onStop={stop} />
        </>
      ) : (
        <>
          <Messages messages={messages} isLoading={isLoading} />
          <ChatInput onSend={sendMessage} isLoading={isLoading} onStop={stop} />
        </>
      )}
    </div>
  )
}

export const Route = createFileRoute('/')({
  component: Home,
})
