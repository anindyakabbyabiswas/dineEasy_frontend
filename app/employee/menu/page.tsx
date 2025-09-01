"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ChefHat, Plus, Edit, Trash2, Search, Save, X } from "lucide-react"

interface MenuItem {
  id: string
  name: string
  description: string
  price: number
  category: string
  image_url?: string
  available: boolean
  created_at: string
  updated_at: string
}

interface MenuCategory {
  id: string
  name: string
  description?: string
  item_count: number
}

export default function MenuManagement() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [categories, setCategories] = useState<MenuCategory[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null)

  // Form state for adding/editing items
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    image_url: "",
    available: true,
  })

  useEffect(() => {
    // Mock data - replace with API calls
    const mockCategories: MenuCategory[] = [
      { id: "appetizer", name: "Appetizers", description: "Start your meal right", item_count: 8 },
      { id: "main", name: "Main Courses", description: "Hearty and satisfying dishes", item_count: 12 },
      { id: "dessert", name: "Desserts", description: "Sweet endings", item_count: 6 },
      { id: "beverage", name: "Beverages", description: "Drinks and refreshments", item_count: 10 },
    ]
    setCategories(mockCategories)

    const mockMenuItems: MenuItem[] = [
      {
        id: "1",
        name: "Grilled Salmon",
        description: "Fresh Atlantic salmon with herbs and lemon, served with seasonal vegetables",
        price: 24.99,
        category: "main",
        image_url: "/grilled-salmon-dish.png",
        available: true,
        created_at: "2024-01-10T10:00:00Z",
        updated_at: "2024-01-15T14:30:00Z",
      },
      {
        id: "2",
        name: "Caesar Salad",
        description: "Crisp romaine lettuce with parmesan cheese, croutons, and our signature dressing",
        price: 12.99,
        category: "appetizer",
        image_url: "/caesar-salad.png",
        available: true,
        created_at: "2024-01-10T10:00:00Z",
        updated_at: "2024-01-15T14:30:00Z",
      },
      {
        id: "3",
        name: "Chocolate Lava Cake",
        description: "Warm chocolate cake with molten center, served with vanilla ice cream",
        price: 8.99,
        category: "dessert",
        image_url: "/chocolate-lava-cake.png",
        available: false,
        created_at: "2024-01-10T10:00:00Z",
        updated_at: "2024-01-15T14:30:00Z",
      },
      {
        id: "4",
        name: "Margherita Pizza",
        description: "Classic pizza with fresh mozzarella, tomatoes, and basil",
        price: 16.99,
        category: "main",
        image_url: "/margherita-pizza.png",
        available: true,
        created_at: "2024-01-10T10:00:00Z",
        updated_at: "2024-01-15T14:30:00Z",
      },
    ]
    setMenuItems(mockMenuItems)
  }, [])

  const filteredItems = menuItems.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const handleAddItem = () => {
    const newItem: MenuItem = {
      id: Date.now().toString(),
      name: formData.name,
      description: formData.description,
      price: Number.parseFloat(formData.price),
      category: formData.category,
      image_url: formData.image_url,
      available: formData.available,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    setMenuItems([...menuItems, newItem])
    resetForm()
    setIsAddDialogOpen(false)
  }

  const handleEditItem = () => {
    if (!editingItem) return

    const updatedItem: MenuItem = {
      ...editingItem,
      name: formData.name,
      description: formData.description,
      price: Number.parseFloat(formData.price),
      category: formData.category,
      image_url: formData.image_url,
      available: formData.available,
      updated_at: new Date().toISOString(),
    }

    setMenuItems(menuItems.map((item) => (item.id === editingItem.id ? updatedItem : item)))
    resetForm()
    setEditingItem(null)
  }

  const handleDeleteItem = (id: string) => {
    setMenuItems(menuItems.filter((item) => item.id !== id))
  }

  const toggleAvailability = (id: string) => {
    setMenuItems(
      menuItems.map((item) =>
        item.id === id ? { ...item, available: !item.available, updated_at: new Date().toISOString() } : item,
      ),
    )
  }

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      price: "",
      category: "",
      image_url: "",
      available: true,
    })
  }

  const startEdit = (item: MenuItem) => {
    setEditingItem(item)
    setFormData({
      name: item.name,
      description: item.description,
      price: item.price.toString(),
      category: item.category,
      image_url: item.image_url || "",
      available: item.available,
    })
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ChefHat className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold">Menu Management</h1>
                <p className="text-sm text-muted-foreground">Manage restaurant menu items and categories</p>
              </div>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Menu Item
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add New Menu Item</DialogTitle>
                  <DialogDescription>Create a new item for your restaurant menu</DialogDescription>
                </DialogHeader>
                <MenuItemForm
                  formData={formData}
                  setFormData={setFormData}
                  categories={categories}
                  onSubmit={handleAddItem}
                  onCancel={() => {
                    resetForm()
                    setIsAddDialogOpen(false)
                  }}
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <Tabs defaultValue="items" className="space-y-6">
          <TabsList>
            <TabsTrigger value="items">Menu Items ({menuItems.length})</TabsTrigger>
            <TabsTrigger value="categories">Categories ({categories.length})</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="items" className="space-y-6">
            {/* Search and Filter */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search menu items..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Menu Items Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredItems.map((item) => (
                <Card key={item.id} className={`${!item.available ? "opacity-60" : ""}`}>
                  <div className="aspect-video relative">
                    <img
                      src={item.image_url || "/placeholder.svg?height=200&width=300&query=food dish"}
                      alt={item.name}
                      className="w-full h-full object-cover rounded-t-lg"
                    />
                    <div className="absolute top-2 right-2 flex gap-2">
                      <Badge variant={item.available ? "default" : "secondary"}>
                        {item.available ? "Available" : "Unavailable"}
                      </Badge>
                    </div>
                  </div>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{item.name}</CardTitle>
                        <CardDescription className="text-sm line-clamp-2">{item.description}</CardDescription>
                      </div>
                      <Badge variant="outline" className="capitalize ml-2">
                        {item.category}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-2xl font-bold text-primary">${item.price.toFixed(2)}</span>
                      <div className="text-xs text-muted-foreground">
                        Updated: {new Date(item.updated_at).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleAvailability(item.id)}
                        className="flex-1"
                      >
                        {item.available ? "Disable" : "Enable"}
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => startEdit(item)}>
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteItem(item.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="categories" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {categories.map((category) => (
                <Card key={category.id}>
                  <CardHeader>
                    <CardTitle className="capitalize">{category.name}</CardTitle>
                    <CardDescription>{category.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-between items-center">
                      <span className="text-2xl font-bold">{category.item_count}</span>
                      <span className="text-sm text-muted-foreground">items</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Popular Items</CardTitle>
                  <CardDescription>Most ordered items this week</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {menuItems.slice(0, 5).map((item, index) => (
                      <div key={item.id} className="flex justify-between items-center">
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-medium">#{index + 1}</span>
                          <span>{item.name}</span>
                        </div>
                        <Badge>{Math.floor(Math.random() * 20) + 5} orders</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Category Performance</CardTitle>
                  <CardDescription>Revenue by category</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {categories.map((category) => (
                      <div key={category.id} className="flex justify-between items-center">
                        <span className="capitalize">{category.name}</span>
                        <span className="font-semibold">${(Math.random() * 1000 + 500).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Edit Dialog */}
        <Dialog open={!!editingItem} onOpenChange={() => setEditingItem(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Menu Item</DialogTitle>
              <DialogDescription>Update the details of this menu item</DialogDescription>
            </DialogHeader>
            <MenuItemForm
              formData={formData}
              setFormData={setFormData}
              categories={categories}
              onSubmit={handleEditItem}
              onCancel={() => {
                resetForm()
                setEditingItem(null)
              }}
              isEditing
            />
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}

interface MenuItemFormProps {
  formData: {
    name: string
    description: string
    price: string
    category: string
    image_url: string
    available: boolean
  }
  setFormData: (data: any) => void
  categories: MenuCategory[]
  onSubmit: () => void
  onCancel: () => void
  isEditing?: boolean
}

function MenuItemForm({ formData, setFormData, categories, onSubmit, onCancel, isEditing }: MenuItemFormProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Name</label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Item name"
            required
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Price</label>
          <Input
            type="number"
            step="0.01"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
            placeholder="0.00"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Description</label>
        <Textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Describe the item..."
          rows={3}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Category</label>
          <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
            <SelectTrigger>
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Image URL</label>
          <Input
            value={formData.image_url}
            onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
            placeholder="https://example.com/image.jpg"
          />
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="available"
          checked={formData.available}
          onChange={(e) => setFormData({ ...formData, available: e.target.checked })}
          className="rounded border-border"
        />
        <label htmlFor="available" className="text-sm font-medium">
          Available for ordering
        </label>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          <X className="h-4 w-4 mr-2" />
          Cancel
        </Button>
        <Button type="submit">
          <Save className="h-4 w-4 mr-2" />
          {isEditing ? "Update Item" : "Add Item"}
        </Button>
      </div>
    </form>
  )
}
