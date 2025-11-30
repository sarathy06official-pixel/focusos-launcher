"use client"

import type { ReactNode } from "react"

interface MobileFrameProps {
  children: ReactNode
  showStatusBar?: boolean
}

export function MobileFrame({ children, showStatusBar = true }: MobileFrameProps) {
  const now = new Date()
  const time = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: false })

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {showStatusBar && (
        <div className="flex items-center justify-between px-6 py-3 text-sm font-medium text-foreground/80">
          <span>{time}</span>
          <div className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 3C7.46 3 3.34 4.78.29 7.67c-.18.18-.29.43-.29.71 0 .28.11.53.29.71l11.29 11.29c.39.39 1.02.39 1.41 0l11.29-11.29c.19-.19.29-.44.29-.71 0-.28-.1-.53-.29-.71C21.66 4.78 17.54 3 12 3z" />
            </svg>
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M2 22h20V2z" />
            </svg>
            <div className="flex items-center ml-1">
              <div className="w-6 h-3 border border-current rounded-sm relative">
                <div className="absolute inset-0.5 bg-current rounded-xs" style={{ width: "75%" }} />
              </div>
            </div>
          </div>
        </div>
      )}
      <div className="flex-1 flex flex-col overflow-hidden">{children}</div>
    </div>
  )
}
