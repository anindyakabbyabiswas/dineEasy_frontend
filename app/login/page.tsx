"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { CustomerLogin } from '@/components/customer/customer-login'
import { EmployeeLogin } from '@/components/employee/employee-login'
import { ChefHat, Users, Building2 } from 'lucide-react'

export default function LoginPage() {
  const [loginType, setLoginType] = useState<'select' | 'customer' | 'employee'>('select')

  if (loginType === 'customer') {
    return <CustomerLogin />
  }

  if (loginType === 'employee') {
    return <EmployeeLogin />
  }

  return (
    <div className="min-h-screen flex items-center justify-center liquid-gradient p-4">
      <Card className="w-full max-w-md liquid-card border-0 scale-in">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center floating-element">
            <div className="morphing-blob w-20 h-20 flex items-center justify-center">
              <ChefHat className="h-10 w-10 text-white" />
            </div>
          </div>
          <div>
            <CardTitle className="text-3xl font-bold theme-text glow-text liquid-text">Welcome to DineEASY</CardTitle>
            <CardDescription className="theme-text-muted">
              Choose your login type to continue
            </CardDescription>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <Button
            size="lg"
            className="w-full h-16 text-lg liquid-button border-0 text-white font-semibold ripple-effect"
            onClick={() => setLoginType('customer')}
          >
            <Users className="h-6 w-6 mr-3" />
            Customer Login
          </Button>
          
          <Button
            size="lg"
            className="w-full h-16 text-lg liquid-button border-0 text-white font-semibold ripple-effect"
            onClick={() => setLoginType('employee')}
          >
            <Building2 className="h-6 w-6 mr-3" />
            Employee Login
          </Button>
          
        </CardContent>
      </Card>
    </div>
  )
}
