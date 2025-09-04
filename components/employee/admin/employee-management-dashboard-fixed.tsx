"use client"

import { useState, useEffect, useCallback } from "react"
import { configureApiClient } from "@/lib/api-client"
import { useAuth } from "@/hooks/use-auth"
import { 
  EmployeeService, 
  EmployeeType,
  EmployeeStatus,
  type EmployeeListResponse,
  type CreateEmployeeRequest,
  type EmployeeBasicUpdateRequest,
  type EmployeeFullUpdateRequest
} from "@/lib/generated-api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog } from "@/components/ui/dialog"
import { 
  UserPlus, 
  RefreshCw,
  XCircle,
  Shield,
  UserX,
  Edit
} from "lucide-react"
import { EmployeeManagementDialog } from "../employee-management-dialog"
import { toast } from "@/hooks/use-toast"

export function EmployeeManagementDashboard() {
  const [employees, setEmployees] = useState<EmployeeListResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [apiError, setApiError] = useState<string | null>(null)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState<EmployeeListResponse | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const { isAuthenticated } = useAuth()

  // Load employees
  const loadEmployees = useCallback(async () => {
    if (!isAuthenticated) {
      setApiError('Authentication required. Please log in.')
      setEmployees([])
      setIsLoading(false)
      return
    }

    try {
      setIsLoading(true)
      setApiError(null)
      
      // Configure API client
      configureApiClient()
      
      console.log('Loading employee data...')
      const response = await EmployeeService.getEmployeesListEmployeeListGet()
      console.log('Employees loaded:', response.length)
      setEmployees(response)
      
    } catch (error) {
      console.error('Failed to load employees:', error)
      setApiError(error instanceof Error ? error.message : 'Failed to load employees')
      
      toast({
        title: "Error",
        description: "Failed to load employee data",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }, [isAuthenticated])

  // Load data on mount
  useEffect(() => {
    loadEmployees()
  }, [loadEmployees])

  // Create employee
  const handleCreateEmployee = async (data: CreateEmployeeRequest) => {
    try {
      configureApiClient()
      
      // Based on employee type, call the appropriate creation endpoint
      const isAdminOrManager = data.employee_type === EmployeeType.ADMIN || data.employee_type === EmployeeType.MANAGER
      if (isAdminOrManager) {
        await EmployeeService.createAdminOrManagerEmployeeCreateAdminManagerPost(data)
      } else {
        await EmployeeService.createStaffEmployeeCreateStaffPost(data)
      }
      
      toast({
        title: "Success",
        description: "Employee created successfully",
        variant: "default"
      })
      
      setIsCreateDialogOpen(false)
      loadEmployees() // Refresh list
    } catch (error) {
      console.error('Failed to create employee:', error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create employee",
        variant: "destructive"
      })
    }
  }

  // Update employee
  const handleUpdateEmployee = async (userId: string, data: EmployeeBasicUpdateRequest) => {
    try {
      configureApiClient()
      await EmployeeService.updateEmployeeFullByIdEmployeeFullUserIdPut(userId, data as EmployeeFullUpdateRequest)
      
      toast({
        title: "Success",
        description: "Employee updated successfully",
        variant: "default"
      })
      
      setIsEditDialogOpen(false)
      setSelectedEmployee(null)
      loadEmployees() // Refresh list
    } catch (error) {
      console.error('Failed to update employee:', error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update employee",
        variant: "destructive"
      })
    }
  }

  // Deactivate employee
  const handleDeactivateEmployee = async (userId: string) => {
    try {
      configureApiClient()
      await EmployeeService.updateEmployeeStatusByIdEmployeeStatusUserIdPut(userId, {
        status: EmployeeStatus.INACTIVE
      })
      
      toast({
        title: "Success",
        description: "Employee deactivated successfully",
        variant: "default"
      })
      
      loadEmployees() // Refresh list
    } catch (error) {
      console.error('Failed to deactivate employee:', error)
      toast({
        title: "Error",
        description: "Failed to deactivate employee",
        variant: "destructive"
      })
    }
  }

  return (
    <div className="space-y-6">
      {/* Loading State */}
      {isLoading && (
        <Card>
          <CardContent className="py-8">
            <div className="flex flex-col items-center justify-center">
              <RefreshCw className="h-8 w-8 animate-spin text-primary mb-4" />
              <p className="text-muted-foreground">Loading employee data...</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Error State */}
      {apiError && !isLoading && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="py-6">
            <div className="flex items-center gap-2">
              <XCircle className="h-5 w-5 text-red-600" />
              <div>
                <p className="font-medium text-red-800">Failed to Load Data</p>
                <p className="text-sm text-red-700">{apiError}</p>
              </div>
            </div>
            <Button 
              className="mt-4" 
              variant="outline" 
              onClick={loadEmployees}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Employee List */}
      {!isLoading && !apiError && (
        <>
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Employee Management</h2>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <UserPlus className="h-4 w-4 mr-2" />
              Add Employee
            </Button>
          </div>

          <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {employees.map((employee) => (
              <Card key={employee.user_id} className="relative">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>{employee.name}</CardTitle>
                      <CardDescription>{employee.user_id}</CardDescription>
                    </div>
                    <Badge 
                      variant={employee.status === EmployeeStatus.ACTIVE ? "default" : "secondary"}
                      className={employee.status === EmployeeStatus.ACTIVE ? "bg-green-500/10 text-green-500" : "bg-gray-500/10 text-gray-500"}
                    >
                      {employee.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Shield className="h-4 w-4" />
                      {employee.employee_type}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => {
                          setSelectedEmployee(employee)
                          setIsEditDialogOpen(true)
                        }}
                      >
                        <Edit className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                      {employee.status === EmployeeStatus.ACTIVE && (
                        <Button 
                          size="sm" 
                          variant="outline"
                          className="text-red-500 hover:text-red-600"
                          onClick={() => handleDeactivateEmployee(employee.user_id)}
                        >
                          <UserX className="h-3 w-3 mr-1" />
                          Deactivate
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* Create Employee Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <EmployeeManagementDialog 
          isOpen={isCreateDialogOpen}
          onClose={() => setIsCreateDialogOpen(false)}
          onCreateEmployee={handleCreateEmployee}
        />
      </Dialog>

      {/* Edit Employee Dialog */}
      {selectedEmployee && (
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <EmployeeManagementDialog 
            isOpen={isEditDialogOpen}
            onClose={() => {
              setIsEditDialogOpen(false)
              setSelectedEmployee(null)
            }}
            onCreateEmployee={(data: CreateEmployeeRequest) => handleUpdateEmployee(selectedEmployee.user_id, data as EmployeeBasicUpdateRequest)}
          />
        </Dialog>
      )}
    </div>
  )
}
