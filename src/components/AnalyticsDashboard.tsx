

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Analytics } from '../types/habit'
import { storage } from '../lib/storage'
import { Habit } from '../types/habit'

const habitNames: Record<string, string> = {
  water: 'Water 💧',
  stretch: 'Stretch 🧘',
  sleep: 'Sleep 😴',
  'screen-break': 'Screen Break 👀',
  mood: 'Mood Check 🧠',
}

export default function AnalyticsDashboard() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null)
  const [habits, setHabits] = useState<Habit[]>([])

  useEffect(() => {
    const loadData = () => {
      const analyticsData = storage.getAnalytics()
      const habitsData = storage.getHabits()
      setAnalytics(analyticsData)
      setHabits(habitsData)
    }
    
    loadData()
    const interval = setInterval(loadData, 5000) // Refresh every 5 seconds
    return () => clearInterval(interval)
  }, [])

  if (!analytics) return null

  const maxWeekly = Math.max(...analytics.weeklyData.map(d => d.habitsCompleted), 1)
  const maxMonthly = Math.max(...analytics.monthlyData.map(d => d.completions), 1)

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
            <span className="gradient-text">Analytics Dashboard</span>
          </h2>
          <p className="text-lg text-gray-400">
            Insights into your wellness journey
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <motion.div
            className="glass-strong rounded-2xl p-6 glow-border card-hover"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <div className="text-sm text-gray-400 mb-2">Total Days Active</div>
            <div className="text-4xl font-bold text-neon-green">{analytics.totalDays}</div>
          </motion.div>

          <motion.div
            className="glass-strong rounded-2xl p-6 glow-border card-hover"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <div className="text-sm text-gray-400 mb-2">Total Completions</div>
            <div className="text-4xl font-bold text-neon-green">{analytics.totalCompletions}</div>
          </motion.div>

          <motion.div
            className="glass-strong rounded-2xl p-6 glow-border card-hover"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            <div className="text-sm text-gray-400 mb-2">Avg. Per Day</div>
            <div className="text-4xl font-bold text-neon-green">
              {analytics.averageCompletion.toFixed(1)}
            </div>
          </motion.div>

          <motion.div
            className="glass-strong rounded-2xl p-6 glow-border card-hover"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
          >
            <div className="text-sm text-gray-400 mb-2">Current Streak</div>
            <div className="text-4xl font-bold text-neon-green">{analytics.currentStreak}</div>
            <div className="text-xs text-gray-500 mt-1">
              Best: {analytics.longestStreak} days
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Weekly Chart */}
          <motion.div
            className="glass-strong rounded-3xl p-6 glow-border"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 }}
          >
            <h3 className="text-xl font-semibold text-white mb-4">7-Day Activity</h3>
            <div className="flex items-end justify-between gap-2 h-48">
              {analytics.weeklyData.map((day, index) => {
                const height = (day.habitsCompleted / maxWeekly) * 100
                const date = new Date(day.date)
                const dayName = date.toLocaleDateString('en-US', { weekday: 'short' })
                
                return (
                  <div key={index} className="flex-1 flex flex-col items-center gap-2">
                    <div className="w-full flex flex-col items-center justify-end h-full">
                      <motion.div
                        className="w-full rounded-t-lg bg-gradient-to-t from-neon-green to-green-400 min-h-[20px]"
                        initial={{ height: 0 }}
                        whileInView={{ height: `${height}%` }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.6 + index * 0.1, duration: 0.5 }}
                      />
                    </div>
                    <div className="text-xs text-gray-400 text-center mt-2">
                      <div>{dayName}</div>
                      <div className="text-neon-green font-semibold">{day.habitsCompleted}</div>
                    </div>
                  </div>
                )
              })}
            </div>
          </motion.div>

          {/* Monthly Chart */}
          <motion.div
            className="glass-strong rounded-3xl p-6 glow-border"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.6 }}
          >
            <h3 className="text-xl font-semibold text-white mb-4">6-Month Trend</h3>
            <div className="flex items-end justify-between gap-3 h-48">
              {analytics.monthlyData.map((month, index) => {
                const height = (month.completions / maxMonthly) * 100
                
                return (
                  <div key={index} className="flex-1 flex flex-col items-center gap-2">
                    <div className="w-full flex flex-col items-center justify-end h-full">
                      <motion.div
                        className="w-full rounded-t-lg bg-gradient-to-t from-neon-green/80 to-neon-green/40 min-h-[20px]"
                        initial={{ height: 0 }}
                        whileInView={{ height: `${height}%` }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.7 + index * 0.1, duration: 0.5 }}
                      />
                    </div>
                    <div className="text-xs text-gray-400 text-center mt-2">
                      <div className="text-[10px]">{month.month.split(' ')[0]}</div>
                      <div className="text-neon-green font-semibold">{month.completions}</div>
                    </div>
                  </div>
                )
              })}
            </div>
          </motion.div>
        </div>

        {/* Habit Breakdown */}
        <motion.div
          className="glass-strong rounded-3xl p-6 glow-border"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.7 }}
        >
          <h3 className="text-xl font-semibold text-white mb-4">Habit Distribution</h3>
          <div className="space-y-3">
            {analytics.habitBreakdown
              .sort((a, b) => b.count - a.count)
              .map((breakdown, index) => {
                const habit = habits.find(h => h.id === breakdown.habitId)
                const habitEmoji = habit?.emoji || '•'
                const habitName = habitNames[breakdown.habitId] || breakdown.habitId
                
                return (
                  <div key={breakdown.habitId} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{habitEmoji}</span>
                        <span className="text-white">{habitName}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-gray-400">{breakdown.count} times</span>
                        <span className="text-neon-green font-semibold">
                          {breakdown.percentage.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                    <div className="w-full bg-black/50 rounded-full h-2 overflow-hidden">
                      <motion.div
                        className="h-full bg-gradient-to-r from-neon-green to-green-400 rounded-full"
                        initial={{ width: 0 }}
                        whileInView={{ width: `${breakdown.percentage}%` }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.8 + index * 0.1, duration: 0.8 }}
                      />
                    </div>
                  </div>
                )
              })}
          </div>
        </motion.div>
      </motion.div>
    </section>
  )
}

