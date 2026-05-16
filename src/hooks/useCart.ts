// src/hooks/useCart.ts
import { create } from 'zustand'
import { CartItem, Product } from '@/types'

interface CartState {
  items: CartItem[]
  customerName: string
  discount: number
  paymentMethod: 'cash' | 'transfer' | 'qris'
  addItem: (product: Product) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  setCustomerName: (name: string) => void
  setDiscount: (discount: number) => void
  setPaymentMethod: (method: 'cash' | 'transfer' | 'qris') => void
  getSubtotal: () => number
  getTotal: () => number
  getTax: () => number
}

export const useCart = create<CartState>((set, get) => ({
  items: [],
  customerName: '',
  discount: 0,
  paymentMethod: 'cash',

  addItem: (product: Product) => {
    set((state) => {
      const existing = state.items.find((i) => i.product.id === product.id)
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.product.id === product.id
              ? { ...i, quantity: i.quantity + 1, subtotal: (i.quantity + 1) * i.product.price }
              : i
          ),
        }
      }
      return {
        items: [...state.items, { product, quantity: 1, subtotal: product.price }],
      }
    })
  },

  removeItem: (productId: string) => {
    set((state) => ({
      items: state.items.filter((i) => i.product.id !== productId),
    }))
  },

  updateQuantity: (productId: string, quantity: number) => {
    if (quantity <= 0) {
      get().removeItem(productId)
      return
    }
    set((state) => ({
      items: state.items.map((i) =>
        i.product.id === productId
          ? { ...i, quantity, subtotal: quantity * i.product.price }
          : i
      ),
    }))
  },

  clearCart: () =>
    set({ items: [], customerName: '', discount: 0, paymentMethod: 'cash' }),

  setCustomerName: (name: string) => set({ customerName: name }),
  setDiscount: (discount: number) => set({ discount }),
  setPaymentMethod: (method) => set({ paymentMethod: method }),

  getSubtotal: () => get().items.reduce((sum, item) => sum + item.subtotal, 0),
  getTax: () => 0, // No tax, adjust if needed
  getTotal: () => {
    const subtotal = get().getSubtotal()
    const discount = get().discount
    return Math.max(0, subtotal - discount)
  },
}))
