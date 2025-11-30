"use client"

import { useFocusStore } from "@/lib/store"
import { MobileFrame } from "@/components/mobile-frame"

export function WelcomeScreen() {
  const setScreen = useFocusStore((state) => state.setScreen)

  return (
    <MobileFrame showStatusBar={false}>
      <div className="flex-1 flex flex-col items-center justify-center px-8">
        <div className="w-20 h-20 rounded-3xl bg-foreground flex items-center justify-center mb-8 shadow-soft-lg">
          <svg
            className="w-10 h-10 text-background"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
            />
          </svg>
        </div>

        <h1 className="text-4xl font-semibold text-foreground tracking-tight mb-3">FocusOS</h1>
        <p className="text-lg text-muted-foreground font-light">Your phone, but tamed.</p>
      </div>

      <div className="px-6 pb-12">
        <button
          onClick={() => setScreen("motivation")}
          className="w-full py-4 bg-foreground text-background rounded-2xl font-medium text-lg transition-all active:scale-[0.98] shadow-soft-lg"
        >
          Get Started
        </button>
      </div>
    </MobileFrame>
  )
}
