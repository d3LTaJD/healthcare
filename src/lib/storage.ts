import { Habit, HabitHistory, DailyStats, Analytics } from '../types/habit'

const STORAGE_KEYS = {
  HABITS: 'wellahead_habits',
  HISTORY: 'wellahead_history',
  POINTS: 'wellahead_points',
  BADGES: 'wellahead_badges',
  LAST_DATE: 'wellahead_last_date',
  SETTINGS: 'wellahead_settings',
}

export const storage = {
  // Habits
  getHabits(): Habit[] {
    const saved = localStorage.getItem(STORAGE_KEYS.HABITS)
    if (!saved) return []
    return JSON.parse(saved)
  },

  saveHabits(habits: Habit[]) {
    localStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(habits))
  },

  // History
  getHistory(): HabitHistory[] {
    const saved = localStorage.getItem(STORAGE_KEYS.HISTORY)
    if (!saved) return []
    return JSON.parse(saved)
  },

  addHistoryEntry(entry: HabitHistory) {
    const history = this.getHistory()
    history.push(entry)
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history))
  },

  getAllHistory(): HabitHistory[] {
    return this.getHistory()
  },

  clearAllHistory() {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify([]))
  },

  getHistoryByHabit(habitId: string): HabitHistory[] {
    return this.getHistory().filter(h => h.habitId === habitId)
  },

  getHistoryByDateRange(startDate: Date, endDate: Date): HabitHistory[] {
    const history = this.getHistory()
    const start = startDate.getTime()
    const end = endDate.getTime()
    return history.filter(h => h.timestamp >= start && h.timestamp <= end)
  },

  // Points
  getPoints(): number {
    const saved = localStorage.getItem(STORAGE_KEYS.POINTS)
    return saved ? parseInt(saved) : 0
  },

  addPoints(points: number): number {
    const current = this.getPoints()
    const newTotal = current + points
    localStorage.setItem(STORAGE_KEYS.POINTS, newTotal.toString())
    return newTotal
  },

  // Daily Stats
  getDailyStats(date: Date = new Date()): DailyStats {
    const dateStr = date.toDateString()
    const history = this.getHistory()
    const dayHistory = history.filter(h => {
      const entryDate = new Date(h.timestamp).toDateString()
      return entryDate === dateStr && h.completed
    })

    return {
      date: dateStr,
      habitsCompleted: dayHistory.length,
      totalHabits: 5, // Total number of habits
      pointsEarned: dayHistory.length * 10,
    }
  },

  // Analytics
  getAnalytics(): Analytics {
    const history = this.getHistory().filter(h => h.completed)
    
    if (history.length === 0) {
      return {
        totalDays: 0,
        totalCompletions: 0,
        averageCompletion: 0,
        longestStreak: 0,
        currentStreak: 0,
        weeklyData: [],
        monthlyData: [],
        habitBreakdown: [],
      }
    }

    // Calculate streaks
    const sortedHistory = history.sort((a, b) => a.timestamp - b.timestamp)
    let longestStreak = 0
    let currentStreak = 0
    
    const dates = new Set<string>()
    sortedHistory.forEach(entry => {
      const dateStr = new Date(entry.timestamp).toDateString()
      dates.add(dateStr)
    })
    
    const sortedDates = Array.from(dates).sort()
    sortedDates.forEach((dateStr, idx) => {
      if (idx === 0 || this.isConsecutiveDay(sortedDates[idx - 1], dateStr)) {
        currentStreak++
        longestStreak = Math.max(longestStreak, currentStreak)
      } else {
        currentStreak = 1
      }
    })

    // Weekly data (last 7 days)
    const weeklyData: DailyStats[] = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      weeklyData.push(this.getDailyStats(date))
    }

    // Monthly data (last 6 months)
    const monthlyData: { month: string; completions: number }[] = []
    for (let i = 5; i >= 0; i--) {
      const date = new Date()
      date.setMonth(date.getMonth() - i)
      const monthStr = date.toLocaleString('default', { month: 'short', year: 'numeric' })
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1).getTime()
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0).getTime()
      const monthHistory = history.filter(h => h.timestamp >= monthStart && h.timestamp <= monthEnd)
      monthlyData.push({ month: monthStr, completions: monthHistory.length })
    }

    // Habit breakdown
    const habitCounts = new Map<string, number>()
    history.forEach(entry => {
      habitCounts.set(entry.habitId, (habitCounts.get(entry.habitId) || 0) + 1)
    })
    
    const total = history.length
    const habitBreakdown = Array.from(habitCounts.entries()).map(([habitId, count]) => ({
      habitId,
      count,
      percentage: total > 0 ? (count / total) * 100 : 0,
    }))

    const uniqueDays = new Set(history.map(h => new Date(h.timestamp).toDateString())).size

    return {
      totalDays: uniqueDays,
      totalCompletions: history.length,
      averageCompletion: uniqueDays > 0 ? history.length / uniqueDays : 0,
      longestStreak,
      currentStreak,
      weeklyData,
      monthlyData,
      habitBreakdown,
    }
  },

  isConsecutiveDay(date1: string, date2: string): boolean {
    const d1 = new Date(date1)
    const d2 = new Date(date2)
    const diffTime = Math.abs(d2.getTime() - d1.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays === 1
  },

  // Settings
  getSettings() {
    const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS)
    return saved ? JSON.parse(saved) : { notifications: true, theme: 'dark' }
  },

  saveSettings(settings: any) {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings))
  },
}

