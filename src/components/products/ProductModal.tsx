'use client'
// src/components/products/ProductModal.tsx
import { useState } from 'react'
import { Product, Category } from '@/types'
import { X } from 'lucide-react'
import toast from 'react-hot-toast'

interface Props {
  product: Product | null
  categories: Category[]
  onClose: () => void
  onSuccess: () => void
}

export function ProductModal({ product, categories, onClose, onSuccess }: Props) {
  const isEdit = !!product
  const [form, setForm] = useState({
    name: product?.name || '',
    description: product?.description || '',
    price: product?.price?.toString() || '',
    stock: product?.stock?.toString() || '',
    image: product?.image || '',
    categoryId: product?.categoryId || categories[0]?.id || '',
    mainIngredients: product?.mainIngredients || '',
    howToUse: product?.howToUse || '',
    weight: product?.weight || '',
    isActive: product?.isActive ?? true,
  })
  const [loading, setLoading] = useState(false)

  const set = (key: string, value: any) => setForm(f => ({ ...f, [key]: value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const data = { ...form, price: parseFloat(form.price), stock: parseInt(form.stock) }
      const url = isEdit ? `/api/products/${product!.id}` : '/api/products'
      const method = isEdit ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error()
      toast.success(isEdit ? 'Produk diperbarui!' : 'Produk ditambahkan!')
      onSuccess()
    } catch {
      toast.error('Gagal menyimpan produk')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-bold text-gray-800">{isEdit ? 'Edit Produk' : 'Tambah Produk'}</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Nama Produk *</label>
            <input required className="input" value={form.name} onChange={e => set('name', e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Harga *</label>
              <input required type="number" min="0" className="input" value={form.price} onChange={e => set('price', e.target.value)} placeholder="45000" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Stok *</label>
              <input required type="number" min="0" className="input" value={form.stock} onChange={e => set('stock', e.target.value)} placeholder="50" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Berat/Volume</label>
              <input className="input" value={form.weight} onChange={e => set('weight', e.target.value)} placeholder="80g" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Kategori *</label>
              <select required className="input" value={form.categoryId} onChange={e => set('categoryId', e.target.value)}>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Gambar (URL atau path)</label>
            <input className="input" value={form.image} onChange={e => set('image', e.target.value)} placeholder="/images/product.jpeg" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Kandungan Utama</label>
            <input className="input" value={form.mainIngredients} onChange={e => set('mainIngredients', e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Deskripsi</label>
            <textarea rows={3} className="input resize-none" value={form.description} onChange={e => set('description', e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Cara Pakai</label>
            <textarea rows={3} className="input resize-none" value={form.howToUse} onChange={e => set('howToUse', e.target.value)} />
          </div>
          <div className="flex items-center gap-3">
            <input type="checkbox" id="isActive" checked={form.isActive} onChange={e => set('isActive', e.target.checked)} className="w-4 h-4 accent-pink-500" />
            <label htmlFor="isActive" className="text-sm font-semibold text-gray-700">Produk Aktif</label>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 btn-secondary">Batal</button>
            <button type="submit" disabled={loading} className="flex-1 btn-primary disabled:opacity-60">
              {loading ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
