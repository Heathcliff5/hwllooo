import { useEffect, useState } from 'react'

function getDaysTogether(startDate: string): number {
  const start = new Date(`${startDate}T00:00:00`)
  const today = new Date()
  const todayAtMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const startAtMidnight = new Date(start.getFullYear(), start.getMonth(), start.getDate())
  return Math.max(0, Math.floor((todayAtMidnight.getTime() - startAtMidnight.getTime()) / 86_400_000))
}

export function useTogetherCount(startDate: string | null) {
  const [days, setDays] = useState<number | null>(() =>
    startDate ? getDaysTogether(startDate) : null,
  )

  useEffect(() => {
    if (!startDate) {
      setDays(null)
      return
    }

    const update = () => setDays(getDaysTogether(startDate))
    update()
    const timer = window.setInterval(update, 60_000)
    return () => window.clearInterval(timer)
  }, [startDate])

  return days
}
