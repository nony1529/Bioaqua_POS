'use client'
// src/app/(app)/products/page.tsx
import { useState, useEffect } from 'react'
import { Product, Category } from '@/types'
import { formatCurrency } from '@/lib/utils'
import Image from 'next/image'
import { Plus, Search, Edit, Trash2, AlertTriangle, Package } from 'lucide-react'
import toast from 'react-hot-toast'
import { useSession } from 'next-auth/react'
import { ProductModal } from '@/components/products/ProductModal'

export default function ProductsPage() {
  const { data: session } = useSession()
  const isAdmin = (session?.user as any)?.role === 'admin'
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [editProduct, setEditProduct] = useState<Product | null>(null)
  const [showModal, setShowModal] = useState(false)

  const fetchData = async () => {
    const [prods, cats] = await Promise.all([
      fetch('/api/products').then(r => r.json()),
      fetch('/api/categories').then(r => r.json()),
    ])
    setProducts(prods)
    setCategories(cats)
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Nonaktifkan produk "${name}"?`)) return
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE' })
    if (res.ok) {
      toast.success('Produk dinonaktifkan')
      fetchData()
    } else {
      toast.error('Gagal menghapus')
    }
  }

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Produk</h1>
          <p className="text-gray-500 text-sm mt-0.5">{products.filter(p => p.isActive).length} produk aktif</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => { setEditProduct(null); setShowModal(true) }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Tambah Produk
          </button>
        )}
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari produk..."
          className="input pl-9 max-w-sm"
        />
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left py-3 px-4 text-xs text-gray-500 font-semibold">Produk</th>
              <th className="text-left py-3 px-4 text-xs text-gray-500 font-semibold">Kategori</th>
              <th className="text-right py-3 px-4 text-xs text-gray-500 font-semibold">Harga</th>
              <th className="text-center py-3 px-4 text-xs text-gray-500 font-semibold">Stok</th>
              <th className="text-center py-3 px-4 text-xs text-gray-500 font-semibold">Status</th>
              {isAdmin && <th className="py-3 px-4" />}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(8)].map((_, i) => (
                <tr key={i} className="border-b border-gray-50">
                  <td colSpan={6} className="py-4 px-4">
                    <div className="h-4 bg-gray-100 rounded animate-pulse" />
                  </td>
                </tr>
              ))
            ) : filtered.map((product) => (
              <tr key={product.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                      {product.image ? (
                        <Image src={product.image} alt={product.name} width={40} height={40} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-5 h-5 text-gray-300" />
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">{product.name}</p>
                      <p className="text-xs text-gray-400">{product.weight}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <span
                    className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold text-white"
                    style={{ backgroundColor: product.category?.color || '#6b7280' }}
                  >
                    {product.category?.name}
                  </span>
                </td>
                <td className="py-3 px-4 text-right font-bold text-gray-800">
                  {formatCurrency(product.price)}
                </td>
                <td className="py-3 px-4 text-center">
                  <span className={`flex items-center justify-center gap-1 text-xs font-semibold ${
                    product.stock <= 5 ? 'text-red-500' : product.stock <= 10 ? 'text-amber-500' : 'text-green-600'
                  }`}>
                    {product.stock <= 10 && <AlertTriangle className="w-3 h-3" />}
                    {product.stock}
                  </span>
                </td>
                <td className="py-3 px-4 text-center">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                    product.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {product.isActive ? 'Aktif' : 'Nonaktif'}
                  </span>
                </td>
                {isAdmin && (
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2 justify-end">
                      <button
                        onClick={() => { setEditProduct(product); setShowModal(true) }}
                        className="text-gray-400 hover:text-blue-500 transition-colors p-1"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(product.id, product.name)}
                        className="text-gray-400 hover:text-red-500 transition-colors p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="py-12 text-center text-gray-400">
                  Produk tidak ditemukan
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <ProductModal
          product={editProduct}
          categories={categories}
          onClose={() => setShowModal(false)}
          onSuccess={() => { setShowModal(false); fetchData() }}
        />
      )}
    </div>
  )
}
