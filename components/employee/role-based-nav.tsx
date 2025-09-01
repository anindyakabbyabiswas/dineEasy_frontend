"use client"
import { Button } from "@/components/ui/button"
import { ClipboardList, Users, Calendar, CreditCard, BarChart3, Settings, Utensils } from "lucide-react"

interface RoleBasedNavProps {
  role: "admin" | "manager" | "chef" | "waiter"
  activeTab: string
  onTabChange: (tab: string) => void
}

export function RoleBasedNav({ role, activeTab, onTabChange }: RoleBasedNavProps) {
  const getNavItems = () => {
    const baseItems = [{ id: "orders", label: "Orders", icon: ClipboardList }]

    switch (role) {
      case "admin":
        return [
          ...baseItems,
          { id: "employees", label: "Staff", icon: Users },
          { id: "menu", label: "Menu", icon: Utensils },
          { id: "tables", label: "Tables", icon: Calendar },
          { id: "payments", label: "Payments", icon: CreditCard },
          { id: "analytics", label: "Analytics", icon: BarChart3 },
          { id: "settings", label: "Settings", icon: Settings },
        ]
      case "manager":
        return [
          ...baseItems,
          { id: "employees", label: "Staff", icon: Users },
          { id: "menu", label: "Menu", icon: Utensils },
          { id: "tables", label: "Tables", icon: Calendar },
          { id: "payments", label: "Payments", icon: CreditCard },
          { id: "analytics", label: "Analytics", icon: BarChart3 },
        ]
      case "chef":
        return [...baseItems, { id: "menu", label: "Menu", icon: Utensils }]
      case "waiter":
        return [
          ...baseItems,
          { id: "tables", label: "Tables", icon: Calendar },
          { id: "payments", label: "Payments", icon: CreditCard },
        ]
      default:
        return baseItems
    }
  }

  const navItems = getNavItems()

  return (
    <nav className="flex gap-2 mb-6">
      {navItems.map((item) => {
        const Icon = item.icon
        return (
          <Button
            key={item.id}
            variant={activeTab === item.id ? "default" : "outline"}
            onClick={() => onTabChange(item.id)}
            className="flex items-center gap-2"
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </Button>
        )
      })}
    </nav>
  )
}
