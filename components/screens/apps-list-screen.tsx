"use client"

import { useState, useMemo } from "react"
import { useFocusStore, type AppData } from "@/lib/store"
import { MobileFrame } from "@/components/mobile-frame"
import { AppIcon } from "@/components/app-icon"
import { nativeBridge } from "@/lib/native-bridge"
import { Search } from "lucide-react"

export function AppsListScreen() {
  const { apps, setScreen, setSelectedApp, launchApp } = useFocusStore()
  const [searchQuery, setSearchQuery] = useState("")

  const { lockedApps, allowedApps } = useMemo(() => {
    const filtered = apps
      .filter((app) => !app.hideIcon)
      .filter((app) => app.name.toLowerCase().includes(searchQuery.toLowerCase()))
      .sort((a, b) => a.name.localeCompare(b.name))

    return {
      lockedApps: filtered.filter((app) => app.isLocked),
      allowedApps: filtered.filter((app) => !app.isLocked),
    }
  }, [apps, searchQuery])

  const handleAppClick = async (app: AppData) => {
    nativeBridge.vibrate(30)
    setSelectedApp(app.id)

    if (app.isLocked) {
      setScreen("timer")
      return
    }

    // Check if over daily limit
    if (app.usedToday >= app.dailyLimit) {
      setScreen("timer-end")
      return
    }

    const launched = await launchApp(app.packageName)
    if (!launched && nativeBridge.isAvailable()) {
      setScreen("timer-end")
    }
  }

  return (
    <MobileFrame>
      <div className="flex-1 px-6 pt-8 pb-6 flex flex-col overflow-hidden">
        <button
          onClick={() => {
            nativeBridge.vibrate(20)
            setScreen("apps-friction")
          }}
          className="self-start mb-4 p-2 -ml-2 rounded-full hover:bg-muted transition-colors"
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

        <h1 className="text-3xl font-semibold text-foreground tracking-tight mb-4">Apps</h1>

        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search apps..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-2xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground/10"
          />
        </div>

        <div className="flex-1 overflow-y-auto scroll-container space-y-6">
          {/* Locked Apps */}
          {lockedApps.length > 0 && (
            <div>
              <p className="text-sm text-muted-foreground font-medium mb-3 uppercase tracking-wider">
                Restricted ({lockedApps.length})
              </p>
              <div className="space-y-2">
                {lockedApps.map((app) => (
                  <button
                    key={app.id}
                    onClick={() => handleAppClick(app)}
                    className="w-full flex items-center gap-4 p-4 rounded-2xl border border-border bg-background transition-all active:scale-[0.98]"
                  >
                    <AppIcon icon={app.icon} iconBase64={app.iconBase64} name={app.name} blurred={app.blurIcon} />
                    <div className="flex-1 text-left opacity-60">
                      <p className="font-medium text-foreground">{app.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {app.usedToday}m / {app.dailyLimit}m today
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {app.usedToday >= app.dailyLimit && (
                        <span className="px-2 py-1 text-xs font-medium bg-destructive/10 text-destructive rounded-full">
                          Limit reached
                        </span>
                      )}
                      <span className="px-2 py-1 text-xs font-medium bg-muted text-muted-foreground rounded-full">
                        Locked
                      </span>
                      <svg
                        className="w-5 h-5 text-muted-foreground"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.5}
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
                        />
                      </svg>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Allowed Apps */}
          {allowedApps.length > 0 && (
            <div>
              <p className="text-sm text-muted-foreground font-medium mb-3 uppercase tracking-wider">
                Allowed ({allowedApps.length})
              </p>
              <div className="space-y-2">
                {allowedApps.map((app) => (
                  <button
                    key={app.id}
                    onClick={() => handleAppClick(app)}
                    className="w-full flex items-center gap-4 p-4 rounded-2xl border border-border bg-background transition-all active:scale-[0.98]"
                  >
                    <AppIcon icon={app.icon} iconBase64={app.iconBase64} name={app.name} />
                    <div className="flex-1 text-left">
                      <p className="font-medium text-foreground">{app.name}</p>
                      <p className="text-sm text-muted-foreground">{app.usedToday}m used today</p>
                    </div>
                    <svg
                      className="w-5 h-5 text-muted-foreground"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.5}
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                    </svg>
                  </button>
                ))}
              </div>
            </div>
          )}

          {lockedApps.length === 0 && allowedApps.length === 0 && (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-muted-foreground">No apps found</p>
            </div>
          )}
        </div>
      </div>
    </MobileFrame>
  )
}
