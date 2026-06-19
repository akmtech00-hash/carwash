'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import Navbar from '@/components/Navbar';
import SupportFAB from '@/components/SupportFAB';
import RegistrationPopup from '@/components/RegistrationPopup';
import { useAuthStore } from '@/stores/authStore';
import {
  Shield, Clock, Star, Droplets, Car, Sparkles, MapPin, CreditCard,
  CheckCircle, ChevronRight, Phone, Droplet, Zap, Leaf
} from 'lucide-react';

const features = [
  { icon: Clock, title: 'Book in 30 Seconds', desc: 'Quick and easy online booking with instant confirmation.' },
  { icon: Shield, title: 'Verified Professionals', desc: 'All workers are background-checked and trained.' },
  { icon: Star, title: 'Top Rated Service', desc: 'Average 4.8-star rating from thousands of happy customers.' },
  { icon: Droplets, title: 'Eco-Friendly Products', desc: 'Biodegradable soaps and water-saving techniques.' },
];

const services = [
  { name: 'Basic Wash', price: 25, duration: '30 min', features: ['Exterior wash', 'Window cleaning', 'Tire wipe'], popular: false },
  { name: 'Standard Wash', price: 45, duration: '60 min', features: ['Exterior + Interior', 'Vacuum cleaning', 'Dashboard wipe', 'Door jambs'], popular: true },
  { name: 'Premium Wash', price: 75, duration: '90 min', features: ['Full service', 'Wax coating', 'Air freshener', 'Engine bay clean'], popular: false },
];

const steps = [
  { num: 1, icon: Car, title: 'Choose Service', desc: 'Select your vehicle type and preferred wash package.' },
  { num: 2, icon: MapPin, title: 'Pick Location', desc: 'Enter your address — home, office, or anywhere.' },
  { num: 3, icon: Sparkles, title: 'We Come to You', desc: 'A pro detailer arrives at your scheduled time.' },
];

const testimonials = [
  { name: 'Sarah M.', location: 'Downtown', rating: 5, text: 'Incredible convenience. The washer came to my office and my car looked brand new. Saved me so much time!' },
  { name: 'James R.', location: 'Midtown', rating: 5, text: 'Best car wash service I have ever used. Professional, thorough, and the online booking was so easy.' },
  { name: 'Priya K.', location: 'Uptown', rating: 5, text: 'Love the eco-friendly approach. My car is clean and I feel good about the environmental impact.' },
];

const stats = [
  { value: '5,000+', label: 'Washes Completed' },
  { value: '4.8', label: 'Average Rating', suffix: '★' },
  { value: '30', label: 'Min Avg Arrival', suffix: 'min' },
  { value: '100%', label: 'Satisfaction' },
];

