'use client';

import Link from 'next/link';
import { useEffect, useState, useRef } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SupportFAB from '@/components/SupportFAB';
import RegistrationPopup from '@/components/RegistrationPopup';
import { useAuthStore } from '@/stores/authStore';
import {
  Clock, Shield, Star, Droplets, Car, MapPin,
  CheckCircle, ArrowRight, CreditCard, Leaf, ChevronRight
} from 'lucide-react';
import { cmsApi, LandingHero, LandingFeature, LandingStep, Testimonial, LandingCta } from '@/lib/cms';

const iconMap: Record<string, any> = { Clock, Shield, Star, Droplets, Car, MapPin, CreditCard, Leaf };

function parseJsonField<T>(val: string | null | undefined, fallback: T): T {
  if (!val) return fallback;
  try { return JSON.parse(val) as T; } catch { return fallback; }
}

function useInView(ref: React.RefObject<HTMLElement | null>, threshold = 0.1) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold });
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [ref, threshold]);
  return inView;
}

function AnimatedSection({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? 'translateY(0)' : 'translateY(24px)',
        transition: `opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, transform 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

function HeroIllustration() {
  return (
    <div className="relative w-full h-[280px] sm:h-[340px] hidden lg:block">
      {/* Geometric background pattern */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 500 340" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Large circle */}
        <circle cx="350" cy="140" r="120" fill="url(#heroGrad1)" opacity="0.08" />
        <circle cx="350" cy="140" r="80" fill="url(#heroGrad2)" opacity="0.06" />
        {/* Small floating circles */}
        <circle cx="420" cy="80" r="24" fill="#00D4FF" opacity="0.12" className="animate-float" />
        <circle cx="280" cy="60" r="16" fill="#00D4FF" opacity="0.08" className="animate-float animate-delay-200" />
        <circle cx="460" cy="220" r="12" fill="#00D4FF" opacity="0.1" className="animate-float animate-delay-400" />
        {/* Grid dots */}
        {Array.from({ length: 6 }).map((_, row) =>
          Array.from({ length: 8 }).map((_, col) => (
            <circle
              key={`${row}-${col}`}
              cx={100 + col * 40}
              cy={60 + row * 40}
              r="1.5"
              fill="#00D4FF"
              opacity={0.06 + ((row * 8 + col) % 7) * 0.009}
            />
          ))
        )}
        {/* Decorative lines */}
        <line x1="120" y1="280" x2="300" y2="280" stroke="#00D4FF" strokeWidth="1" opacity="0.1" />
        <line x1="120" y1="290" x2="250" y2="290" stroke="#00D4FF" strokeWidth="1" opacity="0.06" />
        <defs>
          <radialGradient id="heroGrad1" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#00D4FF" />
            <stop offset="100%" stopColor="#00D4FF" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="heroGrad2" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#fff" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>

      {/* Floating car illustration */}
      <div className="absolute right-8 top-1/2 -translate-y-1/2">
        <div className="relative animate-float">
          {/* Car body */}
          <svg width="200" height="120" viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Car shadow */}
            <ellipse cx="100" cy="110" rx="80" ry="8" fill="#00D4FF" opacity="0.15" />
            {/* Car body */}
            <rect x="20" y="50" width="160" height="45" rx="12" fill="#1A2A42" />
            {/* Roof */}
            <path d="M50 50 L70 20 L140 20 L160 50" fill="#0F1B2D" />
            {/* Windows */}
            <path d="M55 48 L72 24 L105 24 L105 48" fill="#00D4FF" opacity="0.3" />
            <path d="M108 48 L108 24 L138 24 L155 48" fill="#00D4FF" opacity="0.25" />
            {/* Headlights */}
            <rect x="165" y="58" width="12" height="8" rx="3" fill="#00D4FF" opacity="0.8" />
            <rect x="23" y="58" width="12" height="8" rx="3" fill="#EF4444" opacity="0.6" />
            {/* Wheels */}
            <circle cx="55" cy="95" r="14" fill="#333" />
            <circle cx="55" cy="95" r="8" fill="#666" />
            <circle cx="55" cy="95" r="3" fill="#999" />
            <circle cx="145" cy="95" r="14" fill="#333" />
            <circle cx="145" cy="95" r="8" fill="#666" />
            <circle cx="145" cy="95" r="3" fill="#999" />
            {/* Shine line */}
            <line x1="30" y1="55" x2="170" y2="55" stroke="#00D4FF" strokeWidth="1" opacity="0.3" />
          </svg>

          {/* Water droplets */}
          <div className="absolute -top-4 left-12 w-2 h-3 bg-cyan/40 rounded-full animate-float animate-delay-100" />
          <div className="absolute -top-2 right-16 w-1.5 h-2.5 bg-cyan/30 rounded-full animate-float animate-delay-300" />
          <div className="absolute top-8 -left-2 w-2 h-3 bg-cyan/25 rounded-full animate-float animate-delay-500" />
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const { loadUser } = useAuthStore();
  useEffect(() => { loadUser(); }, [loadUser]);

  const [hero, setHero] = useState<LandingHero | null>(null);
  const [features, setFeatures] = useState<LandingFeature[]>([]);
  const [steps, setSteps] = useState<LandingStep[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [cta, setCta] = useState<LandingCta | null>(null);

  useEffect(() => {
    Promise.all([
      cmsApi.getHero(),
      cmsApi.getFeatures(),
      cmsApi.getSteps(),
      cmsApi.getTestimonials(),
      cmsApi.getCta(),
    ]).then(([h, f, s, t, c]) => {
      setHero(h);
      setFeatures(f);
      setSteps(s);
      setTestimonials(t);
      setCta(c);
    }).catch(() => {});
  }, []);

  const heroStats = parseJsonField<{ value: string; label: string }[]>(hero?.stats, []);
  const heroTrust = parseJsonField<string[]>(hero?.trustItems, []);

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-navy text-white">
        {/* Background decorative elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-96 h-96 bg-cyan/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
          <div className="absolute bottom-0 left-0 w-72 h-72 bg-cyan/3 rounded-full blur-3xl translate-y-1/2 -translate-x-1/3" />
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 pb-16 sm:pb-20 relative">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            <div className="max-w-xl">
              {heroStats.length > 0 && (
                <div className="flex flex-wrap gap-4 mb-8">
                  {heroStats.map((s, i) => (
                    <span key={s.label} className="text-sm text-gray-400 flex items-center gap-1.5 glass-subtle rounded-full px-3 py-1">
                      <span className="font-bold text-white text-base">{s.value}</span> {s.label}
                      {i < heroStats.length - 1 && <span className="text-gray-600 ml-1">·</span>}
                    </span>
                  ))}
                </div>
              )}

              <h1 className="text-4xl sm:text-5xl lg:text-[3.25rem] font-extrabold leading-[1.1] mb-6 tracking-tight">
                {hero?.headline || 'A car wash that comes to you'}
              </h1>

              <p className="text-lg text-gray-400 mb-8 max-w-lg leading-relaxed">
                {hero?.subtitle || 'Professional mobile car wash. We come to you.'}
              </p>

              <div className="flex flex-col sm:flex-row gap-3 mb-8">
                <Link href={hero?.ctaPrimaryHref || '/register'} className="btn-primary text-base py-3.5 px-8 text-center inline-flex items-center justify-center gap-2">
                  {hero?.ctaPrimaryLabel || 'Book a Wash'}
                  <ChevronRight className="w-4 h-4" />
                </Link>
                <Link href={hero?.ctaSecondaryHref || '/services'} className="btn-outline border-white/20 text-white hover:bg-white hover:text-navy text-base py-3.5 px-8 text-center backdrop-blur-sm">
                  {hero?.ctaSecondaryLabel || 'See Pricing'}
                </Link>
              </div>

              {heroTrust.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-gray-500">
                  {heroTrust.map((item) => (
                    <span key={item} className="flex items-center gap-1.5">
                      <CheckCircle className="w-4 h-4 text-success" /> {item}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <HeroIllustration />
          </div>
        </div>

        {/* Bottom gradient fade */}
        <div className="h-px bg-gradient-to-r from-transparent via-cyan/20 to-transparent shadow-glow-pulse" />
      </section>

      {/* Features */}
      {features.length > 0 && (
        <section className="py-20 sm:py-28 bg-surface dark:bg-gray-900">
          <div className="page-container">
            <AnimatedSection className="mb-14 text-center">
              <span className="text-cyan font-semibold text-xs uppercase tracking-widest">Why us</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-navy dark:text-white mt-3 tracking-tight">
                Built for people who don&apos;t have<br className="hidden sm:block" /> time for a car wash
              </h2>
              <p className="text-gray-500 dark:text-gray-400 mt-3 max-w-lg mx-auto">
                Everything you need to keep your car spotless, without the hassle.
              </p>
            </AnimatedSection>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {features.slice(0, 3).map((f, i) => {
                const Icon = iconMap[f.icon] || Clock;
                return (
                  <AnimatedSection key={f.id} delay={i * 100}>
                    <div className="card-hover h-full group">
                      <div className="w-12 h-12 rounded-xl bg-cyan/10 flex items-center justify-center mb-5 group-hover:bg-cyan/20 transition-colors">
                        <Icon className="w-6 h-6 text-cyan" />
                      </div>
                      <h3 className="font-bold text-navy dark:text-white text-lg mb-2">{f.title}</h3>
                      <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">{f.desc}</p>
                    </div>
                  </AnimatedSection>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* How It Works */}
      {steps.length > 0 && (
        <section className="py-20 sm:py-28 bg-white dark:bg-gray-900">
          <div className="page-container">
            <AnimatedSection className="mb-14 text-center">
              <span className="text-cyan font-semibold text-xs uppercase tracking-widest">How it works</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-navy dark:text-white mt-3 tracking-tight">
                Three steps. That&apos;s it.
              </h2>
            </AnimatedSection>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 relative">
              {/* Connecting line */}
              <div className="hidden md:block absolute top-8 left-[20%] right-[20%] h-px bg-gradient-to-r from-cyan/20 via-cyan/40 to-cyan/20 shadow-glow-pulse" />

              {steps.map((s, i) => (
                <AnimatedSection key={s.id} delay={i * 120} className="relative text-center">
                  <div className="w-16 h-16 rounded-2xl glass-navy flex items-center justify-center mx-auto mb-5 relative z-10 shadow-glass-lg">
                    <span className="text-cyan font-bold text-xl">{s.num}</span>
                  </div>
                  <h3 className="font-bold text-navy dark:text-white text-lg mb-2">{s.title}</h3>
                  <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed max-w-xs mx-auto">{s.desc}</p>
                </AnimatedSection>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="py-20 sm:py-28 bg-surface dark:bg-gray-900">
          <div className="page-container">
            <AnimatedSection className="mb-14 text-center">
              <span className="text-cyan font-semibold text-xs uppercase tracking-widest">Reviews</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-navy dark:text-white mt-3 tracking-tight">
                What our customers say
              </h2>
            </AnimatedSection>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {testimonials.map((t, i) => (
                <AnimatedSection key={t.id} delay={i * 80}>
                  <div className="card h-full">
                    <div className="flex gap-0.5 mb-4">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star key={idx} className={`w-4 h-4 ${idx < t.rating ? 'fill-warning text-warning' : 'text-gray-200 dark:text-gray-700'}`} />
                      ))}
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-5 italic">
                      &ldquo;{t.text}&rdquo;
                    </p>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan to-cyan-dark flex items-center justify-center text-navy text-xs font-bold">
                        {t.avatar}
                      </div>
                      <div>
                        <p className="font-semibold text-navy dark:text-white text-sm">{t.name}</p>
                        <p className="text-gray-400 text-xs">{t.role}</p>
                      </div>
                    </div>
                  </div>
                </AnimatedSection>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      {cta && (
        <section className="py-20 sm:py-28 glass-navy relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-cyan/5 rounded-full blur-3xl" />
          </div>
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
            <AnimatedSection>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white mb-4 tracking-tight">{cta.headline}</h2>
              <p className="text-gray-400 mb-8 max-w-md mx-auto text-lg">{cta.subtitle}</p>
              <Link href={cta.ctaHref} className="btn-primary text-base py-3.5 px-8 inline-flex items-center gap-2">
                {cta.ctaLabel} <ArrowRight className="w-4 h-4" />
              </Link>
            </AnimatedSection>
          </div>
        </section>
      )}

      <Footer />
      <SupportFAB />
      <RegistrationPopup />
    </div>
  );
}
