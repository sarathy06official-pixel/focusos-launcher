"use client"

import { useEffect, useState } from "react"
import { useFocusStore, type AppData } from "@/lib/store"
import { MobileFrame } from "@/components/mobile-frame"
import { AppIcon } from "@/components/app-icon"
import { nativeBridge } from "@/lib/native-bridge"

export function HomeScreen() {
  const { apps, setScreen, loadInstalledApps, installedAppsLoaded, launchApp, setSelectedApp } = useFocusStore()

  const [time, setTime] = useState(new Date())

  useEffect(() => {
    if (!installedAppsLoaded) {
      loadInstalledApps()
    }

    const timer = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [installedAppsLoaded, loadInstalledApps])

  const dateStr = time.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  })

  const timeStr = time.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })

  // Get favorite/utility apps for quick access
  const quickApps = apps
    .filter((app) => app.category === "utility" || app.category === "communication")
    .filter((app) => !app.hideIcon)
    .slice(0, 4)

  const handleAppClick = async (app: AppData) => {
    nativeBridge.vibrate(30)

    if (app.isLocked) {
      setSelectedApp(app.id)
      setScreen("timer")
      return
    }

    const launched = await launchApp(app.packageName)
    if (!launched && nativeBridge.isAvailable()) {
      // App couldn't be launched, possibly blocked
      setSelectedApp(app.id)
      setScreen("timer-end")
    }
  }

  return (
    <MobileFrame showStatusBar={false}>
      <div className="flex-1 flex flex-col px-6 pt-16 pb-6">
        {/* Date & Time */}
        <div className="text-center mb-16">
          <p className="text-lg text-muted-foreground font-light mb-1">{dateStr}</p>
          <h1 className="text-6xl font-light text-foreground tracking-tight">{timeStr}</h1>
        </div>

        {/* Quick Apps */}
        <div className="flex-1 flex items-center justify-center">
          <div className="grid grid-cols-4 gap-6">
            {quickApps.map((app) => (
              <button
                key={app.id}
                onClick={() => handleAppClick(app)}
                className="flex flex-col items-center gap-2 group"
              >
                <div className="transition-transform group-active:scale-95">
                  <AppIcon
                    icon={app.icon}
                    iconBase64={app.iconBase64}
                    name={app.name}
                    size="lg"
                    blurred={app.blurIcon && app.isLocked}
                  />
                </div>
                <span className="text-xs text-muted-foreground font-medium">{app.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Bottom Buttons */}
        <div className="flex gap-3">
          <button
            onClick={() => {
              nativeBridge.vibrate(30)
              setScreen("focus-mode")
            }}
            className="flex-1 py-4 bg-foreground text-background rounded-2xl font-medium transition-all active:scale-[0.98] shadow-soft-lg flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Focus Mode
          </button>
          <button
            onClick={() => {
              nativeBridge.vibrate(30)
              setScreen("apps-friction")
            }}
            className="flex-1 py-4 bg-background border border-border text-foreground rounded-2xl font-medium transition-all active:scale-[0.98] shadow-soft flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"
              />
            </svg>
            Apps List
          </button>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="flex justify-center gap-4 pb-4">
        <button
          onClick={() => {
            nativeBridge.vibrate(20)
            setScreen("insights")
          }}
          className="p-3 rounded-full hover:bg-muted transition-colors"
        >
          <svg
            className="w-6 h-6 text-muted-foreground"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"
            />
          </svg>
        </button>
        <button
          onClick={() => {
            nativeBridge.vibrate(20)
            setScreen("limits")
          }}
          className="p-3 rounded-full hover:bg-muted transition-colors"
        >
          <svg
            className="w-6 h-6 text-muted-foreground"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z"
            />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
        <button
          onClick={() => {
            nativeBridge.vibrate(20)
            setScreen("sleep-mode")
          }}
          className="p-3 rounded-full hover:bg-muted transition-colors"
        >
          <svg
            className="w-6 h-6 text-muted-foreground"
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
        </button>
      </div>
    </MobileFrame>
  )
}
