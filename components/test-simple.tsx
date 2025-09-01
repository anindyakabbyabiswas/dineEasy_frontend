"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function TestSimple() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>🧪 Simple Test Component</CardTitle>
      </CardHeader>
      <CardContent>
        <p>This is a simple test component to check if basic imports work.</p>
        <p>If you can see this, the basic UI components are working.</p>
      </CardContent>
    </Card>
  )
}
