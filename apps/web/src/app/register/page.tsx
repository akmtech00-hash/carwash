'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/stores/authStore';
import { Car, Loader2, Eye, EyeOff, CheckCircle, Star, Users, Zap } from 'lucide-react';

const registerSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email'),
  phone: z.string().regex(/^\+[1-9]\d{1,14}$/, 'Phone must be in E.164 format (e.g., +1234567890)'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/, 'Must contain uppercase, lowercase, number, and special character'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] });

type RegisterForm = z.infer<typeof registerSchema>;

const passwordChecks = [
  { label: '8+ characters', test: (p: string) => p.length >= 8 },
  { label: 'Uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'Lowercase letter', test: (p: string) => /[a-z]/.test(p) },
  { label: 'Number', test: (p: string) => /\d/.test(p) },
  { label: 'Special character', test: (p: string) => /[@$!%*?&]/.test(p) },
];

function RegisterIllustration() {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-[0.04]">
        <svg width="100%" height="100%" viewBox="0 0 400 600" fill="none" xmlns="http://www.w3.org/2000/svg">
          {Array.from({ length: 12 }).map((_, row) =>
            Array.from({ length: 8 }).map((_, col) => (
              <circle key={`${row}-${col}`} cx={50 + col * 45} cy={50 + row * 45} r="2" fill="white" />
            ))
          )}
        </svg>
      </div>

      {/* Glowing orbs */}
      <div className="absolute top-1/3 right-1/4 w-48 h-48 bg-cyan/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 left-1/3 w-32 h-32 bg-cyan/8 rounded-full blur-2xl" />

      {/* Content */}
      <div className="relative z-10 text-center px-12 max-w-sm">
        <div className="w-20 h-20 bg-cyan rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-cyan-lg">
          <Car className="w-10 h-10 text-navy" />
        </div>

        <h1 className="text-3xl font-bold text-white mb-4 font-display">Join CarWash Pro</h1>
        <p className="text-gray-400 text-sm leading-relaxed mb-10">
          Start with a clean car today. No subscription, no commitment.
        </p>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="glass-subtle rounded-xl px-3 py-4">
            <Star className="w-5 h-5 text-cyan mx-auto mb-2" />
            <p className="text-white font-bold text-lg">4.9</p>
            <p className="text-gray-500 text-xs">Rating</p>
          </div>
          <div className="glass-subtle rounded-xl px-3 py-4">
            <Users className="w-5 h-5 text-cyan mx-auto mb-2" />
            <p className="text-white font-bold text-lg">12K+</p>
            <p className="text-gray-500 text-xs">Customers</p>
          </div>
          <div className="glass-subtle rounded-xl px-3 py-4">
            <Zap className="w-5 h-5 text-cyan mx-auto mb-2" />
            <p className="text-white font-bold text-lg">30s</p>
            <p className="text-gray-500 text-xs">Booking</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register: registerUser } = useAuthStore();
  const router = useRouter();

  const { register, handleSubmit, watch, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const passwordValue = watch('password', '');

  const onSubmit = async (data: RegisterForm) => {
    setLoading(true);
    try {
      await registerUser({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        password: data.password,
      });
      toast.success('Account created! Welcome to CarWash Pro!');
      router.push('/dashboard');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-surface dark:bg-gray-900">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-navy relative">
        <RegisterIllustration />
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-8">
        <div className="w-full max-w-md glass-strong rounded-3xl p-8 sm:p-10">
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <div className="w-9 h-9 bg-cyan rounded-lg flex items-center justify-center">
              <Car className="w-5 h-5 text-navy" />
            </div>
            <span className="text-lg font-bold text-navy dark:text-white font-display">CarWash Pro</span>
          </div>

          <h2 className="text-3xl font-bold text-navy dark:text-white mb-2 font-display">Create account</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-8">Get started in 30 seconds</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">First Name</label>
                <input className="input-field" placeholder="John" {...register('firstName')} />
                {errors.firstName && <p className="text-error text-sm mt-1.5">{errors.firstName.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Last Name</label>
                <input className="input-field" placeholder="Doe" {...register('lastName')} />
                {errors.lastName && <p className="text-error text-sm mt-1.5">{errors.lastName.message}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Email</label>
              <input type="email" className="input-field" placeholder="you@example.com" {...register('email')} />
              {errors.email && <p className="text-error text-sm mt-1.5">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Phone</label>
              <input type="tel" className="input-field" placeholder="+1234567890" {...register('phone')} />
              {errors.phone && <p className="text-error text-sm mt-1.5">{errors.phone.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="input-field pr-12"
                  placeholder="••••••••"
                  {...register('password')}
                />
                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && <p className="text-error text-sm mt-1.5">{errors.password.message}</p>}
              {passwordValue && (
                <div className="mt-2 grid grid-cols-2 gap-1">
                  {passwordChecks.map((check) => (
                    <div key={check.label} className="flex items-center gap-1.5 text-xs">
                      <CheckCircle className={`w-3 h-3 ${check.test(passwordValue) ? 'text-success' : 'text-gray-300 dark:text-gray-600'}`} />
                      <span className={check.test(passwordValue) ? 'text-success' : 'text-gray-400 dark:text-gray-500'}>{check.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Confirm Password</label>
              <input type="password" className="input-field" placeholder="••••••••" {...register('confirmPassword')} />
              {errors.confirmPassword && <p className="text-error text-sm mt-1.5">{errors.confirmPassword.message}</p>}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3.5">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-gray-500 dark:text-gray-400 mt-8">
            Already have an account?{' '}
            <Link href="/login" className="text-cyan font-semibold hover:text-cyan-dark transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
