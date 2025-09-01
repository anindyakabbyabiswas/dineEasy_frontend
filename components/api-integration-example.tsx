'use client'

import React, { useState } from 'react'
import { useAuth, useMenuItems, useCart, useCartActions } from '../hooks/use-api'
import { Button } from './ui/button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Input } from './ui/input'
import { Badge } from './ui/badge'

export function ApiIntegrationExample() {
  const [searchQuery, setSearchQuery] = useState('')
  
  // Authentication hook
  const { isLoggedIn, userRole, loading: authLoading, login, logout } = useAuth()
  
  // Menu items hook
  const { data: menuItems, loading: menuLoading, error: menuError, refetch: refetchMenu } = useMenuItems()
  
  // Cart hook
  const { data: cart, loading: cartLoading, error: cartError, refetch: refetchCart } = useCart()
  
  // Cart actions hook
  const { addToCart, updateCartItem, removeFromCart, loading: cartActionLoading, error: cartActionError } = useCartActions()

  // Mock login function (replace with your actual OAuth implementation)
  const handleLogin = async () => {
    try {
      // This is a mock - replace with actual Google OAuth token
      const mockToken = 'mock_google_token'
      await login(mockToken, false)
    } catch (error) {
      console.error('Login failed:', error)
    }
  }

  const handleAddToCart = async (menuItem: any) => {
    try {
      await addToCart([{
        menu_item_id: menuItem.item_id,
        quantity: 1
      }])
      refetchCart() // Refresh cart data
    } catch (error) {
      console.error('Failed to add to cart:', error)
    }
  }

  const handleUpdateQuantity = async (menuItemId: number, newQuantity: number) => {
    try {
      if (newQuantity === 0) {
        await removeFromCart(menuItemId)
      } else {
        await updateCartItem(menuItemId, newQuantity)
      }
      refetchCart() // Refresh cart data
    } catch (error) {
      console.error('Failed to update cart:', error)
    }
  }

  if (authLoading) {
    return <div className="flex justify-center items-center h-64">Loading authentication...</div>
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>API Integration Example</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Authentication Section */}
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <p className="font-medium">Authentication Status</p>
              <p className="text-sm text-gray-600">
                {isLoggedIn ? `Logged in as ${userRole || 'User'}` : 'Not logged in'}
              </p>
            </div>
            {isLoggedIn ? (
              <Button onClick={logout} variant="outline">Logout</Button>
            ) : (
              <Button onClick={handleLogin}>Login with Google</Button>
            )}
          </div>

          {/* Search Section */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Search Menu Items</label>
            <div className="flex gap-2">
              <Input
                placeholder="Search for food..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Button onClick={() => refetchMenu()}>Search</Button>
            </div>
          </div>

          {/* Menu Items Section */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Menu Items</h3>
              <Button onClick={() => refetchMenu()} variant="outline" size="sm">
                Refresh
              </Button>
            </div>
            
            {menuLoading && <p>Loading menu items...</p>}
            {menuError && <p className="text-red-500">Error: {menuError}</p>}
            
            {menuItems && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {menuItems.map((item) => (
                  <Card key={item.item_id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium">{item.item_name}</h4>
                        <Badge variant="secondary">{item.category || 'Uncategorized'}</Badge>
                      </div>
                      {item.description && (
                        <p className="text-sm text-gray-600 mb-2">{item.description}</p>
                      )}
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-lg">${item.price}</span>
                        <Button 
                          onClick={() => handleAddToCart(item)}
                          disabled={cartActionLoading}
                          size="sm"
                        >
                          Add to Cart
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Cart Section */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Shopping Cart</h3>
              <Button onClick={() => refetchCart()} variant="outline" size="sm">
                Refresh
              </Button>
            </div>
            
            {cartLoading && <p>Loading cart...</p>}
            {cartError && <p className="text-red-500">Error: {cartError}</p>}
            
            {cart && cart.items.length > 0 ? (
              <div className="space-y-2">
                {cart.items.map((item) => (
                  <div key={item.menu_item_id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{item.menu_item_name}</p>
                      <p className="text-sm text-gray-600">
                        ${item.unit_price} × {item.quantity} = ${item.total_price}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        onClick={() => handleUpdateQuantity(item.menu_item_id, item.quantity - 1)}
                        disabled={cartActionLoading}
                        variant="outline"
                        size="sm"
                      >
                        -
                      </Button>
                      <span className="w-8 text-center">{item.quantity}</span>
                      <Button
                        onClick={() => handleUpdateQuantity(item.menu_item_id, item.quantity + 1)}
                        disabled={cartActionLoading}
                        variant="outline"
                        size="sm"
                      >
                        +
                      </Button>
                    </div>
                  </div>
                ))}
                <div className="border-t pt-3">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Total Items: {cart.total_items}</span>
                    <span className="font-bold text-lg">Total: ${cart.total_amount}</span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">Your cart is empty</p>
            )}
          </div>

          {/* Error Display */}
          {cartActionError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm">Cart Action Error: {cartActionError}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
