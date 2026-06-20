'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import api from '@/lib/api';
import Link from 'next/link';
import SkeletonCard from '@/components/ui/SkeletonCard';
import { Clock, CheckCircle, ArrowRight, Star, Car } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

const SERVICE_ICONS: Record<string, any> = {
  'Basic': Car,
  'Standard': Car,
  'Premium': Star,
  'Detailing': Star,
};

const SERVICE_COLORS: Record<string, string> = {
  'Basic': 'from-blue-500 to-blue-600',
  'Standard': 'from-cyan to-cyan-dark',
  'Premium': 'from-navy to-navy-light',
  'Detailing': 'from-purple-500 to-purple-600',
};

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

  const getPopularIndex = () => {
    const idx = services.findIndex(s => s.name.toLowerCase().includes('standard') || s.name.toLowerCase().includes('full'));
    return idx >= 0 ? idx : 1;
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="page-container">
        <div className="mb-12 text-center">
          <span className="text-cyan font-semibold text-xs uppercase tracking-widest">Services</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-navy dark:text-white mt-3 tracking-tight font-display">
            What we offer
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-3 max-w-md mx-auto">
            Pick a package that fits your needs. All prices are per wash.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => <SkeletonCard key={i} rows={3} />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {services.map((service, i) => {
              const vehicleTypes = JSON.parse(service.vehicleTypes || '[]');
              const isPopular = i === getPopularIndex();
              const gradient = SERVICE_COLORS[service.name] || 'from-cyan to-cyan-dark';

              return (
                <div key={service.id} className={`card-hover relative group ${isPopular ? 'ring-2 ring-cyan shadow-cyan-sm' : ''}`}>
                  {isPopular && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-cyan text-navy text-xs font-bold px-3 py-1 rounded-full">
                      Most Popular
                    </span>
                  )}

                  {/* Header gradient */}
                  <div className={`h-2 -mx-5 -mt-5 rounded-t-2xl bg-gradient-to-r ${gradient} mb-5`} />

                  <div className="mb-4">
                    <h3 className="text-lg font-bold text-navy dark:text-white font-display">{service.name}</h3>
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      <span className="text-sm text-gray-500 dark:text-gray-400">{service.duration} min</span>
                    </div>
                  </div>

                  <div className="flex items-baseline gap-1 mb-5">
                    <span className="text-3xl font-bold text-navy dark:text-white font-display">{formatCurrency(Number(service.basePrice))}</span>
                    <span className="text-sm text-gray-400">per wash</span>
                  </div>

                  {service.description && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed mb-5">{service.description}</p>
                  )}

                  {vehicleTypes.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-6">
                      {vehicleTypes.map((type: string) => (
                        <span key={type} className="px-2.5 py-1 bg-gray-100 dark:bg-gray-800 rounded-lg text-xs text-gray-500 dark:text-gray-400 font-medium">
                          {type}
                        </span>
                      ))}
                    </div>
                  )}

                  <Link
                    href={`/bookings/new?serviceId=${service.id}`}
                    className={`${isPopular ? 'btn-primary' : 'btn-outline'} w-full text-center flex items-center justify-center gap-2 text-sm`}
                  >
                    Book Now <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
