'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import Link from 'next/link';
import SkeletonCard from '@/components/ui/SkeletonCard';
import { Car, Clock, CheckCircle, ArrowRight, Sparkles } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export default function ServicesPage() {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const { data } = await api.get('/services');
        setServices(data);
      } catch (e) { console.error(e); }
      setLoading(false);
    };
    fetchServices();
  }, []);

  return (
    <>
      <Navbar />
      <div className="page-container">
        <div className="text-center mb-12">
          <span className="text-cyan font-semibold text-sm uppercase tracking-wider">Our Services</span>
          <h1 className="text-3xl sm:text-4xl font-bold text-navy dark:text-white mt-3 mb-4">Choose the Perfect Wash</h1>
          <p className="text-gray-500 dark:text-gray-400 text-lg max-w-lg mx-auto">Professional car wash services tailored to your vehicle and budget.</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => <SkeletonCard key={i} rows={3} />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {services.map((service) => {
              const vehicleTypes = JSON.parse(service.vehicleTypes || '[]');
              return (
                <div key={service.id} className="card-hover relative overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan to-cyan-dark" />
                  <div className="pt-4">
                    <div className="flex items-center gap-2 mb-3 text-gray-500 dark:text-gray-400 text-sm">
                      <Sparkles className="w-4 h-4 text-cyan" />
                      <span>{service.duration} min</span>
                    </div>
                    <h3 className="text-2xl font-bold text-navy dark:text-white mb-2">{service.name}</h3>
                    {service.description && (
                      <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">{service.description}</p>
                    )}
                    <div className="flex items-baseline gap-1 mb-6">
                      <span className="text-sm text-gray-500 dark:text-gray-400">From</span>
                      <span className="text-3xl font-bold text-cyan">{formatCurrency(Number(service.basePrice))}</span>
                    </div>

                    <div className="mb-6">
                      <div className="flex flex-wrap gap-1.5">
                        {vehicleTypes.map((type: string) => (
                          <span key={type} className="px-2.5 py-1 bg-gray-100 dark:bg-gray-800 rounded-full text-xs text-gray-600 dark:text-gray-300 font-medium">
                            {type}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2.5 mb-8">
                      {['Professional cleaning', 'Eco-friendly products', 'Satisfaction guaranteed'].map((f) => (
                        <div key={f} className="flex items-center gap-2.5 text-sm text-gray-600 dark:text-gray-300">
                          <CheckCircle className="w-4 h-4 text-success flex-shrink-0" />
                          {f}
                        </div>
                      ))}
                    </div>

                    <Link
                      href={`/bookings/new?serviceId=${service.id}`}
                      className="btn-primary w-full text-center flex items-center justify-center gap-2"
                    >
                      Book Now <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
