import { useState } from 'react'
import { motion } from 'motion/react'
import { Disc3, SkipBack, SkipForward, Volume2 } from 'lucide-react'

type CassetteProps = {
  onOpenPlaylist: () => void
  isPlaying?: boolean
}

export default function Cassette({ onOpenPlaylist, isPlaying = false }: CassetteProps) {
  const [opening, setOpening] = useState(false)
  const openPlaylist = () => {
    if (opening) return
    setOpening(true)
    window.setTimeout(onOpenPlaylist, 280)
  }
  return (
    <motion.button
      className="cassette-button"
      type="button"
      onClick={openPlaylist}
      aria-label="Open our playlist"
      aria-busy={opening}
      animate={opening ? { scale: 0.96, rotate: 0, opacity: 0.72 } : { scale: 1, rotate: 0 }}
      whileHover={{ y: -5, rotate: -0.5 }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
    >
      <div className={`cassette ${isPlaying ? 'cassette-playing' : ''} ${opening ? 'cassette-opening' : ''}`} aria-hidden="true">
        <div className="cassette-topline">
          <span className="cassette-brand">FOR THE TWO OF US</span>
          <span className="cassette-side">SIDE A</span>
        </div>

        <div className="cassette-label">
          <span className="cassette-script">our little soundtrack</span>
          <span className="cassette-label-line" />
          <span className="cassette-subtitle">A COLLECTION OF US</span>
        </div>

        <div className="cassette-window">
          <div className="reel reel-left"><span /></div>
          <div className="tape-line" />
          <div className="reel reel-right"><span /></div>
        </div>

        <div className="cassette-bottom">
          <div className="cassette-screws"><i /><i /></div>
          <div className="cassette-controls">
            <SkipBack size={13} />
            <Disc3 size={17} />
            <SkipForward size={13} />
          </div>
          <Volume2 size={14} strokeWidth={1.5} />
        </div>
      </div>
      <span className="cassette-hint">tap to open our playlist <span aria-hidden="true">↗</span></span>
    </motion.button>
  )
}
