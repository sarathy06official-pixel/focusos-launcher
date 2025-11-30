"use client"

import { useEffect } from "react"
import { useFocusStore } from "@/lib/store"
import { MobileFrame } from "@/components/mobile-frame"
import { AppIcon } from "@/components/app-icon"
import { nativeBridge } from "@/lib/native-bridge"

export function InsightsScreen() {
  const { insights, apps, setScreen, syncUsageStats } = useFocusStore()

  useEffect(() => {
    syncUsageStats()
  }, [syncUsageStats])

  const topApps = [...apps].sort((a, b) => b.usedToday - a.usedToday).slice(0, 5)

  const hours = Math.floor(insights.totalUsage / 60)
  const mins = insights.totalUsage % 60
  const usageText = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`

  const weeklyData = insights.weeklyData
  const maxUsage = Math.max(...weeklyData.map((d) => d.usage))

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

        <h1 className="text-3xl font-semibold text-foreground tracking-tight mb-6">Insights</h1>

        <div className="flex-1 overflow-y-auto scroll-container space-y-4">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-background border border-border rounded-2xl p-4 shadow-soft">
              <p className="text-sm text-muted-foreground mb-1">Phone Unlocks</p>
              <p className="text-3xl font-semibold text-foreground">{insights.phoneUnlocks}</p>
              <p className="text-xs text-muted-foreground mt-1">Today</p>
            </div>
            <div className="bg-background border border-border rounded-2xl p-4 shadow-soft">
              <p className="text-sm text-muted-foreground mb-1">Screen Time</p>
              <p className="text-3xl font-semibold text-foreground">{usageText}</p>
              <p className="text-xs text-muted-foreground mt-1">Today</p>
            </div>
          </div>

          {/* Weekly Chart */}
          <div className="bg-background border border-border rounded-2xl p-4 shadow-soft">
            <p className="text-sm text-muted-foreground mb-4">Weekly Usage</p>
            <div className="flex items-end justify-between h-24 gap-2">
              {weeklyData.map((data, i) => (
                <div key={data.day} className="flex-1 flex flex-col items-center gap-2">
                  <div
                    className={`w-full rounded-t-lg transition-all ${i === weeklyData.length - 1 ? "bg-foreground" : "bg-muted"}`}
                    style={{ height: `${(data.usage / maxUsage) * 100}%`, minHeight: "4px" }}
                  />
                  <span className="text-xs text-muted-foreground">{data.day.charAt(0)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Most Used Apps */}
          <div className="bg-background border border-border rounded-2xl p-4 shadow-soft">
            <p className="text-sm text-muted-foreground mb-4">Most Used Apps</p>
            <div className="space-y-3">
              {topApps.map((app, i) => (
                <div key={app.id} className="flex items-center gap-3">
                  <span className="text-sm text-muted-foreground w-4">{i + 1}</span>
                  <AppIcon icon={app.icon} iconBase64={app.iconBase64} name={app.name} size="sm" />
                  <span className="flex-1 font-medium text-foreground">{app.name}</span>
                  <span className="text-sm text-muted-foreground">{app.usedToday}m</span>
                </div>
              ))}
            </div>
          </div>

          {/* Most Distracted Time */}
          <div className="bg-background border border-border rounded-2xl p-4 shadow-soft">
            <p className="text-sm text-muted-foreground mb-1">Most Distracted Time</p>
            <p className="text-xl font-semibold text-foreground">{insights.mostDistractedTime}</p>
            <p className="text-xs text-muted-foreground mt-2">Consider enabling Focus Mode during this time</p>
          </div>

          {/* Refresh Button */}
          <button
            onClick={() => {
              nativeBridge.vibrate(20)
              syncUsageStats()
            }}
            className="w-full py-3 bg-muted text-foreground rounded-2xl font-medium transition-all active:scale-[0.98] flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
              />
            </svg>
            Refresh Stats
          </button>
        </div>
      </div>
    </MobileFrame>
  )
}
