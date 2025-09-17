"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import {
  Home,
  Users,
  MapPin,
  FileText,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from "lucide-react"
import clsx from "clsx"
import { signIn, signOut, useSession } from "next-auth/react"
import Image from "next/image"
import { useRouter } from "next/router"

const navItems = [
  { name: "Dashboard", href: "/", icon: Home },
  { name: "Customers", href: "/customers", icon: Users },
  { name: "Locations", href: "/locations", icon: MapPin },
  { name: "Daily Entries", href: "/entries", icon: FileText },
  { name: "Expenses", href: "/expenses", icon: FileText },
  { name: "User", href: "/users", icon: Users },
]

export default function Sidebar() {
  const { data: session,status } = useSession()
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
// Filtered navItems based on role
const filteredNavItems = navItems.filter((item) => {
  // If not logged in, hide all navigation
  if (!session?.user) return false

  // If user role is USER, hide the "User" page
  if (session.user.role === "USER" && item.name === "User") {
    return false
  }

  // If user role is ADMIN, allow everything
  return true
})

  return (
    <>
      {/* Mobile top bar */}
      <div className="md:hidden flex items-center justify-between bg-gray-900 text-white p-2">
        {/* <Image
          src="/footer-logo.png"
          alt="Company Logo"
          width={160}
          height={50}
          className="h-auto w-auto max-w-[140px]"
          priority
        /> */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-md hover:bg-gray-800"
        >
          {mobileOpen ? <X className="w-6 h-6 " /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={clsx(
          "fixed md:static top-0 left-0 h-full md:h-screen bg-gray-900 text-gray-100 flex flex-col transition-all duration-300 z-40",
          collapsed ? "w-20" : "w-64",
          mobileOpen
            ? "translate-x-0"
            : "-translate-x-full md:translate-x-0"
        )}
      >
        {/* Header (desktop only) */}
        <div className="hidden md:flex items-center justify-between p-4 border-b border-gray-700">
          {!collapsed && (
            <Image
              src="/logo.png"
              alt="Company Logo"
              width={180}
              height={50}
              className="h-auto w-auto max-w-[150px]"
              priority
            />
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1 rounded-md hover:bg-gray-800"
          >
            {collapsed ? (
              <ChevronRight className="w-5 h-5" />
            ) : (
              <ChevronLeft className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {filteredNavItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={clsx(
                  "flex items-center px-3 py-2 rounded-lg transition group ",
                  isActive
                    ? "bg-gray-700 text-white"
                    : "text-gray-400 hover:bg-gray-800 hover:text-white"
                )}
              >
                <Icon className="w-5 h-5 shrink-0" />
                {!collapsed && (
                  <span className="ml-3 truncate">{item.name}</span>
                )}
              </Link>
            )
          })}
        </nav>

        {/* Auth Section */}
        <div className="mt-auto pt-4 border-t border-gray-700 flex flex-col items-center gap-2 p-4">
          {session ? (
            <>
              {!collapsed && (
                <p className="text-xs text-center text-gray-300">
                  Logged in as <span className="font-medium">{session.user?.email}</span>
                </p>
              )}
              <button
                onClick={() => signOut()}
                className={clsx(
                  "flex items-center justify-center rounded bg-red-500 hover:bg-red-600 text-white w-full py-2",
                  collapsed && "w-10 h-10 p-0"
                )}
              >
                {collapsed ? <X className="w-5 h-5" /> : "Logout"}
              </button>
            </>
          ) : (
            <>
              {!collapsed && (
                <p className="text-xs text-center text-gray-300">
                  You are not logged in
                </p>
              )}
              <button
                onClick={() => signIn()}
                className={clsx(
                  "flex items-center justify-center rounded bg-blue-500 hover:bg-blue-600 text-white w-full py-2",
                  collapsed && "w-10 h-10 p-0"
                )}
              >
                {collapsed ? <Users className="w-5 h-5" /> : "Login"}
              </button>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-700 text-sm text-gray-400 text-center">
          {!collapsed ? "© 2025 kwikairsolutions" : "©"}
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
    </>
  )
}
