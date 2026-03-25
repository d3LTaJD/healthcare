import { useEffect, useState } from 'react'
import Hero from './components/Hero'
import DailyHabitZone from './components/DailyHabitZone'
import PreventiveHealthReminders from './components/PreventiveHealthReminders'
import SelfCheckTools from './components/SelfCheckTools'
import WarmupSection from './components/WarmupSection'
import MiniMindReset from './components/MiniMindReset'
import AIWellnessChat from './components/AIWellnessChat'
import RewardsBadges from './components/RewardsBadges'
import AnalyticsDashboard from './components/AnalyticsDashboard'
import Footer from './components/Footer'
import ScrollProgress from './components/ScrollProgress'

function App() {
  const [scrollProgress, setScrollProgress] = useState(0)

  useEffect(() => {
    const handleScroll = () => {
      const windowHeight = window.innerHeight
      const documentHeight = document.documentElement.scrollHeight
      const scrollTop = window.scrollY
      const progress = (scrollTop / (documentHeight - windowHeight)) * 100
      setScrollProgress(Math.min(100, Math.max(0, progress)))
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <main className="relative min-h-screen bg-black">
      <ScrollProgress progress={scrollProgress} />
      <Hero />
      <DailyHabitZone />
      <AnalyticsDashboard />
      <PreventiveHealthReminders />
      <SelfCheckTools />
      <WarmupSection />
      <MiniMindReset />
      <AIWellnessChat />
      <RewardsBadges />
      <Footer />
    </main>
  )
}

export default App

