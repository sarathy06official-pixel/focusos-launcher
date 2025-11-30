"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import { nativeBridge } from "./native-bridge"

export type Screen =
  | "welcome"
  | "motivation"
  | "permissions"
  | "home"
  | "apps-friction"
  | "apps-list"
  | "timer"
  | "timer-end"
  | "focus-mode"
  | "focus-active"
  | "insights"
  | "limits"
  | "sleep-mode"
  | "emergency-unlock"

export type Motivation =
  | "reduce-screen-time"
  | "study-better"
  | "stop-social-media"
  | "sleep-better"
  | "improve-productivity"

export type AppOpenReason = "work" | "call" | "break" | "habit"

export interface AppData {
  id: string
  packageName: string
  name: string
  icon: string
  iconBase64?: string // Native app icon
  isLocked: boolean
  dailyLimit: number // in minutes
  usedToday: number // in minutes
  category: "social" | "productivity" | "communication" | "entertainment" | "utility" | "shopping"
  isSystemApp: boolean
  hideIcon: boolean
  blurIcon: boolean
}

interface FocusState {
  currentScreen: Screen
  selectedMotivations: Motivation[]
  permissions: {
    usageAccess: boolean
    accessibility: boolean
    homeLauncher: boolean
    drawOverApps: boolean
  }
  apps: AppData[]
  installedAppsLoaded: boolean
  selectedAppReason: AppOpenReason | null
  selectedApp: string | null
  timerMinutes: number
  timerEndTime: number | null
  focusDuration: number // in minutes
  focusAllowed: "calls-only" | "calls-messages" | "nothing"
  focusEndTime: number | null
  insights: {
    phoneUnlocks: number
    totalUsage: number // in minutes
    mostDistractedTime: string
    weeklyData: { day: string; usage: number }[]
  }
  sleepSchedule: {
    start: string
    end: string
    enabled: boolean
  }
  emergencyUnlockText: string
  onboardingComplete: boolean

  // Actions
  setScreen: (screen: Screen) => void
  toggleMotivation: (motivation: Motivation) => void
  setPermission: (key: keyof FocusState["permissions"], value: boolean) => void
  setSelectedAppReason: (reason: AppOpenReason | null) => void
  setSelectedApp: (appId: string | null) => void
  setTimerMinutes: (minutes: number) => void
  startAppTimer: (appId: string, minutes: number) => void
  endAppTimer: () => void
  startFocus: () => void
  endFocus: () => void
  setFocusDuration: (minutes: number) => void
  setFocusAllowed: (allowed: FocusState["focusAllowed"]) => void
  incrementUnlocks: () => void
  addUsageTime: (appId: string, minutes: number) => void
  updateAppLimit: (appId: string, limit: number) => void
  toggleAppLock: (appId: string) => void
  toggleAppHide: (appId: string) => void
  toggleAppBlur: (appId: string) => void
  setSleepSchedule: (schedule: Partial<FocusState["sleepSchedule"]>) => void
  setEmergencyUnlockText: (text: string) => void
  completeOnboarding: () => void

  // Native actions
  loadInstalledApps: () => Promise<void>
  syncUsageStats: () => Promise<void>
  checkNativePermissions: () => Promise<void>
  requestPermission: (type: "usageAccess" | "accessibility" | "homeLauncher") => Promise<boolean>
  launchApp: (packageName: string) => Promise<boolean>
}

// Default apps for social media blocking
const defaultLockedPackages = [
  "com.instagram.android",
  "com.google.android.youtube",
  "com.zhiliaoapp.musically",
  "com.twitter.android",
  "com.snapchat.android",
  "com.facebook.katana",
  "com.netflix.mediaclient",
]

