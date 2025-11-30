"use client"

import { useFocusStore } from "@/lib/store"
import { MobileFrame } from "@/components/mobile-frame"

export function TimerEndScreen() {
  const { setScreen, setTimerMinutes } = useFocusStore()

  const handleMoreTime = () => {
    setTimerMinutes(2)
    // In a real app, this would restart the timer
  }

  return (
    <MobileFrame showStatusBar={false}>
      <div className="flex-1 flex flex-col items-center justify-center px-8">
        <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center mb-8">
          <svg
            className="w-12 h-12 text-foreground"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>

        <h1 className="text-3xl font-semibold text-foreground tracking-tight mb-3 text-center">{"Time's up"}</h1>
        <p className="text-lg text-muted-foreground text-center mb-12">Stay focused — you got this.</p>

        <div className="w-full space-y-3">
          <button
            onClick={() => setScreen("home")}
            className="w-full py-4 bg-foreground text-background rounded-2xl font-medium text-lg transition-all active:scale-[0.98] shadow-soft-lg"
          >
            Close App
          </button>
          <button
            onClick={handleMoreTime}
            className="w-full py-4 bg-background border border-border text-foreground rounded-2xl font-medium transition-all active:scale-[0.98]"
          >
            2 More Minutes
          </button>
        </div>
      </div>
    </MobileFrame>
  )
}
