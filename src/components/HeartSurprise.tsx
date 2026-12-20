import { useEffect, useState } from 'react'

const HEART_DURATION_MS = 29_750

export default function HeartSurprise({ onOneMoreThing }: { onOneMoreThing: () => void }) {
  const [ready, setReady] = useState(false)
  useEffect(() => { const timer = window.setTimeout(() => setReady(true), HEART_DURATION_MS); return () => window.clearTimeout(timer) }, [])
  return <section className="heart-surprise"><iframe className="heart-surprise-frame" title="Original ASCII heart animation" src="/heart_ascii_1.html" />{ready && <button className="one-more-thing-button" type="button" onClick={onOneMoreThing}>One more thing</button>}</section>
}
