

import { motion } from 'framer-motion'

export default function Footer() {
  return (
    <footer className="relative py-12 px-4 border-t border-neon-green/20 z-10">
      <motion.div
        className="max-w-6xl mx-auto text-center"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        <p className="text-gray-400 mb-4">
          ⚠️ <span className="text-neon-green font-semibold">Not medical advice.</span> Student wellness prototype.
        </p>
        <p className="text-sm text-gray-600">
          WellAhead AI — Stay healthy before problems start
        </p>
      </motion.div>
    </footer>
  )
}

