"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { 
  ChefHat, Menu, X, Home, Settings, LogOut, Building2, 
  CreditCard, Truck, ClipboardList, Activity, Users, UtensilsCrossed
} from "lucide-react"
import { useRouter, usePathname } from "next/navigation"
import { ThemeToggle } from "@/components/theme-toggle"
import { useAuth } from "@/hooks/use-auth"
import { AuthGuard } from "@/components/auth-guard"
import type React from "react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import "@/styles/employee-dashboard.css"

interface MenuItem {
  icon: React.ComponentType<{ className?: string }>
  label: string
  href: string
  badge: number | null
}

export default function EmployeeLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [isMenuMinimized, setIsMenuMinimized] = useState(false)
  const router = useRouter()
  const pathname = usePathname()
  const { logout, user } = useAuth()
  
  const menuItems: MenuItem[] = [
    { icon: Home, label: "Dashboard", href: "/employee", badge: null },
    { icon: ClipboardList, label: "Orders", href: "/employee/orders", badge: 5 },
    { icon: UtensilsCrossed, label: "Kitchen", href: "/employee/kitchen", badge: null },
    { icon: ChefHat, label: "Menu", href: "/employee/menu", badge: null },
    { icon: Building2, label: "Tables", href: "/employee/tables", badge: null },
    { icon: CreditCard, label: "Payments", href: "/employee/payments", badge: 2 },
    { icon: Users, label: "Employee Management", href: "/employee/employee-management", badge: null },
    { icon: Truck, label: "Delivery", href: "/employee/delivery", badge: null },
    { icon: Activity, label: "Login Activity", href: "/employee/login-activity", badge: null },
    { icon: Settings, label: "Settings", href: "/employee/settings", badge: null },
  ];

  return (
    <AuthGuard requiredRole={['admin', 'manager', 'chef', 'waiter']}>
      <div className="min-h-screen flex employee-liquid-gradient">
        <aside
          className={`${isMenuMinimized ? "w-16" : "w-72"} transition-all duration-300 border-r border-border/30 flex flex-col fixed h-full z-30 employee-nav-glass`}
        >
          <div className="p-4 border-b border-border/30">
            <div className="flex items-center justify-between">
              {!isMenuMinimized && (
                <div className="flex items-center gap-2">
                  <div className="bg-gradient-to-br from-primary to-primary/70 p-2 rounded-lg">
                    <Building2 className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <span className="text-xl font-bold">DineEasy</span>
                </div>
              )}
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setIsMenuMinimized(!isMenuMinimized)}
                      className="rounded-full hover:bg-primary/10"
                    >
                      {isMenuMinimized ? <Menu className="h-5 w-5" /> : <X className="h-5 w-5" />}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="right">
                    {isMenuMinimized ? "Expand menu" : "Collapse menu"}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>

          <nav className="flex-1 p-4">
            <div className="space-y-2">
              {menuItems.filter(item => {
                // Admin-only features
                if (item.href === '/employee/delivery' || 
                    item.href === '/employee/login-activity' || 
                    item.href === '/employee/employee-management') {
                  return user?.role === 'admin';
                }
                
                // Filter based on user role
                if (user?.role === 'admin') return true;
                if (user?.role === 'chef' && (item.href === '/employee/kitchen' || item.href === '/employee/menu' || item.href === '/employee')) {
                  return true;
                }
                if (user?.role === 'waiter' && (item.href === '/employee/tables' || item.href === '/employee' || item.href === '/employee/orders')) {
                  return true;
                }
                if (user?.role === 'manager') {
                  return item.href !== '/employee/delivery' && 
                         item.href !== '/employee/login-activity' && 
                         item.href !== '/employee/employee-management';
                }
                return false;
              }).map((item) => (
                <TooltipProvider key={item.href}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant={pathname === item.href ? "secondary" : "ghost"}
                        className={`w-full ${isMenuMinimized ? "justify-center px-2" : "justify-between"} rounded-xl mb-1 group transition-all duration-200 relative overflow-hidden`}
                        onClick={() => router.push(item.href)}
                      >
                        <div className="flex items-center">
                          <div className={`${pathname === item.href ? "text-primary bg-primary/10" : "bg-muted/50 group-hover:bg-primary/10"} p-1.5 rounded-md transition-all duration-200`}>
                            <item.icon className={`h-4 w-4 ${pathname === item.href ? "text-primary" : "text-muted-foreground group-hover:text-primary"}`} />
                          </div>
                          {!isMenuMinimized && <span className="ml-3">{item.label}</span>}
                        </div>
                        {!isMenuMinimized && item.badge && (
                          <div className="bg-primary text-primary-foreground text-xs px-2 py-0.5 rounded-full">
                            {item.badge}
                          </div>
                        )}
                        {isMenuMinimized && item.badge && (
                          <div className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs w-5 h-5 flex items-center justify-center rounded-full">
                            {item.badge}
                          </div>
                        )}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="right">
                      {item.label}
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              ))}
            </div>
          </nav>

          <div className="mt-auto p-4 border-t border-border/30 space-y-3">
            {!isMenuMinimized && user && (
              <div className="flex items-center space-x-3 mb-3 p-2 rounded-lg bg-card/40">
                <div className="w-10 h-10 bg-primary/20 rounded-full grid place-items-center text-primary font-bold">
                  {typeof user.name === 'string' && user.name.length > 0 ? user.name.charAt(0).toUpperCase() : 'E'}
                </div>
                <div className="text-sm">
                  <p className="font-medium">{(user?.name as string) || 'Employee'}</p>
                  <p className="capitalize text-xs text-muted-foreground">{user?.role as string}</p>
                </div>
              </div>
            )}
            
            <div className={`flex ${isMenuMinimized ? "justify-center" : "justify-between"} items-center`}>
              <ThemeToggle />
              {!isMenuMinimized && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost" size="icon" className="rounded-full">
                        <ClipboardList className="h-5 w-5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      Recent activities
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    className={`w-full ${isMenuMinimized ? "justify-center px-2" : "justify-start"} rounded-xl text-muted-foreground hover:text-destructive bg-muted/30 hover:bg-destructive/10 border border-muted-foreground/20`}
                    onClick={logout}
                  >
                    <LogOut className="h-5 w-5" />
                    {!isMenuMinimized && <span className="ml-2">Logout</span>}
                  </Button>
                </TooltipTrigger>
                <TooltipContent side={isMenuMinimized ? "right" : "bottom"}>
                  Sign out of your account
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </aside>

        <div className={`flex-1 ${isMenuMinimized ? "ml-16" : "ml-72"}`}>
          {children}
        </div>
      </div>
    </AuthGuard>
  )
}
