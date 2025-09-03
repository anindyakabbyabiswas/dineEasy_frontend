"use client"

import { useAuth } from "@/hooks/use-auth"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { AdminEmployeeManagement } from "@/components/admin/admin-employee-management"
import { AdminMenuManagement } from "@/components/admin/admin-menu-management"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Shield, Crown, ChefHat, Coffee, Users, Menu } from "lucide-react"

export default function EmployeePage() {
  const { user, isAuthenticated, isLoading } = useAuth()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState("dashboard")

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login')
    }
  }, [isAuthenticated, isLoading, router])

  if (isLoading) {
    return <div className="flex justify-center items-center min-h-screen">Loading...</div>
  }

  if (!isAuthenticated) {
    return null
  }

  const getUserRoleIcon = (role?: string) => {
    switch (role) {
      case 'admin':
        return <Crown className="h-5 w-5" />
      case 'manager':
        return <Shield className="h-5 w-5" />
      case 'chef':
        return <ChefHat className="h-5 w-5" />
      default:
        return <Coffee className="h-5 w-5" />
    }
  }

  const getUserRoleBadge = (role?: string) => {
    switch (role) {
      case 'admin':
        return <Badge variant="default" className="bg-yellow-500">Admin</Badge>
      case 'manager':
        return <Badge variant="default" className="bg-blue-500">Manager</Badge>
      case 'chef':
        return <Badge variant="default" className="bg-green-500">Chef</Badge>
      default:
        return <Badge variant="secondary">Staff</Badge>
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Employee Dashboard</h1>
            <p className="text-muted-foreground">Manage your restaurant operations</p>
          </div>
          
          <Card className="w-auto">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                {getUserRoleIcon(user?.role)}
                <div>
                  <p className="font-medium">{(user?.name as string) || 'Employee'}</p>
                  <div className="flex items-center space-x-2">
                    {getUserRoleBadge(user?.role)}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Admin Dashboard with Tabs */}
        {user?.role === 'admin' && (
          <div className="space-y-6">
            {/* Tab Navigation */}
            <div className="flex space-x-1 bg-muted p-1 rounded-lg">
              <Button
                variant={activeTab === "dashboard" ? "default" : "ghost"}
                onClick={() => setActiveTab("dashboard")}
                className="flex-1"
              >
                <Shield className="mr-2 h-4 w-4" />
                Dashboard
              </Button>
              <Button
                variant={activeTab === "employees" ? "default" : "ghost"}
                onClick={() => setActiveTab("employees")}
                className="flex-1"
              >
                <Users className="mr-2 h-4 w-4" />
                Employees
              </Button>
              <Button
                variant={activeTab === "menu" ? "default" : "ghost"}
                onClick={() => setActiveTab("menu")}
                className="flex-1"
              >
                <Menu className="mr-2 h-4 w-4" />
                Menu Items
              </Button>
            </div>

            {/* Tab Content */}
            {activeTab === "dashboard" && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Crown className="h-5 w-5 text-yellow-500" />
                      <span>Admin Control</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">Manage all restaurant operations and staff</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Shield className="h-5 w-5" />
                      <span>Orders</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">View and manage customer orders</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <ChefHat className="h-5 w-5" />
                      <span>Menu Items</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">Browse and update menu items</p>
                  </CardContent>
                </Card>
              </div>
            )}

            {activeTab === "employees" && <AdminEmployeeManagement />}
            {activeTab === "menu" && <AdminMenuManagement />}
          </div>
        )}

        {/* Regular Employee Features */}
        {user?.role !== 'admin' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Coffee className="h-5 w-5" />
                  <span>Quick Actions</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Access your daily tasks and operations</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Shield className="h-5 w-5" />
                  <span>Orders</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">View and manage customer orders</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <ChefHat className="h-5 w-5" />
                  <span>Menu Items</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Browse and update menu items</p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
