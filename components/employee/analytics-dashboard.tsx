"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  Clock, 
  Package,
  Calendar,
  Target,
  Award,
  AlertTriangle
} from "lucide-react"

interface AnalyticsDashboardProps {
  stats: any
}

export function AnalyticsDashboard({ stats }: AnalyticsDashboardProps) {
  const getTrendIcon = (trend: number) => {
    if (trend > 0) return <TrendingUp className="h-4 w-4 text-green-500" />
    if (trend < 0) return <TrendingDown className="h-4 w-4 text-red-500" />
    return <div className="h-4 w-4" />
  }

  const getTrendColor = (trend: number) => {
    if (trend > 0) return "text-green-600"
    if (trend < 0) return "text-red-600"
    return "text-muted-foreground"
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount || 0)
  }

  const formatPercentage = (value: number) => {
    return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold glow-text">Analytics & Reports</h2>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            Last 30 Days
          </Badge>
        </div>
      </div>

      {/* Revenue Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="glassy-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Today's Revenue</p>
                <p className="text-2xl font-bold">{formatCurrency(stats?.revenue_stats?.today_revenue)}</p>
                <div className="flex items-center gap-1 mt-1">
                  {getTrendIcon(stats?.revenue_stats?.today_trend || 0)}
                  <span className={`text-xs ${getTrendColor(stats?.revenue_stats?.today_trend || 0)}`}>
                    {formatPercentage(stats?.revenue_stats?.today_trend || 0)}
                  </span>
                </div>
              </div>
              <DollarSign className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="glassy-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Weekly Revenue</p>
                <p className="text-2xl font-bold">{formatCurrency(stats?.revenue_stats?.weekly_revenue)}</p>
                <div className="flex items-center gap-1 mt-1">
                  {getTrendIcon(stats?.revenue_stats?.weekly_trend || 0)}
                  <span className={`text-xs ${getTrendColor(stats?.revenue_stats?.weekly_trend || 0)}`}>
                    {formatPercentage(stats?.revenue_stats?.weekly_trend || 0)}
                  </span>
                </div>
              </div>
              <BarChart3 className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="glassy-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Monthly Revenue</p>
                <p className="text-2xl font-bold">{formatCurrency(stats?.revenue_stats?.monthly_revenue)}</p>
                <div className="flex items-center gap-1 mt-1">
                  {getTrendIcon(stats?.revenue_stats?.monthly_trend || 0)}
                  <span className={`text-xs ${getTrendColor(stats?.revenue_stats?.monthly_trend || 0)}`}>
                    {formatPercentage(stats?.revenue_stats?.monthly_trend || 0)}
                  </span>
                </div>
              </div>
              <Calendar className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="glassy-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Order Value</p>
                <p className="text-2xl font-bold">{formatCurrency(stats?.revenue_stats?.average_order_value)}</p>
                <div className="flex items-center gap-1 mt-1">
                  {getTrendIcon(stats?.revenue_stats?.aov_trend || 0)}
                  <span className={`text-xs ${getTrendColor(stats?.revenue_stats?.aov_trend || 0)}`}>
                    {formatPercentage(stats?.revenue_stats?.aov_trend || 0)}
                  </span>
                </div>
              </div>
              <Target className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Order Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glassy-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Order Statistics
            </CardTitle>
            <CardDescription>Daily order performance metrics</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Total Orders</span>
                  <span className="font-bold">{stats?.order_stats?.total || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Completed</span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-green-600">{stats?.order_stats?.completed || 0}</span>
                    <Badge variant="outline" className="text-xs">
                      {stats?.order_stats?.total > 0 
                        ? Math.round((stats?.order_stats?.completed / stats?.order_stats?.total) * 100)
                        : 0}%
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Cancelled</span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-red-600">{stats?.order_stats?.cancelled || 0}</span>
                    <Badge variant="outline" className="text-xs">
                      {stats?.order_stats?.total > 0 
                        ? Math.round((stats?.order_stats?.cancelled / stats?.order_stats?.total) * 100)
                        : 0}%
                    </Badge>
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Pending</span>
                  <span className="font-bold text-yellow-600">{stats?.order_stats?.pending || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Preparing</span>
                  <span className="font-bold text-orange-600">{stats?.order_stats?.preparing || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Ready</span>
                  <span className="font-bold text-blue-600">{stats?.order_stats?.ready || 0}</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Average Preparation Time</span>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="font-bold">{stats?.order_stats?.avg_prep_time || 0} min</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glassy-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Customer Insights
            </CardTitle>
            <CardDescription>Customer behavior and satisfaction</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Customers</span>
                <span className="font-bold">{stats?.customer_stats?.total_customers || 0}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">New Customers</span>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-green-600">{stats?.customer_stats?.new_customers || 0}</span>
                  <Badge variant="outline" className="text-xs">
                    +{stats?.customer_stats?.new_customer_growth || 0}%
                  </Badge>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Returning Customers</span>
                <span className="font-bold text-blue-600">{stats?.customer_stats?.returning_customers || 0}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Customer Satisfaction</span>
                <div className="flex items-center gap-2">
                  <span className="font-bold">{stats?.customer_stats?.satisfaction_score || 0}/5</span>
                  <Award className="h-4 w-4 text-yellow-500" />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Peak Hours</span>
                  <span className="font-bold">{stats?.customer_stats?.peak_hours || 'N/A'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Avg Table Turnover</span>
                  <span className="font-bold">{stats?.customer_stats?.table_turnover || 0} min</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Alerts */}
      <Card className="glassy-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Performance Alerts
          </CardTitle>
          <CardDescription>Areas that need attention</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats?.alerts?.map((alert: any, index: number) => (
              <div key={index} className={`p-4 rounded-lg border-l-4 ${
                alert.severity === 'high' ? 'border-l-red-500 bg-red-50 dark:bg-red-950/20' :
                alert.severity === 'medium' ? 'border-l-yellow-500 bg-yellow-50 dark:bg-yellow-950/20' :
                'border-l-blue-500 bg-blue-50 dark:bg-blue-950/20'
              }`}>
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-medium">{alert.title}</h4>
                    <p className="text-sm text-muted-foreground">{alert.description}</p>
                  </div>
                  <Badge variant={
                    alert.severity === 'high' ? 'destructive' :
                    alert.severity === 'medium' ? 'default' : 'secondary'
                  }>
                    {alert.severity}
                  </Badge>
                </div>
              </div>
            )) || (
              <div className="text-center py-8">
                <Award className="h-12 w-12 text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-green-600 mb-2">All Systems Performing Well!</h3>
                <p className="text-muted-foreground">No performance issues detected.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Top Performing Items */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glassy-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5" />
              Top Menu Items
            </CardTitle>
            <CardDescription>Best performing dishes this month</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats?.top_menu_items?.slice(0, 5).map((item: any, index: number) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="text-xs">
                      #{index + 1}
                    </Badge>
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-muted-foreground">{item.category}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{item.orders_count} orders</p>
                    <p className="text-sm text-muted-foreground">{formatCurrency(item.revenue)}</p>
                  </div>
                </div>
              )) || (
                <p className="text-center text-muted-foreground py-4">No data available</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="glassy-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Staff Performance
            </CardTitle>
            <CardDescription>Employee productivity metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats?.staff_performance?.slice(0, 5).map((staff: any, index: number) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="text-xs font-medium">{staff.initials}</span>
                    </div>
                    <div>
                      <p className="font-medium">{staff.name}</p>
                      <p className="text-sm text-muted-foreground capitalize">{staff.role}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{staff.orders_served} orders</p>
                    <div className="flex items-center gap-1">
                      <span className="text-sm text-muted-foreground">{staff.rating}/5</span>
                      <Award className="h-3 w-3 text-yellow-500" />
                    </div>
                  </div>
                </div>
              )) || (
                <p className="text-center text-muted-foreground py-4">No data available</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}