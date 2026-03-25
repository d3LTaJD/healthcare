

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Habit, HabitHistory } from '../types/habit'
import { storage } from '../lib/storage'

interface HabitCalendarProps {
  habits: Habit[]
  onHabitToggle: (habitId: string, date: Date, completed: boolean) => void
  onClose: () => void
}

export default function HabitCalendar({ habits, onHabitToggle, onClose }: HabitCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [history, setHistory] = useState<HabitHistory[]>([])
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    setHistory(storage.getAllHistory())
  }, [refreshKey])

  const handleHabitToggle = (habitId: string, date: Date, completed: boolean) => {
    onHabitToggle(habitId, date, completed)
    // Refresh history after toggle
    setTimeout(() => {
      setHistory(storage.getAllHistory())
      setRefreshKey(prev => prev + 1)
    }, 100)
  }

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days: (Date | null)[] = []
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
    }
    
    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day))
    }
    
    return days
  }

  const getCompletionsForDate = (date: Date | null): string[] => {
    if (!date) return []
    const dateStr = date.toDateString()
    return history
      .filter(h => h.date === dateStr && h.completed)
      .map(h => h.habitId)
  }

  const isToday = (date: Date | null) => {
    if (!date) return false
    const today = new Date()
    return date.toDateString() === today.toDateString()
  }

  const isSelected = (date: Date | null) => {
    if (!date || !selectedDate) return false
    return date.toDateString() === selectedDate.toDateString()
  }

  const getCompletionsCount = (date: Date | null) => {
    return getCompletionsForDate(date).length
  }

  const formatMonthYear = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  }

  const previousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))
    setSelectedDate(null)
  }

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))
    setSelectedDate(null)
  }

  const goToToday = () => {
    setCurrentMonth(new Date())
    setSelectedDate(new Date())
  }

  const days = getDaysInMonth(currentMonth)
  const selectedDateCompletions = selectedDate ? getCompletionsForDate(selectedDate) : []
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  // Update selected date completions when history changes
  useEffect(() => {
    if (selectedDate) {
      // Force re-render by triggering state update
      const current = selectedDate
      setSelectedDate(null)
      setTimeout(() => setSelectedDate(current), 0)
    }
  }, [history])

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="glass-strong rounded-3xl p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto glow-border"
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-3xl font-bold text-white mb-1">Habit Calendar</h3>
              <p className="text-gray-400 text-sm">Select any date to add or view habit completions</p>
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-black/50 hover:bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400 transition-all interactive-btn"
            >
              ×
            </button>
          </div>

          {/* Month Navigation */}
          <div className="flex items-center justify-between mb-6">
            <motion.button
              onClick={previousMonth}
              className="px-4 py-2 rounded-xl glass border border-purple-500/30 text-purple-400 font-semibold interactive-btn"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              ← Prev
            </motion.button>
            <div className="flex items-center gap-4">
              <h4 className="text-xl font-bold text-white">
                {formatMonthYear(currentMonth)}
              </h4>
              <motion.button
                onClick={goToToday}
                className="px-4 py-2 rounded-xl bg-purple-600/20 border border-purple-500/50 text-purple-400 font-semibold text-sm interactive-btn"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Today
              </motion.button>
            </div>
            <motion.button
              onClick={nextMonth}
              className="px-4 py-2 rounded-xl glass border border-purple-500/30 text-purple-400 font-semibold interactive-btn"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Next →
            </motion.button>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2 mb-6">
            {/* Week day headers */}
            {weekDays.map(day => (
              <div
                key={day}
                className="text-center text-xs font-semibold text-gray-500 py-2"
              >
                {day}
              </div>
            ))}

            {/* Calendar days */}
            {days.map((date, index) => {
              const completions = getCompletionsCount(date)
              const isDateToday = isToday(date)
              const isDateSelected = isSelected(date)

              return (
                <motion.button
                  key={index}
                  onClick={() => date && setSelectedDate(date)}
                  className={`
                    aspect-square p-2 rounded-xl text-sm font-medium transition-all relative
                    ${!date ? 'cursor-default' : 'cursor-pointer interactive-btn'}
                    ${isDateToday ? 'ring-2 ring-purple-500' : ''}
                    ${isDateSelected ? 'bg-purple-600/30 ring-2 ring-purple-400' : 'glass hover:glass-strong'}
                    ${completions > 0 ? 'border-2 border-green-500/50' : ''}
                  `}
                  whileHover={date ? { scale: 1.05 } : {}}
                  whileTap={date ? { scale: 0.95 } : {}}
                  disabled={!date}
                >
                  {date && (
                    <>
                      <div className={`${isDateToday ? 'text-purple-400 font-bold' : date ? 'text-white' : 'text-gray-600'}`}>
                        {date.getDate()}
                      </div>
                      {completions > 0 && (
                        <motion.div
                          className="absolute bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 rounded-full bg-green-400"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                        />
                      )}
                      {completions > 1 && (
                        <div className="absolute top-1 right-1 text-xs text-green-400 font-bold">
                          {completions}
                        </div>
                      )}
                    </>
                  )}
                </motion.button>
              )
            })}
          </div>

          {/* Selected Date Habits */}
          {selectedDate && (
            <motion.div
              className="glass rounded-2xl p-6"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h4 className="text-xl font-bold text-white mb-1">
                    {selectedDate.toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </h4>
                  <p className="text-gray-400 text-sm">
                    {isToday(selectedDate) ? 'Today' : selectedDate < new Date() ? 'Past date' : 'Future date'}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                {habits.map(habit => {
                  const isCompleted = selectedDateCompletions.includes(habit.id)
                  
                  return (
                    <motion.button
                      key={habit.id}
                      onClick={() => handleHabitToggle(habit.id, selectedDate, !isCompleted)}
                      className={`
                        w-full p-4 rounded-xl flex items-center justify-between transition-all
                        ${isCompleted 
                          ? 'bg-green-500/20 border-2 border-green-500/50' 
                          : 'glass border border-gray-700/50 hover:border-purple-500/50'
                        }
                      `}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="flex items-center gap-3">
                        <div className="text-2xl">{habit.emoji}</div>
                        <div className="text-left">
                          <div className="text-white font-semibold">{habit.name}</div>
                          <div className="text-xs text-gray-400">
                            {isCompleted ? 'Completed' : 'Not completed'}
                          </div>
                        </div>
                      </div>
                      {isCompleted && (
                        <motion.div
                          className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white"
                          initial={{ scale: 0, rotate: -180 }}
                          animate={{ scale: 1, rotate: 0 }}
                        >
                          ✓
                        </motion.div>
                      )}
                    </motion.button>
                  )
                })}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-700/50">
                <div className="text-xs text-gray-500 text-center">
                  {selectedDateCompletions.length} of {habits.length} habits completed on this date
                </div>
              </div>
            </motion.div>
          )}

          {!selectedDate && (
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-2">📅</div>
              <div>Select a date to view or edit habits</div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

