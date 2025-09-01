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
import { apiClient } from "@/lib/api-client"
import type { AdminMenuItemResponse, MenuItemCreate, MenuItemUpdate } from "@/lib/generated-api"

// Using generated types from OpenAPI
interface MenuItem extends AdminMenuItemResponse {
  // Extended with additional properties if needed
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
    item_name: "",
    description: "",
    price: 0,
    category: "main",
    item_image_link: ""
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

  useEffect(() => {
    fetchMenuItems()
  }, [])

  const fetchMenuItems = async () => {
    try {
      setLoading(true)
      // Using new generated API client
      const response = await apiClient.menu.listMenuItems()
      setMenuItems(response || [])
    } catch (error) {
      console.error("Failed to fetch menu items:", error)
    } finally {
      setLoading(false)
    }
  }

  const searchMenuItems = async (query: string) => {
    try {
      setLoading(true)
      if (query.trim()) {
        // Using new generated API client for search
        const response = await apiClient.menu.searchMenuItems(query)
        setMenuItems(response || [])
      } else {
        await fetchMenuItems()
      }
    } catch (error) {
      console.error("Failed to search menu items:", error)
    } finally {
      setLoading(false)
    }
  }

  const createMenuItem = async (itemData: MenuItemCreate) => {
    try {
      // Using new generated API client
      await apiClient.menu.createMenuItem(itemData)
      await fetchMenuItems()
      setIsAddItemOpen(false)
      setNewItemData({
        item_name: "",
        description: "",
        price: 0,
        category: "main",
        item_image_link: ""
      })
    } catch (error) {
      console.error("Failed to create menu item:", error)
    }
  }

  const updateMenuItem = async (itemId: number, itemData: MenuItemUpdate) => {
    try {
      // TODO: Replace with actual update API call when available
      console.log('Updating menu item:', itemId, itemData)
      await fetchMenuItems()
      setIsEditItemOpen(false)
      setSelectedItem(null)
    } catch (error) {
      console.error("Failed to update menu item:", error)
    }
  }

  const deleteMenuItem = async (itemId: number) => {
    try {
      // TODO: Replace with actual delete API call when available
      console.log('Deleting menu item:', itemId)
      await fetchMenuItems()
    } catch (error) {
      console.error("Failed to delete menu item:", error)
    }
  }

