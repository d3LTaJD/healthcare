

import { useState } from 'react'
import { motion } from 'framer-motion'

interface WarmupCard {
  title: string
  emoji: string
  tips: string[]
  duration: number
}

const warmupData: WarmupCard[] = [
  {
    title: 'Before Gym',
    emoji: '🏋️',
    duration: 10,
    tips: [
      '5 min light cardio (jog, bike)',
      'Dynamic stretches (leg swings, arm circles)',
      'Target muscle activation',
      'Start with lighter weights',
    ],
  },
  {
    title: 'Before Football',
    emoji: '⚽',
    duration: 15,
    tips: [
      '10 min jogging & dynamic warm-up',
      'Leg stretches (quads, hamstrings)',
      'Agility drills (shuttle runs)',
      'Ball work to activate touch',
    ],
  },
  {
    title: 'Before Badminton',
    emoji: '🏸',
    duration: 8,
    tips: [
      '5 min light footwork',
      'Shoulder & wrist rotations',
      'Lunges for leg activation',
      'Shadow strokes with racket',
    ],
  },
  {
    title: 'Before Running',
    emoji: '🏃',
    duration: 5,
    tips: [
      '2-3 min light walk or slow jog',
      'Dynamic leg swings',
      'Calf and quad stretches',
      'Gradual pace increase',
    ],
  },
  {
    title: 'Before Basketball',
    emoji: '🏀',
    duration: 12,
    tips: [
      '5 min light jogging',
      'Full body dynamic stretches',
      'Dribbling warm-up',
      'Light shooting practice',
    ],
  },
]

export default function WarmupSection() {
  const [activeTimer, setActiveTimer] = useState<string | null>(null)
  const [timeRemaining, setTimeRemaining] = useState(0)

  const startTimer = (title: string, duration: number) => {
    if (activeTimer === title) {
      setActiveTimer(null)
      return
    }
    
    setActiveTimer(title)
    setTimeRemaining(duration * 60) // Convert to seconds

    const interval = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(interval)
          setActiveTimer(null)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    // Cleanup on unmount or change
    return () => clearInterval(interval)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <section className="relative min-h-screen py-20 px-4 z-10">
      <motion.div
        className="max-w-7xl mx-auto"
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        <div className="mb-8">
          <h2 className="text-5xl md:text-7xl font-bold mb-3">
            <span className="gradient-text">Warm-up & Injury Safety</span>
          </h2>
          <p className="text-lg text-gray-400">
            Professional routines to prevent injuries and optimize performance
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {warmupData.map((card, index) => {
            const isActive = activeTimer === card.title
            
            return (
              <motion.div
                key={card.title}
                className="glass-strong rounded-3xl p-6 glow-border card-hover relative overflow-hidden"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                {isActive && (
                  <motion.div
                    className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-neon-green to-green-400"
                    initial={{ width: '100%' }}
                    animate={{ width: '0%' }}
                    transition={{ duration: card.duration * 60, ease: 'linear' }}
                  />
                )}
                
                <div className="flex items-start justify-between mb-4">
                  <div className="text-5xl">{card.emoji}</div>
                  <div className="text-right">
                    <div className="text-sm text-gray-400">Duration</div>
                    <div className="text-lg font-bold text-neon-green">{card.duration} min</div>
                  </div>
                </div>
                
                <h3 className="text-2xl font-bold text-white mb-4">{card.title}</h3>
                
                <ul className="space-y-3 mb-6">
                  {card.tips.map((tip, i) => (
                    <li
                      key={i}
                      className="text-gray-300 flex items-start gap-3"
                    >
                      <span className="text-neon-green mt-1 text-xl">•</span>
                      <span className="text-sm leading-relaxed">{tip}</span>
                    </li>
                  ))}
                </ul>

                <motion.button
                  onClick={() => startTimer(card.title, card.duration)}
                  className={`w-full py-3 rounded-xl font-semibold transition-all ${
                    isActive
                      ? 'bg-neon-green/20 border-2 border-neon-green text-neon-green'
                      : 'bg-black/30 border border-neon-green/30 text-neon-green hover:bg-neon-green/10'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {isActive ? (
                    <div className="flex items-center justify-center gap-2">
                      <span>⏱️ {formatTime(timeRemaining)}</span>
                      <span className="text-xs">(Click to stop)</span>
                    </div>
                  ) : (
                    'Start Timer'
                  )}
                </motion.button>
              </motion.div>
            )
          })}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <motion.div
            className="glass-strong rounded-3xl p-6 glow-border"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.6 }}
          >
            <div className="flex items-start gap-4">
              <div className="text-4xl">⚠️</div>
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Injury Prevention Tips</h3>
                <ul className="space-y-2 text-gray-300 text-sm">
                  <li>• Don't ignore persistent soreness</li>
                  <li>• Increase intensity gradually</li>
                  <li>• Listen to your body's signals</li>
                  <li>• Rest is as important as exercise</li>
                  <li>• Consult a doctor for serious pain</li>
                </ul>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="glass-strong rounded-3xl p-6 glow-border"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.7 }}
          >
            <div className="flex items-start gap-4">
              <div className="text-4xl">💡</div>
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Best Practices</h3>
                <ul className="space-y-2 text-gray-300 text-sm">
                  <li>• Always warm up before activity</li>
                  <li>• Cool down after exercise</li>
                  <li>• Stay hydrated throughout</li>
                  <li>• Focus on proper form</li>
                  <li>• Track your routine consistently</li>
                </ul>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  )
}
