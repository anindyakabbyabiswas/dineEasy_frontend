import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function AdminDashboardPage() {
  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-3xl font-bold mb-6">🛡️ Admin Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {/* Payment Management */}
        <Link href="/admin/payments">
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
        <Link href="/admin/login-activity">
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
        <Link href="/admin/delivery">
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
        <Link href="/admin/employees">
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

        {/* Menu Management */}
        <Link href="/admin/menu">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                📋 Menu Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Update menu items, pricing, availability, and categories
              </p>
              <div className="mt-4 text-sm text-blue-600 font-medium">
                Manage Menu →
              </div>
            </CardContent>
          </Card>
        </Link>

        {/* Table Management */}
        <Link href="/admin/tables">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                🪑 Table Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Manage table reservations, sessions, and dining area layout
              </p>
              <div className="mt-4 text-sm text-blue-600 font-medium">
                Manage Tables →
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Quick Stats Overview */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-6">
        <h3 className="font-bold text-blue-900 mb-4 text-lg">🏢 Restaurant Management Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-blue-800">
          <div>
            <h4 className="font-semibold mb-3 text-blue-900">💼 Administrative Control</h4>
            <ul className="space-y-2 text-sm">
              <li>• Complete system oversight</li>
              <li>• Real-time operational monitoring</li>
              <li>• Security and compliance management</li>
              <li>• Performance analytics dashboard</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-blue-900">⚡ Operational Efficiency</h4>
            <ul className="space-y-2 text-sm">
              <li>• Streamlined workflow management</li>
              <li>• Automated reporting systems</li>
              <li>• Resource optimization tools</li>
              <li>• Integration with all departments</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-blue-900">📊 Business Intelligence</h4>
            <ul className="space-y-2 text-sm">
              <li>• Comprehensive analytics suite</li>
              <li>• Revenue and cost tracking</li>
              <li>• Customer behavior insights</li>
              <li>• Strategic decision support</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
