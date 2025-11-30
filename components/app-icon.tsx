"use client"

import type React from "react"

import { useMemo } from "react"
import {
  Camera,
  Play,
  Music,
  AtSign,
  MessageCircle,
  Mail,
  Briefcase,
  Phone,
  MessageSquare,
  Calendar,
  Users,
  Settings,
  ShoppingBag,
  Grid,
  ImageIcon,
  Map,
  Film,
  Cloud,
  CreditCard,
  Gamepad2,
  BookOpen,
  Headphones,
  Video,
  Globe,
  FileText,
  Folder,
  Clock,
} from "lucide-react"

interface AppIconProps {
  icon: string
  iconBase64?: string
  name: string
  size?: "sm" | "md" | "lg"
  blurred?: boolean
  className?: string
}

const iconComponents: Record<string, React.ComponentType<any>> = {
  camera: Camera,
  play: Play,
  music: Music,
  "at-sign": AtSign,
  "message-circle": MessageCircle,
  mail: Mail,
  briefcase: Briefcase,
  phone: Phone,
  "message-square": MessageSquare,
  calendar: Calendar,
  users: Users,
  settings: Settings,
  "shopping-bag": ShoppingBag,
  grid: Grid,
  image: ImageIcon,
  map: Map,
  film: Film,
  cloud: Cloud,
  "credit-card": CreditCard,
  gamepad2: Gamepad2,
  "book-open": BookOpen,
  headphones: Headphones,
  video: Video,
  globe: Globe,
  "file-text": FileText,
  folder: Folder,
  clock: Clock,
}

const sizeClasses = {
  sm: "w-10 h-10",
  md: "w-12 h-12",
  lg: "w-16 h-16",
}

const iconSizes = {
  sm: 18,
  md: 22,
  lg: 28,
}

export function AppIcon({ icon, iconBase64, name, size = "md", blurred, className = "" }: AppIconProps) {
  const IconComponent = iconComponents[icon] || Grid

  const content = useMemo(() => {
    if (iconBase64) {
      return (
        <img
          src={`data:image/png;base64,${iconBase64}`}
          alt={name}
          className="w-full h-full object-contain rounded-xl"
        />
      )
    }

    return <IconComponent size={iconSizes[size]} strokeWidth={1.5} className="text-foreground/70" />
  }, [iconBase64, icon, name, size])

  return (
    <div
      className={`
        ${sizeClasses[size]} 
        rounded-2xl border border-border bg-background 
        flex items-center justify-center 
        shadow-soft transition-all
        ${blurred ? "opacity-50 blur-[1px]" : ""}
        ${className}
      `}
    >
      {content}
    </div>
  )
}
