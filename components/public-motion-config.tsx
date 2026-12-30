"use client"

import type { ReactNode } from "react"
import { MotionConfig } from "framer-motion"
import { usePathname } from "next/navigation"

export function PublicMotionConfig({ children }: { children: ReactNode }) {
  const pathname = usePathname()

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return children
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="public-theme">{children}</div>
    </MotionConfig>
  )
}
