import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { PanInfo } from 'motion/react'
import { ChevronLeft, ChevronRight, Delete, Heart, MailOpen, Pause, Play } from 'lucide-react'
import { sitePin, sitePinLength } from '../config/site'
import { memories, openLetters, ourLetter, playlistTracks } from '../config/content'
import HeartSurprise from './HeartSurprise'

export type PageName = 'playlist' | 'letter' | 'memories' | 'open-when'
type PageProps = { onBack: () => void }

export function PasswordPage({ onUnlock }: { onUnlock: () => void }) {
  const [value, setValue] = useState('')
  const [error, setError] = useState(false)
  const submit = (event?: FormEvent<HTMLFormElement>) => { event?.preventDefault(); if (value.length === sitePinLength && value === sitePin) { onUnlock(); return } setError(true) }
  const addDigit = (digit: string) => { if (value.length >= sitePinLength) return; setValue(`${value}${digit}`); setError(false) }
  const removeDigit = () => { setValue(value.slice(0, -1)); setError(false) }
  const clear = () => { setValue(''); setError(false) }
  const handleInput = (nextValue: string) => { const digits = nextValue.replace(/\D/g, '').slice(0, sitePinLength); setValue(digits); setError(false) }
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => { if (!/[0-9]/.test(event.key) && !['Backspace', 'Delete', 'Tab', 'Enter', 'ArrowLeft', 'ArrowRight'].includes(event.key)) event.preventDefault() }
  return <motion.main className="password-page" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.04 }} transition={{ duration: .5 }}><div className="password-card"><span className="eyebrow">A LITTLE PLACE, JUST FOR US</span><div className="password-heart"><Heart size={27} fill="currentColor" /></div><h1>For your eyes only.</h1><p>There is a little world waiting behind this door.</p><form onSubmit={submit}><label htmlFor="site-pin">Our secret PIN</label><div className="pin-display" aria-label={`${value.length} of ${sitePinLength} digits entered`}>{Array.from({ length: sitePinLength }, (_, index) => <span className={index < value.length ? 'pin-dot filled' : 'pin-dot'} key={index} />)}<input id="site-pin" className="pin-native-input" type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="one-time-code" maxLength={sitePinLength} value={value} onChange={(event) => handleInput(event.target.value)} onBeforeInput={(event) => { if (event.data && /\D/.test(event.data)) event.preventDefault() }} onKeyDown={handleKeyDown} onPaste={(event) => event.preventDefault()} autoFocus aria-label="Enter numeric PIN" /></div><div className="pin-keypad" aria-label="Numeric keypad">{['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => <button type="button" key={digit} onClick={() => addDigit(digit)}>{digit}</button>)}<button type="button" className="pin-action" onClick={clear} aria-label="Clear PIN">C</button><button type="button" onClick={() => addDigit('0')}>0</button><button type="button" className="pin-action" onClick={removeDigit} aria-label="Delete last digit"><Delete size={18} /></button></div><button className="pin-unlock" type="submit" disabled={value.length !== sitePinLength}>Unlock our story</button>{error && <span className="password-error" role="alert">That is not our little secret.</span>}</form></div></motion.main>
}

export function PageFrame({ children, onBack, label }: PageProps & { children: ReactNode; label: string }) {
  return <motion.main className="destination-screen" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} transition={{ duration: .35, ease: 'easeOut' }}><button className="back-button" type="button" onClick={onBack}><ChevronLeft size={18} /> Back home</button><div className="page-heading"><span className="eyebrow">{label}</span></div>{children}</motion.main>
}

