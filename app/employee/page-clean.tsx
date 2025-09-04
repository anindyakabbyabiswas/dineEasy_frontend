"use client"

import { useAuth } from "@/hooks/use-auth"
import { useRouter } from "next/navigation"
import { useEffect, useState, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { EmployeeService } from "@/lib/employee-service"
import { 
  type EmployeeInfoResponse, 
  type EmployeeBasicUpdateRequest,
  type OrderStatsResponse,
  type PaymentStatsResponse,
  type TableStatsResponse,
  OrdersService,
  PaymentManagementService,
  TablesSessionsService
} from "@/lib/generated-api"
import { 
  Building2, Clock, CheckCircle, AlertCircle,
  ArrowUpRight, DollarSign, Utensils, PanelLeft,
  UserCog, Mail, Phone, MapPin, Calendar, Edit, Loader2
} from "lucide-react"

export default function EmployeePage() {
  const { user, isAuthenticated, isLoading } = useAuth()
  const router = useRouter()
  const [employeeInfo, setEmployeeInfo] = useState<EmployeeInfoResponse | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [orderStats, setOrderStats] = useState<OrderStatsResponse | null>(null)
  const [paymentStats, setPaymentStats] = useState<PaymentStatsResponse | null>(null)
  const [tableStats, setTableStats] = useState<TableStatsResponse | null>(null)
  const [isLoadingStats, setIsLoadingStats] = useState(true)
  const [editForm, setEditForm] = useState<EmployeeBasicUpdateRequest>({
    name: "",
    email: "",
    phone_no: "",
    address: ""
  })
  const { toast } = useToast()

  // Function to get user role badge based on role
  const getUserRoleBadge = (role?: string) => {
    switch (role) {
      case 'admin':
        return <Badge variant="outline" className="border-yellow-500 text-yellow-500">Administrator</Badge>
      case 'manager':
        return <Badge variant="outline" className="border-blue-500 text-blue-500">Manager</Badge>
      case 'chef':
        return <Badge variant="outline" className="border-green-500 text-green-500">Chef</Badge>
      default:
        return <Badge variant="outline" className="border-violet-500 text-violet-500">Staff</Badge>
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen">
      <div className="p-6">
        <h1>Employee Dashboard - Under Construction</h1>
        <p>The page is being fixed...</p>
      </div>
    </div>
  )
}
