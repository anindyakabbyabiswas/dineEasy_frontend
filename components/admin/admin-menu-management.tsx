"use client"

import { useState, useEffect, useCallback } from "react"
import { useAuth } from "@/hooks/use-auth"
import { 
  MenuManagementService,
  type AdminMenuItemResponse,
  type MenuItemCreate,
  type MenuItemUpdate
} from "@/lib/generated-api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Search, Edit, Trash2, Plus, Eye, ChefHat, DollarSign, Calendar, User, Loader2 } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import Image from "next/image"

export function AdminMenuManagement() {
  const { user } = useAuth()
  
  // Main states
  const [menuItems, setMenuItems] = useState<AdminMenuItemResponse[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  
  // Form states
  const [createForm, setCreateForm] = useState<MenuItemCreate>({
    item_name: "",
    description: "",
    category: "",
    price: "",
    item_image_link: "",
    created_by: (user?.name as string) || "Admin"
  })
  const [updateForm, setUpdateForm] = useState<MenuItemUpdate>({})
  const [selectedMenuItem, setSelectedMenuItem] = useState<AdminMenuItemResponse | null>(null)
  
  // Dialog states
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showViewDialog, setShowViewDialog] = useState(false)

  // Load menu items
  const loadMenuItems = useCallback(async () => {
    try {
      setIsLoading(true)
      console.log('🔄 Loading menu items...')
      const response = await MenuManagementService.listMenuItemsMenuGet()
      console.log('✅ Raw API response:', response)
      
      // Handle different response structures
      let items: AdminMenuItemResponse[] = []
      if (Array.isArray(response)) {
        items = response
      } else if (response && Array.isArray(response.items)) {
        items = response.items
      } else if (response && Array.isArray(response.data)) {
        items = response.data
      } else {
        console.warn('⚠️ Unexpected response structure:', response)
        items = []
      }
      
      console.log('✅ Processed menu items:', items)
      setMenuItems(items)
    } catch (error) {
      console.error('❌ Error loading menu items:', error)
      toast({
        title: "Error",
        description: "Failed to load menu items. Please try again.",
        variant: "destructive"
      })
      setMenuItems([]) // Ensure we always have an array
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Load categories
  const loadCategories = useCallback(async () => {
    try {
      const itemsArray = Array.isArray(menuItems) ? menuItems : []
      const categories = [...new Set(itemsArray.map(item => item.category).filter(Boolean))]
      setCategories(categories as string[])
    } catch (error) {
      console.error('❌ Error loading categories:', error)
      setCategories([])
    }
  }, [menuItems])

  useEffect(() => {
    loadMenuItems()
  }, [loadMenuItems])

  useEffect(() => {
    if (menuItems.length > 0) {
      loadCategories()
    }
  }, [loadCategories, menuItems])

  // Create menu item
  const createMenuItem = async () => {
    try {
      console.log('🔄 Creating menu item:', createForm)
      const newItem = await MenuManagementService.createMenuItemMenuPost(createForm)
      console.log('✅ Menu item created:', newItem)
      
      toast({
        title: "Success",
        description: "Menu item created successfully"
      })
      
      setShowCreateDialog(false)
      setCreateForm({
        item_name: "",
        description: "",
        category: "",
        price: "",
        item_image_link: "",
        created_by: (user?.name as string) || "Admin"
      })
      loadMenuItems()
    } catch (error) {
      console.error('❌ Error creating menu item:', error)
      toast({
        title: "Error",
        description: "Failed to create menu item. Please try again.",
        variant: "destructive"
      })
    }
  }

  // Update menu item
  const updateMenuItem = async () => {
    if (!selectedMenuItem) return
    
    try {
      console.log('🔄 Updating menu item:', selectedMenuItem.item_id, updateForm)
      const updatedItem = await MenuManagementService.updateMenuItemMenuItemIdPut(
        selectedMenuItem.item_id,
        updateForm
      )
      console.log('✅ Menu item updated:', updatedItem)
      
      toast({
        title: "Success",
        description: "Menu item updated successfully"
      })
      
      setShowEditDialog(false)
      setUpdateForm({})
      setSelectedMenuItem(null)
      loadMenuItems()
    } catch (error) {
      console.error('❌ Error updating menu item:', error)
      toast({
        title: "Error",
        description: "Failed to update menu item. Please try again.",
        variant: "destructive"
      })
    }
  }

  // Delete menu item
  const deleteMenuItem = async (itemId: number) => {
    try {
      console.log('🔄 Deleting menu item:', itemId)
      await MenuManagementService.deleteMenuItemMenuItemIdDelete(itemId)
      console.log('✅ Menu item deleted:', itemId)
      
      toast({
        title: "Success",
        description: "Menu item deleted successfully"
      })
      
      loadMenuItems()
    } catch (error) {
      console.error('❌ Error deleting menu item:', error)
      toast({
        title: "Error",
        description: "Failed to delete menu item. Please try again.",
        variant: "destructive"
      })
    }
  }

  // Filter menu items
  const filteredMenuItems = (Array.isArray(menuItems) ? menuItems : []).filter(item => {
    const matchesSearch = item.item_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (item.description || "").toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  // Open edit dialog
  const openEditDialog = (item: AdminMenuItemResponse) => {
    setSelectedMenuItem(item)
    setUpdateForm({
      item_name: item.item_name,
      description: item.description,
      category: item.category,
      price: item.price,
      item_image_link: item.item_image_link
    })
    setShowEditDialog(true)
  }

  // Open view dialog
  const openViewDialog = (item: AdminMenuItemResponse) => {
    setSelectedMenuItem(item)
    setShowViewDialog(true)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading menu items...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Menu Management</h2>
          <p className="text-muted-foreground">
            Manage your restaurant&apos;s menu items
          </p>
        </div>
        
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Menu Item
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Create New Menu Item</DialogTitle>
              <DialogDescription>
                Add a new item to your menu. Fill in all the details below.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="create-name">Item Name</Label>
                <Input
                  id="create-name"
                  value={createForm.item_name}
                  onChange={(e) => setCreateForm({...createForm, item_name: e.target.value})}
                  placeholder="Enter item name"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="create-description">Description</Label>
                <Textarea
                  id="create-description"
                  value={createForm.description || ""}
                  onChange={(e) => setCreateForm({...createForm, description: e.target.value})}
                  placeholder="Enter item description"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="create-category">Category</Label>
                <Input
                  id="create-category"
                  value={createForm.category || ""}
                  onChange={(e) => setCreateForm({...createForm, category: e.target.value})}
                  placeholder="Enter category"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="create-price">Price</Label>
                <Input
                  id="create-price"
                  value={createForm.price}
                  onChange={(e) => setCreateForm({...createForm, price: e.target.value})}
                  placeholder="Enter price"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="create-image">Image URL</Label>
                <Input
                  id="create-image"
                  value={createForm.item_image_link || ""}
                  onChange={(e) => setCreateForm({...createForm, item_image_link: e.target.value})}
                  placeholder="Enter image URL"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                Cancel
              </Button>
              <Button onClick={createMenuItem}>Create Item</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search menu items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8"
            />
          </div>
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Menu Items Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredMenuItems.map((item) => (
          <Card key={item.item_id} className="overflow-hidden">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-lg">{item.item_name}</CardTitle>
                  <Badge variant="secondary">{item.category}</Badge>
                </div>
                <div className="flex space-x-1">
                  <Button variant="ghost" size="sm" onClick={() => openViewDialog(item)}>
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => openEditDialog(item)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete &quot;{item.item_name}&quot;? This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => deleteMenuItem(item.item_id)}>
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {item.item_image_link && (
                  <div className="relative w-full h-32">
                    <Image 
                      src={item.item_image_link} 
                      alt={item.item_name}
                      fill
                      className="object-cover rounded-lg"
                    />
                  </div>
                )}
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {item.description}
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    <span className="font-semibold">{item.price}</span>
                  </div>
                  <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                    <User className="h-3 w-3" />
                    <span>{item.created_by}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Menu Item</DialogTitle>
            <DialogDescription>
              Update the menu item details below.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-name">Item Name</Label>
              <Input
                id="edit-name"
                value={updateForm.item_name || ""}
                onChange={(e) => setUpdateForm({...updateForm, item_name: e.target.value})}
                placeholder="Enter item name"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={updateForm.description || ""}
                onChange={(e) => setUpdateForm({...updateForm, description: e.target.value})}
                placeholder="Enter item description"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-category">Category</Label>
              <Input
                id="edit-category"
                value={updateForm.category || ""}
                onChange={(e) => setUpdateForm({...updateForm, category: e.target.value})}
                placeholder="Enter category"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-price">Price</Label>
              <Input
                id="edit-price"
                value={updateForm.price || ""}
                onChange={(e) => setUpdateForm({...updateForm, price: e.target.value})}
                placeholder="Enter price"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-image">Image URL</Label>
              <Input
                id="edit-image"
                value={updateForm.item_image_link || ""}
                onChange={(e) => setUpdateForm({...updateForm, item_image_link: e.target.value})}
                placeholder="Enter image URL"
              />
            </div>
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Cancel
            </Button>
            <Button onClick={updateMenuItem}>Update Item</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Menu Item Details</DialogTitle>
            <DialogDescription>
              Complete information about this menu item.
            </DialogDescription>
          </DialogHeader>
          {selectedMenuItem && (
            <div className="space-y-4">
              {selectedMenuItem.item_image_link && (
                <div className="relative w-full h-48">
                  <Image 
                    src={selectedMenuItem.item_image_link} 
                    alt={selectedMenuItem.item_name}
                    fill
                    className="object-cover rounded-lg"
                  />
                </div>
              )}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">{selectedMenuItem.item_name}</h3>
                  <Badge>{selectedMenuItem.category}</Badge>
                </div>
                <p className="text-muted-foreground">{selectedMenuItem.description}</p>
                <div className="flex items-center space-x-2">
                  <DollarSign className="h-4 w-4" />
                  <span className="font-semibold text-lg">{selectedMenuItem.price}</span>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                      <User className="h-3 w-3" />
                      <span>Created by</span>
                    </div>
                    <p className="text-sm">{selectedMenuItem.created_by}</p>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      <span>Created at</span>
                    </div>
                    <p className="text-sm">
                      {selectedMenuItem.created_at ? new Date(selectedMenuItem.created_at).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                  {selectedMenuItem.updated_by && (
                    <>
                      <div className="space-y-1">
                        <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                          <User className="h-3 w-3" />
                          <span>Updated by</span>
                        </div>
                        <p className="text-sm">{selectedMenuItem.updated_by}</p>
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          <span>Updated at</span>
                        </div>
                        <p className="text-sm">
                          {selectedMenuItem.updated_at ? new Date(selectedMenuItem.updated_at).toLocaleDateString() : 'N/A'}
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {filteredMenuItems.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <ChefHat className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-2 text-sm font-semibold text-gray-900">No menu items</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Get started by creating your first menu item.
          </p>
        </div>
      )}
    </div>
  )
}