export function PlaylistPage({ onBack }: PageProps) {
  const [track, setTrack] = useState(0); const [playing, setPlaying] = useState(false); const [currentTime, setCurrentTime] = useState(0); const [duration, setDuration] = useState(0); const [audioError, setAudioError] = useState(false); const audioRef = useRef<HTMLAudioElement>(null); const current = playlistTracks[track]
  const changeTrack = (direction: number) => { const audio = audioRef.current; audio?.pause(); setPlaying(false); setCurrentTime(0); setDuration(0); setAudioError(false); setTrack((track + direction + playlistTracks.length) % playlistTracks.length) }
  useEffect(() => { const audio = audioRef.current; if (!audio) return; audio.pause(); audio.currentTime = 0; audio.load(); setCurrentTime(0); setDuration(0); setAudioError(false) }, [track])
  const toggleTrack = () => { const audio = audioRef.current; if (!audio || audioError) return; if (playing) { audio.pause(); setPlaying(false) } else { void audio.play().then(() => setPlaying(true)).catch(() => { setPlaying(false); setAudioError(true) }) } }
  const seek = (event: ChangeEvent<HTMLInputElement>) => { const next = Number(event.target.value); const audio = audioRef.current; if (audio) audio.currentTime = next; setCurrentTime(next) }
  const formatTime = (value: number) => `${Math.floor(value / 60)}:${String(Math.floor(value % 60)).padStart(2, '0')}`
  return <PageFrame onBack={onBack} label="A SOUNDTRACK FOR US"><section className="playlist-page page-content"><audio ref={audioRef} src={current.path} onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)} onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)} onEnded={() => changeTrack(1)} onPlay={() => setPlaying(true)} onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} onWaiting={() => setPlaying(false)} onStalled={() => setPlaying(false)} onEmptied={() => setPlaying(false)} onError={() => { setAudioError(true); setPlaying(false) }} /><div className={`vinyl ${playing ? 'vinyl-playing' : ''}`} aria-label="Decorative vinyl record"><div className="vinyl-label"><Heart size={18} fill="currentColor" /><span>US</span></div></div><div className="page-copy"><h1>Our Playlist</h1><p>The songs that will feel a little more special because these are some songs that we both like 😊😊.</p></div><div className="player-panel"><div className="track-meta"><span>Track {track + 1}</span><strong>{current.title}</strong></div><input className="progress-slider" type="range" min="0" max={duration || 0} step="0.01" value={Math.min(currentTime, duration || 0)} onChange={seek} disabled={!duration || audioError} aria-label="Seek through current track" /><div className="player-time"><span>{formatTime(currentTime)}</span><span>{duration ? formatTime(duration) : '--:--'}</span></div><div className="player-controls"><button type="button" onClick={() => changeTrack(-1)} aria-label="Previous track"><ChevronLeft /></button><button className="play-button" type="button" onClick={toggleTrack} aria-label={playing ? 'Pause track' : 'Play track'}>{playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}</button><button type="button" onClick={() => changeTrack(1)} aria-label="Next track"><ChevronRight /></button></div><span className="player-note">{audioError ? 'Audio file unavailable · add it in public/assets/audio' : 'Add songs in public/assets/audio'}</span></div></section></PageFrame>
}

export function LetterPage({ onBack }: PageProps) {
  return <PageFrame onBack={onBack} label=""><article className="letter-page page-content"><div className="paper-letter"><h1>{ourLetter.title}</h1><p>hehhehehehheheh😁😁😋,</p>{ourLetter.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}<p className="signature">{ourLetter.closing}</p><Heart className="letter-heart" size={19} fill="currentColor" /></div></article></PageFrame>
}

function MemoryVisual({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false)
  return failed ? <div className="photo-placeholder"><span>PHOTO<br />PLACEHOLDER</span></div> : <img className="memory-image" src={src} alt={alt} onError={() => setFailed(true)} />
}

function LetterImage({ src }: { src: string }) {
  const [failed, setFailed] = useState(false)
  return failed ? <div className="letter-image-placeholder">Place our photo here</div> : <img className="letter-image" src={src} alt="Us" onError={() => setFailed(true)} />
}