export default function HomePage() {
  const { loadUser } = useAuthStore();
  useEffect(() => { loadUser(); }, [loadUser]);

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative bg-navy text-white overflow-hidden min-h-[90vh] flex items-center">
        {/* Animated gradient mesh background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-navy via-navy-light to-cyan/20 animate-gradient-shift" style={{ backgroundSize: '200% 200%' }} />
          <div className="absolute inset-0 gradient-mesh opacity-60" />
          {/* Decorative circles */}
          <div className="absolute top-20 right-10 w-72 h-72 bg-cyan/5 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-20 left-10 w-96 h-96 bg-cyan/3 rounded-full blur-3xl animate-float animate-delay-300" />
        </div>

        <div className="relative page-container w-full">
          <div className="max-w-3xl">
            {/* Floating stat badges */}
            <div className="flex flex-wrap gap-3 mb-8 opacity-0 animate-fade-in">
              {stats.map((s, i) => (
                <div key={s.label} className={`bg-white/10 backdrop-blur-sm border border-white/10 rounded-full px-4 py-2 text-sm animate-float animate-delay-${(i + 1) * 100}`}>
                  <span className="font-bold text-cyan">{s.value}{s.suffix || ''}</span>
                  <span className="text-gray-300 ml-1.5">{s.label}</span>
                </div>
              ))}
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold mb-6 leading-tight opacity-0 animate-slide-up">
              Professional Car Wash
              <span className="text-cyan block mt-2">At Your Doorstep</span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-300 mb-10 max-w-xl opacity-0 animate-slide-up animate-delay-200">
              Skip the car wash line. Book a professional detailer to come to your home, office, or wherever you are.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 opacity-0 animate-slide-up animate-delay-300">
              <Link href="/register" className="btn-primary text-lg py-4 px-8 text-center">
                Book Now — It&apos;s Free
              </Link>
              <Link href="/services" className="btn-outline border-white/30 text-white hover:bg-white hover:text-navy text-lg py-4 px-8 text-center">
                View Services
              </Link>
            </div>

            {/* Trust row */}
            <div className="flex flex-wrap items-center gap-6 mt-10 text-sm text-gray-400 opacity-0 animate-fade-in animate-delay-500">
              <span className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-success" /> No commitment</span>
              <span className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-success" /> Free cancellation</span>
              <span className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-success" /> Secure payment</span>
            </div>
          </div>
        </div>

        {/* Wave separator */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 120L60 110C120 100 240 80 360 73.3C480 67 600 73 720 83.3C840 93 960 107 1080 103.3C1200 100 1320 80 1380 70L1440 60V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="var(--bg)" />
          </svg>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-surface dark:bg-gray-900">
        <div className="page-container">
          <div className="text-center mb-16">
            <span className="text-cyan font-semibold text-sm uppercase tracking-wider">Why Us</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-navy dark:text-white mt-3 mb-4">Why Choose CarWash Pro?</h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-lg mx-auto">We bring the car wash to you. Professional service, eco-friendly products, and transparent pricing.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <div key={f.title} className={`card-hover text-center opacity-0 animate-slide-up animate-delay-${(i + 1) * 100}`}>
                <div className="w-14 h-14 bg-cyan/10 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-transform duration-200 group-hover:scale-110">
                  <f.icon className="w-7 h-7 text-cyan" />
                </div>
                <h3 className="font-bold text-navy dark:text-white mb-2">{f.title}</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="page-container">
          <div className="text-center mb-16">
            <span className="text-cyan font-semibold text-sm uppercase tracking-wider">How It Works</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-navy dark:text-white mt-3 mb-4">3 Simple Steps</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Connecting line */}
            <div className="hidden md:block absolute top-16 left-1/6 right-1/6 h-0.5 bg-gradient-to-r from-cyan/20 via-cyan to-cyan/20" />
            {steps.map((s, i) => (
              <div key={s.num} className="text-center relative">
                <div className="relative inline-flex mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan to-cyan-dark flex items-center justify-center text-navy font-bold text-xl shadow-glow-cyan">
                    <s.icon className="w-7 h-7" />
                  </div>
                  <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-navy dark:bg-gray-800 text-white text-xs font-bold flex items-center justify-center border-2 border-white dark:border-gray-900">
                    {s.num}
                  </span>
                </div>
                <h3 className="font-bold text-navy dark:text-white text-lg mb-2">{s.title}</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm max-w-xs mx-auto">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="py-20 bg-surface dark:bg-gray-900">
        <div className="page-container">
          <div className="text-center mb-16">
            <span className="text-cyan font-semibold text-sm uppercase tracking-wider">Pricing</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-navy dark:text-white mt-3 mb-4">Our Services</h2>
            <p className="text-gray-500 dark:text-gray-400">Transparent pricing, no hidden fees.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {services.map((s) => (
              <div key={s.name} className={`card-hover relative overflow-hidden ${s.popular ? 'border-2 border-cyan ring-1 ring-cyan/20' : ''}`}>
                {s.popular && (
                  <div className="absolute top-0 right-0 bg-gradient-to-r from-cyan to-cyan-dark text-navy text-xs font-bold px-4 py-1 rounded-bl-xl">
                    Most Popular
                  </div>
                )}
                {/* Top accent bar */}
                <div className={`absolute top-0 left-0 right-0 h-1 ${s.popular ? 'bg-gradient-to-r from-cyan to-cyan-dark' : 'bg-gray-200 dark:bg-gray-700'}`} />
                <div className="pt-4">
                  <div className="flex items-center gap-2 mb-3 text-gray-500 dark:text-gray-400 text-sm">
                    <Sparkles className="w-4 h-4 text-cyan" />
                    <span>{s.duration}</span>
                  </div>
                  <h3 className="text-2xl font-bold text-navy dark:text-white mb-2">{s.name}</h3>
                  <div className="flex items-baseline gap-1 mb-6">
                    <span className="text-sm text-gray-500 dark:text-gray-400">From</span>
                    <span className="text-4xl font-bold text-cyan">${s.price}</span>
                  </div>
                  <ul className="space-y-3 mb-8">
                    {s.features.map((f) => (
                      <li key={f} className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
                        <CheckCircle className="w-4 h-4 text-success shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link href="/register" className={`${s.popular ? 'btn-primary' : 'btn-outline'} w-full text-center block`}>
                    Book Now
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="page-container">
          <div className="text-center mb-16">
            <span className="text-cyan font-semibold text-sm uppercase tracking-wider">Testimonials</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-navy dark:text-white mt-3 mb-4">What Our Customers Say</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t) => (
              <div key={t.name} className="card relative">
                <div className="text-4xl text-cyan/20 font-serif absolute top-4 right-6">&ldquo;</div>
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-warning text-warning" />
                  ))}
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-6 italic">&ldquo;{t.text}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan to-cyan-dark flex items-center justify-center text-navy font-bold text-sm">
                    {t.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="font-semibold text-navy dark:text-white text-sm">{t.name}</p>
                    <p className="text-gray-500 dark:text-gray-400 text-xs">{t.location}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 relative overflow-hidden bg-navy">
        <div className="absolute inset-0 gradient-mesh opacity-40" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan/5 rounded-full blur-3xl" />
        <div className="relative page-container text-center text-white">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6">Ready for a Sparkling Clean Car?</h2>
          <p className="text-gray-300 mb-10 text-lg max-w-xl mx-auto">
            Join thousands of satisfied customers. Book your first wash today — it takes just 30 seconds.
          </p>
          <Link href="/register" className="btn-primary text-lg py-4 px-10 inline-flex items-center gap-2">
            Get Started Free <ChevronRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-16 bg-navy-dark text-gray-400">
        <div className="page-container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <Car className="w-6 h-6 text-cyan" />
                <span className="text-lg font-bold text-white">CarWash Pro</span>
              </div>
              <p className="text-sm">Professional car wash at your doorstep. Eco-friendly, convenient, and trusted by thousands.</p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4 text-sm">Services</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/services" className="hover:text-cyan transition-colors">Basic Wash</Link></li>
                <li><Link href="/services" className="hover:text-cyan transition-colors">Standard Wash</Link></li>
                <li><Link href="/services" className="hover:text-cyan transition-colors">Premium Wash</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4 text-sm">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><span className="hover:text-cyan transition-colors cursor-pointer">About Us</span></li>
                <li><span className="hover:text-cyan transition-colors cursor-pointer">Careers</span></li>
                <li><span className="hover:text-cyan transition-colors cursor-pointer">Blog</span></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4 text-sm">Contact</h4>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2"><Phone className="w-4 h-4" /> +1 (555) 123-4567</li>
                <li><span className="hover:text-cyan transition-colors cursor-pointer">support@carwashpro.com</span></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm">
            <p>&copy; 2026 CarWash Pro. All rights reserved.</p>
            <div className="flex gap-6">
              <span className="hover:text-cyan transition-colors cursor-pointer">Privacy Policy</span>
              <span className="hover:text-cyan transition-colors cursor-pointer">Terms of Service</span>
            </div>
          </div>
        </div>
      </footer>

      <SupportFAB />
      <RegistrationPopup />
    </div>
  );
}
