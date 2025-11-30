"use client"

import { useFocusStore } from "@/lib/store"
import { WelcomeScreen } from "@/components/screens/welcome-screen"
import { MotivationScreen } from "@/components/screens/motivation-screen"
import { PermissionsScreen } from "@/components/screens/permissions-screen"
import { HomeScreen } from "@/components/screens/home-screen"
import { AppsFrictionScreen } from "@/components/screens/apps-friction-screen"
import { AppsListScreen } from "@/components/screens/apps-list-screen"
import { TimerScreen } from "@/components/screens/timer-screen"
import { TimerEndScreen } from "@/components/screens/timer-end-screen"
import { FocusModeScreen } from "@/components/screens/focus-mode-screen"
import { FocusActiveScreen } from "@/components/screens/focus-active-screen"
import { InsightsScreen } from "@/components/screens/insights-screen"
import { LimitsScreen } from "@/components/screens/limits-screen"
import { SleepModeScreen } from "@/components/screens/sleep-mode-screen"
import { EmergencyUnlockScreen } from "@/components/screens/emergency-unlock-screen"

export default function FocusOSApp() {
  const currentScreen = useFocusStore((state) => state.currentScreen)

  const screens = {
    welcome: WelcomeScreen,
    motivation: MotivationScreen,
    permissions: PermissionsScreen,
    home: HomeScreen,
    "apps-friction": AppsFrictionScreen,
    "apps-list": AppsListScreen,
    timer: TimerScreen,
    "timer-end": TimerEndScreen,
    "focus-mode": FocusModeScreen,
    "focus-active": FocusActiveScreen,
    insights: InsightsScreen,
    limits: LimitsScreen,
    "sleep-mode": SleepModeScreen,
    "emergency-unlock": EmergencyUnlockScreen,
  }

  const CurrentScreen = screens[currentScreen]

  return (
    <div className="min-h-screen bg-background max-w-md mx-auto">
      <CurrentScreen />
    </div>
  )
}