export function MemoriesPage({ onBack }: PageProps) {
  const [index, setIndex] = useState(0); const move = (direction: number) => setIndex((index + direction + memories.length) % memories.length)
  const swipe = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => { if (Math.abs(info.offset.x) > 40) move(info.offset.x < 0 ? 1 : -1) }
  const memory = memories[index]
  return <PageFrame onBack={onBack} label="LITTLE MOMENTS, FOREVER"><section className="memories-page page-content"><div className="page-copy"><h1>Our Memories</h1><p>Swipe through the moments we want to keep close.</p></div><div className="memory-stage"><AnimatePresence mode="wait"><motion.article key={index} className={`memory-card ${memory.tone}`} drag="x" dragConstraints={{ left: 0, right: 0 }} onDragEnd={swipe} initial={{ opacity: 0, x: 70 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -70 }} transition={{ duration: .3 }}><MemoryVisual src={memory.image} alt={memory.title} /><div className="memory-copy"><span className="memory-date">{memory.date}</span><h2>{memory.title}</h2><p>{memory.description}</p></div></motion.article></AnimatePresence></div><div className="memory-controls"><button type="button" onClick={() => move(-1)} aria-label="Previous memory"><ChevronLeft /></button><span>{index + 1} / {memories.length}</span><button type="button" onClick={() => move(1)} aria-label="Next memory"><ChevronRight /></button></div></section></PageFrame>
}

export function OpenWhenPage({ onBack, onSurprise }: PageProps & { onSurprise: () => void }) {
  const [selected, setSelected] = useState<number | null>(null); const [opening, setOpening] = useState<number | null>(null); const [countdown, setCountdown] = useState<number | null>(null); const [surpriseReady, setSurpriseReady] = useState(false); const letter = selected === null ? null : openLetters[selected]
  const openLetter = (index: number) => { setOpening(index); window.setTimeout(() => { setOpening(null); setSelected(index) }, 280) }
  useEffect(() => { if (selected !== null) return; setCountdown(null); setSurpriseReady(false); const timers = [3200, 4000, 4800, 5600].map((delay, position) => window.setTimeout(() => { if (position < 3) setCountdown(3 - position); else { setCountdown(null); setSurpriseReady(true) } }, delay)); return () => timers.forEach(window.clearTimeout) }, [selected])
  return <PageFrame onBack={onBack} label="FOR EVERY KIND OF DAY"><section className="open-when-page page-content"><AnimatePresence mode="wait">{letter ? <motion.article key="letter" className="open-letter paper-letter" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }}><button className="inline-back" type="button" onClick={() => setSelected(null)}><ChevronLeft size={16} /> All letters</button><MailOpen className="open-letter-icon" size={28} strokeWidth={1.4} /><h1>{letter.title}</h1>{letter.image && <LetterImage src={letter.image} />}<p>{letter.text}</p><p className="signature">With love, always</p></motion.article> : <motion.div key="collection" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><div className="page-copy"><h1>Open When…</h1><p>Choose a little note for whatever kind of day this is.</p></div><div className="letter-stack">{openLetters.map((item, itemIndex) => <motion.button whileHover={{ y: -3 }} className={`letter-card envelope envelope-${itemIndex + 1} ${opening === itemIndex ? 'envelope-opening' : ''}`} type="button" key={item.title} onClick={() => openLetter(itemIndex)}><span>OPEN WHEN</span><strong>{item.title}</strong><ChevronRight size={17} /></motion.button>)}</div>{countdown !== null && <motion.div className="surprise-countdown" initial={{ opacity: 0 }} animate={{ opacity: 1 }} aria-live="polite">{countdown}</motion.div>}{surpriseReady && <motion.button className="surprise-button" type="button" onClick={onSurprise} initial={{ opacity: 0, y: 16, scale: .92 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: .55, ease: 'easeOut' }}>Final Surprise <Heart size={16} fill="currentColor" /></motion.button>}</motion.div>}</AnimatePresence></section></PageFrame>
}

export function EndingPage() {
  const openBouquet = () => window.location.assign('/tulip-bouquet.html')
  return <motion.section className="ending-page" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><HeartSurprise onOneMoreThing={openBouquet} /></motion.section>
}
