"use client"

import { useFocusStore, type Motivation } from "@/lib/store"
import { MobileFrame } from "@/components/mobile-frame"
import { cn } from "@/lib/utils"

const motivations: { id: Motivation; label: string; icon: string }[] = [
  { id: "reduce-screen-time", label: "Reduce screen time", icon: "⏱" },
  { id: "study-better", label: "Study better", icon: "📚" },
  { id: "stop-social-media", label: "Stop social media addiction", icon: "🚫" },
  { id: "sleep-better", label: "Sleep better", icon: "🌙" },
  { id: "improve-productivity", label: "Improve productivity", icon: "🎯" },
]

export function MotivationScreen() {
  const { selectedMotivations, toggleMotivation, setScreen } = useFocusStore()

  return (
    <MobileFrame>
      <div className="flex-1 px-6 pt-8 pb-6 flex flex-col">
        <h1 className="text-3xl font-semibold text-foreground tracking-tight mb-2">Why are you here?</h1>
        <p className="text-muted-foreground mb-8">Select what matters most to you</p>

        <div className="flex-1 space-y-3">
          {motivations.map((motivation) => {
            const isSelected = selectedMotivations.includes(motivation.id)
            return (
              <button
                key={motivation.id}
                onClick={() => toggleMotivation(motivation.id)}
                className={cn(
                  "w-full flex items-center gap-4 p-4 rounded-2xl border transition-all active:scale-[0.98]",
                  isSelected ? "border-foreground bg-foreground/5" : "border-border bg-background",
                )}
              >
                <span className="text-2xl">{motivation.icon}</span>
                <span className={cn("text-lg font-medium", isSelected ? "text-foreground" : "text-foreground/80")}>
                  {motivation.label}
                </span>
                {isSelected && (
                  <svg className="w-5 h-5 ml-auto text-foreground" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                  </svg>
                )}
              </button>
            )
          })}
        </div>

        <button
          onClick={() => setScreen("permissions")}
          disabled={selectedMotivations.length === 0}
          className={cn(
            "w-full py-4 rounded-2xl font-medium text-lg transition-all",
            selectedMotivations.length > 0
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
