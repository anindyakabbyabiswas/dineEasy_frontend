"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { ChefHat, Search, ArrowLeft, Filter, Star, ChevronLeft, ChevronRight, Moon, Sun, Menu, X } from "lucide-react"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { MenuItem } from "@/lib/api"
import { useMenuItems, useMenuCategories } from "@/hooks/use-api"

interface Category {
  name: string
  items: MenuItem[]
}

export default function MenuPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [sortBy, setSortBy] = useState<"name" | "price" | "rating">("name")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc")
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [mounted, setMounted] = useState(false)
  const router = useRouter()
  const { theme, setTheme } = useTheme()

  // Use the new API hooks
  const { data: menuItems, loading: menuLoading, error: menuError, refetch: refetchMenu } = useMenuItems(100, 0)
  const { data: categoriesData, loading: categoriesLoading, error: categoriesError } = useMenuCategories()

  // Ensure menuItems is an array and handle different response structures
  const safeMenuItems: MenuItem[] = Array.isArray(menuItems) ? menuItems : []

  // Process categories from the API response
  const categories = categoriesData ? [
    { name: "all", items: safeMenuItems },
    ...categoriesData.map(cat => ({ name: cat.category_name, items: cat.items }))
  ] : []

  // Filter and sort menu items
  const filteredAndSortedItems = safeMenuItems
    .filter((item) => {
      const matchesSearch =
        item.item_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()))
      const matchesCategory = selectedCategory === "all" || item.category === selectedCategory
      return matchesSearch && matchesCategory
    })
    .sort((a, b) => {
      let aValue: any
      let bValue: any

      switch (sortBy) {
        case "name":
          aValue = a.item_name.toLowerCase()
          bValue = b.item_name.toLowerCase()
          break
        case "price":
          aValue = parseFloat(a.price)
          bValue = parseFloat(b.price)
          break
        case "rating":
          // Since rating is not in the backend API, default to name sorting
          aValue = a.item_name.toLowerCase()
          bValue = b.item_name.toLowerCase()
          break
        default:
          aValue = a.item_name.toLowerCase()
          bValue = b.item_name.toLowerCase()
      }

      if (sortOrder === "asc") {
        return aValue > bValue ? 1 : -1
      } else {
        return aValue < bValue ? 1 : -1
      }
    })

  const handleOrderNow = (item: MenuItem) => {
    router.push(`/customer?addToCart=${item.item_id}`)
  }

  const handleRefresh = () => {
    refetchMenu()
  }

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY
      setIsScrolled(scrollTop > 50)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element
      if (isMobileMenuOpen && !target.closest('header')) {
        setIsMobileMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isMobileMenuOpen])

  if (menuLoading || categoriesLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center backdrop-blur-xl bg-white/10 p-12 rounded-3xl border border-blue-200/30 shadow-2xl">
          <div className="relative mb-6">
            <ChefHat className="h-24 w-24 text-blue-400 mx-auto drop-shadow-lg animate-pulse" />
            <div className="absolute inset-0 bg-blue-400/20 rounded-full blur-2xl animate-pulse"></div>
          </div>
          <h1 className="text-4xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
            Loading Menu...
          </h1>
          <p className="text-xl text-blue-100 drop-shadow-lg">
            Please wait while we prepare your dining experience
          </p>
        </div>
      </div>
    )
  }

  if (menuError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center backdrop-blur-xl bg-white/10 p-12 rounded-3xl border border-blue-200/30 shadow-2xl">
          <div className="relative mb-6">
            <ChefHat className="h-24 w-24 text-red-400 mx-auto drop-shadow-lg" />
            <div className="absolute inset-0 bg-red-400/20 rounded-full blur-2xl"></div>
          </div>
          <h1 className="text-4xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-pink-400">
            Error Loading Menu
          </h1>
          <p className="text-xl text-blue-100 mb-8 drop-shadow-lg">{menuError}</p>
          <Button 
            onClick={handleRefresh} 
            className="text-lg px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 shadow-2xl shadow-blue-500/50 backdrop-blur-sm"
          >
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
      {/* Background Food Carousel */}
      <div className="absolute inset-0 z-0">
        <div className="relative w-full h-full">
          {safeMenuItems.slice(0, 6).map((item, index) => (
            <div
              key={item.item_id}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                index === 0 ? "opacity-100" : "opacity-0"
              }`}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-900/80 via-indigo-900/60 to-slate-900/80" />
              <img
                src={item.item_image_link}
                alt={item.item_name}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Header */}
      <header className={`fixed top-0 left-0 right-0 z-50 backdrop-blur-xl border-b-2 border-blue-300/40 shadow-2xl transition-all duration-300 sticky-nav ${
        isScrolled 
          ? 'bg-white/40 dark:bg-slate-900/95 shadow-lg' 
          : 'bg-white/30 dark:bg-slate-900/90'
      }`} style={{ minHeight: '80px' }}>
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                onClick={() => router.back()}
                className="rounded-full backdrop-blur-xl border-blue-300/50 text-blue-200 hover:bg-blue-500/30 hover:border-blue-400 transition-all duration-300 shadow-lg"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div className="relative">
                <ChefHat className="h-10 w-10 text-blue-400 drop-shadow-lg" />
                <div className="absolute inset-0 bg-blue-400/20 rounded-full blur-xl animate-pulse"></div>
              </div>
              <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-600 drop-shadow-lg">
                Food Menu
              </h1>
            </div>
            
            <div className="flex items-center gap-4">
              <Button
                onClick={handleRefresh}
                variant="outline"
                className="text-blue-100 hover:text-blue-300 transition-all duration-300 hover:bg-blue-500/30 backdrop-blur-sm rounded-xl px-4 py-2 font-medium border border-transparent hover:border-blue-300/30"
              >
                Refresh
              </Button>
              
              {mounted && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                  className="text-blue-100 hover:text-blue-300 transition-all duration-300 hover:bg-blue-500/30 backdrop-blur-sm rounded-xl transition-transform p-2 border border-transparent hover:border-blue-300/30"
                >
                  {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
                </Button>
              )}
              
              <Button
                onClick={() => router.push("/customer")}
                className="text-blue-100 hover:text-blue-300 transition-all duration-300 hover:bg-blue-500/30 backdrop-blur-sm rounded-xl px-4 py-2 font-medium bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 shadow-lg shadow-blue-500/50"
              >
                Order Now
              </Button>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden text-blue-100 hover:text-blue-300 transition-all duration-300 hover:bg-blue-500/30 backdrop-blur-sm rounded-xl transition-transform p-2 border border-transparent hover:border-blue-300/30"
              >
                {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Dropdown */}
      {isMobileMenuOpen && (
        <div className="fixed top-20 left-0 right-0 z-40 md:hidden backdrop-blur-xl bg-white/20 dark:bg-slate-900/90 border-b border-blue-200/20 shadow-lg">
          <div className="container mx-auto px-4 py-4">
            <div className="flex flex-col space-y-3">
              <Button
                variant="ghost"
                onClick={() => {
                  handleRefresh()
                  setIsMobileMenuOpen(false)
                }}
                className="text-blue-100 hover:text-blue-300 transition-all duration-300 hover:bg-blue-500/30 backdrop-blur-sm rounded-xl px-4 py-3 font-medium border border-transparent hover:border-blue-300/30 w-full justify-start"
              >
                <ChefHat className="h-5 w-5 mr-3" />
                Refresh Menu
              </Button>
              
              {mounted && (
                <Button
                  variant="ghost"
                  onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                  className="text-blue-100 hover:text-blue-300 transition-all duration-300 hover:bg-blue-500/30 backdrop-blur-sm rounded-xl px-4 py-3 font-medium border border-transparent hover:border-blue-300/30 w-full justify-start"
                >
                  {theme === "light" ? <Moon className="h-5 w-5 mr-3" /> : <Sun className="h-5 w-5 mr-3" />}
                  {theme === "light" ? "Dark Mode" : "Light Mode"}
                </Button>
              )}
              
              <Button
                variant="outline"
                onClick={() => {
                  router.push("/customer")
                  setIsMobileMenuOpen(false)
                }}
                className="text-blue-100 hover:text-blue-300 transition-all duration-300 hover:bg-blue-500/30 backdrop-blur-sm rounded-xl border-blue-300/50 transition-transform px-4 py-3 font-medium w-full justify-start"
              >
                Order Now
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-8 pt-24">
        {/* Search and Filter Section */}
        <div className="backdrop-blur-xl bg-white/10 rounded-3xl p-8 mb-8 shadow-2xl border border-blue-200/30">
          <div className="flex flex-col lg:flex-row gap-6 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-200 h-4 w-4" />
              <Input
                type="text"
                placeholder="Search for your favorite dishes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 rounded-full backdrop-blur-xl border-blue-300/50 bg-white/20 text-blue-100 placeholder:text-blue-200/70"
              />
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-blue-200" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as "name" | "price" | "rating")}
                  className="px-3 py-2 rounded-lg border border-blue-300/50 bg-white/20 text-blue-100 backdrop-blur-xl"
                >
                  <option value="name">Sort by Name</option>
                  <option value="price">Sort by Price</option>
                  <option value="rating">Sort by Name</option>
                </select>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
                  className="rounded-full backdrop-blur-xl border-blue-300/50 text-blue-200 hover:bg-blue-500/30"
                >
                  {sortOrder === "asc" ? "↑" : "↓"}
                </Button>
              </div>
            </div>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-3 mb-6">
            {categories.map((category) => (
              <Button
                key={category.name}
                variant={selectedCategory === category.name ? "default" : "outline"}
                onClick={() => setSelectedCategory(category.name)}
                className={`rounded-full backdrop-blur-xl hover:scale-105 transition-all duration-300 ${
                  selectedCategory === category.name 
                    ? 'bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 shadow-lg shadow-blue-500/50' 
                    : 'border-blue-300/50 text-blue-200 hover:bg-blue-500/30 hover:border-blue-400'
                }`}
              >
                {category.name === "all" ? "All Dishes" : category.name}
                <Badge variant="secondary" className="ml-2 rounded-full backdrop-blur-xl">
                  {category.items.length}
                </Badge>
              </Button>
            ))}
          </div>

          {/* Results Count */}
          <div className="text-center mb-6">
            <p className="text-blue-200 drop-shadow-lg">
              Showing {filteredAndSortedItems.length} of {safeMenuItems.length} dishes
            </p>
          </div>
        </div>

        {/* Menu Items Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredAndSortedItems.map((item) => (
            <Card 
              key={item.item_id} 
              className="backdrop-blur-xl border-blue-200/30 bg-white/10 hover:scale-105 transition-all duration-300 shadow-2xl shadow-blue-500/20 overflow-hidden"
            >
              <div className="aspect-square relative overflow-hidden rounded-t-2xl">
                <img
                  src={item.item_image_link || "/placeholder.svg"}
                  alt={item.item_name}
                  className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute top-2 right-2 flex gap-2">
                  <Badge variant="default" className="rounded-full backdrop-blur-xl bg-blue-500/80 text-white border-blue-300/50">
                    Available
                  </Badge>
                </div>
              </div>
              
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <CardTitle className="text-lg font-semibold text-blue-100 line-clamp-1 drop-shadow-lg">{item.item_name}</CardTitle>
                    <CardDescription className="text-sm line-clamp-2 text-blue-200">
                      {item.description || "Delicious dish description"}
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="capitalize ml-2 rounded-full backdrop-blur-xl border-blue-300/50 text-blue-200">
                    {item.category || "Uncategorized"}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400 drop-shadow-lg">
                    ${parseFloat(item.price).toFixed(2)}
                  </span>
                </div>
                
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => router.push(`/customer?viewItem=${item.item_id}`)}
                    className="flex-1 rounded-xl backdrop-blur-xl border-blue-300/50 text-blue-200 hover:bg-blue-500/30 hover:border-blue-400"
                  >
                    View Details
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handleOrderNow(item)}
                    className="flex-1 rounded-xl hover:scale-105 transition-all duration-300 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 shadow-lg shadow-blue-500/50"
                  >
                    Order Now
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* No Results */}
        {filteredAndSortedItems.length === 0 && (
          <div className="text-center py-16">
            <div className="backdrop-blur-xl bg-white/10 p-12 rounded-3xl border border-blue-200/30 shadow-2xl">
              <ChefHat className="h-16 w-16 text-blue-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2 text-blue-100">No dishes found</h3>
              <p className="text-blue-200 mb-4">
                Try adjusting your search or category filter
              </p>
              <Button
                onClick={() => {
                  setSearchQuery("")
                  setSelectedCategory("all")
                }}
                variant="outline"
                className="rounded-full backdrop-blur-xl border-blue-300/50 text-blue-200 hover:bg-blue-500/30 hover:border-blue-400"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
