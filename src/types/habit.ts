export interface Habit {
  id: string
  emoji: string
  name: string
  completed: boolean
  streak: number
  totalCompleted: number
}

export interface HabitHistory {
  id: string
  habitId: string
  date: string
  timestamp: number
  completed: boolean
}

export interface DailyStats {
  date: string
  habitsCompleted: number
  totalHabits: number
  pointsEarned: number
}

export interface Analytics {
  totalDays: number
  totalCompletions: number
  averageCompletion: number
  longestStreak: number
  currentStreak: number
  weeklyData: DailyStats[]
  monthlyData: { month: string; completions: number }[]
  habitBreakdown: { habitId: string; count: number; percentage: number }[]
}

