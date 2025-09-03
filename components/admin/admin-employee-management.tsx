"use client"

import { useState, useEffect, useCallback } from "react"
import { useAuth } from "@/hooks/use-auth"
import { 
  EmployeeService, 
  EmployeeType,
  EmployeeStatus,
  type EmployeeListResponse,
  type CreateEmployeeRequest,
  type EmployeeInfoResponse,
  type EmployeeFullUpdateRequest
} from "@/lib/generated-api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { 
  UserPlus, 
  Edit,
  Eye, 
  Shield, 
  Crown, 
  ChefHat, 
  Coffee,
  CheckCircle,
  XCircle,
  Loader2
} from "lucide-react"
import { toast } from "@/hooks/use-toast"

export function AdminEmployeeManagement() {
  const { user } = useAuth()
  const [employees, setEmployees] = useState<EmployeeListResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [createForm, setCreateForm] = useState<CreateEmployeeRequest>({
    email: "",
    name: "",
    password: "",
    phone_no: "",
    employee_type: EmployeeType.WAITER,
    nid: "",
    address: "",
    dob: ""
  })
  const [selectedEmployee, setSelectedEmployee] = useState<EmployeeListResponse | null>(null)
  const [selectedEmployeeDetail, setSelectedEmployeeDetail] = useState<EmployeeInfoResponse | null>(null)
  const [updateForm, setUpdateForm] = useState<EmployeeFullUpdateRequest>({})
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showViewDialog, setShowViewDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [isLoadingDetail, setIsLoadingDetail] = useState(false)

  // Load employees
  const loadEmployees = useCallback(async () => {
    try {
      setIsLoading(true)
      console.log('🔄 Loading employees...')
      const employeesList = await EmployeeService.getEmployeesListEmployeeListGet()
      console.log('✅ Employees loaded:', employeesList)
      setEmployees(employeesList)
    } catch (error) {
      console.error('❌ Error loading employees:', error)
      toast({
        title: "Error",
        description: "Failed to load employees. Please try again.",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadEmployees()
  }, [loadEmployees])

  // Create employee
  const createEmployee = async () => {
    try {
      console.log('🔄 Creating employee:', createForm)
      
      if (createForm.employee_type === EmployeeType.ADMIN || createForm.employee_type === EmployeeType.MANAGER) {
        await EmployeeService.createAdminOrManagerEmployeeCreateAdminManagerPost(createForm)
      } else {
        await EmployeeService.createStaffEmployeeCreateStaffPost(createForm)
      }
      
      console.log('✅ Employee created successfully')
      toast({
        title: "Success",
        description: "Employee created successfully"
      })
      
      setShowCreateDialog(false)
      setCreateForm({
        email: "",
        name: "",
        password: "",
        phone_no: "",
        employee_type: EmployeeType.WAITER,
        nid: "",
        address: "",
        dob: ""
      })
      loadEmployees()
    } catch (error) {
      console.error('❌ Error creating employee:', error)
      toast({
        title: "Error",
        description: "Failed to create employee. Please try again.",
        variant: "destructive"
      })
    }
  }

  // Toggle employee status
  const toggleEmployeeStatus = async (employee: EmployeeListResponse) => {
    try {
      const newStatus = employee.status === EmployeeStatus.ACTIVE 
        ? EmployeeStatus.INACTIVE 
        : EmployeeStatus.ACTIVE
      
      console.log('🔄 Updating employee status:', employee.user_id, newStatus)
      
      await EmployeeService.updateEmployeeStatusByIdEmployeeStatusUserIdPut(
        employee.user_id,
        { status: newStatus }
      )
      
      console.log('✅ Employee status updated')
      toast({
        title: "Success",
        description: `Employee status updated to ${newStatus.toLowerCase()}`
      })
      
      setEmployees(employees.map(emp => 
        emp.user_id === employee.user_id ? { ...emp, status: newStatus } : emp
      ))
    } catch (error) {
      console.error('❌ Error updating employee status:', error)
      toast({
        title: "Error",
        description: "Failed to update employee status. Please try again.",
        variant: "destructive"
      })
    }
  }

  // Load detailed employee information
  const loadEmployeeDetail = async (userId: string) => {
    try {
      setIsLoadingDetail(true)
      console.log('🔄 Loading employee detail:', userId)
      const employeeDetail = await EmployeeService.getEmployeeInfoByIdEmployeeInfoUserIdGet(userId)
      console.log('✅ Employee detail loaded:', employeeDetail)
      setSelectedEmployeeDetail(employeeDetail)
      return employeeDetail
    } catch (error) {
      console.error('❌ Error loading employee detail:', error)
      toast({
        title: "Error",
        description: "Failed to load employee details. Please try again.",
        variant: "destructive"
      })
      return null
    } finally {
      setIsLoadingDetail(false)
    }
  }

  // Open edit dialog with employee details
  const openEditDialog = async (employee: EmployeeListResponse) => {
    setSelectedEmployee(employee)
    const detail = await loadEmployeeDetail(employee.user_id)
    if (detail) {
      setUpdateForm({
        name: detail.name,
        email: detail.email,
        phone_no: detail.phone_no,
        nid: detail.nid,
        address: detail.address,
        status: detail.status,
        employee_type: detail.employee_type,
        profile_pic_link: detail.profile_pic_link
      })
      setShowEditDialog(true)
    }
  }

  // Update employee
  const updateEmployee = async () => {
    if (!selectedEmployee) return
    
    try {
      console.log('🔄 Updating employee:', selectedEmployee.user_id, updateForm)
      
      await EmployeeService.updateEmployeeFullByIdEmployeeFullUserIdPut(
        selectedEmployee.user_id,
        updateForm
      )
      
      console.log('✅ Employee updated successfully')
      toast({
        title: "Success",
        description: "Employee updated successfully"
      })
      
      setShowEditDialog(false)
      setSelectedEmployee(null)
      setSelectedEmployeeDetail(null)
      setUpdateForm({})
      loadEmployees()
    } catch (error) {
      console.error('❌ Error updating employee:', error)
      toast({
        title: "Error",
        description: "Failed to update employee. Please try again.",
        variant: "destructive"
      })
    }
  }

  // Helper functions
  const getEmployeeTypeIcon = (type: EmployeeType | null) => {
    switch (type) {
      case EmployeeType.ADMIN:
        return <Crown className="h-4 w-4" />
      case EmployeeType.MANAGER:
        return <Shield className="h-4 w-4" />
      case EmployeeType.CHEF:
        return <ChefHat className="h-4 w-4" />
      default:
        return <Coffee className="h-4 w-4" />
    }
  }

  const getStatusBadgeVariant = (status: EmployeeStatus) => {
    switch (status) {
      case EmployeeStatus.ACTIVE:
        return "default"
      case EmployeeStatus.INACTIVE:
        return "secondary"
      case EmployeeStatus.TERMINATED:
        return "destructive"
      case EmployeeStatus.ON_LEAVE:
        return "outline"
      default:
        return "secondary"
    }
  }

  const getStatusIcon = (status: EmployeeStatus) => {
    return status === EmployeeStatus.ACTIVE ? (
      <CheckCircle className="h-4 w-4 text-green-500" />
    ) : (
      <XCircle className="h-4 w-4 text-red-500" />
    )
  }

  // Access control
  if (user?.role !== 'admin') {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <Shield className="h-12 w-12 mx-auto mb-4 text-red-500" />
          <h3 className="text-lg font-semibold mb-2">Access Denied</h3>
          <p className="text-muted-foreground">You need admin privileges to access employee management.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Employee Management</h1>
          <p className="text-muted-foreground">Manage restaurant employees and their roles</p>
        </div>
        
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="h-4 w-4 mr-2" />
              Add Employee
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Create New Employee</DialogTitle>
              <DialogDescription>
                Add a new employee to the restaurant staff
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="create-name">Full Name</Label>
                <Input
                  id="create-name"
                  value={createForm.name}
                  onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                  placeholder="John Doe"
                />
              </div>
              
              <div>
                <Label htmlFor="create-email">Email</Label>
                <Input
                  id="create-email"
                  type="email"
                  value={createForm.email || ""}
                  onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                  placeholder="john@example.com"
                />
              </div>
              
              <div>
                <Label htmlFor="create-password">Password</Label>
                <Input
                  id="create-password"
                  type="password"
                  value={createForm.password || ""}
                  onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                  placeholder="********"
                />
              </div>
              
              <div>
                <Label htmlFor="create-phone">Phone Number</Label>
                <Input
                  id="create-phone"
                  value={createForm.phone_no || ""}
                  onChange={(e) => setCreateForm({ ...createForm, phone_no: e.target.value })}
                  placeholder="+1234567890"
                />
              </div>
              
              <div>
                <Label htmlFor="create-type">Employee Type</Label>
                <Select
                  value={createForm.employee_type}
                  onValueChange={(value) => setCreateForm({ ...createForm, employee_type: value as EmployeeType })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={EmployeeType.ADMIN}>Admin</SelectItem>
                    <SelectItem value={EmployeeType.MANAGER}>Manager</SelectItem>
                    <SelectItem value={EmployeeType.CHEF}>Chef</SelectItem>
                    <SelectItem value={EmployeeType.WAITER}>Waiter</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="create-nid">National ID</Label>
                <Input
                  id="create-nid"
                  value={createForm.nid}
                  onChange={(e) => setCreateForm({ ...createForm, nid: e.target.value })}
                  placeholder="National ID Number"
                />
              </div>
              
              <div>
                <Label htmlFor="create-address">Address</Label>
                <Input
                  id="create-address"
                  value={createForm.address}
                  onChange={(e) => setCreateForm({ ...createForm, address: e.target.value })}
                  placeholder="Full Address"
                />
              </div>
              
              <div>
                <Label htmlFor="create-dob">Date of Birth</Label>
                <Input
                  id="create-dob"
                  type="date"
                  value={createForm.dob}
                  onChange={(e) => setCreateForm({ ...createForm, dob: e.target.value })}
                />
              </div>
            </div>
            
            <DialogFooter>
              <Button 
                variant="outline" 
                onClick={() => setShowCreateDialog(false)}
              >
                Cancel
              </Button>
              <Button onClick={createEmployee}>
                Create Employee
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Employee List */}
      <Card>
        <CardHeader>
          <CardTitle>Current Employees</CardTitle>
          <CardDescription>
            {employees.length} employees total
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center p-8">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span className="ml-2">Loading employees...</span>
            </div>
          ) : employees.length === 0 ? (
            <div className="text-center p-8">
              <Coffee className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No Employees Found</h3>
              <p className="text-muted-foreground mb-4">Get started by adding your first employee.</p>
              <Button onClick={() => setShowCreateDialog(true)}>
                <UserPlus className="h-4 w-4 mr-2" />
                Add Employee
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {employees.map((employee) => (
                <div
                  key={employee.user_id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      {getEmployeeTypeIcon(employee.employee_type)}
                      <div>
                        <p className="font-medium">{employee.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {employee.employee_type} • Hired: {new Date(employee.hire_date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Badge variant={getStatusBadgeVariant(employee.status)}>
                      {getStatusIcon(employee.status)}
                      <span className="ml-1">{employee.status}</span>
                    </Badge>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedEmployee(employee)
                        setSelectedEmployeeDetail(null) // Reset detailed info
                        setShowViewDialog(true)
                      }}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditDialog(employee)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    
                    <Button
                      variant={employee.status === EmployeeStatus.ACTIVE ? "destructive" : "default"}
                      size="sm"
                      onClick={() => toggleEmployeeStatus(employee)}
                    >
                      {employee.status === EmployeeStatus.ACTIVE ? "Deactivate" : "Activate"}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* View Employee Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Employee Details</DialogTitle>
          </DialogHeader>
          
          {selectedEmployee && (
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                {getEmployeeTypeIcon(selectedEmployee.employee_type)}
                <div>
                  <h3 className="font-semibold">{selectedEmployee.name}</h3>
                  <p className="text-sm text-muted-foreground">{selectedEmployee.employee_type}</p>
                </div>
                <Badge variant={getStatusBadgeVariant(selectedEmployee.status)}>
                  {selectedEmployee.status}
                </Badge>
              </div>
              
              {selectedEmployeeDetail ? (
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <Label>User ID</Label>
                    <p>{selectedEmployeeDetail.user_id}</p>
                  </div>
                  
                  <div>
                    <Label>Status</Label>
                    <p>{selectedEmployeeDetail.status}</p>
                  </div>
                  
                  <div>
                    <Label>Email</Label>
                    <p>{selectedEmployeeDetail.email || 'Not provided'}</p>
                  </div>
                  
                  <div>
                    <Label>Phone</Label>
                    <p>{selectedEmployeeDetail.phone_no || 'Not provided'}</p>
                  </div>
                  
                  <div>
                    <Label>National ID</Label>
                    <p>{selectedEmployeeDetail.nid || 'Not provided'}</p>
                  </div>
                  
                  <div>
                    <Label>Date of Birth</Label>
                    <p>{selectedEmployeeDetail.dob ? new Date(selectedEmployeeDetail.dob).toLocaleDateString() : 'Not provided'}</p>
                  </div>
                  
                  <div className="col-span-2">
                    <Label>Address</Label>
                    <p>{selectedEmployeeDetail.address || 'Not provided'}</p>
                  </div>
                  
                  <div>
                    <Label>Hire Date</Label>
                    <p>{new Date(selectedEmployeeDetail.hire_date).toLocaleDateString()}</p>
                  </div>
                  
                  <div>
                    <Label>Hired By</Label>
                    <p>{selectedEmployeeDetail.hired_by || 'System'}</p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <Label>User ID</Label>
                    <p>{selectedEmployee.user_id}</p>
                  </div>
                  
                  <div>
                    <Label>Status</Label>
                    <p>{selectedEmployee.status}</p>
                  </div>
                  
                  <div>
                    <Label>Hire Date</Label>
                    <p>{new Date(selectedEmployee.hire_date).toLocaleDateString()}</p>
                  </div>
                  
                  <div>
                    <Label>Hired By</Label>
                    <p>{selectedEmployee.hired_by || 'System'}</p>
                  </div>
                  
                  <div className="col-span-2 text-center">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => loadEmployeeDetail(selectedEmployee.user_id)}
                      disabled={isLoadingDetail}
                    >
                      {isLoadingDetail ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Loading Details...
                        </>
                      ) : (
                        "Load Full Details"
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowViewDialog(false)}>
              Close
            </Button>
            <Button onClick={() => {
              setShowViewDialog(false)
              if (selectedEmployee) {
                openEditDialog(selectedEmployee)
              }
            }}>
              Edit Employee
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Employee Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Employee</DialogTitle>
            <DialogDescription>
              Update employee information and settings
            </DialogDescription>
          </DialogHeader>
          
          {isLoadingDetail ? (
            <div className="flex items-center justify-center p-8">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span className="ml-2">Loading employee details...</span>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-name">Full Name</Label>
                <Input
                  id="edit-name"
                  value={updateForm.name || ""}
                  onChange={(e) => setUpdateForm({ ...updateForm, name: e.target.value })}
                  placeholder="John Doe"
                />
              </div>
              
              <div>
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={updateForm.email || ""}
                  onChange={(e) => setUpdateForm({ ...updateForm, email: e.target.value })}
                  placeholder="john@example.com"
                />
              </div>
              
              <div>
                <Label htmlFor="edit-phone">Phone Number</Label>
                <Input
                  id="edit-phone"
                  value={updateForm.phone_no || ""}
                  onChange={(e) => setUpdateForm({ ...updateForm, phone_no: e.target.value })}
                  placeholder="+1234567890"
                />
              </div>
              
              <div>
                <Label htmlFor="edit-nid">National ID</Label>
                <Input
                  id="edit-nid"
                  value={updateForm.nid || ""}
                  onChange={(e) => setUpdateForm({ ...updateForm, nid: e.target.value })}
                  placeholder="National ID Number"
                />
              </div>
              
              <div>
                <Label htmlFor="edit-address">Address</Label>
                <Input
                  id="edit-address"
                  value={updateForm.address || ""}
                  onChange={(e) => setUpdateForm({ ...updateForm, address: e.target.value })}
                  placeholder="Full Address"
                />
              </div>
              
              <div>
                <Label htmlFor="edit-type">Employee Type</Label>
                <Select
                  value={updateForm.employee_type || ""}
                  onValueChange={(value) => setUpdateForm({ ...updateForm, employee_type: value as EmployeeType })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select employee type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={EmployeeType.ADMIN}>Admin</SelectItem>
                    <SelectItem value={EmployeeType.MANAGER}>Manager</SelectItem>
                    <SelectItem value={EmployeeType.CHEF}>Chef</SelectItem>
                    <SelectItem value={EmployeeType.WAITER}>Waiter</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="edit-status">Status</Label>
                <Select
                  value={updateForm.status || ""}
                  onValueChange={(value) => setUpdateForm({ ...updateForm, status: value as EmployeeStatus })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={EmployeeStatus.ACTIVE}>Active</SelectItem>
                    <SelectItem value={EmployeeStatus.INACTIVE}>Inactive</SelectItem>
                    <SelectItem value={EmployeeStatus.ON_LEAVE}>On Leave</SelectItem>
                    <SelectItem value={EmployeeStatus.TERMINATED}>Terminated</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="edit-profile-pic">Profile Picture URL</Label>
                <Input
                  id="edit-profile-pic"
                  value={updateForm.profile_pic_link || ""}
                  onChange={(e) => setUpdateForm({ ...updateForm, profile_pic_link: e.target.value })}
                  placeholder="https://example.com/profile.jpg"
                />
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setShowEditDialog(false)
                setSelectedEmployee(null)
                setSelectedEmployeeDetail(null)
                setUpdateForm({})
              }}
            >
              Cancel
            </Button>
            <Button 
              onClick={updateEmployee}
              disabled={isLoadingDetail}
            >
              {isLoadingDetail ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Loading...
                </>
              ) : (
                "Update Employee"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
