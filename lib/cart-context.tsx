"use client";

import { MenuItem } from '@/lib/api';
import { createContext, useContext, useReducer, ReactNode } from 'react';

interface CartItem {
  item: MenuItem;
  quantity: number;
}

interface CartValidationError extends Error {
  code: 'QUANTITY_EXCEEDED' | 'ITEM_NOT_AVAILABLE';
}

interface CartState {
  items: CartItem[];
  tableNumber: number | null;
  error?: CartValidationError;
}

type CartAction =
  | { type: 'ADD_ITEM'; payload: { item: MenuItem; quantity: number } }
  | { type: 'REMOVE_ITEM'; payload: { itemId: number } }
  | { type: 'UPDATE_QUANTITY'; payload: { itemId: number; quantity: number } }
  | { type: 'SET_TABLE'; payload: { tableNumber: number } }
  | { type: 'SET_ERROR'; payload: { error: CartValidationError | undefined } }
  | { type: 'CLEAR_CART' };

interface CartContextType {
  state: CartState;
  addItem: (item: MenuItem, quantity: number) => void;
  removeItem: (itemId: number) => void;
  updateQuantity: (itemId: number, quantity: number) => void;
  setTable: (tableNumber: number) => void;
  clearCart: () => void;
  clearError: () => void;
  totalItems: number;
  totalAmount: number;
  error?: CartValidationError;
}

const defaultCartState: CartState = {
  items: [],
  tableNumber: null,
  error: undefined
};

const CartContext = createContext<CartContextType>({
  state: defaultCartState,
  addItem: () => {},
  removeItem: () => {},
  updateQuantity: () => {},
  setTable: () => {},
  clearCart: () => {},
  clearError: () => {},
  totalItems: 0,
  totalAmount: 0,
  error: undefined
});

function cartReducer(state: CartState = defaultCartState, action: CartAction): CartState {
  // Ensure state always has valid items array
  const safeState = {
    ...defaultCartState,
    ...state,
    items: state?.items || []
  };
  switch (action.type) {
    case 'ADD_ITEM': {
      const existingItemIndex = state.items.findIndex(
        (i) => i.item.item_id === action.payload.item.item_id
      );

      let newQuantity = action.payload.quantity;
      if (existingItemIndex > -1) {
        newQuantity += state.items[existingItemIndex].quantity;
      }

      if (newQuantity > 99) {
        return {
          ...state,
          error: {
            name: 'ValidationError',
            message: 'Maximum quantity of 99 items per menu item exceeded',
            code: 'QUANTITY_EXCEEDED'
          }
        };
      }

      if (existingItemIndex > -1) {
        const newItems = [...state.items];
        newItems[existingItemIndex].quantity = newQuantity;
        return { ...state, items: newItems, error: undefined };
      }

      return {
        ...state,
        items: [...state.items, { item: action.payload.item, quantity: action.payload.quantity }],
        error: undefined
      };
    }

    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter((i) => i.item.item_id !== action.payload.itemId),
      };

    case 'UPDATE_QUANTITY': {
      if (action.payload.quantity > 99) {
        return {
          ...state,
          error: {
            name: 'ValidationError',
            message: 'Maximum quantity of 99 items per menu item exceeded',
            code: 'QUANTITY_EXCEEDED'
          }
        };
      }

      const newItems = state.items.map((i) =>
        i.item.item_id === action.payload.itemId
          ? { ...i, quantity: action.payload.quantity }
          : i
      );
      return { ...state, items: newItems, error: undefined };
    }

    case 'SET_TABLE':
      return { ...state, tableNumber: action.payload.tableNumber };

    case 'CLEAR_CART':
      return { items: [], tableNumber: null, error: undefined };

    case 'SET_ERROR':
      return { ...state, error: action.payload.error };

    default:
      return { ...state, items: state.items || [] };
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, defaultCartState);

  const addItem = (item: MenuItem, quantity: number) =>
    dispatch({ type: 'ADD_ITEM', payload: { item, quantity } });

  const removeItem = (itemId: number) =>
    dispatch({ type: 'REMOVE_ITEM', payload: { itemId } });

  const updateQuantity = (itemId: number, quantity: number) =>
    dispatch({ type: 'UPDATE_QUANTITY', payload: { itemId, quantity } });

  const setTable = (tableNumber: number) =>
    dispatch({ type: 'SET_TABLE', payload: { tableNumber } });

  const clearCart = () => dispatch({ type: 'CLEAR_CART' });

  const clearError = () => dispatch({ type: 'SET_ERROR', payload: { error: undefined } });

  const items = state?.items || [];
  
  const totalItems = items.length 
    ? items.reduce((sum, item) => sum + (item?.quantity || 0), 0)
    : 0;

  const totalAmount = items.length 
    ? items.reduce((sum, item) => sum + (parseFloat(item?.item?.price || '0') * (item?.quantity || 0)), 0)
    : 0;

  return (
    <CartContext.Provider
      value={{
        state,
        addItem,
        removeItem,
        updateQuantity,
        setTable,
        clearCart,
        clearError,
        totalItems,
        totalAmount,
        error: state.error
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
