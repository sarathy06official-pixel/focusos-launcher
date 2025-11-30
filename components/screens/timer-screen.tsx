"use client"

import { useFocusStore } from "@/lib/store"
import { MobileFrame } from "@/components/mobile-frame"
import { AppIcon } from "@/components/app-icon"
import { cn } from "@/lib/utils"
import { nativeBridge } from "@/lib/native-bridge"

const timeOptions = [2, 5, 10]

export function TimerScreen() {
  const { apps, selectedApp, timerMinutes, setTimerMinutes, setScreen, startAppTimer, launchApp } = useFocusStore()

  const app = apps.find((a) => a.id === selectedApp)
  if (!app) return null

  const remainingTime = app.dailyLimit - app.usedToday
  const progressPercent = (app.usedToday / app.dailyLimit) * 100

  const handleStartTimer = async () => {
    nativeBridge.vibrate(30)
    startAppTimer(app.id, timerMinutes)

    // Launch the app on native
    const launched = await launchApp(app.packageName)

    if (!launched) {
      // If launch failed, show timer end screen
      setScreen("timer-end")
    }
  }

  return (
    <MobileFrame>
      <div className="flex-1 px-6 pt-8 pb-6 flex flex-col">
        <button
          onClick={() => {
            nativeBridge.vibrate(20)
            setScreen("apps-list")
          }}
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

        {/* App Info Card */}
        <div className="bg-background border border-border rounded-3xl p-6 mb-8 shadow-soft">
          <div className="flex items-center gap-4 mb-6">
            <AppIcon icon={app.icon} iconBase64={app.iconBase64} name={app.name} size="lg" />
            <div>
              <h2 className="text-xl font-semibold text-foreground">{app.name}</h2>
              <p className="text-muted-foreground">Daily limit: {app.dailyLimit} minutes</p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">Used today</span>
              <span className="font-medium text-foreground">
                {app.usedToday}m / {app.dailyLimit}m
              </span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  progressPercent >= 100 ? "bg-destructive" : progressPercent >= 80 ? "bg-amber-500" : "bg-foreground",
                )}
                style={{ width: `${Math.min(progressPercent, 100)}%` }}
              />
            </div>
          </div>

          <p className="text-center text-muted-foreground">
            {remainingTime > 0 ? `${remainingTime} minutes remaining today` : "You've reached your daily limit"}
          </p>
        </div>

        <div className="flex-1">
          <h3 className="text-lg font-medium text-foreground mb-4 text-center">How much time do you need?</h3>

          <div className="flex justify-center gap-3">
            {timeOptions.map((minutes) => (
              <button
                key={minutes}
                onClick={() => {
                  nativeBridge.vibrate(20)
                  setTimerMinutes(minutes)
                }}
                className={cn(
                  "w-20 h-20 rounded-2xl border font-medium text-lg transition-all active:scale-95",
                  timerMinutes === minutes
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background text-foreground",
                )}
              >
                {minutes}m
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleStartTimer}
            disabled={remainingTime <= 0}
            className="w-full py-4 bg-foreground text-background rounded-2xl font-medium text-lg transition-all active:scale-[0.98] shadow-soft-lg disabled:opacity-50"
          >
            {remainingTime > 0 ? "Start Timer" : "Limit Reached"}
          </button>
          <button
            onClick={() => {
              nativeBridge.vibrate(20)
              setScreen("apps-list")
            }}
            className="w-full py-4 bg-background border border-border text-foreground rounded-2xl font-medium transition-all active:scale-[0.98]"
          >
            Cancel
          </button>
        </div>
      </div>
    </MobileFrame>
  )
}
