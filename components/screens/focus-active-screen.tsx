"use client"

import { useState, useEffect } from "react"
import { useFocusStore } from "@/lib/store"
import { MobileFrame } from "@/components/mobile-frame"

export function FocusActiveScreen() {
  const { focusEndTime, focusAllowed, endFocus } = useFocusStore()
  const [timeLeft, setTimeLeft] = useState(0)

  useEffect(() => {
    if (!focusEndTime) return

    const interval = setInterval(() => {
      const remaining = Math.max(0, focusEndTime - Date.now())
      setTimeLeft(remaining)

      if (remaining === 0) {
        endFocus()
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [focusEndTime, endFocus])

  const minutes = Math.floor(timeLeft / 60000)
  const seconds = Math.floor((timeLeft % 60000) / 1000)
  const formattedTime = `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`

  const allowedText = {
    "calls-only": "Calls allowed",
    "calls-messages": "Calls & messages allowed",
    nothing: "All notifications blocked",
  }[focusAllowed]

  return (
    <MobileFrame showStatusBar={false}>
      <div className="flex-1 flex flex-col items-center justify-center px-8">
        {/* Pulsing indicator */}
        <div className="relative mb-8">
          <div
            className="absolute inset-0 bg-foreground/10 rounded-full animate-ping"
            style={{ animationDuration: "2s" }}
          />
          <div className="w-48 h-48 rounded-full border-4 border-foreground flex items-center justify-center relative">
            <span className="text-5xl font-light text-foreground tracking-tight">{formattedTime}</span>
          </div>
        </div>

        <h1 className="text-2xl font-semibold text-foreground tracking-tight mb-2">Focus Mode On</h1>
        <p className="text-muted-foreground mb-12">{allowedText}</p>

        <button
          onClick={endFocus}
          className="px-8 py-3 bg-background border border-border text-foreground rounded-2xl font-medium transition-all active:scale-[0.98]"
        >
          End Early
        </button>
      </div>
    </MobileFrame>
  )
}
