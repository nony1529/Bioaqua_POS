'use client'
// src/components/layout/Sidebar.tsx
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import {
  ShoppingCart, Package, BarChart3, Home, LogOut, Users, Sparkles, Receipt
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/pos', label: 'Kasir', icon: ShoppingCart },
  { href: '/dashboard', label: 'Dashboard', icon: Home, adminOnly: false },
  { href: '/products', label: 'Produk', icon: Package },
  { href: '/transactions', label: 'Transaksi', icon: Receipt },
  { href: '/reports', label: 'Laporan', icon: BarChart3, adminOnly: true },
]

export function Sidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const isAdmin = (session?.user as any)?.role === 'admin'

  return (
    <aside className="fixed left-0 top-0 h-full w-20 lg:w-64 bg-white border-r border-gray-100 flex flex-col shadow-sm z-50">
      {/* Logo */}
      <div className="p-4 lg:p-6 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-pink-400 to-pink-600 rounded-xl flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div className="hidden lg:block">
            <p className="font-bold text-gray-800 text-sm">Bioaqua</p>
            <p className="text-xs text-gray-500">Point of Sale</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-2 lg:p-4 space-y-1">
        {navItems.map((item) => {
          if (item.adminOnly && !isAdmin) return null
          const isActive = pathname.startsWith(item.href)
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group',
                isActive
                  ? 'bg-pink-50 text-pink-600'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'
              )}
            >
              <Icon className={cn('w-5 h-5 flex-shrink-0', isActive ? 'text-pink-500' : '')} />
              <span className="hidden lg:block text-sm font-semibold">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* User & Logout */}
      <div className="p-2 lg:p-4 border-t border-gray-100">
        <div className="hidden lg:flex items-center gap-3 px-3 py-2 mb-2">
          <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center">
            <Users className="w-4 h-4 text-pink-500" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-gray-800 truncate">{session?.user?.name}</p>
            <p className="text-xs text-gray-500 capitalize">{(session?.user as any)?.role}</p>
          </div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-gray-500 hover:bg-red-50 hover:text-red-500 transition-all duration-200"
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          <span className="hidden lg:block text-sm font-semibold">Keluar</span>
        </button>
      </div>
    </aside>
  )
}
