"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Star, Plus, Minus } from "lucide-react"

interface MenuItem {
  id: string
  name: string
  description: string
  price: number
  category: string
  image_url?: string
  rating?: number
}

interface MenuItemCardProps {
  item: MenuItem
  onAddToCart: (item: MenuItem) => void
  cartQuantity?: number
  onUpdateQuantity?: (id: string, quantity: number) => void
}

export function MenuItemCard({ item, onAddToCart, cartQuantity = 0, onUpdateQuantity }: MenuItemCardProps) {
  const [isLoading, setIsLoading] = useState(false)

  const handleAddToCart = async () => {
    setIsLoading(true)
    try {
      onAddToCart(item)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="aspect-video relative">
        <img
          src={item.image_url || "/placeholder.svg?height=200&width=300&query=food dish"}
          alt={item.name}
          className="w-full h-full object-cover"
        />
        {item.rating && (
          <Badge className="absolute top-2 right-2 bg-background/90 text-foreground">
            <Star className="h-3 w-3 mr-1 fill-current" />
            {item.rating}
          </Badge>
        )}
      </div>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg">{item.name}</CardTitle>
            <CardDescription className="text-sm">{item.description}</CardDescription>
          </div>
          <Badge variant="secondary" className="capitalize">
            {item.category}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex justify-between items-center">
          <span className="text-2xl font-bold text-primary">${item.price.toFixed(2)}</span>

          {cartQuantity > 0 && onUpdateQuantity ? (
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => onUpdateQuantity(item.id, cartQuantity - 1)}>
                <Minus className="h-3 w-3" />
              </Button>
              <span className="w-8 text-center font-medium">{cartQuantity}</span>
              <Button variant="outline" size="sm" onClick={() => onUpdateQuantity(item.id, cartQuantity + 1)}>
                <Plus className="h-3 w-3" />
              </Button>
            </div>
          ) : (
            <Button onClick={handleAddToCart} size="sm" disabled={isLoading}>
              <Plus className="h-4 w-4 mr-1" />
              {isLoading ? "Adding..." : "Add to Cart"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
