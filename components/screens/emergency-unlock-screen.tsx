"use client"

import { useFocusStore } from "@/lib/store"
import { MobileFrame } from "@/components/mobile-frame"
import { cn } from "@/lib/utils"

const REQUIRED_TEXT = "I choose distraction today"

export function EmergencyUnlockScreen() {
  const { emergencyUnlockText, setEmergencyUnlockText, setScreen } = useFocusStore()

  const isMatch = emergencyUnlockText.toLowerCase() === REQUIRED_TEXT.toLowerCase()

  const handleUnlock = () => {
    if (isMatch) {
      setEmergencyUnlockText("")
      setScreen("apps-list")
    }
  }

  return (
    <MobileFrame>
      <div className="flex-1 px-6 pt-8 pb-6 flex flex-col">
        <button
          onClick={() => setScreen("sleep-mode")}
          className="self-start mb-6 p-2 -ml-2 rounded-full hover:bg-muted transition-colors"
        >
          <svg
            className="w-6 h-6 text-foreground"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
        </button>

        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-8">
            <svg
              className="w-10 h-10 text-muted-foreground"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
              />
            </svg>
          </div>

          <h1 className="text-2xl font-semibold text-foreground tracking-tight mb-2 text-center">Emergency Unlock</h1>
          <p className="text-muted-foreground text-center mb-8 px-4">Type the following to continue:</p>

          <div className="w-full bg-muted/50 rounded-2xl p-4 mb-6">
            <p className="text-center text-lg font-medium text-foreground">
              {'"'}
              {REQUIRED_TEXT}
              {'"'}
            </p>
          </div>

          <input
            type="text"
            value={emergencyUnlockText}
            onChange={(e) => setEmergencyUnlockText(e.target.value)}
            placeholder="Type here..."
            className="w-full px-4 py-4 text-center text-lg border border-border rounded-2xl bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground/20"
          />
        </div>

        <button
          onClick={handleUnlock}
          disabled={!isMatch}
          className={cn(
            "w-full py-4 rounded-2xl font-medium text-lg transition-all",
            isMatch
              ? "bg-foreground text-background active:scale-[0.98] shadow-soft-lg"
              : "bg-muted text-muted-foreground",
          )}
        >
          Unlock
        </button>
      </div>
    </MobileFrame>
  )
}
