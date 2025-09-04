import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function AdminDashboardPage() {
  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-3xl font-bold mb-6">🛡️ Admin Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {/* Payment Management */}
        <Link href="/employee/admin/payments">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                💳 Payment Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Manage payments, process refunds, and track financial transactions
              </p>
              <div className="mt-4 text-sm text-blue-600 font-medium">
                View Payment System →
              </div>
            </CardContent>
          </Card>
        </Link>

        {/* Login Activity */}
        <Link href="/employee/admin/login-activity">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                🔐 Login Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Monitor user login activity, security analytics, and authentication logs
              </p>
              <div className="mt-4 text-sm text-blue-600 font-medium">
                View Login Analytics →
              </div>
            </CardContent>
          </Card>
        </Link>

        {/* Delivery Management */}
        <Link href="/employee/admin/delivery">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                🚚 Delivery Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Track deliveries, update status, manage dispatch operations
              </p>
              <div className="mt-4 text-sm text-blue-600 font-medium">
                Manage Deliveries →
              </div>
            </CardContent>
          </Card>
        </Link>

        {/* Employee Management */}
        <Link href="/employee/admin/employees">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                👥 Employee Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Manage staff, roles, permissions, and employee information
              </p>
              <div className="mt-4 text-sm text-blue-600 font-medium">
                Manage Staff →
              </div>
            </CardContent>
          </Card>
        </Link>

        {/* Analytics */}
        <Link href="/employee/admin/analytics">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                📊 Analytics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Business intelligence, reports, and performance metrics
              </p>
              <div className="mt-4 text-sm text-blue-600 font-medium">
                View Analytics →
              </div>
            </CardContent>
          </Card>
        </Link>

        {/* System Settings */}
        <Link href="/employee/admin/settings">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                ⚙️ System Settings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Configure system settings, preferences, and global options
              </p>
              <div className="mt-4 text-sm text-blue-600 font-medium">
                Manage Settings →
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Quick Stats Overview */}
      <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-lg p-6">
        <h3 className="font-bold text-red-900 mb-4 text-lg">🏢 Administrative Control Center</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-red-800">
          <div>
            <h4 className="font-semibold mb-3 text-red-900">💼 System Oversight</h4>
            <ul className="space-y-2 text-sm">
              <li>• Complete operational control</li>
              <li>• Real-time monitoring dashboards</li>
              <li>• Security and compliance tools</li>
              <li>• Performance analytics</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-red-900">⚡ Management Tools</h4>
            <ul className="space-y-2 text-sm">
              <li>• Employee management system</li>
              <li>• Financial oversight tools</li>
              <li>• Delivery operations control</li>
              <li>• Login activity monitoring</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-red-900">📊 Business Intelligence</h4>
            <ul className="space-y-2 text-sm">
              <li>• Advanced analytics suite</li>
              <li>• Revenue and cost tracking</li>
              <li>• Customer behavior insights</li>
              <li>• Strategic reporting tools</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
