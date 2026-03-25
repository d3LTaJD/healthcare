

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { HabitHistory } from '../types/habit'
import { storage } from '../lib/storage'

interface HabitHistoryModalProps {
  habitId: string
  habitName: string
  onClose: () => void
}

export default function HabitHistoryModal({ habitId, habitName, onClose }: HabitHistoryModalProps) {
  const [history, setHistory] = useState<HabitHistory[]>([])
  const [filter, setFilter] = useState<'all' | 'week' | 'month' | 'year'>('month')

  useEffect(() => {
    const allHistory = storage.getHistoryByHabit(habitId).filter(h => h.completed)
    
    const now = new Date()
    let filtered: HabitHistory[] = []

    switch (filter) {
      case 'week':
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        filtered = allHistory.filter(h => h.timestamp >= weekAgo.getTime())
        break
      case 'month':
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
        filtered = allHistory.filter(h => h.timestamp >= monthAgo.getTime())
        break
      case 'year':
        const yearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000)
        filtered = allHistory.filter(h => h.timestamp >= yearAgo.getTime())
        break
      default:
        filtered = allHistory
    }

    setHistory(filtered.sort((a, b) => b.timestamp - a.timestamp))
  }, [habitId, filter])

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp)
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
    })
  }

  const stats = {
    total: history.length,
    thisWeek: history.filter(h => {
      const weekAgo = new Date().getTime() - 7 * 24 * 60 * 60 * 1000
      return h.timestamp >= weekAgo
    }).length,
    thisMonth: history.filter(h => {
      const monthAgo = new Date().getTime() - 30 * 24 * 60 * 60 * 1000
      return h.timestamp >= monthAgo
    }).length,
  }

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
          className="glass-strong rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto glow-border"
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-3xl font-bold text-white mb-1">{habitName} History</h3>
              <p className="text-gray-400 text-sm">Track your progress over time</p>
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-black/50 hover:bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400 transition-all"
            >
              ×
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="glass rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-neon-green">{stats.total}</div>
              <div className="text-xs text-gray-400 mt-1">Total</div>
            </div>
            <div className="glass rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-neon-green">{stats.thisWeek}</div>
              <div className="text-xs text-gray-400 mt-1">This Week</div>
            </div>
            <div className="glass rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-neon-green">{stats.thisMonth}</div>
              <div className="text-xs text-gray-400 mt-1">This Month</div>
            </div>
          </div>

          {/* Filters */}
          <div className="flex gap-2 mb-6">
            {(['all', 'week', 'month', 'year'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  filter === f
                    ? 'bg-neon-green/20 text-neon-green border border-neon-green/50'
                    : 'bg-black/30 text-gray-400 border border-gray-700 hover:border-neon-green/30'
                }`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          {/* History List */}
          <div className="space-y-2">
            {history.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <div className="text-4xl mb-2">📭</div>
                <div>No history found for this period</div>
              </div>
            ) : (
              history.map((entry) => (
                <motion.div
                  key={entry.id}
                  className="glass rounded-xl p-4 flex items-center justify-between"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-neon-green/20 flex items-center justify-center text-neon-green">
                      ✓
                    </div>
                    <div>
                      <div className="text-white font-medium">{formatDate(entry.timestamp)}</div>
                      <div className="text-xs text-gray-500">
                        {new Date(entry.timestamp).toLocaleTimeString('en-US', {
                          hour: 'numeric',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

