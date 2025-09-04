"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { 
  UtensilsCrossed, 
  Plus, 
  Edit, 
  Trash2, 
  Search,
  Filter,
  Image as ImageIcon,
  DollarSign,
  Clock,
  Star
} from "lucide-react"
import { api } from "@/lib/api"

interface MenuItem {
  id: number
  name: string
  description: string
  price: number
  category: string
  available: boolean
  image_url?: string
  preparation_time: number
  calories?: number
  allergens?: string[]
  tags?: string[]
  featured: boolean
  created_at: string
  updated_at: string
}

interface MenuManagementProps {
  userRole: "admin" | "manager" | "chef"
}

export function MenuManagement({ userRole }: MenuManagementProps) {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [availabilityFilter, setAvailabilityFilter] = useState("all")
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null)
  const [isAddItemOpen, setIsAddItemOpen] = useState(false)
  const [isEditItemOpen, setIsEditItemOpen] = useState(false)
  const [newItemData, setNewItemData] = useState({
    name: "",
    description: "",
    price: 0,
    category: "main",
    preparation_time: 15,
    calories: 0,
    allergens: [] as string[],
    tags: [] as string[],
    featured: false,
    image_url: ""
  })

  const categories = [
    "appetizer",
    "soup",
    "salad", 
    "main",
    "pasta",
    "pizza",
    "seafood",
    "dessert",
    "beverage",
    "alcohol"
  ]

  const allergens = [
    "dairy",
    "eggs",
    "fish",
    "shellfish",
    "tree nuts",
    "peanuts",
    "wheat",
    "soy"
  ]

  useEffect(() => {
    fetchMenuItems()
  }, [])

  const fetchMenuItems = async () => {
    try {
      setLoading(true)
      const response = await api.getMenuItems()
      setMenuItems(response || [])
    } catch (error) {
      console.error("Failed to fetch menu items:", error)
    } finally {
      setLoading(false)
    }
  }

  const createMenuItem = async () => {
    try {
      await api.createMenuItem(newItemData)
      setIsAddItemOpen(false)
      setNewItemData({
        name: "",
        description: "",
        price: 0,
        category: "main",
        preparation_time: 15,
        calories: 0,
        allergens: [],
        tags: [],
        featured: false,
        image_url: ""
      })
      fetchMenuItems()
    } catch (error) {
      console.error("Failed to create menu item:", error)
    }
  }

  const updateMenuItem = async (itemId: number, data: Partial<MenuItem>) => {
    try {
      await api.updateMenuItem(itemId, data)
      setIsEditItemOpen(false)
      setSelectedItem(null)
      fetchMenuItems()
    } catch (error) {
      console.error("Failed to update menu item:", error)
    }
  }

  const deleteMenuItem = async (itemId: number) => {
    if (!confirm("Are you sure you want to delete this menu item?")) return
    
    try {
      await api.deleteMenuItem(itemId)
      fetchMenuItems()
    } catch (error) {
      console.error("Failed to delete menu item:", error)
    }
  }

  const toggleAvailability = async (itemId: number, available: boolean) => {
    try {
      await api.updateMenuItem(itemId, { available })
      fetchMenuItems()
    } catch (error) {
      console.error("Failed to toggle availability:", error)
    }
  }

  const filteredItems = menuItems.filter(item => {
    const matchesSearch = 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    
    const matchesCategory = categoryFilter === "all" || item.category === categoryFilter
    const matchesAvailability = availabilityFilter === "all" || 
      (availabilityFilter === "available" && item.available) ||
      (availabilityFilter === "unavailable" && !item.available)
    
    return matchesSearch && matchesCategory && matchesAvailability
  })

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "appetizer": return "bg-blue-500"
      case "main": return "bg-green-500"
      case "dessert": return "bg-purple-500"
      case "beverage": return "bg-orange-500"
      case "alcohol": return "bg-red-500"
      default: return "bg-gray-500"
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <UtensilsCrossed className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold glow-text">Menu Management</h1>
          <p className="text-muted-foreground">Manage menu items, categories, and pricing</p>
        </div>
      </div>

      {/* Menu Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="glassy-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-green-500/20 rounded-full">
                <UtensilsCrossed className="h-5 w-5 text-green-500" />
              </div>
              <span className="text-sm text-muted-foreground">Available</span>
            </div>
            <p className="text-2xl font-bold text-green-600">
              {menuItems.filter(item => item.available).length}
            </p>
          </CardContent>
        </Card>

        <Card className="glassy-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-red-500/20 rounded-full">
                <UtensilsCrossed className="h-5 w-5 text-red-500" />
              </div>
              <span className="text-sm text-muted-foreground">Unavailable</span>
            </div>
            <p className="text-2xl font-bold text-red-600">
              {menuItems.filter(item => !item.available).length}
            </p>
          </CardContent>
        </Card>

        <Card className="glassy-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-yellow-500/20 rounded-full">
                <Star className="h-5 w-5 text-yellow-500" />
              </div>
              <span className="text-sm text-muted-foreground">Featured</span>
            </div>
            <p className="text-2xl font-bold text-yellow-600">
              {menuItems.filter(item => item.featured).length}
            </p>
          </CardContent>
        </Card>

        <Card className="glassy-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-blue-500/20 rounded-full">
                <UtensilsCrossed className="h-5 w-5 text-blue-500" />
              </div>
              <span className="text-sm text-muted-foreground">Total Items</span>
            </div>
            <p className="text-2xl font-bold">
              {menuItems.length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card className="glassy-card">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search menu items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 border border-border rounded-md bg-input"
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </option>
              ))}
            </select>
            
            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              className="px-3 py-2 border border-border rounded-md bg-input"
            >
              <option value="all">All Items</option>
              <option value="available">Available Only</option>
              <option value="unavailable">Unavailable Only</option>
            </select>
            
            <Button onClick={() => setIsAddItemOpen(true)} className="rounded-xl">
              <Plus className="h-4 w-4 mr-2" />
              Add Item
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Menu Items Grid */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold glow-text">Menu Items</h2>
        
        {filteredItems.length === 0 ? (
          <Card className="glassy-card">
            <CardContent className="text-center py-12">
              <UtensilsCrossed className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No menu items found</h3>
              <p className="text-muted-foreground">Try adjusting your search or filters, or add a new item!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredItems.map((item) => (
              <Card key={item.id} className="glassy-card hover:shadow-lg transition-shadow">
                <CardContent className="flex items-center gap-4 p-6">
                  {/* Item Image */}
                  <div className="w-20 h-20 rounded-lg overflow-hidden bg-muted flex items-center justify-center">
                    {item.image_url ? (
                      <img 
                        src={item.image_url} 
                        alt={item.name} 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="h-8 w-8 text-muted-foreground" />
                    )}
                  </div>
                  
                  {/* Item Details */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold glow-text text-lg">{item.name}</h3>
                        <p className="text-sm text-muted-foreground mb-2">{item.description}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-primary">৳{item.price.toFixed(2)}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge className={`${getCategoryColor(item.category)} text-white text-xs`}>
                            {item.category}
                          </Badge>
                          {item.featured && (
                            <Badge variant="secondary" className="text-xs">
                              <Star className="h-3 w-3 mr-1" />
                              Featured
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {item.preparation_time} min
                      </div>
                      {item.calories && (
                        <div className="flex items-center gap-1">
                          <span>🔥</span>
                          {item.calories} cal
                        </div>
                      )}
                      {item.allergens && item.allergens.length > 0 && (
                        <div className="flex items-center gap-1">
                          <span>⚠️</span>
                          {item.allergens.join(", ")}
                        </div>
                      )}
                    </div>
                    
                    {item.tags && item.tags.length > 0 && (
                      <div className="flex gap-1 mt-2">
                        {item.tags.map((tag, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex flex-col gap-2">
                    <Button
                      variant={item.available ? "outline" : "default"}
                      size="sm"
                      onClick={() => toggleAvailability(item.id, !item.available)}
                      className={`rounded-xl ${
                        item.available 
                          ? "text-red-600 border-red-600 hover:bg-red-50" 
                          : "bg-green-600 hover:bg-green-700"
                      }`}
                    >
                      {item.available ? "Make Unavailable" : "Make Available"}
                    </Button>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedItem(item)
                        setIsEditItemOpen(true)
                      }}
                      className="rounded-xl"
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    
                    {userRole === "admin" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteMenuItem(item.id)}
                        className="rounded-xl text-red-600 border-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Delete
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Add Item Modal */}
      {isAddItemOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>Add New Menu Item</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Name</label>
                  <Input
                    value={newItemData.name}
                    onChange={(e) => setNewItemData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Item name"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium">Category</label>
                  <select
                    value={newItemData.category}
                    onChange={(e) => setNewItemData(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full px-3 py-2 border border-border rounded-md bg-input"
                  >
                    {categories.map(category => (
                      <option key={category} value={category}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium">Description</label>
                <Textarea
                  value={newItemData.description}
                  onChange={(e) => setNewItemData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Item description"
                  rows={3}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Price (৳)</label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={newItemData.price}
                    onChange={(e) => setNewItemData(prev => ({ ...prev, price: parseFloat(e.target.value) }))}
                    placeholder="0.00"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium">Preparation Time (minutes)</label>
                  <Input
                    type="number"
                    min="1"
                    value={newItemData.preparation_time}
                    onChange={(e) => setNewItemData(prev => ({ ...prev, preparation_time: parseInt(e.target.value) }))}
                    placeholder="15"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Calories (optional)</label>
                  <Input
                    type="number"
                    min="0"
                    value={newItemData.calories}
                    onChange={(e) => setNewItemData(prev => ({ ...prev, calories: parseInt(e.target.value) }))}
                    placeholder="0"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium">Image URL (optional)</label>
                  <Input
                    value={newItemData.image_url}
                    onChange={(e) => setNewItemData(prev => ({ ...prev, image_url: e.target.value }))}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium">Allergens</label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {allergens.map(allergen => (
                    <label key={allergen} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={newItemData.allergens.includes(allergen)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setNewItemData(prev => ({ 
                              ...prev, 
                              allergens: [...prev.allergens, allergen] 
                            }))
                          } else {
                            setNewItemData(prev => ({ 
                              ...prev, 
                              allergens: prev.allergens.filter(a => a !== allergen) 
                            }))
                          }
                        }}
                      />
                      <span className="text-sm capitalize">{allergen}</span>
                    </label>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium">Tags (comma-separated)</label>
                <Input
                  value={newItemData.tags.join(", ")}
                  onChange={(e) => setNewItemData(prev => ({ 
                    ...prev, 
                    tags: e.target.value.split(",").map(tag => tag.trim()).filter(tag => tag) 
                  }))}
                  placeholder="spicy, vegetarian, gluten-free"
                />
              </div>
              
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="featured"
                  checked={newItemData.featured}
                  onChange={(e) => setNewItemData(prev => ({ ...prev, featured: e.target.checked }))}
                />
                <label htmlFor="featured" className="text-sm font-medium">Featured Item</label>
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button 
                  variant="outline"
                  onClick={() => setIsAddItemOpen(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={createMenuItem}
                  className="flex-1"
                  disabled={!newItemData.name || !newItemData.description || newItemData.price <= 0}
                >
                  Add Item
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Edit Item Modal */}
      {isEditItemOpen && selectedItem && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>Edit Menu Item</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Similar form fields as Add Item, but pre-populated with selectedItem data */}
              <Button 
                onClick={() => {
                  setIsEditItemOpen(false)
                  setSelectedItem(null)
                }}
                className="w-full"
              >
                Close
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
