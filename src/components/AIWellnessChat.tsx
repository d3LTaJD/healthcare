import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { sendChatMessage } from '../services/chatApi'

interface Message {
  role: 'user' | 'assistant'
  content: string
  timestamp: number
  saved?: boolean
}

const examplePrompts = [
  "Bro hydrate 💧",
  "Stretch for 2 mins 🧘",
  "I feel tired, what should I do?",
  "Warm-up routine for gym?",
  "How to prevent sports injuries?",
  "Tips for better sleep?",
]

export default function AIWellnessChat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [savedTips, setSavedTips] = useState<Message[]>([])
  const [showSaved, setShowSaved] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const saved = localStorage.getItem('wellahead_chat_history')
    const savedTipsData = localStorage.getItem('wellahead_saved_tips')
    
    if (saved) {
      setMessages(JSON.parse(saved))
    } else {
      setMessages([{
        role: 'assistant',
        content: "Hey! 👋 I'm your wellness buddy. Need hydration tips, stretch reminders, or preventive health advice? Just ask!",
        timestamp: Date.now(),
      }])
    }

    if (savedTipsData) {
      setSavedTips(JSON.parse(savedTipsData))
    }
  }, [])

  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      scrollToBottom()
    }, 100)
    return () => clearTimeout(timer)
  }, [messages])

  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem('wellahead_chat_history', JSON.stringify(messages))
    }
  }, [messages])

  const sendMessage = async (text?: string) => {
    const userMessage = text || input.trim()
    if (!userMessage) return

    const newUserMessage: Message = {
      role: 'user',
      content: userMessage,
      timestamp: Date.now(),
    }

    const newMessages: Message[] = [...messages, newUserMessage]
    setMessages(newMessages)
    setInput('')
    setLoading(true)

    // Scroll to bottom after a short delay to ensure message is rendered
    setTimeout(() => {
      scrollToBottom()
    }, 150)

    try {
      const response = await sendChatMessage(
        newMessages.map(m => ({ role: m.role, content: m.content }))
      )
      
      const assistantMessage: Message = {
        role: 'assistant',
        content: response,
        timestamp: Date.now(),
      }
      setMessages([...newMessages, assistantMessage])
      
      // Scroll to bottom after assistant message is added
      setTimeout(() => {
        scrollToBottom()
      }, 150)
    } catch (error: any) {
      console.error('Chat error:', error)
      setMessages([
        ...newMessages,
        {
          role: 'assistant',
          content: error?.message || "Oops! Something went wrong. Try again in a moment. 💚",
          timestamp: Date.now(),
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const saveTip = (message: Message) => {
    if (message.role !== 'assistant' || message.saved) return
    
    const updatedMessage = { ...message, saved: true }
    const updatedMessages = messages.map(m => 
      m.timestamp === message.timestamp ? updatedMessage : m
    )
    setMessages(updatedMessages)

    const newSavedTips = [...savedTips, updatedMessage]
    setSavedTips(newSavedTips)
    localStorage.setItem('wellahead_saved_tips', JSON.stringify(newSavedTips))
  }

  const clearHistory = () => {
    if (confirm('Clear chat history?')) {
      setMessages([{
        role: 'assistant',
        content: "Chat cleared! How can I help you with wellness today? 💚",
        timestamp: Date.now(),
      }])
      localStorage.removeItem('wellahead_chat_history')
    }
  }

  return (
    <section className="relative min-h-screen py-20 px-4 z-10">
      <motion.div
        className="max-w-5xl mx-auto"
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-5xl md:text-7xl font-bold">
              <span className="gradient-text">AI Wellness Buddy</span>
            </h2>
            <div className="flex gap-2">
              <motion.button
                onClick={() => setShowSaved(!showSaved)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  showSaved
                    ? 'bg-neon-green/20 text-neon-green border border-neon-green/50'
                    : 'bg-black/30 text-gray-400 border border-gray-700 hover:border-neon-green/30'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {showSaved ? '💬 Chat' : '⭐ Saved'}
              </motion.button>
              {messages.length > 1 && (
                <motion.button
                  onClick={clearHistory}
                  className="px-4 py-2 rounded-xl text-sm font-medium bg-black/30 text-gray-400 border border-gray-700 hover:border-red-500/30 hover:text-red-400"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  🗑️ Clear
                </motion.button>
              )}
            </div>
          </div>
          <p className="text-lg text-gray-400">
            Your personalized wellness assistant for preventive health guidance
          </p>
        </div>

        {showSaved ? (
          <motion.div
            className="glass-strong rounded-3xl p-6 glow-border min-h-[500px]"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <h3 className="text-2xl font-bold text-white mb-4">Saved Tips</h3>
            {savedTips.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <div className="text-4xl mb-2">⭐</div>
                <div>No saved tips yet</div>
                <div className="text-sm mt-2">Save helpful tips from the assistant!</div>
              </div>
            ) : (
              <div className="space-y-3 max-h-[450px] overflow-y-auto">
                {savedTips.map((tip, idx) => (
                  <motion.div
                    key={idx}
                    className="glass rounded-xl p-4"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-gray-200 flex-1">{tip.content}</p>
                      <div className="text-neon-green text-xs">
                        {new Date(tip.timestamp).toLocaleDateString()}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        ) : (
          <div className="glass-strong rounded-3xl p-6 glow-border min-h-[500px] flex flex-col">
            <div 
              ref={messagesContainerRef}
              className="flex-1 overflow-y-auto mb-4 space-y-4 max-h-[400px]"
            >
              <AnimatePresence>
                {messages.map((msg, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className="flex items-start gap-2 max-w-[80%]">
                      <div
                        className={`rounded-2xl px-4 py-3 ${
                          msg.role === 'user'
                            ? 'bg-neon-green/20 text-neon-green'
                            : 'bg-gray-800/50 text-gray-200'
                        }`}
                      >
                        <p>{msg.content}</p>
                      </div>
                      {msg.role === 'assistant' && !msg.saved && (
                        <motion.button
                          onClick={() => saveTip(msg)}
                          className="text-neon-green hover:text-neon-green/70 transition-colors mt-1"
                          title="Save tip"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                        >
                          ⭐
                        </motion.button>
                      )}
                      {msg.saved && (
                        <div className="text-neon-green mt-1" title="Saved">
                          ⭐
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              {loading && (
                <motion.div
                  className="flex justify-start"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <div className="bg-gray-800/50 rounded-2xl px-4 py-3">
                    <span className="inline-flex gap-1">
                      <motion.span
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 0.8, repeat: Infinity, delay: 0 }}
                      >
                        ●
                      </motion.span>
                      <motion.span
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 0.8, repeat: Infinity, delay: 0.2 }}
                      >
                        ●
                      </motion.span>
                      <motion.span
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 0.8, repeat: Infinity, delay: 0.4 }}
                      >
                        ●
                      </motion.span>
                    </span>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              {examplePrompts.map((prompt) => (
                <motion.button
                  key={prompt}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    sendMessage(prompt)
                  }}
                  className="text-xs px-3 py-1.5 rounded-full glass border border-neon-green/30 text-neon-green hover:bg-neon-green/10 font-medium"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {prompt}
                </motion.button>
              ))}
            </div>

            <form 
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                if (!loading && input.trim()) {
                  sendMessage()
                }
              }}
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    if (!loading && input.trim()) {
                      sendMessage()
                    }
                  }
                }}
                placeholder="Ask me anything about wellness..."
                className="flex-1 px-4 py-3 rounded-xl bg-black/50 border border-neon-green/30 text-white placeholder-gray-500 focus:outline-none focus:border-neon-green focus:shadow-neon-sm"
              />
              <motion.button
                type="submit"
                disabled={loading || !input.trim()}
                className="px-6 py-3 rounded-xl bg-neon-green/20 border border-neon-green text-neon-green font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                whileHover={{ scale: loading ? 1 : 1.05 }}
                whileTap={{ scale: loading ? 1 : 0.95 }}
              >
                Send
              </motion.button>
            </form>
          </div>
        )}

        <p className="text-xs text-gray-500 text-center mt-4">
          ⚠️ This is not medical advice. For serious health concerns, consult a healthcare professional.
        </p>
      </motion.div>
    </section>
  )
}
