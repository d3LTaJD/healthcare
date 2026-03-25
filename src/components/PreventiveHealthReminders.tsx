

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Reminder {
  id: string
  title: string
  description: string
  frequency: string
  frequencyMonths: number
  emoji: string
}

interface ReminderRecord {
  reminderId: string
  completedDate: number
  id: string
}

const reminders: Reminder[] = [
  {
    id: 'vaccination-flu',
    title: 'Flu Vaccination',
    description: 'Annual flu shot recommended for all students',
    frequency: 'Annual',
    frequencyMonths: 12,
    emoji: '💉',
  },
  {
    id: 'health-check',
    title: 'Annual Health Check',
    description: 'General wellness exam with campus health center',
    frequency: 'Annual',
    frequencyMonths: 12,
    emoji: '🏥',
  },
  {
    id: 'vision-check',
    title: 'Eye Exam',
    description: 'Screen time can strain eyes - get checked yearly',
    frequency: 'Annual',
    frequencyMonths: 12,
    emoji: '👁️',
  },
  {
    id: 'dental-check',
    title: 'Dental Cleaning',
    description: 'Prevent cavities and gum disease',
    frequency: 'Every 6 months',
    frequencyMonths: 6,
    emoji: '🦷',
  },
  {
    id: 'skin-check',
    title: 'Skin Check',
    description: 'Especially important if you spend time outdoors',
    frequency: 'Annual',
    frequencyMonths: 12,
    emoji: '🩺',
  },
]

