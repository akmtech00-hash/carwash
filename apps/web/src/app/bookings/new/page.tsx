'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';
import StepIndicator from '@/components/StepIndicator';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { ServicePackage, Vehicle, VehicleType } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { Car, Calendar, MapPin, CreditCard, Loader2, Plus, CheckCircle, Tag } from 'lucide-react';
import MapPicker from '@/components/MapPicker';
import PaymentForm from '@/components/PaymentForm';

const VEHICLE_ICONS: Record<string, string> = {
  SEDAN: '🚗', SUV: '🚙', HATCHBACK: '🚘', TRUCK: '🛻', VAN: '🚐', MOTORCYCLE: '🏍️', OTHER: '🚗',
};

export default function NewBookingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-cyan" /></div>}>
      <NewBookingForm />
    </Suspense>
  );
}

function NewBookingForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedService = searchParams.get('serviceId');

  const [step, setStep] = useState(0);
  const [services, setServices] = useState<ServicePackage[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [selectedService, setSelectedService] = useState<string>(preselectedService || '');
  const [selectedVehicle, setSelectedVehicle] = useState<string>('');
  const [showNewVehicle, setShowNewVehicle] = useState(false);
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [address, setAddress] = useState('');
  const [lat, setLat] = useState(40.7128);
  const [lng, setLng] = useState(-74.006);
  const [notes, setNotes] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponError, setCouponError] = useState('');
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [createdBookingId, setCreatedBookingId] = useState<string | null>(null);

  // New vehicle form
  const [newVehicle, setNewVehicle] = useState({
    make: '', model: '', year: new Date().getFullYear(), color: '', plateNumber: '', vehicleType: 'SEDAN' as VehicleType,
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [servicesRes, vehiclesRes] = await Promise.all([api.get('/services'), api.get('/vehicles')]);
        setServices(servicesRes.data);
        setVehicles(vehiclesRes.data);
        if (vehiclesRes.data.length > 0) setSelectedVehicle(vehiclesRes.data[0].id);
      } catch (e) { console.error(e); }
      setLoading(false);
    };
    fetchData();
  }, []);

  const handleAddVehicle = async () => {
    if (!newVehicle.make.trim() || !newVehicle.model.trim() || !newVehicle.plateNumber.trim()) {
      toast.error('Please fill in make, model, and plate number');
      return;
    }
    try {
      const { data } = await api.post('/vehicles', newVehicle);
      setVehicles([...vehicles, data]);
      setSelectedVehicle(data.id);
      setShowNewVehicle(false);
      setNewVehicle({ make: '', model: '', year: new Date().getFullYear(), color: '', plateNumber: '', vehicleType: 'SEDAN' });
      toast.success('Vehicle added!');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to add vehicle');
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const scheduledAt = new Date(`${scheduledDate}T${scheduledTime}`);
      if (scheduledAt <= new Date()) {
        toast.error('Cannot book for a past date/time');
        setSubmitting(false);
        return;
      }
      const { data } = await api.post('/bookings', {
        serviceId: selectedService,
        vehicleId: selectedVehicle,
        scheduledAt: scheduledAt.toISOString(),
        serviceAddress: address,
        serviceLat: lat,
        serviceLng: lng,
        notes,
        couponCode: couponCode || undefined,
      });
      toast.success('Booking created!');
      router.push(`/bookings/${data.id}`);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to create booking');
    }
    setSubmitting(false);
  };

  const selectedServiceData = services.find((s) => s.id === selectedService);

  const handleValidateCoupon = async () => {
    if (!couponCode.trim()) return;
    setValidatingCoupon(true);
    setCouponError('');
    try {
      const { data } = await api.post('/coupons/validate', { code: couponCode, amount: Number(selectedServiceData?.basePrice || 0) });
      setCouponDiscount(Number(data.discount));
      toast.success('Coupon applied!');
    } catch (err: any) {
      setCouponError(err?.response?.data?.message || 'Invalid coupon');
      setCouponDiscount(0);
    }
    setValidatingCoupon(false);
  };

  const finalAmount = Math.max(0, Number(selectedServiceData?.basePrice || 0) - couponDiscount);

  const canProceed = () => {
    if (step === 0) return !!selectedService;
    if (step === 1) return !!selectedVehicle || showNewVehicle;
    if (step === 2) {
      if (!scheduledDate || !scheduledTime) return false;
      const scheduledAt = new Date(`${scheduledDate}T${scheduledTime}`);
      return scheduledAt > new Date();
    }
    if (step === 3) return !!address;
    return true;
  };

  return (
    <AuthGuard>
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-navy mb-2">Book a Car Wash</h1>
        <p className="text-gray-500 mb-8">Complete these steps to schedule your service</p>

        <StepIndicator currentStep={step} />

        {/* Step 0: Select Service */}
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-navy">Choose a Service</h2>
            {services.map((service) => (
              <button
                key={service.id}
                onClick={() => setSelectedService(service.id)}
                className={`w-full card text-left hover:shadow-md transition-all border-2 ${
                  selectedService === service.id ? 'border-cyan bg-cyan/5' : 'border-transparent'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-navy text-lg">{service.name}</h3>
                    <p className="text-sm text-gray-500 mt-1">{service.description}</p>
                    <p className="text-sm text-gray-400 mt-1">{service.duration} min</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-cyan">{formatCurrency(Number(service.basePrice))}</p>
                    {selectedService === service.id && (
                      <CheckCircle className="w-6 h-6 text-cyan ml-auto mt-2" />
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Step 1: Select Vehicle */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-navy">Select Vehicle</h2>
            {vehicles.map((vehicle) => (
              <button
                key={vehicle.id}
                onClick={() => { setSelectedVehicle(vehicle.id); setShowNewVehicle(false); }}
                className={`w-full card text-left hover:shadow-md transition-all border-2 ${
                  selectedVehicle === vehicle.id && !showNewVehicle ? 'border-cyan bg-cyan/5' : 'border-transparent'
                }`}
              >
                <div className="flex items-center gap-4">
                  <span className="text-3xl">{VEHICLE_ICONS[vehicle.vehicleType] || '🚗'}</span>
                  <div>
                    <p className="font-bold text-navy">{vehicle.year} {vehicle.make} {vehicle.model}</p>
                    <p className="text-sm text-gray-500">{vehicle.color} • {vehicle.plateNumber} • {vehicle.vehicleType}</p>
                  </div>
                  {selectedVehicle === vehicle.id && !showNewVehicle && (
                    <CheckCircle className="w-6 h-6 text-cyan ml-auto" />
                  )}
                </div>
              </button>
            ))}

            <button
              onClick={() => { setShowNewVehicle(true); setSelectedVehicle(''); }}
              className={`w-full card text-left hover:shadow-md transition-all border-2 flex items-center gap-4 ${
                showNewVehicle ? 'border-cyan bg-cyan/5' : 'border-dashed border-gray-300'
              }`}
            >
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                <Plus className="w-6 h-6 text-gray-400" />
              </div>
              <span className="font-medium text-gray-600">Add New Vehicle</span>
            </button>

            {showNewVehicle && (
              <div className="card border-2 border-cyan">
                <h3 className="font-bold text-navy mb-4">New Vehicle Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Make</label>
                    <input className="input-field" placeholder="Toyota" value={newVehicle.make} onChange={(e) => setNewVehicle({ ...newVehicle, make: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Model</label>
                    <input className="input-field" placeholder="Camry" value={newVehicle.model} onChange={(e) => setNewVehicle({ ...newVehicle, model: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                    <input type="number" className="input-field" value={newVehicle.year} onChange={(e) => setNewVehicle({ ...newVehicle, year: parseInt(e.target.value) })} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
                    <input className="input-field" placeholder="White" value={newVehicle.color} onChange={(e) => setNewVehicle({ ...newVehicle, color: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Plate Number</label>
                    <input className="input-field" placeholder="ABC-1234" value={newVehicle.plateNumber} onChange={(e) => setNewVehicle({ ...newVehicle, plateNumber: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                    <select className="input-field" value={newVehicle.vehicleType} onChange={(e) => setNewVehicle({ ...newVehicle, vehicleType: e.target.value as VehicleType })}>
                      {['SEDAN', 'SUV', 'HATCHBACK', 'TRUCK', 'VAN', 'MOTORCYCLE'].map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <button onClick={handleAddVehicle} className="btn-primary mt-4 w-full">Add Vehicle</button>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Schedule */}
        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-navy">Choose Date & Time</h2>
            <div className="card">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  className="input-field"
                  min={new Date().toISOString().split('T')[0]}
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                />
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                <input
                  type="time"
                  className="input-field"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                />
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes (optional)</label>
                <textarea className="input-field" rows={3} placeholder="Any special instructions..." value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Location */}
        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-navy">Service Location</h2>
            <div className="card">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <input
                  className="input-field"
                  placeholder="123 Main Street, City, State"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-3">Pin location on map</label>
                <MapPicker
                  initialLat={lat}
                  initialLng={lng}
                  onLocationSelect={(newLat, newLng, addr) => {
                    setLat(newLat);
                    setLng(newLng);
                    if (addr && !address) setAddress(addr);
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Confirm & Pay */}
        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-navy">Confirm & Pay</h2>
            <div className="card">
              <div className="space-y-3">
                <div className="flex justify-between"><span className="text-gray-500">Service</span><span className="font-medium">{selectedServiceData?.name}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Duration</span><span className="font-medium">{selectedServiceData?.duration} min</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Vehicle</span><span className="font-medium">{vehicles.find((v) => v.id === selectedVehicle)?.year} {vehicles.find((v) => v.id === selectedVehicle)?.make}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Date & Time</span><span className="font-medium">{scheduledDate} {scheduledTime}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Address</span><span className="font-medium text-right max-w-[60%]">{address}</span></div>

                {/* Coupon */}
                <div className="border-t pt-3">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Coupon Code</label>
                  <div className="flex gap-2">
                    <input
                      className="input-field flex-1"
                      placeholder="Enter code"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      disabled={couponDiscount > 0}
                    />
                    <button
                      onClick={handleValidateCoupon}
                      disabled={validatingCoupon || couponDiscount > 0 || !couponCode.trim()}
                      className="btn-outline btn-sm flex items-center gap-1"
                    >
                      {validatingCoupon ? <Loader2 className="w-4 h-4 animate-spin" /> : <Tag className="w-4 h-4" />}
                      Apply
                    </button>
                  </div>
                  {couponError && <p className="text-error text-xs mt-1">{couponError}</p>}
                  {couponDiscount > 0 && (
                    <div className="flex items-center gap-2 mt-2 text-sm text-green-600">
                      <CheckCircle className="w-4 h-4" />
                      <span>Coupon applied! You save {formatCurrency(couponDiscount)}</span>
                      <button onClick={() => { setCouponDiscount(0); setCouponCode(''); }} className="text-gray-400 hover:text-error ml-auto text-xs">Remove</button>
                    </div>
                  )}
                </div>

                <div className="border-t pt-3 space-y-1">
                  {couponDiscount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Subtotal</span>
                      <span className="line-through text-gray-400">{formatCurrency(Number(selectedServiceData?.basePrice || 0))}</span>
                    </div>
                  )}
                  {couponDiscount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-green-600">Discount</span>
                      <span className="text-green-600">-{formatCurrency(couponDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg pt-1">
                    <span className="font-bold text-navy">Total</span>
                    <span className="font-bold text-cyan">{formatCurrency(finalAmount)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Form */}
            {!createdBookingId && (
              <div className="card">
                <h3 className="font-semibold text-navy mb-3">Payment Details</h3>
                <PaymentForm
                  bookingId=""
                  amount={finalAmount}
                  onSuccess={() => {}}
                  onError={(msg) => toast.error(msg)}
                />
              </div>
            )}
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8">
          <button
            onClick={() => setStep(Math.max(0, step - 1))}
            disabled={step === 0}
            className="btn-outline disabled:opacity-30"
          >
            Back
          </button>
          {step < 4 ? (
            <button
              onClick={() => setStep(step + 1)}
              disabled={!canProceed()}
              className="btn-primary disabled:opacity-30 flex items-center gap-2"
            >
              Next <span className="text-lg">→</span>
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="btn-primary flex items-center gap-2"
            >
              {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <CreditCard className="w-5 h-5" />}
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}
