'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Menu, X, Car, LogOut } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, isAuthenticated, logout } = useAuthStore();
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isActive = (href: string) => pathname === href;

  const navLinkClass = (href: string) =>
    `text-sm font-medium transition-colors ${
      isActive(href)
        ? 'text-cyan'
        : 'text-gray-500 dark:text-gray-400 hover:text-navy dark:hover:text-white'
    }`;

  const mobileLinkClass = (href: string) =>
    `block py-2.5 px-4 rounded-xl text-sm transition-all ${
      isActive(href)
        ? 'bg-cyan/10 text-cyan font-medium'
        : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/50'
    }`;

  return (
    <nav className={`sticky top-0 z-50 glass transition-shadow duration-300 ${scrolled ? 'shadow-glass-lg' : 'shadow-glass'} border-b border-white/20 dark:border-white/5`}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 bg-cyan rounded-lg flex items-center justify-center">
              <Car className="w-4.5 h-4.5 text-navy" />
            </div>
            <span className="text-base font-bold text-navy dark:text-white tracking-tight font-display">CarWash Pro</span>
          </Link>

          {/* Desktop */}
          <div className="hidden md:flex items-center gap-7">
            <Link href="/services" className={navLinkClass('/services')}>Services</Link>
            {isAuthenticated ? (
              <>
                {user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN' ? (
                  <Link href="/admin" className={navLinkClass('/admin')}>Admin</Link>
                ) : user?.role === 'WORKER' ? (
                  <Link href="/worker" className={navLinkClass('/worker')}>Worker Panel</Link>
                ) : (
                  <>
                    <Link href="/dashboard" className={navLinkClass('/dashboard')}>Dashboard</Link>
                    <Link href="/bookings" className={navLinkClass('/bookings')}>Bookings</Link>
                  </>
                )}
                <ThemeToggle />
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 bg-navy dark:bg-gray-700 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs font-semibold">
                      {user?.profile?.firstName?.[0]}{user?.profile?.lastName?.[0]}
                    </span>
                  </div>
                  <button onClick={logout} className="text-gray-400 hover:text-error transition-colors" title="Logout">
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <ThemeToggle />
                <div className="flex items-center gap-2.5">
                  <Link href="/login" className="btn-outline btn-sm">Log In</Link>
                  <Link href="/register" className="btn-primary btn-sm">Sign Up</Link>
                </div>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <div className="md:hidden flex items-center gap-2">
            <ThemeToggle />
            <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 text-gray-500 dark:text-gray-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div className={`md:hidden overflow-hidden transition-all duration-300 ease-out-expo ${mobileOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="px-4 pb-4 pt-1 space-y-1 border-t border-gray-100 dark:border-gray-800">
          <Link href="/services" className={mobileLinkClass('/services')} onClick={() => setMobileOpen(false)}>
            Services
          </Link>
          {isAuthenticated ? (
            <>
              {user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN' ? (
                <Link href="/admin" className={mobileLinkClass('/admin')} onClick={() => setMobileOpen(false)}>
                  Admin
                </Link>
              ) : user?.role === 'WORKER' ? (
                <Link href="/worker" className={mobileLinkClass('/worker')} onClick={() => setMobileOpen(false)}>
                  Worker Panel
                </Link>
              ) : (
                <>
                  <Link href="/dashboard" className={mobileLinkClass('/dashboard')} onClick={() => setMobileOpen(false)}>
                    Dashboard
                  </Link>
                  <Link href="/bookings" className={mobileLinkClass('/bookings')} onClick={() => setMobileOpen(false)}>
                    Bookings
                  </Link>
                </>
              )}
              <button onClick={() => { logout(); setMobileOpen(false); }} className="block w-full text-left py-2.5 px-4 rounded-xl text-sm text-error hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                Log Out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className={mobileLinkClass('/login')} onClick={() => setMobileOpen(false)}>
                Log In
              </Link>
              <Link href="/register" className={mobileLinkClass('/register')} onClick={() => setMobileOpen(false)}>
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
