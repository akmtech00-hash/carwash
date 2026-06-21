'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/stores/authStore';
import { Car, Loader2, Eye, EyeOff, Droplets, Shield, Clock } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});

type LoginForm = z.infer<typeof loginSchema>;

function AuthIllustration() {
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
      <div className="absolute top-1/4 left-1/4 w-48 h-48 bg-cyan/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/3 right-1/4 w-32 h-32 bg-cyan/8 rounded-full blur-2xl" />

      {/* Content */}
      <div className="relative z-10 text-center px-12 max-w-sm">
        {/* Car wash illustration */}
        <div className="w-20 h-20 bg-cyan rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-cyan-lg">
          <Car className="w-10 h-10 text-navy" />
        </div>

        <h1 className="text-3xl font-bold text-white mb-4 font-display">CarWash Pro</h1>
        <p className="text-gray-400 text-sm leading-relaxed mb-10">
          Professional car wash at your doorstep. Book in seconds, done while you wait.
        </p>

        {/* Feature pills */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3 glass-subtle rounded-xl px-4 py-3">
            <Clock className="w-5 h-5 text-cyan shrink-0" />
            <span className="text-sm text-gray-300">Book in 30 seconds</span>
          </div>
          <div className="flex items-center gap-3 glass-subtle rounded-xl px-4 py-3">
            <Droplets className="w-5 h-5 text-cyan shrink-0" />
            <span className="text-sm text-gray-300">Eco-friendly products</span>
          </div>
          <div className="flex items-center gap-3 glass-subtle rounded-xl px-4 py-3">
            <Shield className="w-5 h-5 text-cyan shrink-0" />
            <span className="text-sm text-gray-300">Fully insured & bonded</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuthStore();
  const router = useRouter();

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    try {
      const { user } = await login(data.email, data.password);
      toast.success('Welcome back!');
      if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') {
        router.push('/admin');
      } else if (user.role === 'WORKER') {
        router.push('/worker');
      } else {
        router.push('/dashboard');
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-surface dark:bg-gray-900">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-navy relative">
        <AuthIllustration />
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

          <h2 className="text-3xl font-bold text-navy dark:text-white mb-2 font-display">Welcome back</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-8">Sign in to your account</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Email</label>
              <input type="email" className="input-field" placeholder="you@example.com" {...register('email')} />
              {errors.email && <p className="text-error text-sm mt-1.5">{errors.email.message}</p>}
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
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && <p className="text-error text-sm mt-1.5">{errors.password.message}</p>}
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2.5 cursor-pointer group">
                <input type="checkbox" className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 text-cyan focus:ring-cyan/20 transition-colors" />
                <span className="text-gray-600 dark:text-gray-400 group-hover:text-navy dark:group-hover:text-white transition-colors">Remember me</span>
              </label>
              <span className="text-gray-400 dark:text-gray-600 text-sm">Forgot password?</span>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3.5">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Demo credentials - only in development */}
          {process.env.NODE_ENV === 'development' && (
          <div className="mt-6 p-4 rounded-xl glass-subtle">
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Demo Credentials:</p>
            <div className="grid grid-cols-3 gap-2 text-xs text-gray-600 dark:text-gray-300">
              <div><span className="font-medium">Admin:</span> admin@carwash.com</div>
              <div><span className="font-medium">Customer:</span> customer@demo.com</div>
              <div><span className="font-medium">Worker:</span> worker@demo.com</div>
            </div>
          </div>
          )}
          <p className="text-center text-gray-500 dark:text-gray-400 mt-8">
            Don&apos;t have an account?{' '}
            <Link href="/register" className="text-cyan font-semibold hover:text-cyan-dark transition-colors">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
