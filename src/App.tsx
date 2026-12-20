import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Heart, Images, Mail, Gift, Volume2, VolumeX } from 'lucide-react'
import Cassette from './components/Cassette'
import SectionButton from './components/SectionButton'
import { EndingPage, LetterPage, MemoriesPage, OpenWhenPage, PasswordPage, PlaylistPage, type PageName } from './components/ExperiencePages'
import { relationshipStartDate, homeMusicPath } from './config/site'
import { useTogetherCount } from './hooks/useTogetherCount'

type Destination = PageName | 'ending' | null

export default function App() {
  const [destination, setDestination] = useState<Destination>(null)
  const [unlocked, setUnlocked] = useState(false)
  const [musicOn, setMusicOn] = useState(false)
  const audioRef = useRef<HTMLAudioElement>(null)
  const shouldResumeMusic = useRef(false)
  const days = useTogetherCount(relationshipStartDate)
  const syncMusic = useCallback((event?: Event) => {
    const audio = audioRef.current
    if (!audio) return
    const buffering = event?.type === 'waiting' || event?.type === 'stalled'
    setMusicOn(!buffering && !audio.paused && !audio.ended && audio.readyState >= 2)
  }, [])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !unlocked) return
    let cancelled = false
    const start = async () => { try { await audio.play(); if (!cancelled) syncMusic(); return true } catch { if (!cancelled) setMusicOn(false); return false } }
    void start().then((started) => { if (started || cancelled) return; const retry = () => { void start(); window.removeEventListener('pointerdown', retry); window.removeEventListener('keydown', retry) }; window.addEventListener('pointerdown', retry, { once: true }); window.addEventListener('keydown', retry, { once: true }) })
    return () => { cancelled = true }
  }, [syncMusic, unlocked])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !unlocked) return
    const events = ['play', 'playing', 'pause', 'waiting', 'stalled', 'ended', 'error', 'emptied']
    const handleAudioEvent = (event: Event) => syncMusic(event)
    events.forEach((eventName) => audio.addEventListener(eventName, handleAudioEvent))
    syncMusic()
    return () => events.forEach((eventName) => audio.removeEventListener(eventName, handleAudioEvent))
  }, [syncMusic, unlocked])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    if (destination === 'playlist') { shouldResumeMusic.current = !audio.paused; audio.pause(); setMusicOn(false) }
    if (destination === null && shouldResumeMusic.current) { shouldResumeMusic.current = false; void audio.play().then(() => setMusicOn(true)).catch(() => setMusicOn(false)) }
  }, [destination])

  const toggleMusic = async () => { const audio = audioRef.current; if (!audio) return; if (musicOn) { audio.pause(); syncMusic(); return } try { await audio.play(); syncMusic() } catch { setMusicOn(false) } }
  const goHome = () => setDestination(null)

  return <div className="site-background">
    <div className="ambient ambient-one" /><div className="ambient ambient-two" />
    <audio ref={audioRef} src={homeMusicPath} loop preload="auto" aria-label="Background music" />
    {unlocked && destination !== 'ending' && <button className="music-toggle" type="button" onClick={toggleMusic} aria-label={musicOn ? 'Pause background music' : 'Play background music'}>{musicOn ? <Volume2 size={17} /> : <VolumeX size={17} />}<span>{musicOn ? 'MUSIC ON' : 'MUSIC OFF'}</span></button>}
    <AnimatePresence mode="wait">
      {!unlocked && <PasswordPage key="password" onUnlock={() => setUnlocked(true)} />}
      {unlocked && destination === 'playlist' && <PlaylistPage key="playlist" onBack={goHome} />}
      {unlocked && destination === 'letter' && <LetterPage key="letter" onBack={goHome} />}
      {unlocked && destination === 'memories' && <MemoriesPage key="memories" onBack={goHome} />}
      {unlocked && destination === 'open-when' && <OpenWhenPage key="open-when" onBack={goHome} onSurprise={() => setDestination('ending')} />}
      {unlocked && destination === 'ending' && <EndingPage key="ending" />}
      {unlocked && destination === null && <motion.main key="home" className="home-screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .4 }}>
        <header className="home-heading"><span className="eyebrow">A LITTLE PLACE, JUST FOR US</span><h1>Every love has a story.<br /><em>Here's a little piece of ours.</em></h1><span className="heading-flourish" aria-hidden="true">♡</span></header>
        <section className="cassette-section" aria-label="Our playlist"><Cassette isPlaying={musicOn} onOpenPlaylist={() => setDestination('playlist')} /></section>
        <nav className="section-navigation" aria-label="Our pages"><SectionButton icon={Mail} title="Letter for you" subtitle="A note from my heart" onClick={() => setDestination('letter')} delay={.12} /><SectionButton icon={Images} title="Our Memories" subtitle="Little moments, kept forever" onClick={() => setDestination('memories')} delay={.2} /><SectionButton icon={Gift} title="Open When…" subtitle="For whatever kind of day" onClick={() => setDestination('open-when')} delay={.28} /></nav>
        <section className="together-counter" aria-label="Our time together"><span className="counter-caption">AND THE DAYS KEEP ADDING UP</span>{days === null ? <p className="counter-placeholder">Our story, one day at a time <Heart size={13} fill="currentColor" /></p> : <p><strong>{days.toLocaleString('en-IN')}</strong><span> days together</span></p>}</section>
        <footer className="home-footer">MADE WITH <Heart size={11} fill="currentColor" /> AND A LITTLE BIT OF MAGIC</footer>
      </motion.main>}
    </AnimatePresence>
  </div>
}
