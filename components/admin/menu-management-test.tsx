"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChefHat } from "lucide-react"

export function MenuManagementTest() {
  const [test, setTest] = useState("Working!")

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Menu Management Test</h2>
        <p className="text-muted-foreground">Testing component loading</p>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <ChefHat className="h-5 w-5" />
            <span>Test Status: {test}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Button onClick={() => setTest("Button clicked!")}>
            Test Button
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
