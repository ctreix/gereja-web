import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronRight } from 'lucide-react'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

export default function BackToTop() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const fn = () => setShow(window.scrollY > 500)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          initial={{ opacity: 0, y: 12, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.8 }}
          transition={{ duration: 0.4, ease }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-8 right-8 z-50 w-12 h-12 rounded-full bg-ink-950 text-white
                     flex items-center justify-center cursor-pointer
                     hover:bg-gold-600 transition-colors duration-300
                     shadow-[0_4px_20px_rgba(18,18,17,0.25)]"
          aria-label="Kembali ke atas"
        >
          <ChevronRight className="-rotate-90" size={18} />
        </motion.button>
      )}
    </AnimatePresence>
  )
}
