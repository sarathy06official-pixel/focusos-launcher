"use client"

import { useEffect, useState } from "react"
import { useFocusStore } from "@/lib/store"
import { MobileFrame } from "@/components/mobile-frame"
import { cn } from "@/lib/utils"
import { nativeBridge } from "@/lib/native-bridge"

const permissions = [
  {
    key: "usageAccess" as const,
    label: "Usage Access",
    description: "Track your app usage",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"
        />
      </svg>
    ),
  },
  {
    key: "accessibility" as const,
    label: "Accessibility",
    description: "Enable app blocking",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
        />
      </svg>
    ),
  },
  {
    key: "homeLauncher" as const,
    label: "Set as Home Launcher",
    description: "Make FocusOS your default",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
        />
      </svg>
    ),
  },
]

export function PermissionsScreen() {
  const {
    permissions: perms,
    setPermission,
    setScreen,
    checkNativePermissions,
    requestPermission,
    completeOnboarding,
  } = useFocusStore()
  const [loading, setLoading] = useState<string | null>(null)

  useEffect(() => {
    checkNativePermissions()
  }, [checkNativePermissions])

  const allEnabled = perms.usageAccess && perms.accessibility && perms.homeLauncher

  const handlePermissionClick = async (key: "usageAccess" | "accessibility" | "homeLauncher") => {
    nativeBridge.vibrate(30)

    if (perms[key]) {
      // Already enabled, toggle off in UI (can't actually revoke native permissions)
      setPermission(key, false)
      return
    }

    setLoading(key)

    if (nativeBridge.isAvailable()) {
      const granted = await requestPermission(key)
      if (granted) {
        setPermission(key, true)
      }
    } else {
      // Web mode - just toggle
      setPermission(key, true)
    }

    setLoading(null)
  }

  const enableAll = async () => {
    nativeBridge.vibrate(30)
    setLoading("all")

    if (nativeBridge.isAvailable()) {
      if (!perms.usageAccess) await requestPermission("usageAccess")
      if (!perms.accessibility) await requestPermission("accessibility")
      if (!perms.homeLauncher) await requestPermission("homeLauncher")
    } else {
      setPermission("usageAccess", true)
      setPermission("accessibility", true)
      setPermission("homeLauncher", true)
    }

    setLoading(null)
  }

  const handleContinue = () => {
    nativeBridge.vibrate(30)
    completeOnboarding()
  }

  return (
    <MobileFrame>
      <div className="flex-1 px-6 pt-8 pb-6 flex flex-col">
        <h1 className="text-3xl font-semibold text-foreground tracking-tight mb-2">{"Let's set things up"}</h1>
        <p className="text-muted-foreground mb-8">We need a few permissions to help you focus</p>

        <div className="flex-1 space-y-3">
          {permissions.map((permission) => {
            const isEnabled = perms[permission.key]
            const isLoading = loading === permission.key || loading === "all"

            return (
              <button
                key={permission.key}
                onClick={() => handlePermissionClick(permission.key)}
                disabled={isLoading}
                className={cn(
                  "w-full flex items-center gap-4 p-4 rounded-2xl border transition-all active:scale-[0.98]",
                  isEnabled ? "border-foreground bg-foreground/5" : "border-border bg-background",
                  isLoading && "opacity-70",
                )}
              >
                <div
                  className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center",
                    isEnabled ? "bg-foreground text-background" : "bg-muted text-muted-foreground",
                  )}
                >
                  {isLoading ? (
                    <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                  ) : (
                    permission.icon
                  )}
                </div>
                <div className="flex-1 text-left">
                  <p className="font-medium text-foreground">{permission.label}</p>
                  <p className="text-sm text-muted-foreground">{permission.description}</p>
                </div>
                <div
                  className={cn(
                    "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors",
                    isEnabled ? "border-foreground bg-foreground" : "border-border",
                  )}
                >
                  {isEnabled && (
                    <svg className="w-3 h-3 text-background" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                    </svg>
                  )}
                </div>
              </button>
            )
          })}
        </div>

        <div className="space-y-3">
          {!allEnabled && (
            <button
              onClick={enableAll}
              disabled={loading !== null}
              className="w-full py-4 bg-foreground text-background rounded-2xl font-medium text-lg transition-all active:scale-[0.98] shadow-soft-lg disabled:opacity-70"
            >
              {loading === "all" ? "Setting up..." : "Enable All"}
            </button>
          )}
          {allEnabled && (
            <button
              onClick={handleContinue}
              className="w-full py-4 bg-foreground text-background rounded-2xl font-medium text-lg transition-all active:scale-[0.98] shadow-soft-lg"
            >
              Continue
            </button>
          )}
          <button onClick={handleContinue} className="w-full py-3 text-muted-foreground text-sm">
            Skip for now
          </button>
        </div>
      </div>
    </MobileFrame>
  )
}
