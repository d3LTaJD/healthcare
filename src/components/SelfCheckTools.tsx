

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface CheckQuestion {
  id: string
  question: string
  options: string[]
  riskLevel?: 'low' | 'medium' | 'high'
}

interface CheckTool {
  id: string
  title: string
  description: string
  emoji: string
  questions: CheckQuestion[]
}

const checkTools: CheckTool[] = [
  {
    id: 'pain-assessment',
    title: 'Pain Assessment',
    description: 'Quick check for injury concerns',
    emoji: '🩹',
    questions: [
      {
        id: 'pain-location',
        question: 'Where is the pain?',
        options: ['Muscle/Joint', 'Head', 'Back', 'Other'],
      },
      {
        id: 'pain-severity',
        question: 'Pain level (1-10)?',
        options: ['1-3 (Mild)', '4-6 (Moderate)', '7-10 (Severe)'],
      },
      {
        id: 'pain-duration',
        question: 'How long?',
        options: ['Less than 24 hours', '1-3 days', 'More than 3 days'],
      },
    ],
  },
  {
    id: 'hydration-check',
    title: 'Hydration Check',
    description: 'Are you drinking enough water?',
    emoji: '💧',
    questions: [
      {
        id: 'water-today',
        question: 'Glasses of water today?',
        options: ['0-2 glasses', '3-5 glasses', '6+ glasses'],
      },
      {
        id: 'thirst-level',
        question: 'How thirsty do you feel?',
        options: ['Not thirsty', 'Somewhat thirsty', 'Very thirsty'],
      },
      {
        id: 'activity-level',
        question: 'Physical activity today?',
        options: ['Light', 'Moderate', 'Intense'],
      },
    ],
  },
  {
    id: 'sleep-quality',
    title: 'Sleep Quality Check',
    description: 'Assess your sleep patterns',
    emoji: '😴',
    questions: [
      {
        id: 'sleep-hours',
        question: 'Hours of sleep last night?',
        options: ['Less than 6 hours', '6-8 hours', 'More than 8 hours'],
      },
      {
        id: 'sleep-quality',
        question: 'Sleep quality?',
        options: ['Restless', 'Okay', 'Deep sleep'],
      },
      {
        id: 'energy-level',
        question: 'Energy level today?',
        options: ['Low', 'Moderate', 'High'],
      },
    ],
  },
]

