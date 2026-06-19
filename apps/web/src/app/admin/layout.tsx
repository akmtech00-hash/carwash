'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import AuthGuard from '@/components/AuthGuard';
import ThemeToggle from '@/components/ThemeToggle';
import { useAuthStore } from '@/stores/authStore';
import {
  LayoutDashboard, Calendar, Users, Briefcase, CreditCard,
  Package, LogOut, Menu, X, Car, ChevronLeft,
} from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Bookings', href: '/admin/bookings', icon: Calendar },
  { label: 'Customers', href: '/admin/customers', icon: Users },
  { label: 'Workers', href: '/admin/workers', icon: Briefcase },
  { label: 'Services', href: '/admin/services', icon: Package },
  { label: 'Payments', href: '/admin/payments', icon: CreditCard },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  const isActive = (href: string) => {
    if (href === '/admin') return pathname === '/admin';
    return pathname.startsWith(href);
  };

  const sidebar = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-gray-200 dark:border-gray-800">
        <div className="w-9 h-9 bg-gradient-to-br from-cyan to-blue-500 rounded-xl flex items-center justify-center shrink-0">
          <Car className="w-5 h-5 text-white" />
        </div>
        {sidebarOpen && (
          <div className="min-w-0">
            <p className="font-bold text-navy dark:text-white text-sm truncate">CarWash Pro</p>
            <p className="text-xs text-gray-400 truncate">Admin Panel</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
              isActive(item.href)
                ? 'bg-cyan/10 text-cyan'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-navy dark:hover:text-white'
            }`}
          >
            <item.icon className="w-5 h-5 shrink-0" />
            {sidebarOpen && <span className="truncate">{item.label}</span>}
          </Link>
        ))}
      </nav>

      {/* User */}
      <div className="px-3 py-4 border-t border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-3 px-2">
          <div className="w-9 h-9 bg-gradient-to-br from-cyan to-cyan-dark rounded-full flex items-center justify-center shrink-0">
            <span className="text-navy text-sm font-bold">
              {user?.profile?.firstName?.[0]}{user?.profile?.lastName?.[0]}
            </span>
          </div>
          {sidebarOpen && (
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-navy dark:text-white truncate">
                {user?.profile?.firstName} {user?.profile?.lastName}
              </p>
              <p className="text-xs text-gray-400 truncate">{user?.role}</p>
            </div>
          )}
          {sidebarOpen && (
            <button onClick={logout} className="text-gray-400 hover:text-red-500 transition-colors shrink-0" title="Logout">
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <AuthGuard requiredRole={['ADMIN', 'SUPER_ADMIN']}>
      <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
        {/* Desktop Sidebar */}
        <aside className={`hidden lg:flex flex-col border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-20'}`}>
          {sidebar}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="absolute top-7 -right-3 w-6 h-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full flex items-center justify-center text-gray-400 hover:text-navy dark:hover:text-white transition-colors z-10"
            style={{ left: sidebarOpen ? 'calc(16rem - 0.75rem)' : 'calc(5rem - 0.75rem)' }}
          >
            <ChevronLeft className={`w-3 h-3 transition-transform ${!sidebarOpen ? 'rotate-180' : ''}`} />
          </button>
        </aside>

        {/* Mobile overlay */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
            <aside className="absolute left-0 top-0 bottom-0 w-64 bg-white dark:bg-gray-900 shadow-xl">
              {sidebar}
            </aside>
          </div>
        )}

        {/* Main content */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top bar */}
          <header className="sticky top-0 z-40 flex items-center h-14 px-4 sm:px-6 border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md">
            <button onClick={() => setMobileOpen(true)} className="lg:hidden p-2 text-gray-600 dark:text-gray-300">
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex-1" />
            <ThemeToggle />
          </header>

          {/* Page content */}
          <main className="flex-1 overflow-y-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
              {children}
            </div>
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}