export default function PreventiveHealthReminders() {
  const [completedReminders, setCompletedReminders] = useState<ReminderRecord[]>([])
  const [showHistory, setShowHistory] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('wellahead_completed_reminders')
    if (saved) {
      setCompletedReminders(JSON.parse(saved))
    }
  }, [])

  const getLastCompleted = (reminderId: string): ReminderRecord | null => {
    const records = completedReminders
      .filter(r => r.reminderId === reminderId)
      .sort((a, b) => b.completedDate - a.completedDate)
    return records.length > 0 ? records[0] : null
  }

  const getNextDueDate = (reminderId: string): Date | null => {
    const lastCompleted = getLastCompleted(reminderId)
    if (!lastCompleted) return null

    const reminder = reminders.find(r => r.id === reminderId)
    if (!reminder) return null

    const nextDue = new Date(lastCompleted.completedDate)
    nextDue.setMonth(nextDue.getMonth() + reminder.frequencyMonths)
    return nextDue
  }

  const isOverdue = (reminderId: string): boolean => {
    const nextDue = getNextDueDate(reminderId)
    if (!nextDue) return false
    return new Date() > nextDue
  }

  const isDueSoon = (reminderId: string): boolean => {
    const nextDue = getNextDueDate(reminderId)
    if (!nextDue) return true
    const daysUntilDue = Math.ceil((nextDue.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    return daysUntilDue <= 30 && daysUntilDue > 0
  }

  const markAsCompleted = (reminderId: string) => {
    const newRecord: ReminderRecord = {
      id: `${Date.now()}-${reminderId}`,
      reminderId,
      completedDate: Date.now(),
    }
    const updated = [...completedReminders, newRecord]
    setCompletedReminders(updated)
    localStorage.setItem('wellahead_completed_reminders', JSON.stringify(updated))
  }

  const getReminderStatus = (reminderId: string) => {
    const lastCompleted = getLastCompleted(reminderId)
    const nextDue = getNextDueDate(reminderId)

    if (!lastCompleted) {
      return { status: 'new', message: 'Never completed', color: 'text-purple-400' }
    }

    if (isOverdue(reminderId)) {
      return { status: 'overdue', message: `Overdue since ${nextDue?.toLocaleDateString()}`, color: 'text-red-400' }
    }

    if (isDueSoon(reminderId)) {
      return { status: 'due-soon', message: `Due by ${nextDue?.toLocaleDateString()}`, color: 'text-yellow-400' }
    }

    return { status: 'up-to-date', message: `Next due: ${nextDue?.toLocaleDateString()}`, color: 'text-green-400' }
  }

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  const getHistoryForReminder = (reminderId: string) => {
    return completedReminders
      .filter(r => r.reminderId === reminderId)
      .sort((a, b) => b.completedDate - a.completedDate)
  }

  const clearHistory = () => {
    if (window.confirm('Are you sure you want to clear all reminder history?')) {
      localStorage.removeItem('wellahead_completed_reminders')
      setCompletedReminders([])
    }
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
        <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-5xl md:text-7xl font-bold mb-3">
              <span className="gradient-text">Preventive Health Reminders</span>
            </h2>
            <p className="text-lg text-gray-400">
              Stay on top of screenings, vaccinations, and check-ups
            </p>
          </div>
          <motion.button
            onClick={() => setShowHistory(!showHistory)}
            className="px-6 py-3 rounded-xl glass-strong glow-border-accent text-white font-semibold interactive-btn"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {showHistory ? 'Hide' : 'Show'} History
          </motion.button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {reminders.map((reminder, index) => {
            const status = getReminderStatus(reminder.id)
            const lastCompleted = getLastCompleted(reminder.id)
            const history = getHistoryForReminder(reminder.id)

            return (
              <motion.div
                key={reminder.id}
                className={`glass-strong rounded-3xl p-6 glow-border card-hover ${
                  isOverdue(reminder.id) ? 'ring-2 ring-red-500/50' : ''
                } ${isDueSoon(reminder.id) && !isOverdue(reminder.id) ? 'ring-2 ring-yellow-500/50' : ''}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="text-4xl">{reminder.emoji}</div>
                  {lastCompleted && (
                    <motion.div
                      className="text-xs text-green-400 font-semibold bg-green-500/20 px-2 py-1 rounded-full"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                    >
                      ✓ Done
                    </motion.div>
                  )}
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{reminder.title}</h3>
                <p className="text-gray-300 text-sm mb-3 leading-relaxed">
                  {reminder.description}
                </p>
                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-xs text-purple-300 font-medium">
                    <span>📅</span>
                    <span>{reminder.frequency}</span>
                  </div>
                  <div className={`text-xs font-medium ${status.color}`}>
                    {status.message}
                  </div>
                  {lastCompleted && (
                    <div className="text-xs text-gray-500">
                      Last: {formatDate(lastCompleted.completedDate)}
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  <motion.button
                    onClick={() => markAsCompleted(reminder.id)}
                    className="flex-1 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold text-sm interactive-btn"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    ✓ Mark Completed
                  </motion.button>
                  {history.length > 0 && (
                    <motion.button
                      onClick={() => {
                        // Show history for this specific reminder
                        alert(`History for ${reminder.title}:\n${history.map(h => formatDate(h.completedDate)).join('\n')}`)
                      }}
                      className="px-4 py-2 rounded-xl glass border border-purple-500/30 text-purple-400 font-semibold text-sm interactive-btn"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      title="View history"
                    >
                      📊
                    </motion.button>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>

        <AnimatePresence>
          {showHistory && (
            <motion.div
              className="glass-strong rounded-3xl p-6 glow-border mb-8"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold text-white">Completion History</h3>
                {completedReminders.length > 0 && (
                  <motion.button
                    onClick={clearHistory}
                    className="px-4 py-2 rounded-full bg-red-600/20 border border-red-600/50 text-red-400 text-sm font-semibold interactive-btn"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Clear History
                  </motion.button>
                )}
              </div>
              {completedReminders.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No completion history yet. Mark reminders as completed to track your progress!</p>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                  {reminders.map(reminder => {
                    const history = getHistoryForReminder(reminder.id)
                    if (history.length === 0) return null
                    return (
                      <div key={reminder.id} className="glass rounded-xl p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-2xl">{reminder.emoji}</span>
                          <h4 className="text-lg font-semibold text-white">{reminder.title}</h4>
                        </div>
                        <div className="space-y-1">
                          {history.map(record => (
                            <div key={record.id} className="flex items-center justify-between text-sm text-gray-300">
                              <span>{formatDate(record.completedDate)}</span>
                              <span className="text-green-400">✓ Completed</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          className="mt-12 glass rounded-3xl p-6 max-w-3xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
        >
          <div className="flex items-start gap-4">
            <div className="text-3xl">💡</div>
            <div>
              <h3 className="text-lg font-bold text-white mb-2">Why Preventive Care Matters</h3>
              <p className="text-gray-300 text-sm leading-relaxed">
                Regular check-ups and screenings help catch issues early, when they're easier to treat. 
                Don't wait until problems become urgent - schedule your preventive appointments today. 
                Most campus health centers offer these services at low or no cost to students.
              </p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  )
}