const defaultApps: AppData[] = [
  {
    id: "instagram",
    packageName: "com.instagram.android",
    name: "Instagram",
    icon: "camera",
    isLocked: true,
    dailyLimit: 30,
    usedToday: 22,
    category: "social",
    isSystemApp: false,
    hideIcon: false,
    blurIcon: true,
  },
  {
    id: "youtube",
    packageName: "com.google.android.youtube",
    name: "YouTube",
    icon: "play",
    isLocked: true,
    dailyLimit: 45,
    usedToday: 38,
    category: "entertainment",
    isSystemApp: false,
    hideIcon: false,
    blurIcon: true,
  },
  {
    id: "tiktok",
    packageName: "com.zhiliaoapp.musically",
    name: "TikTok",
    icon: "music",
    isLocked: true,
    dailyLimit: 20,
    usedToday: 15,
    category: "social",
    isSystemApp: false,
    hideIcon: false,
    blurIcon: true,
  },
  {
    id: "twitter",
    packageName: "com.twitter.android",
    name: "X",
    icon: "at-sign",
    isLocked: true,
    dailyLimit: 15,
    usedToday: 8,
    category: "social",
    isSystemApp: false,
    hideIcon: false,
    blurIcon: true,
  },
  {
    id: "whatsapp",
    packageName: "com.whatsapp",
    name: "WhatsApp",
    icon: "message-circle",
    isLocked: false,
    dailyLimit: 60,
    usedToday: 25,
    category: "communication",
    isSystemApp: false,
    hideIcon: false,
    blurIcon: false,
  },
  {
    id: "gmail",
    packageName: "com.google.android.gm",
    name: "Gmail",
    icon: "mail",
    isLocked: false,
    dailyLimit: 60,
    usedToday: 12,
    category: "productivity",
    isSystemApp: false,
    hideIcon: false,
    blurIcon: false,
  },
  {
    id: "linkedin",
    packageName: "com.linkedin.android",
    name: "LinkedIn",
    icon: "briefcase",
    isLocked: false,
    dailyLimit: 30,
    usedToday: 5,
    category: "productivity",
    isSystemApp: false,
    hideIcon: false,
    blurIcon: false,
  },
  {
    id: "phone",
    packageName: "com.google.android.dialer",
    name: "Phone",
    icon: "phone",
    isLocked: false,
    dailyLimit: 999,
    usedToday: 8,
    category: "utility",
    isSystemApp: true,
    hideIcon: false,
    blurIcon: false,
  },
  {
    id: "messages",
    packageName: "com.google.android.apps.messaging",
    name: "Messages",
    icon: "message-square",
    isLocked: false,
    dailyLimit: 60,
    usedToday: 15,
    category: "communication",
    isSystemApp: true,
    hideIcon: false,
    blurIcon: false,
  },
  {
    id: "calendar",
    packageName: "com.google.android.calendar",
    name: "Calendar",
    icon: "calendar",
    isLocked: false,
    dailyLimit: 999,
    usedToday: 3,
    category: "productivity",
    isSystemApp: false,
    hideIcon: false,
    blurIcon: false,
  },
]

