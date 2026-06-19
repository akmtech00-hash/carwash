'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, X, Car, LogOut } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuthStore();
  const pathname = usePathname();

  const isActive = (href: string) => pathname === href;

  const navLinkClass = (href: string) =>
    `font-medium transition-colors duration-200 ${
      isActive(href)
        ? 'text-cyan'
        : 'text-gray-600 dark:text-gray-300 hover:text-navy dark:hover:text-white'
    }`;

  return (
    <nav className="sticky top-0 z-50 glass border-b border-gray-200/50 dark:border-gray-800/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <Car className="w-7 h-7 text-cyan" />
            <span className="text-lg font-bold text-navy dark:text-white">CarWash Pro</span>
          </Link>

          {/* Desktop */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/services" className={navLinkClass('/services')}>Services</Link>
            {isAuthenticated ? (
              <>
                {user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN' ? (
                  <Link href="/admin" className={navLinkClass('/admin')}>Admin Dashboard</Link>
                ) : user?.role === 'WORKER' ? (
                  <Link href="/worker" className={navLinkClass('/worker')}>Worker Dashboard</Link>
                ) : (
                  <>
                    <Link href="/dashboard" className={navLinkClass('/dashboard')}>Dashboard</Link>
                    <Link href="/bookings" className={navLinkClass('/bookings')}>My Bookings</Link>
                  </>
                )}
                <ThemeToggle />
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-gradient-to-br from-cyan to-cyan-dark rounded-full flex items-center justify-center">
                    <span className="text-navy text-sm font-bold">
                      {user?.profile?.firstName?.[0]}{user?.profile?.lastName?.[0]}
                    </span>
                  </div>
                  <button onClick={logout} className="text-gray-400 hover:text-error transition-colors" title="Logout">
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <ThemeToggle />
                <div className="flex items-center gap-3">
                  <Link href="/login" className="btn-outline btn-sm">Log In</Link>
                  <Link href="/register" className="btn-primary btn-sm">Sign Up</Link>
                </div>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <div className="md:hidden flex items-center gap-2">
            <ThemeToggle />
            <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 text-gray-600 dark:text-gray-300">
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden pb-4 space-y-2 border-t border-gray-100 dark:border-gray-800 pt-3 animate-slide-down">
            <Link href="/services" className="block py-2.5 px-3 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" onClick={() => setMobileOpen(false)}>
              Services
            </Link>
            {isAuthenticated ? (
              <>
                {user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN' ? (
                  <Link href="/admin" className="block py-2.5 px-3 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" onClick={() => setMobileOpen(false)}>
                    Admin Dashboard
                  </Link>
                ) : user?.role === 'WORKER' ? (
                  <Link href="/worker" className="block py-2.5 px-3 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" onClick={() => setMobileOpen(false)}>
                    Worker Dashboard
                  </Link>
                ) : (
                  <>
                    <Link href="/dashboard" className="block py-2.5 px-3 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" onClick={() => setMobileOpen(false)}>
                      Dashboard
                    </Link>
                    <Link href="/bookings" className="block py-2.5 px-3 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" onClick={() => setMobileOpen(false)}>
                      My Bookings
                    </Link>
                  </>
                )}
                <button onClick={() => { logout(); setMobileOpen(false); }} className="block w-full text-left py-2.5 px-3 rounded-lg text-error hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                  Log Out
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="block py-2.5 px-3 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" onClick={() => setMobileOpen(false)}>
                  Log In
                </Link>
                <Link href="/register" className="block py-2.5 px-3 rounded-lg text-cyan font-semibold hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" onClick={() => setMobileOpen(false)}>
                  Sign Up
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
