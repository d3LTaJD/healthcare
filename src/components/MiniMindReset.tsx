

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

interface Session {
  id: string
  date: string
  duration: number
  timestamp: number
}

export default function MiniMindReset() {
  const [isBreathing, setIsBreathing] = useState(false)
  const [cycle, setCycle] = useState(0) // 0: inhale, 1: hold, 2: exhale, 3: hold
  const [soundEnabled, setSoundEnabled] = useState(false)
  const [sessionDuration, setSessionDuration] = useState(0)
  const [sessions, setSessions] = useState<Session[]>([])
  const sessionStartRef = useRef<number | null>(null)

  useEffect(() => {
    const savedSessions = localStorage.getItem('wellahead_sessions')
    if (savedSessions) {
      setSessions(JSON.parse(savedSessions))
    }
  }, [])

  useEffect(() => {
    if (!isBreathing) {
      if (sessionStartRef.current) {
        const duration = Math.floor((Date.now() - sessionStartRef.current) / 1000)
        if (duration > 10) {
          const newSession: Session = {
            id: `session-${Date.now()}`,
            date: new Date().toDateString(),
            duration,
            timestamp: Date.now(),
          }
          const updatedSessions = [newSession, ...sessions].slice(0, 10)
          setSessions(updatedSessions)
          localStorage.setItem('wellahead_sessions', JSON.stringify(updatedSessions))
        }
        sessionStartRef.current = null
      }
      return
    }

    if (!sessionStartRef.current) {
      sessionStartRef.current = Date.now()
    }

    const interval = setInterval(() => {
      setCycle(prev => (prev + 1) % 4)
      setSessionDuration(prev => prev + 1)
    }, 4000)

    return () => clearInterval(interval)
  }, [isBreathing, sessions])

  const cycleLabels = ['Inhale', 'Hold', 'Exhale', 'Hold']
  const scale = cycle === 0 ? 1.2 : cycle === 2 ? 0.9 : 1

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    if (mins === 0) return `${secs}s`
    return `${mins}m ${secs}s`
  }

  return (
    <section className="relative min-h-screen py-20 px-4 z-10">
      <motion.div
        className="max-w-6xl mx-auto"
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        <div className="mb-8">
          <h2 className="text-5xl md:text-7xl font-bold mb-3">
            <span className="gradient-text">Mini Mind Reset</span>
          </h2>
          <p className="text-lg text-gray-400">
            Guided breathing exercises to reduce stress and improve focus
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Breathing Exercise */}
          <div className="lg:col-span-2">
            <motion.div
              className="glass-strong rounded-3xl p-8 text-center"
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex flex-col items-center gap-8 mb-8">
                <motion.div
                  className="w-64 h-64 rounded-full glass glow-border flex items-center justify-center relative overflow-hidden"
                  animate={{
                    scale: isBreathing ? scale : 1,
                  }}
                  transition={{
                    duration: 4,
                    repeat: isBreathing ? Infinity : 0,
                    ease: 'easeInOut',
                  }}
                >
                  <motion.div
                    className="absolute inset-0 rounded-full border-2 border-neon-green"
                    animate={{
                      opacity: isBreathing ? [0.3, 0.8, 0.3] : 0.3,
                      scale: isBreathing ? [1, 1.3, 1] : 1,
                    }}
                    transition={{
                      duration: 4,
                      repeat: isBreathing ? Infinity : 0,
                      ease: 'easeInOut',
                    }}
                  />
                  <div className="relative z-10 text-6xl">🧘</div>
                </motion.div>

                <div>
                  <div className="text-3xl font-bold text-neon-green mb-2">
                    {isBreathing ? cycleLabels[cycle] : 'Ready to begin'}
                  </div>
                  {isBreathing && (
                    <div className="text-lg text-gray-400">
                      Session: {formatDuration(sessionDuration)}
                    </div>
                  )}
                </div>

                <div className="flex gap-2 mb-4">
                  {[1, 2, 3, 4].map((num) => (
                    <motion.div
                      key={num}
                      className="w-3 h-3 rounded-full bg-neon-green"
                      animate={{
                        opacity: isBreathing && cycle === num - 1 ? 1 : 0.3,
                        scale: isBreathing && cycle === num - 1 ? 1.5 : 1,
                      }}
                      transition={{ duration: 0.3 }}
                    />
                  ))}
                </div>

                <div className="flex gap-4 flex-wrap justify-center">
                  <motion.button
                    onClick={() => {
                      setIsBreathing(!isBreathing)
                      if (!isBreathing) {
                        setSessionDuration(0)
                      }
                    }}
                    className="px-8 py-3 rounded-xl glass-strong glow-border text-neon-green font-semibold"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {isBreathing ? '⏸️ Pause' : '▶️ Start Breathing'}
                  </motion.button>

                  <motion.button
                    onClick={() => {
                      setIsBreathing(false)
                      setSessionDuration(0)
                      setCycle(0)
                    }}
                    className="px-8 py-3 rounded-xl glass border border-gray-700 text-gray-400 font-semibold hover:border-neon-green/50 hover:text-neon-green"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    🔄 Reset
                  </motion.button>

                  <motion.button
                    onClick={() => setSoundEnabled(!soundEnabled)}
                    className={`px-8 py-3 rounded-xl glass glow-border font-semibold ${
                      soundEnabled ? 'bg-neon-green/20 text-neon-green' : 'text-gray-400'
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {soundEnabled ? '🔊 Sound' : '🔇 Muted'}
                  </motion.button>
                </div>

                <p className="text-sm text-gray-500 mt-4">
                  4-4-4-4 breathing cycle • 4 seconds each phase
                </p>
              </div>
            </motion.div>
          </div>

          {/* Session History */}
          <div className="lg:col-span-1">
            <motion.div
              className="glass-strong rounded-3xl p-6 glow-border h-full"
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <h3 className="text-2xl font-bold text-white mb-4">Recent Sessions</h3>
              
              {sessions.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <div className="text-3xl mb-2">📭</div>
                  <div className="text-sm">No sessions yet</div>
                  <div className="text-xs mt-2">Start your first session!</div>
                </div>
              ) : (
                <div className="space-y-3 max-h-[500px] overflow-y-auto">
                  {sessions.map((session) => (
                    <motion.div
                      key={session.id}
                      className="glass rounded-xl p-4"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="text-sm font-semibold text-white">
                          {new Date(session.timestamp).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </div>
                        <div className="text-neon-green font-bold">
                          {formatDuration(session.duration)}
                        </div>
                      </div>
                      <div className="text-xs text-gray-400">
                        {new Date(session.timestamp).toLocaleTimeString('en-US', {
                          hour: 'numeric',
                          minute: '2-digit',
                        })}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

              {sessions.length > 0 && (
                <div className="mt-6 pt-6 border-t border-neon-green/20">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-neon-green mb-1">
                      {sessions.length}
                    </div>
                    <div className="text-xs text-gray-400">Total Sessions</div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
