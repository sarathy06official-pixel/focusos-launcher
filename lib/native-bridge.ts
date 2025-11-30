/**
 * Native Bridge for FocusOS Android Launcher
 * Handles communication between web app and native Android code
 */

// Types for installed apps from Android
export interface InstalledApp {
  packageName: string
  appName: string
  icon: string // Base64 encoded icon
  isSystemApp: boolean
  category: string
  lastUsed: number
}

// Types for usage stats
export interface UsageStats {
  packageName: string
  totalTimeInForeground: number // milliseconds
  lastTimeUsed: number
  launchCount: number
}

// Types for permissions
export interface PermissionStatus {
  usageAccess: boolean
  accessibility: boolean
  isDefaultLauncher: boolean
  drawOverApps: boolean
  notifications: boolean
}

// Check if running in Capacitor/native environment
export function isNativeApp(): boolean {
  return typeof window !== "undefined" && (window as any).Capacitor !== undefined
}

// Native bridge interface
class NativeBridge {
  private capacitor: any

  constructor() {
    if (typeof window !== "undefined") {
      this.capacitor = (window as any).Capacitor
    }
  }

  // Check if native plugins are available
  isAvailable(): boolean {
    return this.capacitor?.isNativePlatform?.() ?? false
  }

  // Get all installed apps from device
  async getInstalledApps(): Promise<InstalledApp[]> {
    if (!this.isAvailable()) {
      console.log("[v0] Running in web mode - returning mock apps")
      return this.getMockApps()
    }

    try {
      const { FocusOSPlugin } = this.capacitor.Plugins
      const result = await FocusOSPlugin.getInstalledApps()
      return result.apps
    } catch (error) {
      console.error("[v0] Error getting installed apps:", error)
      return this.getMockApps()
    }
  }

  // Launch an app by package name
  async launchApp(packageName: string): Promise<boolean> {
    if (!this.isAvailable()) {
      console.log("[v0] Web mode - cannot launch app:", packageName)
      return false
    }

    try {
      const { FocusOSPlugin } = this.capacitor.Plugins
      await FocusOSPlugin.launchApp({ packageName })
      return true
    } catch (error) {
      console.error("[v0] Error launching app:", error)
      return false
    }
  }

  // Get usage statistics for all apps
  async getUsageStats(days = 1): Promise<UsageStats[]> {
    if (!this.isAvailable()) {
      return this.getMockUsageStats()
    }

    try {
      const { FocusOSPlugin } = this.capacitor.Plugins
      const result = await FocusOSPlugin.getUsageStats({ days })
      return result.stats
    } catch (error) {
      console.error("[v0] Error getting usage stats:", error)
      return this.getMockUsageStats()
    }
  }

  // Check all permission statuses
  async checkPermissions(): Promise<PermissionStatus> {
    if (!this.isAvailable()) {
      return {
        usageAccess: false,
        accessibility: false,
        isDefaultLauncher: false,
        drawOverApps: false,
        notifications: false,
      }
    }

    try {
      const { FocusOSPlugin } = this.capacitor.Plugins
      return await FocusOSPlugin.checkPermissions()
    } catch (error) {
      console.error("[v0] Error checking permissions:", error)
      return {
        usageAccess: false,
        accessibility: false,
        isDefaultLauncher: false,
        drawOverApps: false,
        notifications: false,
      }
    }
  }

  // Request usage access permission
  async requestUsageAccess(): Promise<boolean> {
    if (!this.isAvailable()) return false

    try {
      const { FocusOSPlugin } = this.capacitor.Plugins
      const result = await FocusOSPlugin.requestUsageAccess()
      return result.granted
    } catch (error) {
      console.error("[v0] Error requesting usage access:", error)
      return false
    }
  }

  // Request accessibility service
  async requestAccessibility(): Promise<boolean> {
    if (!this.isAvailable()) return false

    try {
      const { FocusOSPlugin } = this.capacitor.Plugins
      const result = await FocusOSPlugin.requestAccessibility()
      return result.granted
    } catch (error) {
      console.error("[v0] Error requesting accessibility:", error)
      return false
    }
  }

