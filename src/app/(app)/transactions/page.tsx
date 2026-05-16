'use client'
// src/app/(app)/transactions/page.tsx
import { useState, useEffect } from 'react'
import { Transaction } from '@/types'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Search, Receipt, ChevronDown, ChevronUp } from 'lucide-react'

export default function TransactionsPage() {
  const [data, setData] = useState<{ transactions: Transaction[]; total: number }>({ transactions: [], total: 0 })
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/transactions?limit=100')
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
  }, [])

  const filtered = data.transactions.filter(t =>
    t.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
    (t.customerName || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Transaksi</h1>
        <p className="text-gray-500 text-sm mt-0.5">{data.total} total transaksi</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Cari invoice atau nama pelanggan..."
          className="input pl-9 max-w-sm"
        />
      </div>

      <div className="space-y-2">
        {loading ? (
          [...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl h-20 animate-pulse" />
          ))
        ) : filtered.map((tx) => (
          <div key={tx.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <button
              onClick={() => setExpanded(expanded === tx.id ? null : tx.id)}
              className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-pink-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Receipt className="w-5 h-5 text-pink-500" />
                </div>
                <div>
                  <p className="font-mono font-bold text-sm text-pink-600">{tx.invoiceNumber}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {tx.customerName || 'Pelanggan Umum'} · {formatDate(tx.createdAt)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="font-bold text-gray-800">{formatCurrency(tx.total)}</p>
                  <span className={`text-xs font-semibold ${
                    tx.paymentMethod === 'cash' ? 'text-green-600' :
                    tx.paymentMethod === 'transfer' ? 'text-blue-600' : 'text-purple-600'
                  }`}>
                    {tx.paymentMethod === 'cash' ? 'Tunai' : tx.paymentMethod === 'transfer' ? 'Transfer' : 'QRIS'}
                  </span>
                </div>
                {expanded === tx.id ? (
                  <ChevronUp className="w-4 h-4 text-gray-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                )}
              </div>
            </button>

            {expanded === tx.id && (
              <div className="border-t border-gray-100 p-4 bg-gray-50">
                <div className="space-y-2">
                  {(tx.items || []).map((item: any) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-gray-600">
                        {item.productName} × {item.quantity}
                      </span>
                      <span className="font-semibold text-gray-800">{formatCurrency(item.subtotal)}</span>
                    </div>
                  ))}
                  <div className="border-t border-gray-200 pt-2 mt-2 space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Subtotal</span>
                      <span className="font-semibold">{formatCurrency(tx.subtotal)}</span>
                    </div>
                    {tx.discount > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Diskon</span>
                        <span className="font-semibold text-green-600">- {formatCurrency(tx.discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-bold">
                      <span>Total</span>
                      <span className="text-pink-600">{formatCurrency(tx.total)}</span>
                    </div>
                    {tx.paymentMethod === 'cash' && (
                      <>
                        <div className="flex justify-between text-sm text-gray-500">
                          <span>Dibayar</span>
                          <span>{formatCurrency(tx.amountPaid)}</span>
                        </div>
                        <div className="flex justify-between text-sm text-green-600 font-semibold">
                          <span>Kembalian</span>
                          <span>{formatCurrency(tx.change)}</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
        {!loading && filtered.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <Receipt className="w-10 h-10 mx-auto mb-3 text-gray-200" />
            <p>Tidak ada transaksi</p>
          </div>
        )}
      </div>
    </div>
  )
}
