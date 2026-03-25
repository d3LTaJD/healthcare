

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Habit, HabitHistory } from '../types/habit'
import { storage } from '../lib/storage'
import Confetti from './Confetti'
import HabitHistoryModal from './HabitHistoryModal'
import HabitCalendar from './HabitCalendar'

const initialHabits: Habit[] = [
  { id: 'water', emoji: '💧', name: 'Water', completed: false, streak: 0, totalCompleted: 0 },
  { id: 'stretch', emoji: '🧘', name: 'Stretch', completed: false, streak: 0, totalCompleted: 0 },
  { id: 'sleep', emoji: '😴', name: 'Sleep', completed: false, streak: 0, totalCompleted: 0 },
  { id: 'screen-break', emoji: '👀', name: 'Screen Break', completed: false, streak: 0, totalCompleted: 0 },
  { id: 'mood', emoji: '🧠', name: 'Mood Check', completed: false, streak: 0, totalCompleted: 0 },
]

export default function DailyHabitZone() {
  const [habits, setHabits] = useState<Habit[]>(initialHabits)
  const [showConfetti, setShowConfetti] = useState(false)
  const [points, setPoints] = useState(0)
  const [selectedHabit, setSelectedHabit] = useState<string | null>(null)
  const [todayStats, setTodayStats] = useState({ completed: 0, total: 5 })
  const [showCalendar, setShowCalendar] = useState(false)

  useEffect(() => {
    const savedHabits = storage.getHabits()
    const savedPoints = storage.getPoints()
    const today = new Date().toDateString()
    const savedDate = localStorage.getItem('wellahead_last_date')

    if (savedHabits.length > 0) {
      if (savedDate !== today) {
        const resetHabits = savedHabits.map((h: Habit) => ({ ...h, completed: false }))
        setHabits(resetHabits)
        storage.saveHabits(resetHabits)
        localStorage.setItem('wellahead_last_date', today)
      } else {
        setHabits(savedHabits)
      }
    }
    
    setPoints(savedPoints)
    updateTodayStats(savedHabits)
  }, [])

  const updateTodayStats = (currentHabits: Habit[]) => {
    const completed = currentHabits.filter(h => h.completed).length
    setTodayStats({ completed, total: currentHabits.length })
  }

  const recalculateStreaks = () => {
    // Recalculate streaks based on history
    const allHistory = storage.getAllHistory().filter(h => h.completed)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const todayStr = today.toDateString()
    
    setHabits(prev => {
      const updated = prev.map(habit => {
        // Get all completion dates for this habit, sorted
        const habitCompletions = allHistory
          .filter(h => h.habitId === habit.id)
          .map(h => {
            const date = new Date(h.timestamp)
            date.setHours(0, 0, 0, 0)
            return date
          })
          .sort((a, b) => b.getTime() - a.getTime()) // Most recent first
        
        // Calculate current streak (consecutive days up to today)
        let streak = 0
        let expectedDate = new Date(today)
        
        for (const completionDate of habitCompletions) {
          const daysDiff = Math.floor((expectedDate.getTime() - completionDate.getTime()) / (1000 * 60 * 60 * 24))
          
          if (daysDiff === 0) {
            streak++
            expectedDate.setDate(expectedDate.getDate() - 1)
          } else if (daysDiff === 1) {
            // Missed a day but can continue from previous day
            expectedDate.setDate(expectedDate.getDate() - 1)
            if (expectedDate.getTime() === completionDate.getTime()) {
              streak++
              expectedDate.setDate(expectedDate.getDate() - 1)
            } else {
              break
            }
          } else {
            break
          }
        }
        
        // Get today's completion status
        const todayCompleted = habitCompletions.some(h => h.toDateString() === todayStr)
        
        return {
          ...habit,
          streak,
          totalCompleted: habitCompletions.length,
          completed: todayCompleted,
        }
      })
      
      storage.saveHabits(updated)
      updateTodayStats(updated)
      return updated
    })
  }

  const toggleHabitForDate = (id: string, date: Date, completed: boolean) => {
    const dateStr = date.toDateString()
    const isToday = dateStr === new Date().toDateString()
    
    // Handle history entry
    if (completed) {
      const historyEntry: HabitHistory = {
        id: `${date.getTime()}-${id}`,
        habitId: id,
        date: dateStr,
        timestamp: date.getTime(),
        completed: true,
      }
      storage.addHistoryEntry(historyEntry)
      
      if (isToday) {
        const newPoints = storage.addPoints(10)
        setPoints(newPoints)
      }
    } else {
      // Remove history entry for this date
      const allHistory = storage.getAllHistory()
      const filtered = allHistory.filter(
        h => !(h.habitId === id && h.date === dateStr && h.completed)
      )
      storage.clearAllHistory()
      filtered.forEach(h => storage.addHistoryEntry(h))
    }
    
    // Recalculate streaks and totals
    recalculateStreaks()
    
    // Update today's completion status if it's today
    if (isToday) {
      setHabits(prev => {
        const updated = prev.map(habit => {
          if (habit.id === id) {
            return {
              ...habit,
              completed: completed,
            }
          }
          return habit
        })
        storage.saveHabits(updated)
        updateTodayStats(updated)
        return updated
      })
    } else {
      // Refresh habits to update totals
      const savedHabits = storage.getHabits()
      setHabits(savedHabits)
    }
    
    // Check for streak milestones (only for today)
    if (isToday && completed) {
      const habit = habits.find(h => h.id === id)
      if (habit && (habit.streak + 1) % 7 === 0 && habit.streak > 0) {
        setShowConfetti(true)
        setTimeout(() => setShowConfetti(false), 3000)
      }
    }
  }

  const toggleHabit = (id: string) => {
    toggleHabitForDate(id, new Date(), !habits.find(h => h.id === id)?.completed)
  }

  const completionPercentage = Math.round((todayStats.completed / todayStats.total) * 100)

  return (
    <section id="daily-habit-zone" className="relative min-h-screen py-20 px-4 z-10">
      <AnimatePresence>
        {showConfetti && <Confetti />}
        {selectedHabit && (
          <HabitHistoryModal
            habitId={selectedHabit}
            habitName={habits.find(h => h.id === selectedHabit)?.name || ''}
            onClose={() => setSelectedHabit(null)}
          />
        )}
        {showCalendar && (
          <HabitCalendar
            habits={habits}
            onHabitToggle={toggleHabitForDate}
            onClose={() => setShowCalendar(false)}
          />
        )}
      </AnimatePresence>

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
              <span className="gradient-text">Daily Habit Zone</span>
            </h2>
            <p className="text-lg text-gray-400">
              Build your wellness routine with consistent daily habits
            </p>
          </div>
          <motion.button
            onClick={() => setShowCalendar(true)}
            className="px-6 py-3 rounded-xl glass-strong glow-border-accent text-white font-semibold interactive-btn flex items-center gap-2"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span>📅</span>
            <span>View Calendar</span>
          </motion.button>
        </div>

        <motion.div
          className="glass-strong rounded-3xl p-6 mb-8 glow-border"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-2xl font-semibold text-white mb-1">Today's Progress</h3>
              <p className="text-gray-400 text-sm">
                {todayStats.completed} of {todayStats.total} habits completed
              </p>
            </div>
            <div className="text-right">
              <motion.div 
                className="text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-400 bg-clip-text text-transparent"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                {completionPercentage}%
              </motion.div>
            </div>
          </div>
          <div className="w-full bg-black/50 rounded-full h-3 overflow-hidden cursor-pointer group" title="Click to see details">
            <motion.div
              className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 rounded-full relative overflow-hidden"
              initial={{ width: 0 }}
              animate={{ width: `${completionPercentage}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              whileHover={{ scaleY: 1.3 }}
            >
              <motion.div
                className="absolute inset-0 bg-white/20"
                animate={{
                  x: ['-100%', '100%'],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'linear',
                }}
              />
            </motion.div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5 mb-8">
          {habits.map((habit, index) => (
            <motion.div
              key={habit.id}
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="relative"
            >
              <motion.button
                onClick={() => toggleHabit(habit.id)}
                className={`w-full p-6 rounded-2xl glass glow-border-accent card-hover transition-all duration-300 text-left group ${habit.completed ? 'glass-accent ring-2 ring-purple-500/50' : ''}`}
                whileHover={{ scale: 1.05, rotate: [0, -2, 2, 0] }}
                whileTap={{ scale: 0.95 }}
                animate={habit.completed ? {
                  boxShadow: [
                    '0 0 20px rgba(99, 102, 241, 0.3)',
                    '0 0 30px rgba(139, 92, 246, 0.4)',
                    '0 0 20px rgba(99, 102, 241, 0.3)',
                  ],
                } : {}}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <div className="flex items-start justify-between mb-4">
                  <motion.div 
                    className="text-5xl"
                    animate={habit.completed ? {
                      scale: [1, 1.2, 1],
                      rotate: [0, 10, -10, 0],
                    } : {}}
                    transition={{ duration: 0.5 }}
                  >
                    {habit.emoji}
                  </motion.div>
                  {habit.completed && (
                    <motion.div
                      className="w-7 h-7 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white text-sm font-bold shadow-lg"
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ 
                        scale: [1, 1.1, 1],
                        rotate: [0, 360],
                      }}
                      transition={{ 
                        type: 'spring', 
                        stiffness: 500,
                        rotate: { duration: 0.6 }
                      }}
                    >
                      ✓
                    </motion.div>
                  )}
                </div>
                <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-purple-300 transition-colors">
                  {habit.name}
                </h3>
                <div className="space-y-1">
                  {habit.streak > 0 && (
                    <motion.div 
                      className="flex items-center gap-2 text-sm text-purple-300 font-medium"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <span className="text-base">🔥</span>
                      <span>{habit.streak} day streak</span>
                    </motion.div>
                  )}
                  <div className="text-xs text-gray-500">
                    Total: {habit.totalCompleted} times
                  </div>
                </div>
              </motion.button>
              <motion.button
                onClick={(e) => {
                  e.stopPropagation()
                  setSelectedHabit(habit.id)
                }}
                className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/50 hover:bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-xs text-purple-300 transition-all interactive-btn"
                title="View history"
                whileHover={{ scale: 1.2, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
              >
                📊
              </motion.button>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <motion.div
            className="glass-accent rounded-2xl p-6 glow-border-accent card-hover cursor-pointer"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            whileHover={{ scale: 1.05, rotate: [0, -1, 1, 0] }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="flex items-center gap-3 mb-2">
              <motion.div 
                className="text-3xl"
                animate={{ rotate: [0, 15, -15, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                ⚡
              </motion.div>
              <div>
                <motion.div 
                  className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  {points}
                </motion.div>
                <div className="text-sm text-gray-400">Total Points</div>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="glass-accent rounded-2xl p-6 glow-border-accent card-hover cursor-pointer"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            whileHover={{ scale: 1.05, rotate: [0, -1, 1, 0] }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="flex items-center gap-3 mb-2">
              <motion.div 
                className="text-3xl"
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                📅
              </motion.div>
              <div>
                <div className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                  {habits.reduce((acc, h) => acc + h.totalCompleted, 0)}
                </div>
                <div className="text-sm text-gray-400">Total Completions</div>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="glass-accent rounded-2xl p-6 glow-border-accent card-hover cursor-pointer"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 }}
            whileHover={{ scale: 1.05, rotate: [0, -1, 1, 0] }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="flex items-center gap-3 mb-2">
              <motion.div 
                className="text-3xl"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                🔥
              </motion.div>
              <div>
                <div className="text-2xl font-bold bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
                  {Math.max(...habits.map(h => h.streak), 0)}
                </div>
                <div className="text-sm text-gray-400">Best Streak</div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  )
}

