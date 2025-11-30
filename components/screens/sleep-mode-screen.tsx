"use client"

import { useFocusStore } from "@/lib/store"
import { MobileFrame } from "@/components/mobile-frame"
import { cn } from "@/lib/utils"

export function SleepModeScreen() {
  const { sleepSchedule, setSleepSchedule, setScreen } = useFocusStore()

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(":")
    const hour = Number.parseInt(hours)
    const ampm = hour >= 12 ? "PM" : "AM"
    const hour12 = hour % 12 || 12
    return `${hour12}:${minutes} ${ampm}`
  }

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

        <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 rounded-2xl bg-foreground flex items-center justify-center">
            <svg
              className="w-7 h-7 text-background"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z"
              />
            </svg>
          </div>
          <div>
            <h1 className="text-3xl font-semibold text-foreground tracking-tight">Sleep Mode</h1>
            <p className="text-muted-foreground">Wind down for better rest</p>
          </div>
        </div>

        {/* Schedule Card */}
        <div className="bg-background border border-border rounded-3xl p-6 mb-6 shadow-soft">
          <div className="flex items-center justify-between mb-6">
            <span className="text-muted-foreground">Schedule</span>
            <button
              onClick={() => setSleepSchedule({ enabled: !sleepSchedule.enabled })}
              className={cn(
                "w-12 h-7 rounded-full transition-colors relative",
                sleepSchedule.enabled ? "bg-foreground" : "bg-muted",
              )}
            >
              <div
                className={cn(
                  "absolute top-1 w-5 h-5 rounded-full bg-background transition-transform shadow-sm",
                  sleepSchedule.enabled ? "translate-x-6" : "translate-x-1",
                )}
              />
            </button>
          </div>

          <div className="flex items-center justify-center gap-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-1">Bedtime</p>
              <input
                type="time"
                value={sleepSchedule.start}
                onChange={(e) => setSleepSchedule({ start: e.target.value })}
                className="text-2xl font-semibold text-foreground bg-transparent focus:outline-none text-center"
              />
            </div>
            <svg
              className="w-8 h-8 text-muted-foreground"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3" />
            </svg>
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-1">Wake up</p>
              <input
                type="time"
                value={sleepSchedule.end}
                onChange={(e) => setSleepSchedule({ end: e.target.value })}
                className="text-2xl font-semibold text-foreground bg-transparent focus:outline-none text-center"
              />
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="flex-1">
          <div className="bg-muted/50 rounded-2xl p-4">
            <p className="text-sm text-muted-foreground">
              During Sleep Mode, all apps will be blocked except for Phone and Clock. Only emergency calls will come
              through.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => setScreen("emergency-unlock")}
            className="w-full py-4 bg-background border border-border text-muted-foreground rounded-2xl font-medium transition-all active:scale-[0.98]"
          >
            Emergency Unlock
          </button>
        </div>
      </div>
    </MobileFrame>
  )
}