  // Set as default launcher
  async setAsDefaultLauncher(): Promise<boolean> {
    if (!this.isAvailable()) return false

    try {
      const { FocusOSPlugin } = this.capacitor.Plugins
      const result = await FocusOSPlugin.setAsDefaultLauncher()
      return result.success
    } catch (error) {
      console.error("[v0] Error setting as default launcher:", error)
      return false
    }
  }

  // Block an app (requires accessibility service)
  async blockApp(packageName: string, durationMinutes: number): Promise<boolean> {
    if (!this.isAvailable()) return false

    try {
      const { FocusOSPlugin } = this.capacitor.Plugins
      await FocusOSPlugin.blockApp({ packageName, durationMinutes })
      return true
    } catch (error) {
      console.error("[v0] Error blocking app:", error)
      return false
    }
  }

  // Unblock an app
  async unblockApp(packageName: string): Promise<boolean> {
    if (!this.isAvailable()) return false

    try {
      const { FocusOSPlugin } = this.capacitor.Plugins
      await FocusOSPlugin.unblockApp({ packageName })
      return true
    } catch (error) {
      console.error("[v0] Error unblocking app:", error)
      return false
    }
  }

  // Start focus mode (blocks all apps except allowed)
  async startFocusMode(durationMinutes: number, allowedPackages: string[]): Promise<boolean> {
    if (!this.isAvailable()) return true // Simulate success in web mode

    try {
      const { FocusOSPlugin } = this.capacitor.Plugins
      await FocusOSPlugin.startFocusMode({ durationMinutes, allowedPackages })
      return true
    } catch (error) {
      console.error("[v0] Error starting focus mode:", error)
      return false
    }
  }

  // End focus mode
  async endFocusMode(): Promise<boolean> {
    if (!this.isAvailable()) return true

    try {
      const { FocusOSPlugin } = this.capacitor.Plugins
      await FocusOSPlugin.endFocusMode()
      return true
    } catch (error) {
      console.error("[v0] Error ending focus mode:", error)
      return false
    }
  }

  // Schedule sleep mode
  async scheduleSleepMode(
    startHour: number,
    startMinute: number,
    endHour: number,
    endMinute: number,
  ): Promise<boolean> {
    if (!this.isAvailable()) return true

    try {
      const { FocusOSPlugin } = this.capacitor.Plugins
      await FocusOSPlugin.scheduleSleepMode({ startHour, startMinute, endHour, endMinute })
      return true
    } catch (error) {
      console.error("[v0] Error scheduling sleep mode:", error)
      return false
    }
  }

  // Get phone unlock count today
  async getUnlockCount(): Promise<number> {
    if (!this.isAvailable()) return 47 // Mock value

    try {
      const { FocusOSPlugin } = this.capacitor.Plugins
      const result = await FocusOSPlugin.getUnlockCount()
      return result.count
    } catch (error) {
      console.error("[v0] Error getting unlock count:", error)
      return 0
    }
  }

  // Vibrate for haptic feedback
  async vibrate(duration = 50): Promise<void> {
    if (!this.isAvailable()) return

    try {
      const { Haptics } = this.capacitor.Plugins
      await Haptics?.vibrate?.({ duration })
    } catch (error) {
      // Haptics not critical, ignore errors
    }
  }