export default function SelfCheckTools() {
  const [selectedTool, setSelectedTool] = useState<string | null>(null)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [showResult, setShowResult] = useState(false)

  const currentTool = checkTools.find(t => t.id === selectedTool)

  const handleAnswer = (questionId: string, answer: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }))
  }

  const completeCheck = () => {
    if (currentTool && currentTool.questions.every(q => answers[q.id])) {
      setShowResult(true)
    }
  }

  const resetCheck = () => {
    setAnswers({})
    setShowResult(false)
    setSelectedTool(null)
  }

  const getResultMessage = (): { message: string; color: string } => {
    if (!currentTool) {
      return { message: 'Check complete!', color: 'text-gray-400' }
    }
    
    if (currentTool.id === 'pain-assessment') {
      const severity = answers['pain-severity']
      const duration = answers['pain-duration']
      
      if (severity?.includes('7-10') || duration === 'More than 3 days') {
        return {
          message: '⚠️ This may need attention. Consider consulting a healthcare professional if pain persists.',
          color: 'text-yellow-400',
        }
      }
      return {
        message: '✅ Monitor the area. Rest, ice, and light movement may help. See a doctor if it worsens.',
        color: 'text-green-400',
      }
    }
    
    if (currentTool.id === 'hydration-check') {
      const water = answers['water-today']
      if (water === '0-2 glasses') {
        return {
          message: '💧 Drink more water! Aim for 6-8 glasses daily, more if active.',
          color: 'text-blue-400',
        }
      }
      return {
        message: '✅ Good hydration habits! Keep it up.',
        color: 'text-green-400',
      }
    }
    
    if (currentTool.id === 'sleep-quality') {
      const hours = answers['sleep-hours']
      if (hours === 'Less than 6 hours') {
        return {
          message: '😴 Prioritize sleep! Aim for 7-9 hours for optimal health.',
          color: 'text-purple-400',
        }
      }
      return {
        message: '✅ Great sleep routine! Consistency is key.',
        color: 'text-green-400',
      }
    }
    
    return { message: 'Check complete!', color: 'text-gray-400' }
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
            <span className="gradient-text">Quick Self-Check Tools</span>
          </h2>
          <p className="text-lg text-gray-400">
            Assess your wellness status with quick self-checks
          </p>
        </div>

        <AnimatePresence mode="wait">
          {!selectedTool ? (
            <motion.div
              key="tools"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid md:grid-cols-3 gap-6"
            >
              {checkTools.map((tool, index) => (
                <motion.button
                  key={tool.id}
                  onClick={() => setSelectedTool(tool.id)}
                  className="glass-strong rounded-3xl p-8 glow-border card-hover text-left"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <div className="text-5xl mb-4">{tool.emoji}</div>
                  <h3 className="text-2xl font-bold text-white mb-2">{tool.title}</h3>
                  <p className="text-gray-400 text-sm">{tool.description}</p>
                </motion.button>
              ))}
            </motion.div>
          ) : showResult ? (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="glass-strong rounded-3xl p-8 glow-border max-w-2xl mx-auto text-center"
            >
              <div className="text-5xl mb-4">{currentTool?.emoji}</div>
              <h3 className="text-2xl font-bold text-white mb-4">Check Complete</h3>
              <p className={`text-lg mb-6 ${getResultMessage().color}`}>
                {getResultMessage().message}
              </p>
              <div className="flex gap-4 justify-center">
                <motion.button
                  onClick={resetCheck}
                  className="px-6 py-3 rounded-xl glass-accent glow-border-accent text-purple-300 font-semibold"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  New Check
                </motion.button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="questions"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="glass-strong rounded-3xl p-8 glow-border max-w-2xl mx-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="text-4xl mb-2">{currentTool?.emoji}</div>
                  <h3 className="text-2xl font-bold text-white">{currentTool?.title}</h3>
                </div>
                <motion.button
                  onClick={resetCheck}
                  className="text-gray-500 hover:text-white transition-colors"
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.9 }}
                >
                  ×
                </motion.button>
              </div>

              <div className="space-y-6">
                {currentTool?.questions.map((question, qIndex) => (
                  <div key={question.id}>
                    <p className="text-white font-semibold mb-3">
                      {qIndex + 1}. {question.question}
                    </p>
                    <div className="space-y-2">
                      {question.options.map((option) => (
                        <motion.button
                          key={option}
                          onClick={() => handleAnswer(question.id, option)}
                          className={`w-full p-3 rounded-xl text-left transition-all ${
                            answers[question.id] === option
                              ? 'glass-accent ring-2 ring-purple-500/50 text-white'
                              : 'glass border border-gray-700 text-gray-300 hover:border-purple-500/50'
                          }`}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          {option}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <motion.button
                onClick={completeCheck}
                disabled={!currentTool?.questions.every(q => answers[q.id])}
                className="w-full mt-6 py-4 rounded-xl glass-accent glow-border-accent text-purple-300 font-semibold disabled:opacity-50 disabled:cursor-not-allowed interactive-btn"
              >
                Complete Check
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          className="mt-12 glass rounded-3xl p-6 max-w-3xl mx-auto text-center"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.6 }}
        >
          <p className="text-sm text-gray-400">
            ⚠️ These self-checks are for general wellness awareness only. They do not replace professional medical advice. 
            Always consult a healthcare provider for serious health concerns.
          </p>
        </motion.div>
      </motion.div>
    </section>
  )
}

