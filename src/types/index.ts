// src/types/index.ts

export interface Product {
  id: string
  name: string
  description?: string | null
  price: number
  stock: number
  image?: string | null
  categoryId: string
  category?: Category
  mainIngredients?: string | null
  howToUse?: string | null
  weight?: string | null
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface Category {
  id: string
  name: string
  color: string
  products?: Product[]
}

export interface User {
  id: string
  name: string
  email: string
  role: 'admin' | 'cashier'
}

export interface CartItem {
  product: Product
  quantity: number
  subtotal: number
}

export interface Transaction {
  id: string
  invoiceNumber: string
  userId: string
  user?: User
  customerName?: string | null
  subtotal: number
  discount: number
  tax: number
  total: number
  paymentMethod: 'cash' | 'transfer' | 'qris'
  amountPaid: number
  change: number
  status: 'completed' | 'refunded' | 'pending'
  notes?: string | null
  createdAt: Date
  items?: TransactionItem[]
}

export interface TransactionItem {
  id: string
  transactionId: string
  productId: string
  product?: Product
  productName: string
  price: number
  quantity: number
  subtotal: number
}

export interface DashboardStats {
  todayRevenue: number
  todayTransactions: number
  totalProducts: number
  lowStockProducts: number
  monthlyRevenue: number[]
  topProducts: { name: string; sold: number; revenue: number }[]
}
