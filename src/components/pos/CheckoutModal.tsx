'use client'
// src/components/pos/CheckoutModal.tsx
import { useState } from 'react'
import { useCart } from '@/hooks/useCart'
import { formatCurrency, generateInvoiceNumber } from '@/lib/utils'
import { useSession } from 'next-auth/react'
import { X, Banknote, CreditCard, QrCode, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'

interface Props {
  onClose: () => void
  onSuccess: () => void
}

export function CheckoutModal({ onClose, onSuccess }: Props) {
  const { data: session } = useSession()
  const { items, customerName, paymentMethod, discount, getSubtotal, getTotal,
    setCustomerName, setDiscount, setPaymentMethod } = useCart()
  const [amountPaid, setAmountPaid] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [invoiceNumber, setInvoiceNumber] = useState('')

  const total = getTotal()
  const paid = parseFloat(amountPaid) || 0
  const change = Math.max(0, paid - total)
  const canCheckout = paymentMethod !== 'cash' || paid >= total

  const handleCheckout = async () => {
    if (!canCheckout) return toast.error('Uang bayar kurang!')
    setLoading(true)

    const invoice = generateInvoiceNumber()

    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invoiceNumber: invoice,
          userId: (session?.user as any)?.id,
          customerName: customerName || null,
          subtotal: getSubtotal(),
          discount,
          tax: 0,
          total,
          paymentMethod,
          amountPaid: paymentMethod === 'cash' ? paid : total,
          change: paymentMethod === 'cash' ? change : 0,
          items: items.map((i) => ({
            productId: i.product.id,
            productName: i.product.name,
            price: i.product.price,
            quantity: i.quantity,
            subtotal: i.subtotal,
          })),
        }),
      })

      if (!res.ok) throw new Error('Gagal')
      setInvoiceNumber(invoice)
      setSuccess(true)
      toast.success('Transaksi berhasil!')
    } catch {
      toast.error('Transaksi gagal. Coba lagi.')
    } finally {
      setLoading(false)
    }
  }

  const paymentMethods = [
    { value: 'cash', label: 'Tunai', icon: Banknote },
    { value: 'transfer', label: 'Transfer', icon: CreditCard },
    { value: 'qris', label: 'QRIS', icon: QrCode },
  ]

  const quickAmounts = [50000, 100000, 200000, 500000]

  if (success) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-1">Transaksi Berhasil!</h2>
          <p className="text-gray-500 text-sm mb-4">Invoice: <span className="font-mono font-bold text-pink-600">{invoiceNumber}</span></p>

          {paymentMethod === 'cash' && (
            <div className="bg-green-50 rounded-2xl p-4 mb-6 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Total</span>
                <span className="font-bold">{formatCurrency(total)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Dibayar</span>
                <span className="font-bold">{formatCurrency(paid)}</span>
              </div>
              <div className="flex justify-between text-base font-bold border-t border-green-200 pt-2">
                <span className="text-green-700">Kembalian</span>
                <span className="text-green-700">{formatCurrency(change)}</span>
              </div>
            </div>
          )}

          <button onClick={onSuccess} className="w-full btn-primary py-3">
            Transaksi Baru
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-bold text-gray-800 text-lg">Pembayaran</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Items summary */}
          <div className="bg-gray-50 rounded-2xl p-4 space-y-2 max-h-40 overflow-y-auto">
            {items.map((item) => (
              <div key={item.product.id} className="flex justify-between text-sm">
                <span className="text-gray-700 truncate flex-1">{item.product.name} x{item.quantity}</span>
                <span className="font-semibold text-gray-800 ml-2">{formatCurrency(item.subtotal)}</span>
              </div>
            ))}
          </div>

          {/* Customer name */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Nama Pelanggan (opsional)
            </label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="input"
              placeholder="Nama pelanggan"
            />
          </div>

          {/* Discount */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Diskon (Rp)
            </label>
            <input
              type="number"
              value={discount || ''}
              onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
              className="input"
              placeholder="0"
              min={0}
              max={getSubtotal()}
            />
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Metode Pembayaran
            </label>
            <div className="grid grid-cols-3 gap-2">
              {paymentMethods.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  onClick={() => setPaymentMethod(value as any)}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all ${
                    paymentMethod === value
                      ? 'border-pink-500 bg-pink-50 text-pink-600'
                      : 'border-gray-200 text-gray-500 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-xs font-semibold">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Amount Paid (cash only) */}
          {paymentMethod === 'cash' && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Uang Dibayar
              </label>
              <input
                type="number"
                value={amountPaid}
                onChange={(e) => setAmountPaid(e.target.value)}
                className="input text-lg font-bold"
                placeholder={formatCurrency(total)}
                min={total}
              />
              <div className="flex gap-2 mt-2">
                {quickAmounts.filter(a => a >= total).slice(0, 4).map((amt) => (
                  <button
                    key={amt}
                    onClick={() => setAmountPaid(amt.toString())}
                    className="flex-1 text-xs bg-gray-100 hover:bg-pink-50 hover:text-pink-600 rounded-lg py-1.5 font-semibold transition-colors"
                  >
                    {amt >= 1000 ? `${amt/1000}rb` : amt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Total */}
          <div className="bg-pink-50 rounded-2xl p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Subtotal</span>
              <span className="font-semibold">{formatCurrency(getSubtotal())}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Diskon</span>
                <span className="font-semibold text-green-600">- {formatCurrency(discount)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-base border-t border-pink-200 pt-2">
              <span className="text-gray-800">Total</span>
              <span className="text-pink-600 text-lg">{formatCurrency(total)}</span>
            </div>
            {paymentMethod === 'cash' && paid >= total && (
              <div className="flex justify-between text-sm font-semibold text-green-600">
                <span>Kembalian</span>
                <span>{formatCurrency(change)}</span>
              </div>
            )}
          </div>

          <button
            onClick={handleCheckout}
            disabled={!canCheckout || loading}
            className="w-full btn-primary py-3 text-base disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? 'Memproses...' : 'Konfirmasi Pembayaran'}
          </button>
        </div>
      </div>
    </div>
  )
}
