"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ChefHat, Menu, X, Home, Users, Settings, LogOut, Building2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { ThemeToggle } from "@/components/theme-toggle"
import { useAuth } from "@/hooks/use-auth"
import { AuthGuard } from "@/components/auth-guard"
import type React from "react"

export default function EmployeeLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [isMenuMinimized, setIsMenuMinimized] = useState(false)
  const router = useRouter()
  const { logout, user } = useAuth()

  const menuItems = [
    { icon: Home, label: "Dashboard", href: "/employee" },
    { icon: Users, label: "Orders", href: "/employee/orders" },
    { icon: ChefHat, label: "Menu", href: "/employee/menu" },
    { icon: Building2, label: "Tables", href: "/employee/tables" },
    { icon: Settings, label: "Settings", href: "/employee/settings" },
  ]

  return (
    <AuthGuard requiredRole={['admin', 'manager', 'chef', 'waiter']}>
      <div className="min-h-screen bg-gradient-to-br from-background via-card to-muted flex">
        <aside
          className={`${isMenuMinimized ? "w-16" : "w-64"} transition-all duration-300 backdrop-blur-md bg-card/80 border-r border-border/50 flex flex-col`}
        >
          <div className="p-4 border-b border-border/50">
            <div className="flex items-center justify-between">
              {!isMenuMinimized && (
                <div className="flex items-center gap-2">
                  <Building2 className="h-8 w-8 text-primary" />
                  <span className="text-xl font-bold">Employee Portal</span>
                </div>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMenuMinimized(!isMenuMinimized)}
                className="rounded-full"
              >
                {isMenuMinimized ? <Menu className="h-5 w-5" /> : <X className="h-5 w-5" />}
              </Button>
            </div>
          </div>

          <nav className="flex-1 p-4">
            <div className="space-y-2">
              {menuItems.map((item) => (
                <Button
                  key={item.href}
                  variant="ghost"
                  className={`w-full ${isMenuMinimized ? "justify-center px-2" : "justify-start"} rounded-xl`}
                  onClick={() => router.push(item.href)}
                >
                  <item.icon className="h-5 w-5" />
                  {!isMenuMinimized && <span className="ml-2">{item.label}</span>}
                </Button>
              ))}
            </div>
          </nav>

          <div className="p-4 border-t border-border/50 space-y-2">
            {!isMenuMinimized && user && (
              <div className="text-sm text-muted-foreground mb-2">
                <p className="font-medium">{user.name || 'Employee'}</p>
                <p className="capitalize">{user.role}</p>
              </div>
            )}
            
            <div className={`flex ${isMenuMinimized ? "justify-center" : "justify-start"}`}>
              <ThemeToggle />
            </div>

            <Button
              variant="ghost"
              className={`w-full ${isMenuMinimized ? "justify-center px-2" : "justify-start"} rounded-xl text-muted-foreground hover:text-muted-foreground bg-muted/30 hover:bg-muted/50 border border-muted-foreground/20`}
              onClick={logout}
            >
              <LogOut className="h-5 w-5 opacity-60" />
              {!isMenuMinimized && <span className="ml-2 opacity-60">Logout</span>}
            </Button>
          </div>
        </aside>

        <main className="flex-1">{children}</main>
      </div>
    </AuthGuard>
  )
}