export const useFocusStore = create<FocusState>()(
  persist(
    (set, get) => ({
      currentScreen: "welcome",
      selectedMotivations: [],
      permissions: {
        usageAccess: false,
        accessibility: false,
        homeLauncher: false,
        drawOverApps: false,
      },
      apps: defaultApps,
      installedAppsLoaded: false,
      selectedAppReason: null,
      selectedApp: null,
      timerMinutes: 5,
      timerEndTime: null,
      focusDuration: 25,
      focusAllowed: "calls-only",
      focusEndTime: null,
      insights: {
        phoneUnlocks: 47,
        totalUsage: 185,
        mostDistractedTime: "9 PM - 11 PM",
        weeklyData: [
          { day: "Mon", usage: 180 },
          { day: "Tue", usage: 220 },
          { day: "Wed", usage: 165 },
          { day: "Thu", usage: 190 },
          { day: "Fri", usage: 240 },
          { day: "Sat", usage: 280 },
          { day: "Sun", usage: 185 },
        ],
      },
      sleepSchedule: {
        start: "23:00",
        end: "06:00",
        enabled: false,
      },
      emergencyUnlockText: "",
      onboardingComplete: false,

      setScreen: (screen) => set({ currentScreen: screen }),

      toggleMotivation: (motivation) =>
        set((state) => ({
          selectedMotivations: state.selectedMotivations.includes(motivation)
            ? state.selectedMotivations.filter((m) => m !== motivation)
            : [...state.selectedMotivations, motivation],
        })),

      setPermission: (key, value) =>
        set((state) => ({
          permissions: { ...state.permissions, [key]: value },
        })),

      setSelectedAppReason: (reason) => set({ selectedAppReason: reason }),

      setSelectedApp: (appId) => set({ selectedApp: appId }),

      setTimerMinutes: (minutes) => set({ timerMinutes: minutes }),

      startAppTimer: (appId, minutes) => {
        const app = get().apps.find((a) => a.id === appId)
        if (app) {
          nativeBridge.blockApp(app.packageName, minutes)
        }
        set({
          selectedApp: appId,
          timerMinutes: minutes,
          timerEndTime: Date.now() + minutes * 60 * 1000,
        })
      },

      endAppTimer: () => set({ timerEndTime: null, selectedApp: null }),

      startFocus: () => {
        const state = get()
        const allowedPackages: string[] = []

        if (state.focusAllowed === "calls-only" || state.focusAllowed === "calls-messages") {
          allowedPackages.push("com.google.android.dialer")
        }
        if (state.focusAllowed === "calls-messages") {
          allowedPackages.push("com.google.android.apps.messaging", "com.whatsapp")
        }

        nativeBridge.startFocusMode(state.focusDuration, allowedPackages)

        set({
          focusEndTime: Date.now() + state.focusDuration * 60 * 1000,
          currentScreen: "focus-active",
        })
      },

      endFocus: () => {
        nativeBridge.endFocusMode()
        set({ focusEndTime: null, currentScreen: "home" })
      },

      setFocusDuration: (minutes) => set({ focusDuration: minutes }),

      setFocusAllowed: (allowed) => set({ focusAllowed: allowed }),

      incrementUnlocks: () =>
        set((state) => ({
          insights: { ...state.insights, phoneUnlocks: state.insights.phoneUnlocks + 1 },
        })),

      addUsageTime: (appId, minutes) =>
        set((state) => ({
          apps: state.apps.map((app) => (app.id === appId ? { ...app, usedToday: app.usedToday + minutes } : app)),
          insights: { ...state.insights, totalUsage: state.insights.totalUsage + minutes },
        })),

      updateAppLimit: (appId, limit) =>
        set((state) => ({
          apps: state.apps.map((app) => (app.id === appId ? { ...app, dailyLimit: limit } : app)),
        })),

      toggleAppLock: (appId) =>
        set((state) => ({
          apps: state.apps.map((app) => (app.id === appId ? { ...app, isLocked: !app.isLocked } : app)),
        })),

      toggleAppHide: (appId) =>
        set((state) => ({
          apps: state.apps.map((app) => (app.id === appId ? { ...app, hideIcon: !app.hideIcon } : app)),
        })),

      toggleAppBlur: (appId) =>
        set((state) => ({
          apps: state.apps.map((app) => (app.id === appId ? { ...app, blurIcon: !app.blurIcon } : app)),
        })),

      setSleepSchedule: (schedule) => {
        const newSchedule = { ...get().sleepSchedule, ...schedule }

        if (newSchedule.enabled) {
          const [startHour, startMinute] = newSchedule.start.split(":").map(Number)
          const [endHour, endMinute] = newSchedule.end.split(":").map(Number)
          nativeBridge.scheduleSleepMode(startHour, startMinute, endHour, endMinute)
        }

        set((state) => ({
          sleepSchedule: newSchedule,
        }))
      },

      setEmergencyUnlockText: (text) => set({ emergencyUnlockText: text }),

      completeOnboarding: () => set({ onboardingComplete: true, currentScreen: "home" }),

      loadInstalledApps: async () => {
        try {
          const installedApps = await nativeBridge.getInstalledApps()
          const usageStats = await nativeBridge.getUsageStats()

          const usageMap = new Map(
            usageStats.map((stat) => [stat.packageName, Math.round(stat.totalTimeInForeground / 60000)]),
          )

          const currentApps = get().apps
          const existingPackages = new Set(currentApps.map((a) => a.packageName))

          const newApps: AppData[] = installedApps
            .filter((app) => !existingPackages.has(app.packageName) && !app.isSystemApp)
            .map((app) => ({
              id: app.packageName.replace(/\./g, "-"),
              packageName: app.packageName,
              name: app.appName,
              icon: getCategoryIcon(app.category),
              iconBase64: app.icon,
              isLocked: defaultLockedPackages.includes(app.packageName),
              dailyLimit: defaultLockedPackages.includes(app.packageName) ? 30 : 60,
              usedToday: usageMap.get(app.packageName) || 0,
              category: mapCategory(app.category),
              isSystemApp: app.isSystemApp,
              hideIcon: false,
              blurIcon: defaultLockedPackages.includes(app.packageName),
            }))

          // Update existing apps with real usage
          const updatedApps = currentApps.map((app) => ({
            ...app,
            usedToday: usageMap.get(app.packageName) || app.usedToday,
          }))

          set({
            apps: [...updatedApps, ...newApps],
            installedAppsLoaded: true,
          })
        } catch (error) {
          console.error("[v0] Error loading installed apps:", error)
        }
      },

      syncUsageStats: async () => {
        try {
          const usageStats = await nativeBridge.getUsageStats()
          const unlockCount = await nativeBridge.getUnlockCount()

          const usageMap = new Map(
            usageStats.map((stat) => [stat.packageName, Math.round(stat.totalTimeInForeground / 60000)]),
          )

          const totalUsage = Array.from(usageMap.values()).reduce((sum, time) => sum + time, 0)

          set((state) => ({
            apps: state.apps.map((app) => ({
              ...app,
              usedToday: usageMap.get(app.packageName) || app.usedToday,
            })),
            insights: {
              ...state.insights,
              phoneUnlocks: unlockCount,
              totalUsage,
            },
          }))
        } catch (error) {
          console.error("[v0] Error syncing usage stats:", error)
        }
      },

      checkNativePermissions: async () => {
        try {
          const permissions = await nativeBridge.checkPermissions()
          set({
            permissions: {
              usageAccess: permissions.usageAccess,
              accessibility: permissions.accessibility,
              homeLauncher: permissions.isDefaultLauncher,
              drawOverApps: permissions.drawOverApps,
            },
          })
        } catch (error) {
          console.error("[v0] Error checking permissions:", error)
        }
      },

      requestPermission: async (type) => {
        try {
          let granted = false

          switch (type) {
            case "usageAccess":
              granted = await nativeBridge.requestUsageAccess()
              break
            case "accessibility":
              granted = await nativeBridge.requestAccessibility()
              break
            case "homeLauncher":
              granted = await nativeBridge.setAsDefaultLauncher()
              break
          }

          if (granted) {
            set((state) => ({
              permissions: { ...state.permissions, [type]: true },
            }))
          }

          return granted
        } catch (error) {
          console.error("[v0] Error requesting permission:", error)
          return false
        }
      },

      launchApp: async (packageName) => {
        const app = get().apps.find((a) => a.packageName === packageName)

        if (app?.isLocked && app.usedToday >= app.dailyLimit) {
          set({ selectedApp: app.id, currentScreen: "timer-end" })
          return false
        }

        const success = await nativeBridge.launchApp(packageName)

        if (success && app) {
          nativeBridge.vibrate(30)
        }

        return success
      },
    }),
    {
      name: "focus-os-storage",
    },
  ),
)

// Helper functions
function getCategoryIcon(category: string): string {
  const iconMap: Record<string, string> = {
    social: "users",
    entertainment: "play",
    productivity: "briefcase",
    communication: "message-circle",
    utility: "settings",
    shopping: "shopping-bag",
  }
  return iconMap[category] || "grid"
}

function mapCategory(category: string): AppData["category"] {
  const validCategories = ["social", "productivity", "communication", "entertainment", "utility", "shopping"]
  return validCategories.includes(category) ? (category as AppData["category"]) : "utility"
}
