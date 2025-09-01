# DineEasy API Integration

## Overview
This document explains how to use the consolidated API integration that connects your Next.js frontend with the dineEasy backend API.

## Quick Start

### 1. Environment Setup
Add to your `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 2. Basic Usage
```tsx
import { useAuth, useMenuItems, useCart } from '../hooks/use-api'
import { apiClient } from '../lib/api'

function MyComponent() {
  const { isLoggedIn, userRole, login, logout } = useAuth()
  const { data: menuItems, loading, error } = useMenuItems()
  const { data: cart } = useCart()
  
  // Your component logic here
}
```

## File Structure

```
lib/
├── api.ts              # Main comprehensive API client (1396 lines)
├── auth.ts             # Authentication utilities
├── index.ts            # Clean exports for easy importing
└── cart-context.tsx    # Cart context using new types

hooks/
└── use-api.ts          # React hooks for all API operations

components/
└── api-integration-example.tsx  # Working example component
```

## Available Hooks

### Authentication
- `useAuth()` - Handle login/logout and user state

### Menu
- `useMenuItems(limit?, offset?)` - Get menu items
- `useMenuSearch(query)` - Search menu items
- `useMenuCategories()` - Get menu categories

### Cart
- `useCart()` - Get cart contents
- `useCartActions()` - Add/remove/update cart items

### Orders
- `useOrders(status?)` - Get orders
- `useOrderActions()` - Checkout and update orders

### Tables
- `useTables()` - Get all tables
- `useAvailableTables()` - Get available tables
- `useTableActions()` - Manage table sessions

## Direct API Client Usage

For direct API calls without hooks:

```tsx
import { apiClient } from '../lib/api'

// Direct API calls
const menuItems = await apiClient.getMenuItems()
const cart = await apiClient.getCart()
const orders = await apiClient.getOrders()
```

## Example Components

See `components/api-integration-example.tsx` for a complete working example.

## Error Handling
All hooks automatically handle errors and provide loading states. Check the `error` property and `loading` state in each hook.

## Security
- Tokens are automatically managed
- 401 errors clear tokens automatically
- Role-based access control supported

## Migration from Old Files

If you were using the old API files:
- ❌ `lib/api-client.ts` - Deleted (was axios-based)
- ❌ `lib/api-client-new.ts` - Deleted (was basic fetch-based)
- ✅ `lib/api.ts` - Now the single source of truth
- ✅ `lib/index.ts` - Clean exports for easy importing

Update your imports:
```tsx
// Old
import { MenuItem } from '@/lib/api-client'
import { apiClient } from '@/lib/api-client-new'

// New
import { MenuItem, apiClient } from '@/lib/api'
// or
import { MenuItem, apiClient } from '@/lib'
```
