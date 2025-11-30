"use client"

import { useFocusStore, type AppOpenReason } from "@/lib/store"
import { MobileFrame } from "@/components/mobile-frame"
import { cn } from "@/lib/utils"

const reasons: { id: AppOpenReason; label: string; icon: string }[] = [
  { id: "work", label: "Work", icon: "💼" },
  { id: "call", label: "Call", icon: "📞" },
  { id: "break", label: "Break", icon: "☕" },
  { id: "habit", label: "Habit", icon: "🔄" },
]

export function AppsFrictionScreen() {
  const { selectedAppReason, setSelectedAppReason, setScreen } = useFocusStore()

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

        <h1 className="text-3xl font-semibold text-foreground tracking-tight mb-2">Why do you want to open apps?</h1>
        <p className="text-muted-foreground mb-8">Being mindful helps reduce mindless scrolling</p>

        <div className="flex-1 grid grid-cols-2 gap-3 content-start">
          {reasons.map((reason) => {
            const isSelected = selectedAppReason === reason.id
            return (
              <button
                key={reason.id}
                onClick={() => setSelectedAppReason(reason.id)}
                className={cn(
                  "flex flex-col items-center justify-center gap-3 p-6 rounded-2xl border transition-all active:scale-[0.98]",
                  isSelected ? "border-foreground bg-foreground/5" : "border-border bg-background",
                )}
              >
                <span className="text-3xl">{reason.icon}</span>
                <span className={cn("text-lg font-medium", isSelected ? "text-foreground" : "text-foreground/80")}>
                  {reason.label}
                </span>
              </button>
            )
          })}
        </div>

        <button
          onClick={() => setScreen("apps-list")}
          disabled={!selectedAppReason}
          className={cn(
            "w-full py-4 rounded-2xl font-medium text-lg transition-all",
            selectedAppReason
              ? "bg-foreground text-background active:scale-[0.98] shadow-soft-lg"
              : "bg-muted text-muted-foreground",
          )}
        >
          Continue
        </button>
      </div>
    </MobileFrame>
  )
}
