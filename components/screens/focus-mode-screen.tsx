"use client"

import { useFocusStore } from "@/lib/store"
import { MobileFrame } from "@/components/mobile-frame"
import { cn } from "@/lib/utils"

const durations = [25, 45, 60]
const allowedOptions = [
  { id: "calls-only" as const, label: "Calls only" },
  { id: "calls-messages" as const, label: "Calls + Messages" },
  { id: "nothing" as const, label: "Nothing allowed" },
]

export function FocusModeScreen() {
  const { focusDuration, focusAllowed, setFocusDuration, setFocusAllowed, startFocus, setScreen } = useFocusStore()

  return (
    <MobileFrame>
      <div className="flex-1 px-6 pt-8 pb-6 flex flex-col">
        <button
          onClick={() => setScreen("home")}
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

        <h1 className="text-3xl font-semibold text-foreground tracking-tight mb-8">Focus Mode</h1>

        {/* Duration Selection */}
        <div className="mb-8">
          <p className="text-sm text-muted-foreground font-medium mb-3 uppercase tracking-wider">Duration</p>
          <div className="flex gap-3">
            {durations.map((minutes) => (
              <button
                key={minutes}
                onClick={() => setFocusDuration(minutes)}
                className={cn(
                  "flex-1 py-4 rounded-2xl border font-medium transition-all active:scale-95",
                  focusDuration === minutes
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background text-foreground",
                )}
              >
                {minutes}m
              </button>
            ))}
            <button
              onClick={() => setFocusDuration(90)}
              className={cn(
                "flex-1 py-4 rounded-2xl border font-medium transition-all active:scale-95",
                ![25, 45, 60].includes(focusDuration)
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-foreground",
              )}
            >
              Custom
            </button>
          </div>
        </div>

        {/* Allowed Permissions */}
        <div className="flex-1">
          <p className="text-sm text-muted-foreground font-medium mb-3 uppercase tracking-wider">Allow during focus</p>
          <div className="space-y-2">
            {allowedOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => setFocusAllowed(option.id)}
                className={cn(
                  "w-full flex items-center justify-between p-4 rounded-2xl border transition-all active:scale-[0.98]",
                  focusAllowed === option.id ? "border-foreground bg-foreground/5" : "border-border bg-background",
                )}
              >
                <span className="font-medium text-foreground">{option.label}</span>
                <div
                  className={cn(
                    "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors",
                    focusAllowed === option.id ? "border-foreground bg-foreground" : "border-border",
                  )}
                >
                  {focusAllowed === option.id && <div className="w-2 h-2 rounded-full bg-background" />}
                </div>
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={startFocus}
          className="w-full py-4 bg-foreground text-background rounded-2xl font-medium text-lg transition-all active:scale-[0.98] shadow-soft-lg"
        >
          Start Focus Session
        </button>
      </div>
    </MobileFrame>
  )
}
