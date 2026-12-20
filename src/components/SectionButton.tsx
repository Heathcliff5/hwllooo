import { motion } from 'motion/react'
import type { LucideIcon } from 'lucide-react'
import { ArrowUpRight } from 'lucide-react'

type SectionButtonProps = {
  icon: LucideIcon
  title: string
  subtitle: string
  onClick: () => void
  delay?: number
}

export default function SectionButton({
  icon: Icon,
  title,
  subtitle,
  onClick,
  delay = 0,
}: SectionButtonProps) {
  return (
    <motion.button
      className="section-button"
      type="button"
      onClick={onClick}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.985 }}
    >
      <span className="section-icon"><Icon size={19} strokeWidth={1.55} /></span>
      <span className="section-copy">
        <span className="section-title">{title}</span>
        <span className="section-subtitle">{subtitle}</span>
      </span>
      <ArrowUpRight className="section-arrow" size={17} strokeWidth={1.5} />
    </motion.button>
  )
}
