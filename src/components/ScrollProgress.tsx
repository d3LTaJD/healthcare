

import { motion } from 'framer-motion'

interface ScrollProgressProps {
  progress: number
}

export default function ScrollProgress({ progress }: ScrollProgressProps) {
  return (
    <motion.div 
      className="fixed top-0 left-0 w-full h-1.5 bg-black/50 z-50 cursor-pointer"
      whileHover={{ height: '4px' }}
    >
      <motion.div
        className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 relative overflow-hidden"
        initial={{ width: 0 }}
        animate={{ width: `${progress}%` }}
        transition={{ duration: 0.1 }}
      >
        <motion.div
          className="absolute inset-0 bg-white/30"
          animate={{
            x: ['-100%', '100%'],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      </motion.div>
    </motion.div>
  )
}

