'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import AuthGuard from '@/components/AuthGuard';
import ThemeToggle from '@/components/ThemeToggle';
import { useAuthStore } from '@/stores/authStore';
import {
  LayoutDashboard, Calendar, Users, Briefcase, CreditCard,
  Package, LogOut, Menu, Car, ChevronLeft, FileText, Settings,
  Layout, Layers, ArrowRightLeft, MessageSquareQuote, LayoutGrid,
  BookOpen, HelpCircle, Newspaper, Sliders, MapPin, Tag, TrendingUp, Camera,
  Banknote,
} from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Bookings', href: '/admin/bookings', icon: Calendar },
  { label: 'Customers', href: '/admin/customers', icon: Users },
  { label: 'Workers', href: '/admin/workers', icon: Briefcase },
  { label: 'Services', href: '/admin/services', icon: Package },
  { label: 'Payments', href: '/admin/payments', icon: CreditCard },
  { label: 'Payouts', href: '/admin/payouts', icon: Banknote },
  { label: 'Map', href: '/admin/map', icon: MapPin },
  { label: 'Analytics', href: '/admin/analytics', icon: TrendingUp },
  { label: 'Photos', href: '/admin/photos', icon: Camera },
];

const CMS_ITEMS = [
  { label: 'Hero', href: '/admin/content/hero', icon: Layout },
  { label: 'Features', href: '/admin/content/features', icon: Layers },
  { label: 'Steps', href: '/admin/content/steps', icon: ArrowRightLeft },
  { label: 'Testimonials', href: '/admin/content/testimonials', icon: MessageSquareQuote },
  { label: 'Footer', href: '/admin/content/footer', icon: LayoutGrid },
  { label: 'Pages', href: '/admin/content/pages', icon: BookOpen },
  { label: 'FAQ', href: '/admin/content/faq', icon: HelpCircle },
  { label: 'Blog', href: '/admin/content/blog', icon: Newspaper },
  { label: 'Coupons', href: '/admin/content/coupons', icon: Tag },
  { label: 'Reviews', href: '/admin/content/reviews', icon: MessageSquareQuote },
  { label: 'Referrals', href: '/admin/content/referrals', icon: Users },
  { label: 'Service Areas', href: '/admin/content/service-areas', icon: MapPin },
  { label: 'Settings', href: '/admin/content/settings', icon: Sliders },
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
      <div className="flex items-center gap-2.5 px-4 py-4 border-b border-gray-100 dark:border-gray-800">
        <div className="w-8 h-8 bg-navy dark:bg-gray-700 rounded-lg flex items-center justify-center shrink-0">
          <Car className="w-4 h-4 text-cyan" />
        </div>
        {sidebarOpen && (
          <div className="min-w-0">
            <p className="font-semibold text-navy dark:text-white text-sm leading-tight">CarWash Pro</p>
            <p className="text-[11px] text-gray-400">Admin</p>
          </div>
        )}
      </div>

      <nav className="flex-1 px-2.5 py-3 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
              isActive(item.href)
                ? 'bg-cyan/10 text-cyan font-medium'
                : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:text-navy dark:hover:text-white'
            }`}
          >
            <item.icon className="w-4 h-4 shrink-0" />
            {sidebarOpen && <span className="truncate">{item.label}</span>}
          </Link>
        ))}
        {sidebarOpen && (
          <div className="pt-3 pb-1">
            <p className="px-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider">Content</p>
          </div>
        )}
        {CMS_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
              isActive(item.href)
                ? 'bg-cyan/10 text-cyan font-medium'
                : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:text-navy dark:hover:text-white'
            }`}
          >
            <item.icon className="w-4 h-4 shrink-0" />
            {sidebarOpen && <span className="truncate">{item.label}</span>}
          </Link>
        ))}
      </nav>

      <div className="px-2.5 py-3 border-t border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-2.5 px-2">
          <div className="w-8 h-8 bg-navy dark:bg-gray-700 rounded-full flex items-center justify-center shrink-0">
            <span className="text-white text-xs font-semibold">
              {user?.profile?.firstName?.[0]}{user?.profile?.lastName?.[0]}
            </span>
          </div>
          {sidebarOpen && (
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-navy dark:text-white truncate">
                {user?.profile?.firstName} {user?.profile?.lastName}
              </p>
              <p className="text-[11px] text-gray-400 truncate">{user?.role}</p>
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
      <div className="flex h-screen overflow-hidden bg-surface dark:bg-gray-950">
        {/* Desktop Sidebar */}
        <aside className={`hidden lg:flex flex-col border-r border-white/20 dark:border-white/5 glass transition-all duration-200 ${sidebarOpen ? 'w-56' : 'w-16'}`}>
          {sidebar}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="absolute top-5 -right-3 w-6 h-6 glass rounded-full flex items-center justify-center text-gray-400 hover:text-navy dark:hover:text-white transition-colors z-10"
            style={{ left: sidebarOpen ? 'calc(14rem - 0.75rem)' : 'calc(4rem - 0.75rem)' }}
          >
            <ChevronLeft className={`w-3 h-3 transition-transform ${!sidebarOpen ? 'rotate-180' : ''}`} />
          </button>
        </aside>

        {/* Mobile overlay */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
            <aside className="absolute left-0 top-0 bottom-0 w-56 glass shadow-xl">
              {sidebar}
            </aside>
          </div>
        )}

        {/* Main content */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="sticky top-0 z-40 flex items-center h-14 px-4 sm:px-5 border-b border-white/20 dark:border-white/5 glass">
            <button onClick={() => setMobileOpen(true)} className="lg:hidden p-1.5 text-gray-500 dark:text-gray-400">
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex-1" />
            <ThemeToggle />
          </header>

          <main className="flex-1 overflow-y-auto">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-6">
              {children}
            </div>
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}
