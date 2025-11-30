"use client"

import { useFocusStore } from "@/lib/store"
import { MobileFrame } from "@/components/mobile-frame"
import { AppIcon } from "@/components/app-icon"
import { cn } from "@/lib/utils"
import { nativeBridge } from "@/lib/native-bridge"

export function LimitsScreen() {
  const { apps, updateAppLimit, toggleAppLock, toggleAppBlur, toggleAppHide, setScreen } = useFocusStore()

  const lockableApps = apps.filter((app) => app.category === "social" || app.category === "entertainment")

  return (
    <MobileFrame>
      <div className="flex-1 px-6 pt-8 pb-6 flex flex-col overflow-hidden">
        <button
          onClick={() => {
            nativeBridge.vibrate(20)
            setScreen("home")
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

        <h1 className="text-3xl font-semibold text-foreground tracking-tight mb-6">Daily Limits</h1>

        <div className="flex-1 overflow-y-auto scroll-container space-y-6">
          {/* App Limits */}
          <div>
            <p className="text-sm text-muted-foreground font-medium mb-3 uppercase tracking-wider">App Limits</p>
            <div className="space-y-2">
              {lockableApps.map((app) => (
                <div key={app.id} className="p-4 rounded-2xl border border-border bg-background space-y-3">
                  <div className="flex items-center gap-4">
                    <AppIcon
                      icon={app.icon}
                      iconBase64={app.iconBase64}
                      name={app.name}
                      size="sm"
                      blurred={app.blurIcon && app.isLocked}
                    />
                    <div className="flex-1">
                      <p className="font-medium text-foreground">{app.name}</p>
                      <p className="text-xs text-muted-foreground">{app.usedToday}m used today</p>
                    </div>
                    <button
                      onClick={() => {
                        nativeBridge.vibrate(20)
                        toggleAppLock(app.id)
                      }}
                      className={cn(
                        "w-12 h-7 rounded-full transition-colors relative",
                        app.isLocked ? "bg-foreground" : "bg-muted",
                      )}
                    >
                      <div
                        className={cn(
                          "absolute top-1 w-5 h-5 rounded-full bg-background transition-transform shadow-sm",
                          app.isLocked ? "translate-x-6" : "translate-x-1",
                        )}
                      />
                    </button>
                  </div>

                  {app.isLocked && (
                    <div className="flex items-center gap-3 pt-2 border-t border-border">
                      <span className="text-sm text-muted-foreground">Limit:</span>
                      <input
                        type="number"
                        value={app.dailyLimit}
                        onChange={(e) => updateAppLimit(app.id, Number.parseInt(e.target.value) || 0)}
                        className="w-16 px-2 py-1 text-center text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-foreground"
                      />
                      <span className="text-sm text-muted-foreground">min/day</span>

                      <div className="flex-1" />

                      <button
                        onClick={() => {
                          nativeBridge.vibrate(20)
                          toggleAppBlur(app.id)
                        }}
                        className={cn(
                          "px-3 py-1 text-xs rounded-full border transition-colors",
                          app.blurIcon
                            ? "bg-foreground text-background border-foreground"
                            : "bg-background text-foreground border-border",
                        )}
                      >
                        Blur
                      </button>
                      <button
                        onClick={() => {
                          nativeBridge.vibrate(20)
                          toggleAppHide(app.id)
                        }}
                        className={cn(
                          "px-3 py-1 text-xs rounded-full border transition-colors",
                          app.hideIcon
                            ? "bg-foreground text-background border-foreground"
                            : "bg-background text-foreground border-border",
                        )}
                      >
                        Hide
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div>
            <p className="text-sm text-muted-foreground font-medium mb-3 uppercase tracking-wider">Quick Actions</p>
            <div className="space-y-2">
              <button
                onClick={() => {
                  nativeBridge.vibrate(30)
                  lockableApps.forEach((app) => {
                    if (!app.isLocked) toggleAppLock(app.id)
                  })
                }}
                className="w-full flex items-center justify-between p-4 rounded-2xl border border-border bg-background active:scale-[0.98] transition-all"
              >
                <span className="font-medium text-foreground">Lock All Social Apps</span>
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
              </button>
              <button
                onClick={() => {
                  nativeBridge.vibrate(30)
                  lockableApps.forEach((app) => {
                    if (app.isLocked) toggleAppLock(app.id)
                  })
                }}
                className="w-full flex items-center justify-between p-4 rounded-2xl border border-border bg-background active:scale-[0.98] transition-all"
              >
                <span className="font-medium text-foreground">Unlock All Apps</span>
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
                    d="M13.5 10.5V6.75a4.5 4.5 0 119 0v3.75M3.75 21.75h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H3.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </MobileFrame>
  )
}
