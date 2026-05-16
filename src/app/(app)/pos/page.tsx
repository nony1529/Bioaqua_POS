'use client'
// src/app/(app)/pos/page.tsx
import { useState, useEffect } from 'react'
import { Product, Category } from '@/types'
import { useCart } from '@/hooks/useCart'
import { formatCurrency } from '@/lib/utils'
import { Search, Plus, Minus, Trash2, ShoppingCart, X, ChevronRight } from 'lucide-react'
import Image from 'next/image'
import toast from 'react-hot-toast'
import { CheckoutModal } from '@/components/pos/CheckoutModal'

export default function PosPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [loading, setLoading] = useState(true)
  const [showCheckout, setShowCheckout] = useState(false)

  const { items, addItem, removeItem, updateQuantity, clearCart, getSubtotal, getTotal, discount } = useCart()

  useEffect(() => {
    Promise.all([
      fetch('/api/products').then((r) => r.json()),
      fetch('/api/categories').then((r) => r.json()),
    ]).then(([prods, cats]) => {
      setProducts(prods)
      setCategories(cats)
      setLoading(false)
    })
  }, [])

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase())
    const matchCat = activeCategory === 'all' || p.categoryId === activeCategory
    return matchSearch && matchCat && p.isActive
  })

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Products Panel */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-white border-b border-gray-100 space-y-3">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-bold text-gray-800">Kasir</h1>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari produk..."
              className="input pl-9"
            />
          </div>

          {/* Categories */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <button
              onClick={() => setActiveCategory('all')}
              className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeCategory === 'all'
                  ? 'bg-pink-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Semua
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeCategory === cat.id
                    ? 'text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                style={activeCategory === cat.id ? { backgroundColor: cat.color } : {}}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl h-48 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
              {filtered.map((product) => {
                const cartItem = items.find((i) => i.product.id === product.id)
                const isOutOfStock = product.stock === 0
                return (
                  <button
                    key={product.id}
                    onClick={() => {
                      if (isOutOfStock) return toast.error('Stok habis!')
                      addItem(product)
                    }}
                    className={`bg-white rounded-2xl p-3 text-left transition-all duration-200 border-2 hover:shadow-md ${
                      cartItem
                        ? 'border-pink-400 shadow-md shadow-pink-100'
                        : 'border-transparent hover:border-pink-200'
                    } ${isOutOfStock ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-gray-50 mb-2">
                      {product.image ? (
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl">🧴</div>
                      )}
                      {cartItem && (
                        <div className="absolute top-1 right-1 bg-pink-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                          {cartItem.quantity}
                        </div>
                      )}
                      {isOutOfStock && (
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                          <span className="text-white text-xs font-bold">Habis</span>
                        </div>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-gray-800 line-clamp-2 leading-tight">
                      {product.name}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">{product.weight}</p>
                    <p className="text-sm font-bold text-pink-600 mt-1">
                      {formatCurrency(product.price)}
                    </p>
                    <p className="text-xs text-gray-400">Stok: {product.stock}</p>
                  </button>
                )
              })}
              {filtered.length === 0 && (
                <div className="col-span-4 py-16 text-center">
                  <p className="text-gray-400 text-sm">Produk tidak ditemukan</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Cart Panel */}
      <div className="w-80 xl:w-96 bg-white border-l border-gray-100 flex flex-col">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-pink-500" />
            <h2 className="font-bold text-gray-800">Keranjang</h2>
            {items.length > 0 && (
              <span className="bg-pink-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {items.length}
              </span>
            )}
          </div>
          {items.length > 0 && (
            <button
              onClick={clearCart}
              className="text-xs text-red-400 hover:text-red-600 font-semibold transition-colors"
            >
              Hapus semua
            </button>
          )}
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {items.length === 0 ? (
            <div className="flex-1 flex items-center justify-center py-16 text-center">
              <div>
                <ShoppingCart className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                <p className="text-gray-400 text-sm">Keranjang kosong</p>
                <p className="text-gray-300 text-xs mt-1">Klik produk untuk menambahkan</p>
              </div>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.product.id} className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
                <div className="w-12 h-12 rounded-lg overflow-hidden bg-white flex-shrink-0">
                  {item.product.image ? (
                    <Image
                      src={item.product.image}
                      alt={item.product.name}
                      width={48}
                      height={48}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-lg">🧴</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-800 truncate">{item.product.name}</p>
                  <p className="text-xs text-pink-600 font-bold mt-0.5">
                    {formatCurrency(item.subtotal)}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      className="w-6 h-6 bg-white rounded-lg flex items-center justify-center hover:bg-pink-50 border border-gray-200 transition-colors"
                    >
                      <Minus className="w-3 h-3 text-gray-600" />
                    </button>
                    <span className="text-xs font-bold text-gray-800 w-5 text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => {
                        if (item.quantity >= item.product.stock) return toast.error('Stok tidak cukup!')
                        updateQuantity(item.product.id, item.quantity + 1)
                      }}
                      className="w-6 h-6 bg-white rounded-lg flex items-center justify-center hover:bg-pink-50 border border-gray-200 transition-colors"
                    >
                      <Plus className="w-3 h-3 text-gray-600" />
                    </button>
                  </div>
                </div>
                <button
                  onClick={() => removeItem(item.product.id)}
                  className="text-gray-300 hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Cart Summary */}
        {items.length > 0 && (
          <div className="p-4 border-t border-gray-100 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Subtotal</span>
              <span className="font-semibold text-gray-800">{formatCurrency(getSubtotal())}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Diskon</span>
                <span className="font-semibold text-green-600">- {formatCurrency(discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold border-t border-gray-100 pt-3">
              <span className="text-gray-800">Total</span>
              <span className="text-pink-600 text-lg">{formatCurrency(getTotal())}</span>
            </div>
            <button
              onClick={() => setShowCheckout(true)}
              className="w-full btn-primary py-3 flex items-center justify-center gap-2"
            >
              <span>Bayar Sekarang</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {showCheckout && (
        <CheckoutModal
          onClose={() => setShowCheckout(false)}
          onSuccess={() => {
            setShowCheckout(false)
            clearCart()
            // Refresh product stock
            fetch('/api/products').then((r) => r.json()).then(setProducts)
          }}
        />
      )}
    </div>
  )
}