  const toggleItemAvailability = async (itemId: number, currentStatus: boolean) => {
    try {
      // TODO: Replace with actual availability toggle API call when available
      console.log('Toggling availability for item:', itemId, !currentStatus)
      await fetchMenuItems()
    } catch (error) {
      console.error("Failed to toggle item availability:", error)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    searchMenuItems(searchQuery)
  }

  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.item_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.description?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = categoryFilter === "all" || item.category === categoryFilter
    const matchesAvailability = availabilityFilter === "all" || 
                               (availabilityFilter === "available" && item.available !== false) ||
                               (availabilityFilter === "unavailable" && item.available === false)
    
    return matchesSearch && matchesCategory && matchesAvailability
  })

  const handleAddItem = () => {
    if (newItemData.item_name && newItemData.price > 0) {
      createMenuItem(newItemData)
    }
  }

  const handleEditItem = () => {
    if (selectedItem) {
      const updateData: MenuItemUpdate = {
        item_name: selectedItem.item_name,
        description: selectedItem.description,
        price: selectedItem.price,
        category: selectedItem.category,
        item_image_link: selectedItem.item_image_link
      }
      updateMenuItem(selectedItem.item_id, updateData)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="animate-pulse space-y-3">
                <div className="h-4 bg-muted rounded w-1/4"></div>
                <div className="h-4 bg-muted rounded w-3/4"></div>
                <div className="h-4 bg-muted rounded w-1/2"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Menu Management</h2>
          <p className="text-muted-foreground">
            Manage your restaurant's menu items and categories
          </p>
        </div>
        <Button onClick={() => setIsAddItemOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Menu Item
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search menu items..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Button type="submit" variant="outline">
                Search
              </Button>
            </div>
            
            <div className="flex gap-4">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="border rounded px-3 py-2 text-sm"
                >
                  <option value="all">All Categories</option>
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="flex items-center gap-2">
                <select
                  value={availabilityFilter}
                  onChange={(e) => setAvailabilityFilter(e.target.value)}
                  className="border rounded px-3 py-2 text-sm"
                >
                  <option value="all">All Items</option>
                  <option value="available">Available</option>
                  <option value="unavailable">Unavailable</option>
                </select>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Menu Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map((item) => (
          <Card key={item.item_id} className="overflow-hidden">
            {item.item_image_link && (
              <div className="aspect-video bg-muted relative">
                <img
                  src={item.item_image_link}
                  alt={item.item_name}
                  className="w-full h-full object-cover"
                />
                {item.featured && (
                  <Badge className="absolute top-2 right-2 bg-yellow-500">
                    <Star className="h-3 w-3 mr-1" />
                    Featured
                  </Badge>
                )}
              </div>
            )}
            
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <CardTitle className="text-lg">{item.item_name}</CardTitle>
                <Badge variant="secondary">{item.category}</Badge>
              </div>
              <CardDescription className="line-clamp-2">
                {item.description}
              </CardDescription>
            </CardHeader>
            
            <CardContent className="pt-0">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <DollarSign className="h-4 w-4" />
                    <span className="font-semibold text-foreground">${item.price}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>15 min</span>
                  </div>
                </div>
                
                <Badge 
                  variant={item.available !== false ? "default" : "secondary"}
                  className="cursor-pointer"
                  onClick={() => toggleItemAvailability(item.item_id, item.available !== false)}
                >
                  {item.available !== false ? "Available" : "Unavailable"}
                </Badge>
              </div>
              
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setSelectedItem(item)
                    setIsEditItemOpen(true)
                  }}
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => deleteMenuItem(item.item_id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add Item Dialog */}
      {isAddItemOpen && (
        <Card className="fixed inset-4 z-50 overflow-y-auto bg-background border">
          <CardHeader>
            <CardTitle>Add New Menu Item</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Name</label>
              <Input
                value={newItemData.item_name}
                onChange={(e) => setNewItemData({...newItemData, item_name: e.target.value})}
                placeholder="Item name"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium">Description</label>
              <Textarea
                value={newItemData.description}
                onChange={(e) => setNewItemData({...newItemData, description: e.target.value})}
                placeholder="Item description"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Price</label>
                <Input
                  type="number"
                  step="0.01"
                  value={newItemData.price}
                  onChange={(e) => setNewItemData({...newItemData, price: parseFloat(e.target.value) || 0})}
                  placeholder="0.00"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium">Category</label>
                <select
                  value={newItemData.category}
                  onChange={(e) => setNewItemData({...newItemData, category: e.target.value})}
                  className="w-full border rounded px-3 py-2"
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
              <label className="text-sm font-medium">Image URL</label>
              <Input
                value={newItemData.item_image_link}
                onChange={(e) => setNewItemData({...newItemData, item_image_link: e.target.value})}
                placeholder="https://example.com/image.jpg"
              />
            </div>
            
            <div className="flex gap-2 pt-4">
              <Button onClick={handleAddItem} className="flex-1">
                Add Item
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setIsAddItemOpen(false)}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Edit Item Dialog */}
      {isEditItemOpen && selectedItem && (
        <Card className="fixed inset-4 z-50 overflow-y-auto bg-background border">
          <CardHeader>
            <CardTitle>Edit Menu Item</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Name</label>
              <Input
                value={selectedItem.item_name}
                onChange={(e) => setSelectedItem({...selectedItem, item_name: e.target.value})}
                placeholder="Item name"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium">Description</label>
              <Textarea
                value={selectedItem.description || ""}
                onChange={(e) => setSelectedItem({...selectedItem, description: e.target.value})}
                placeholder="Item description"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Price</label>
                <Input
                  type="number"
                  step="0.01"
                  value={selectedItem.price}
                  onChange={(e) => setSelectedItem({...selectedItem, price: parseFloat(e.target.value) || 0})}
                  placeholder="0.00"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium">Category</label>
                <select
                  value={selectedItem.category || ""}
                  onChange={(e) => setSelectedItem({...selectedItem, category: e.target.value})}
                  className="w-full border rounded px-3 py-2"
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
              <label className="text-sm font-medium">Image URL</label>
              <Input
                value={selectedItem.item_image_link || ""}
                onChange={(e) => setSelectedItem({...selectedItem, item_image_link: e.target.value})}
                placeholder="https://example.com/image.jpg"
              />
            </div>
            
            <div className="flex gap-2 pt-4">
              <Button onClick={handleEditItem} className="flex-1">
                Save Changes
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setIsEditItemOpen(false)
                  setSelectedItem(null)
                }}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
