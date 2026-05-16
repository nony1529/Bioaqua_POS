// src/app/(app)/dashboard/page.tsx
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { formatCurrency } from '@/lib/utils'
import { TrendingUp, ShoppingBag, Package, AlertTriangle, ArrowUpRight } from 'lucide-react'
import { startOfDay, endOfDay, startOfMonth, endOfMonth } from 'date-fns'

async function getDashboardData() {
  const now = new Date()
  const todayStart = startOfDay(now)
  const todayEnd = endOfDay(now)
  const monthStart = startOfMonth(now)
  const monthEnd = endOfMonth(now)

  const [todayTransactions, monthTransactions, totalProducts, lowStock, recentTransactions] =
    await Promise.all([
      prisma.transaction.findMany({
        where: { createdAt: { gte: todayStart, lte: todayEnd }, status: 'completed' },
      }),
      prisma.transaction.findMany({
        where: { createdAt: { gte: monthStart, lte: monthEnd }, status: 'completed' },
      }),
      prisma.product.count({ where: { isActive: true } }),
      prisma.product.count({ where: { stock: { lte: 10 }, isActive: true } }),
      prisma.transaction.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: { user: true, items: true },
        where: { status: 'completed' },
      }),
    ])

  const todayRevenue = todayTransactions.reduce((s, t) => s + t.total, 0)
  const monthRevenue = monthTransactions.reduce((s, t) => s + t.total, 0)

  return {
    todayRevenue,
    todayTransactionCount: todayTransactions.length,
    monthRevenue,
    totalProducts,
    lowStock,
    recentTransactions,
  }
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  const data = await getDashboardData()

  const stats = [
    {
      label: 'Pendapatan Hari Ini',
      value: formatCurrency(data.todayRevenue),
      sub: `${data.todayTransactionCount} transaksi`,
      icon: TrendingUp,
      color: 'text-pink-500',
      bg: 'bg-pink-50',
    },
    {
      label: 'Pendapatan Bulan Ini',
      value: formatCurrency(data.monthRevenue),
      sub: 'Total bulan ini',
      icon: ArrowUpRight,
      color: 'text-purple-500',
      bg: 'bg-purple-50',
    },
    {
      label: 'Total Produk',
      value: data.totalProducts.toString(),
      sub: 'Produk aktif',
      icon: Package,
      color: 'text-blue-500',
      bg: 'bg-blue-50',
    },
    {
      label: 'Stok Menipis',
      value: data.lowStock.toString(),
      sub: 'Perlu restok',
      icon: AlertTriangle,
      color: 'text-amber-500',
      bg: 'bg-amber-50',
    },
  ]

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Selamat datang, {session?.user?.name}! 👋
        </h1>
        <p className="text-gray-500 text-sm mt-1">Berikut ringkasan toko Bioaqua hari ini</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="card">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-gray-500 font-medium">{stat.label}</p>
                  <p className="text-xl font-bold text-gray-800 mt-1">{stat.value}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{stat.sub}</p>
                </div>
                <div className={`${stat.bg} p-2.5 rounded-xl`}>
                  <Icon className={`w-5 h-5 ${stat.color}`} />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <h2 className="text-base font-bold text-gray-800 mb-4">Transaksi Terakhir</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-3 px-2 text-xs text-gray-500 font-semibold">Invoice</th>
                <th className="text-left py-3 px-2 text-xs text-gray-500 font-semibold">Pelanggan</th>
                <th className="text-left py-3 px-2 text-xs text-gray-500 font-semibold">Kasir</th>
                <th className="text-left py-3 px-2 text-xs text-gray-500 font-semibold">Item</th>
                <th className="text-right py-3 px-2 text-xs text-gray-500 font-semibold">Total</th>
                <th className="text-left py-3 px-2 text-xs text-gray-500 font-semibold">Bayar</th>
              </tr>
            </thead>
            <tbody>
              {data.recentTransactions.map((tx) => (
                <tr key={tx.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="py-3 px-2 font-mono text-xs text-pink-600 font-semibold">
                    {tx.invoiceNumber}
                  </td>
                  <td className="py-3 px-2 text-gray-700">{tx.customerName || '-'}</td>
                  <td className="py-3 px-2 text-gray-500">{tx.user?.name}</td>
                  <td className="py-3 px-2 text-gray-500">{tx.items.length} item</td>
                  <td className="py-3 px-2 text-right font-bold text-gray-800">
                    {formatCurrency(tx.total)}
                  </td>
                  <td className="py-3 px-2">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                      tx.paymentMethod === 'cash'
                        ? 'bg-green-100 text-green-700'
                        : tx.paymentMethod === 'transfer'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-purple-100 text-purple-700'
                    }`}>
                      {tx.paymentMethod === 'cash' ? 'Tunai' : tx.paymentMethod === 'transfer' ? 'Transfer' : 'QRIS'}
                    </span>
                  </td>
                </tr>
              ))}
              {data.recentTransactions.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-400">
                    Belum ada transaksi hari ini
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