  // Mock data for web development
  private getMockApps(): InstalledApp[] {
    return [
      {
        packageName: "com.instagram.android",
        appName: "Instagram",
        icon: "",
        isSystemApp: false,
        category: "social",
        lastUsed: Date.now(),
      },
      {
        packageName: "com.google.android.youtube",
        appName: "YouTube",
        icon: "",
        isSystemApp: false,
        category: "entertainment",
        lastUsed: Date.now(),
      },
      {
        packageName: "com.zhiliaoapp.musically",
        appName: "TikTok",
        icon: "",
        isSystemApp: false,
        category: "social",
        lastUsed: Date.now(),
      },
      {
        packageName: "com.twitter.android",
        appName: "X",
        icon: "",
        isSystemApp: false,
        category: "social",
        lastUsed: Date.now(),
      },
      {
        packageName: "com.whatsapp",
        appName: "WhatsApp",
        icon: "",
        isSystemApp: false,
        category: "communication",
        lastUsed: Date.now(),
      },
      {
        packageName: "com.google.android.gm",
        appName: "Gmail",
        icon: "",
        isSystemApp: false,
        category: "productivity",
        lastUsed: Date.now(),
      },
      {
        packageName: "com.linkedin.android",
        appName: "LinkedIn",
        icon: "",
        isSystemApp: false,
        category: "productivity",
        lastUsed: Date.now(),
      },
      {
        packageName: "com.google.android.dialer",
        appName: "Phone",
        icon: "",
        isSystemApp: true,
        category: "utility",
        lastUsed: Date.now(),
      },
      {
        packageName: "com.google.android.apps.messaging",
        appName: "Messages",
        icon: "",
        isSystemApp: true,
        category: "communication",
        lastUsed: Date.now(),
      },
      {
        packageName: "com.google.android.calendar",
        appName: "Calendar",
        icon: "",
        isSystemApp: false,
        category: "productivity",
        lastUsed: Date.now(),
      },
      {
        packageName: "com.spotify.music",
        appName: "Spotify",
        icon: "",
        isSystemApp: false,
        category: "entertainment",
        lastUsed: Date.now(),
      },
      {
        packageName: "com.netflix.mediaclient",
        appName: "Netflix",
        icon: "",
        isSystemApp: false,
        category: "entertainment",
        lastUsed: Date.now(),
      },
      {
        packageName: "com.snapchat.android",
        appName: "Snapchat",
        icon: "",
        isSystemApp: false,
        category: "social",
        lastUsed: Date.now(),
      },
      {
        packageName: "com.facebook.katana",
        appName: "Facebook",
        icon: "",
        isSystemApp: false,
        category: "social",
        lastUsed: Date.now(),
      },
      {
        packageName: "com.google.android.apps.maps",
        appName: "Maps",
        icon: "",
        isSystemApp: false,
        category: "utility",
        lastUsed: Date.now(),
      },
      {
        packageName: "com.amazon.mShop.android.shopping",
        appName: "Amazon",
        icon: "",
        isSystemApp: false,
        category: "shopping",
        lastUsed: Date.now(),
      },
      {
        packageName: "com.google.android.apps.photos",
        appName: "Photos",
        icon: "",
        isSystemApp: false,
        category: "utility",
        lastUsed: Date.now(),
      },
      {
        packageName: "com.google.android.apps.docs",
        appName: "Drive",
        icon: "",
        isSystemApp: false,
        category: "productivity",
        lastUsed: Date.now(),
      },
    ]
  }

  private getMockUsageStats(): UsageStats[] {
    return [
      {
        packageName: "com.instagram.android",
        totalTimeInForeground: 22 * 60 * 1000,
        lastTimeUsed: Date.now(),
        launchCount: 15,
      },
      {
        packageName: "com.google.android.youtube",
        totalTimeInForeground: 38 * 60 * 1000,
        lastTimeUsed: Date.now(),
        launchCount: 8,
      },
      {
        packageName: "com.zhiliaoapp.musically",
        totalTimeInForeground: 15 * 60 * 1000,
        lastTimeUsed: Date.now(),
        launchCount: 12,
      },
      {
        packageName: "com.twitter.android",
        totalTimeInForeground: 8 * 60 * 1000,
        lastTimeUsed: Date.now(),
        launchCount: 6,
      },
      { packageName: "com.whatsapp", totalTimeInForeground: 25 * 60 * 1000, lastTimeUsed: Date.now(), launchCount: 45 },
    ]
  }
}

// Singleton instance
export const nativeBridge = new NativeBridge()
