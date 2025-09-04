import { AdminTableManagement } from "@/components/admin/admin-table-management"

export default function AdminTableManagementPage() {
  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Admin Table & Session Management</h1>
        <p className="text-muted-foreground mt-2">
          Comprehensive table management system for administrators
        </p>
      </div>
      <AdminTableManagement />
    </div>
  )
}
