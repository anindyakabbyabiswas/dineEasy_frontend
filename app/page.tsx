"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ChefHat, Moon, Sun, ChevronLeft, ChevronRight, ArrowRight, Search, Menu, X, User } from "lucide-react"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { apiClient, MenuItem } from "@/lib/api"
import { useMenuItems } from "@/hooks/use-api"
import { useAuth } from "@/hooks/use-auth"

const FEATURED_MENU_ITEMS = [
  {
    item_id: 1,
    item_name: "Grilled Salmon",
    description: "Fresh Atlantic salmon with herbs and lemon",
    price: "24.99",
    category: "Main Course",
    item_image_link: "/grilled-salmon-dish.png",
    created_by: "system",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    item_id: 2,
    item_name: "Caesar Salad",
    description: "Crisp romaine lettuce with parmesan and croutons",
    price: "12.99",
    category: "Salads",
    item_image_link: "/caesar-salad.png",
    created_by: "system",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    item_id: 3,
    item_name: "Margherita Pizza",
    description: "Classic pizza with fresh mozzarella and basil",
    price: "18.99",
    category: "Pizza",
    item_image_link: "/margherita-pizza.png",
    created_by: "system",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    item_id: 4,
    item_name: "Chocolate Lava Cake",
    description: "Warm chocolate cake with molten center",
    price: "8.99",
    category: "Desserts",
    item_image_link: "/chocolate-lava-cake.png",
    created_by: "system",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    item_id: 5,
    item_name: "Beef Tenderloin",
    description: "Premium cut with garlic butter and herbs",
    price: "32.99",
    category: "Main Course",
    item_image_link: "/beef-tenderloin-steak.png",
    created_by: "system",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    item_id: 6,
    item_name: "Lobster Bisque",
    description: "Rich and creamy lobster soup",
    price: "16.99",
    category: "Soups",
    item_image_link: "/lobster-bisque.png",
    created_by: "system",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

export default function HomePage() {
  const [userType, setUserType] = useState<"customer" | "employee" | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [currentCarouselIndex, setCurrentCarouselIndex] = useState(0)
  const carouselRef = useRef<HTMLDivElement>(null)
  const { isAuthenticated, user } = useAuth()
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  // Use the new API hook
  const { data: menuItems, loading: menuLoading, error: menuError } = useMenuItems(10, 0)

  // Debug logging
  useEffect(() => {
    console.log('🔍 Landing page menu data:', { menuItems, menuLoading, menuError })
  }, [menuItems, menuLoading, menuError])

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

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentCarouselIndex((prev) => (prev + 1) % FEATURED_MENU_ITEMS.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const handleCustomerAccess = () => {
    if (isAuthenticated && user?.role === 'customer') {
      router.push("/customer")
    } else {
      router.push("/login")
    }
  }

  const handleEmployeeAccess = () => {
    if (isAuthenticated && ['admin', 'manager', 'chef', 'waiter'].includes(user?.role)) {
      router.push("/employee")
    } else {
      router.push("/login")
    }
  }

  const handleFoodMenuAccess = () => {
    router.push("/menu")
  }

  const scrollCarousel = (direction: "left" | "right") => {
    if (carouselRef.current) {
      const scrollAmount = 320
      const newScrollLeft =
        direction === "left" ? carouselRef.current.scrollLeft - scrollAmount : carouselRef.current.scrollLeft + scrollAmount

      carouselRef.current.scrollTo({
        left: newScrollLeft,
        behavior: "smooth",
      })
    }
  }

  if (userType === "customer") {
    return <CustomerLanding onContinue={handleCustomerAccess} />
  }

  if (userType === "employee") {
    return <EmployeeLogin onContinue={handleEmployeeAccess} />
  }

  // Use API data if available, otherwise fallback to featured items
  const displayItems = menuItems && menuItems.length > 0 ? menuItems : FEATURED_MENU_ITEMS

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
      {/* Background Food Carousel */}
      <div className="absolute inset-0 z-0">
        <div className="relative w-full h-full">
          {displayItems.map((item, index) => (
            <div
              key={item.item_id}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                index === currentCarouselIndex ? "opacity-100" : "opacity-0"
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
              <div className="relative">
                <ChefHat className="h-10 w-10 text-blue-400 drop-shadow-lg" />
                <div className="absolute inset-0 bg-blue-400/20 rounded-full blur-xl animate-pulse"></div>
              </div>
              <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-600 drop-shadow-lg">
                DineEASY
              </h1>
            </div>
            
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                onClick={handleFoodMenuAccess}
                className={`text-blue-100 hover:text-blue-300 transition-all duration-300 hover:bg-blue-500/30 backdrop-blur-sm rounded-xl px-4 py-2 font-medium border border-transparent hover:border-blue-300/30 ${
                  isScrolled ? 'scale-105' : ''
                }`}
              >
                Food Menu
              </Button>
              
              {mounted && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                  className={`text-blue-100 hover:text-blue-300 transition-all duration-300 hover:bg-blue-500/30 backdrop-blur-sm rounded-xl transition-transform p-2 border border-transparent hover:border-blue-300/30 ${
                    isScrolled ? 'scale-105' : ''
                  }`}
                >
                  {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
                </Button>
              )}
              
              {!isAuthenticated ? (
                <Button
                  variant="outline"
                  onClick={() => router.push("/login")}
                  className={`text-blue-100 hover:text-blue-300 transition-all duration-300 hover:bg-blue-500/30 backdrop-blur-sm rounded-xl border-blue-300/50 transition-transform px-4 py-2 font-medium ${
                    isScrolled ? 'scale-105' : ''
                  }`}
                >
                  Login
                </Button>
              ) : (
                <Button
                  variant="outline"
                  onClick={() => router.push(user?.role === 'customer' ? '/customer' : '/employee')}
                  className={`text-blue-100 hover:text-blue-300 transition-all duration-300 hover:bg-blue-500/30 backdrop-blur-sm rounded-xl border-blue-300/50 transition-transform px-4 py-2 font-medium ${
                    isScrolled ? 'scale-105' : ''
                  }`}
                >
                  Dashboard
                </Button>
              )}
              
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className={`md:hidden text-blue-100 hover:text-blue-300 transition-all duration-300 hover:bg-blue-500/30 backdrop-blur-sm rounded-xl transition-transform p-2 border border-transparent hover:border-blue-300/30 ${
                  isScrolled ? 'scale-105' : ''
                }`}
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
                  handleFoodMenuAccess()
                  setIsMobileMenuOpen(false)
                }}
                className="text-blue-100 hover:text-blue-300 transition-all duration-300 hover:bg-blue-500/30 backdrop-blur-sm rounded-xl px-4 py-3 font-medium border border-transparent hover:border-blue-300/30 w-full justify-start"
              >
                <ChefHat className="h-5 w-5 mr-3" />
                Food Menu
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
              
              {!isAuthenticated ? (
                <Button
                  variant="outline"
                  onClick={() => {
                    router.push("/login")
                    setIsMobileMenuOpen(false)
                  }}
                  className="text-blue-100 hover:text-blue-300 transition-all duration-300 hover:bg-blue-500/30 backdrop-blur-sm rounded-xl border-blue-300/50 transition-transform px-4 py-3 font-medium w-full justify-start"
                >
                  <User className="h-5 w-5 mr-3" />
                  Login
                </Button>
              ) : (
                <Button
                  variant="outline"
                  onClick={() => {
                    router.push(user?.role === 'customer' ? '/customer' : '/employee')
                    setIsMobileMenuOpen(false)
                  }}
                  className="text-blue-100 hover:text-blue-300 transition-all duration-300 hover:bg-blue-500/30 backdrop-blur-sm rounded-xl border-blue-300/50 transition-transform px-4 py-3 font-medium w-full justify-start"
                >
                  <User className="h-5 w-5 mr-3" />
                  Dashboard
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative z-10 flex items-center justify-center min-h-screen text-center text-white px-4 pt-24">
        <div className="max-w-4xl mx-auto">
          <div className="relative">
            <h1 className="text-5xl md:text-7xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-600 drop-shadow-2xl">
              Welcome to <span className="text-blue-300">DineEASY</span>
            </h1>
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 via-cyan-400/20 to-blue-600/20 blur-3xl -z-10"></div>
          </div>
          <p className="text-xl md:text-2xl mb-8 text-blue-100 max-w-2xl mx-auto drop-shadow-lg">
            Experience the future of dining with our innovative restaurant management system
          </p>
          

        </div>
      </section>

      {/* Featured Menu Section */}
      <section className="relative z-10 py-20 px-4 mt-8">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-600 drop-shadow-xl">
              Featured Dishes
            </h2>
            <p className="text-xl text-blue-100 max-w-2xl mx-auto drop-shadow-lg">
              Discover our most popular and delicious menu items
            </p>
          </div>

          {/* Menu Carousel */}
          <div className="relative">
            <Button
              variant="outline"
              size="icon"
              onClick={() => scrollCarousel("left")}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10 rounded-full backdrop-blur-xl border-blue-300/50 text-blue-200 hover:bg-blue-500/30 hover:border-blue-400 transition-all duration-300 shadow-lg"
            >
              <ChevronLeft className="h-6 w-6" />
            </Button>

            <div
              ref={carouselRef}
              className="flex gap-6 overflow-x-auto scrollbar-hide scroll-smooth px-4"
            >
              {displayItems.map((item) => (
                <Card
                  key={item.item_id}
                  className="min-w-[300px] backdrop-blur-xl border-blue-200/30 bg-white/10 hover:scale-105 transition-all duration-300 shadow-2xl shadow-blue-500/20"
                >
                  <div className="aspect-square relative overflow-hidden rounded-t-2xl">
                    <img
                      src={item.item_image_link}
                      alt={item.item_name}
                      className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                    />
                    <div className="absolute top-2 right-2">
                      <Badge variant="default" className="rounded-full backdrop-blur-xl bg-blue-500/80 text-white border-blue-300/50">
                        {item.category}
                      </Badge>
                    </div>
                  </div>
                  
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xl font-semibold text-blue-100 line-clamp-1 drop-shadow-lg">
                      {item.item_name}
                    </CardTitle>
                    <CardDescription className="text-blue-200 line-clamp-2">
                      {item.description}
                    </CardDescription>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400 drop-shadow-lg">
                        ${parseFloat(item.price).toFixed(2)}
                      </span>
                    </div>
                    
                    <Button
                      onClick={handleCustomerAccess}
                      className="w-full rounded-xl hover:scale-105 transition-all duration-300 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 shadow-lg shadow-blue-500/50 backdrop-blur-sm"
                    >
                      Order Now
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Button
              variant="outline"
              size="icon"
              onClick={() => scrollCarousel("right")}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 z-10 rounded-full backdrop-blur-xl border-blue-300/50 text-blue-200 hover:bg-blue-500/30 hover:border-blue-400 transition-all duration-300 shadow-lg"
            >
              <ChevronRight className="h-6 w-6" />
            </Button>
          </div>

          <div className="text-center mt-12">
            <Button
              onClick={handleFoodMenuAccess}
              variant="outline"
              size="lg"
              className="text-lg px-8 py-4 rounded-full hover:scale-105 transition-all duration-300 border-blue-300 text-blue-200 hover:bg-blue-500/20 backdrop-blur-xl shadow-lg"
            >
              View Full Menu
            </Button>
          </div>
        </div>
      </section>



      {/* Footer */}
      <footer className="relative z-10 py-12 px-4 border-t border-blue-200/20 backdrop-blur-xl bg-white/5">
        <div className="container mx-auto text-center text-blue-200">
          <p>&copy; 2024 DineEASY. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

// Customer Landing Component
function CustomerLanding({ onContinue }: { onContinue: () => void }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center">
      <div className="text-center backdrop-blur-xl bg-white/10 p-12 rounded-3xl border border-blue-200/30 shadow-2xl">
        <div className="relative mb-6">
          <ChefHat className="h-24 w-24 text-blue-400 mx-auto drop-shadow-lg" />
          <div className="absolute inset-0 bg-blue-400/20 rounded-full blur-2xl animate-pulse"></div>
        </div>
        <h1 className="text-4xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
          Welcome Customer!
        </h1>
        <p className="text-xl text-blue-100 mb-8 drop-shadow-lg">
          Ready to explore our delicious menu?
        </p>
        <Button 
          onClick={onContinue} 
          size="lg" 
          className="text-lg px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 shadow-2xl shadow-blue-500/50 backdrop-blur-sm"
        >
          Continue to Menu
        </Button>
      </div>
    </div>
  )
}

// Employee Login Component
function EmployeeLogin({ onContinue }: { onContinue: () => void }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center">
      <div className="text-center backdrop-blur-xl bg-white/10 p-12 rounded-3xl border border-blue-200/30 shadow-2xl">
        <div className="relative mb-6">
          <ChefHat className="h-24 w-24 text-blue-400 mx-auto drop-shadow-lg" />
          <div className="absolute inset-0 bg-blue-400/20 rounded-full blur-2xl animate-pulse"></div>
        </div>
        <h1 className="text-4xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
          Employee Access
        </h1>
        <p className="text-xl text-blue-100 mb-8 drop-shadow-lg">
          Please log in to access the employee portal
        </p>
        <Button 
          onClick={onContinue} 
          size="lg" 
          className="text-lg px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 shadow-2xl shadow-blue-500/50 backdrop-blur-sm"
        >
          Employee Login
        </Button>
      </div>
    </div>
  )
}
