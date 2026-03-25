

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface Badge {
  id: string
  name: string
  emoji: string
  description: string
  unlocked: boolean
  requirement: number
}

const badges: Badge[] = [
  { id: 'starter', name: 'Starter', emoji: '🌱', description: 'Complete your first habit', requirement: 1, unlocked: false },
  { id: 'week-warrior', name: 'Week Warrior', emoji: '🔥', description: '7 day streak', requirement: 7, unlocked: false },
  { id: 'month-master', name: 'Month Master', emoji: '⭐', description: '30 day streak', requirement: 30, unlocked: false },
  { id: 'hydration-hero', name: 'Hydration Hero', emoji: '💧', description: '100 water habits', requirement: 100, unlocked: false },
  { id: 'mindful-master', name: 'Mindful Master', emoji: '🧘', description: '50 stretch sessions', requirement: 50, unlocked: false },
  { id: 'zen-legend', name: 'Zen Legend', emoji: '✨', description: '1000 total points', requirement: 1000, unlocked: false },
]

export default function RewardsBadges() {
  const [points, setPoints] = useState(0)
  const [unlockedBadges, setUnlockedBadges] = useState<string[]>([])
  const [longestStreak, setLongestStreak] = useState(0)

  useEffect(() => {
    const savedPoints = localStorage.getItem('wellahead_points')
    const savedBadges = localStorage.getItem('wellahead_badges')
    const savedHabits = localStorage.getItem('wellahead_habits')
    
    if (savedPoints) {
      setPoints(parseInt(savedPoints))
    }
    
    if (savedBadges) {
      setUnlockedBadges(JSON.parse(savedBadges))
    }

    if (savedHabits) {
      const habits = JSON.parse(savedHabits)
      // Calculate longest streak from habits
      setLongestStreak(Math.max(...habits.map((h: any) => h.streak), 0))
    }

    // Check and unlock badges
    checkBadges(parseInt(savedPoints || '0'), JSON.parse(savedHabits || '[]'))
  }, [])

  const checkBadges = (currentPoints: number, habits: any[]) => {
    const unlocked: string[] = []
    
    const totalCompleted = habits.reduce((acc: number, h: any) => acc + h.streak, 0)
    const maxStreak = Math.max(...habits.map((h: any) => h.streak), 0)

    badges.forEach(badge => {
      if (badge.id === 'starter' && totalCompleted >= 1) unlocked.push(badge.id)
      if (badge.id === 'week-warrior' && maxStreak >= 7) unlocked.push(badge.id)
      if (badge.id === 'month-master' && maxStreak >= 30) unlocked.push(badge.id)
      if (badge.id === 'hydration-hero' && habits.find((h: any) => h.id === 'water')?.streak >= 100) unlocked.push(badge.id)
      if (badge.id === 'mindful-master' && habits.find((h: any) => h.id === 'stretch')?.streak >= 50) unlocked.push(badge.id)
      if (badge.id === 'zen-legend' && currentPoints >= 1000) unlocked.push(badge.id)
    })

    setUnlockedBadges(unlocked)
    localStorage.setItem('wellahead_badges', JSON.stringify(unlocked))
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
            <span className="gradient-text">Rewards & Badges</span>
          </h2>
          <p className="text-lg text-gray-400">
            Earn points, build streaks, unlock achievements
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <motion.div
            className="glass-strong rounded-3xl p-6 glow-border text-center card-hover"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <div className="text-4xl mb-3">⚡</div>
            <div className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">{points}</div>
            <div className="text-sm text-gray-400 font-medium">Total Points</div>
          </motion.div>

          <motion.div
            className="glass-strong rounded-3xl p-6 glow-border text-center card-hover"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <div className="text-4xl mb-3">🔥</div>
            <div className="text-4xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent mb-2">{longestStreak}</div>
            <div className="text-sm text-gray-400 font-medium">Best Streak</div>
          </motion.div>

          <motion.div
            className="glass-strong rounded-3xl p-6 glow-border text-center card-hover"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <div className="text-4xl mb-3">⭐</div>
            <div className="text-4xl font-bold bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent mb-2">{unlockedBadges.length}</div>
            <div className="text-sm text-gray-400 font-medium">Badges Unlocked</div>
          </motion.div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
          {badges.map((badge, index) => {
            const isUnlocked = unlockedBadges.includes(badge.id)
            return (
              <motion.div
                key={badge.id}
                className={`
                  glass-strong rounded-3xl p-6 glow-border text-center card-hover
                  ${isUnlocked ? 'bg-purple-500/10 ring-2 ring-purple-500/30' : 'opacity-60'}
                `}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <motion.div
                  className="text-6xl mb-4"
                  animate={isUnlocked ? {
                    rotate: [0, 10, -10, 0],
                    scale: [1, 1.1, 1],
                  } : {}}
                  transition={{ duration: 0.5 }}
                >
                  {badge.emoji}
                </motion.div>
                <div className={`text-lg font-bold mb-2 ${isUnlocked ? 'text-white' : 'text-gray-500'}`}>
                  {badge.name}
                </div>
                <div className="text-xs text-gray-400 mb-3 leading-relaxed">
                  {badge.description}
                </div>
                {!isUnlocked && (
                  <div className="text-xs text-gray-600 bg-black/30 rounded-lg px-3 py-1 inline-block">
                    {badge.requirement} required
                  </div>
                )}
                {isUnlocked && (
                  <motion.div
                    className="text-purple-400 text-sm font-semibold mt-2 flex items-center justify-center gap-1"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <span>✓</span>
                    <span>Unlocked</span>
                  </motion.div>
                )}
              </motion.div>
            )
          })}
        </div>
      </motion.div>
    </section>
  )
}

