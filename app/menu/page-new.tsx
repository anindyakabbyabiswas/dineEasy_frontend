"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ChefHat, Search, ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react"
import { useRouter } from "next/navigation"
import { MenuItem } from "@/lib/api"
import { useMenuItems, useMenuCategories } from "@/hooks/use-api"
import { ThemeToggle } from "@/components/theme-toggle"

export default function MenuPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 12
  const router = useRouter()

  // Use the new API hooks
  const { data: menuItems, loading: menuLoading, error: menuError, refetch: refetchMenu } = useMenuItems()
  const { data: menuCategories, loading: categoriesLoading } = useMenuCategories()

  // Get unique categories from items
  const categories = menuItems ? [...new Set(menuItems.map(item => item.category))] : []
  const filteredCategories = categories.filter(Boolean)

  // Filter and search items
  const filteredItems = menuItems ? menuItems.filter(item => {
    const matchesSearch = item.item_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (item.description || '').toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory
    return matchesSearch && matchesCategory
  }) : []

  // Pagination
  const totalPages = Math.ceil(filteredItems.length / itemsPerPage)
  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, selectedCategory])

  const handleRefresh = () => {
    refetchMenu()
  }

  if (menuLoading || categoriesLoading) {
    return (
      <div className="menu-page-quantum-container">
        <div className="menu-page-loading-cosmic">
          <div className="menu-page-spinner-quantum"></div>
          <h1 className="text-4xl font-bold mt-8 gradient-text">
            Loading Menu...
          </h1>
          <p className="text-xl opacity-80 mt-4">
            Please wait while we prepare your dining experience
          </p>
        </div>
      </div>
    )
  }

  if (menuError) {
    return (
      <div className="menu-page-quantum-container">
        <div className="menu-page-loading-cosmic">
          <ChefHat className="h-24 w-24 text-red-500 mx-auto drop-shadow-lg" />
          <h1 className="text-4xl font-bold mt-8 text-red-600 dark:text-red-400">
            Error Loading Menu
          </h1>
          <p className="text-xl opacity-80 mt-4 mb-8">{menuError}</p>
          <Button 
            onClick={handleRefresh} 
            className="menu-page-btn-quantum"
          >
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="menu-page-quantum-container">
      {/* Search and Filter Section */}
      <div className="menu-page-search-levitate">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              onClick={() => router.back()}
              className="neo-button"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <ChefHat className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold gradient-text">
              Food Menu
            </h1>
          </div>
          
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button
              onClick={() => router.push("/customer")}
              className="menu-page-btn-quantum menu-page-btn-primary"
            >
              Order Now
            </Button>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search for dishes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="menu-page-search-input pl-10"
          />
        </div>

        {/* Filter Categories */}
        <div className="menu-page-filters-morph">
          <button
            onClick={() => setSelectedCategory("all")}
            className={`menu-page-filter-cosmic ${selectedCategory === "all" ? "active" : ""}`}
          >
            All ({filteredItems.length})
          </button>
          {filteredCategories.map((category) => {
            const categoryItems = menuItems?.filter(item => item.category === category) || []
            return (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`menu-page-filter-cosmic ${selectedCategory === category ? "active" : ""}`}
              >
                {category} ({categoryItems.length})
              </button>
            )
          })}
        </div>
      </div>

      {/* Menu Items Grid */}
      <div className="menu-page-grid-orbital">
        {paginatedItems.map((item) => (
          <div key={item.item_id} className="menu-page-item-hologram">
            <div className="menu-page-image-quantum">
              <img
                src={item.item_image_link}
                alt={item.item_name}
                loading="lazy"
              />
              <div className="menu-page-image-overlay" />
              <div className="menu-page-price-orbit">
                ${parseFloat(item.price).toFixed(2)}
              </div>
            </div>
            
            <div className="menu-page-content-cosmic">
              <h3 className="menu-page-title-glow">
                {item.item_name}
              </h3>
              <p className="menu-page-description-float">
                {item.description}
              </p>
              
              <div className="menu-page-actions-levitate">
                <Button className="menu-page-btn-quantum">
                  Add to Cart
                </Button>
                <Button 
                  onClick={() => router.push("/customer")}
                  className="menu-page-btn-quantum menu-page-btn-primary"
                >
                  Order Now
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 mt-8 mb-8">
          <Button
            variant="outline"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
            className="neo-button"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm opacity-80">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
            className="neo-button"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Stats Section */}
      <div className="landing-stats-quantum">
        <div className="landing-stats-grid">
          <div className="landing-stat-cosmic">
            <div className="landing-stat-number">{menuItems?.length || 0}</div>
            <div className="landing-stat-label">Menu Items</div>
          </div>
          <div className="landing-stat-cosmic">
            <div className="landing-stat-number">{categories.length}</div>
            <div className="landing-stat-label">Categories</div>
          </div>
          <div className="landing-stat-cosmic">
            <div className="landing-stat-number">{filteredItems.length}</div>
            <div className="landing-stat-label">Filtered Results</div>
          </div>
        </div>
      </div>
    </div>
  )
}
