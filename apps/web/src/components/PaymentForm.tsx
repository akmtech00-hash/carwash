'use client';

import { useEffect, useState } from 'react';
import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';
import StripeProvider from './StripeProvider';
import api from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { CreditCard, Loader2, CheckCircle, AlertCircle, Lock } from 'lucide-react';
import toast from 'react-hot-toast';

interface PaymentFormProps {
  bookingId: string;
  amount: number;
  onSuccess: () => void;
  onError: (msg: string) => void;
}

function PaymentFormInner({ bookingId, amount, onSuccess, onError }: PaymentFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      toast.error('Stripe has not loaded yet. Please try again.');
      return;
    }

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) {
      toast.error('Card element not found.');
      return;
    }

    setProcessing(true);
    setStatus('idle');
    setErrorMessage('');

    try {
      const { data } = await api.post('/payments/intent', { bookingId });

      const result = await stripe.confirmCardPayment(data.clientSecret, {
        payment_method: {
          card: cardElement,
        },
      });

      if (result.error) {
        const msg = result.error.message || 'Payment failed. Please try again.';
        setErrorMessage(msg);
        setStatus('error');
        onError(msg);
      } else if (result.paymentIntent?.status === 'succeeded') {
        setStatus('success');
        toast.success('Payment successful!');
        onSuccess();
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Payment processing failed. Please try again.';
      setErrorMessage(msg);
      setStatus('error');
      onError(msg);
    }

    setProcessing(false);
  };

  if (status === 'success') {
    return (
      <div className="glass-strong rounded-2xl p-8 text-center animate-scale-in">
        <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-8 h-8 text-success" />
        </div>
        <h3 className="text-xl font-bold text-navy dark:text-white font-display mb-2">Payment Confirmed</h3>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Your booking has been confirmed. You will receive a confirmation shortly.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="glass-strong rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-cyan/10 rounded-xl flex items-center justify-center">
            <CreditCard className="w-5 h-5 text-cyan" />
          </div>
          <div>
            <h3 className="font-bold text-navy dark:text-white font-display">Card Details</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">Enter your card information</p>
          </div>
        </div>

        <div className="input-field !p-4">
          <CardElement
            options={{
              style: {
                base: {
                  fontSize: '16px',
                  color: '#0F1B2D',
                  fontFamily: 'Inter, sans-serif',
                  '::placeholder': { color: '#94a3b8' },
                  fontSmoothing: 'antialiased',
                },
                invalid: {
                  color: '#EF4444',
                  iconColor: '#EF4444',
                },
              },
            }}
          />
        </div>

        <div className="flex items-center gap-2 mt-4 text-xs text-gray-400 dark:text-gray-500">
          <Lock className="w-3.5 h-3.5" />
          <span>Payments are processed securely via Stripe</span>
        </div>
      </div>

      {status === 'error' && errorMessage && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-error/5 border border-error/15 animate-slide-down">
          <AlertCircle className="w-5 h-5 text-error shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-error">Payment Failed</p>
            <p className="text-xs text-error/70 mt-1">{errorMessage}</p>
          </div>
        </div>
      )}

      <div className="glass-strong rounded-2xl p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-gray-500 dark:text-gray-400 text-sm">Amount to pay</span>
          <span className="text-2xl font-bold text-navy dark:text-white font-display">
            {formatCurrency(amount)}
          </span>
        </div>
        <div className="border-t border-gray-100 dark:border-gray-800 pt-3 flex items-center gap-2 text-xs text-gray-400">
          <Lock className="w-3 h-3" />
          <span>256-bit SSL encryption</span>
        </div>
      </div>

      <button
        type="submit"
        disabled={!stripe || processing}
        className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {processing ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Processing Payment...
          </>
        ) : (
          <>
            <CreditCard className="w-5 h-5" />
            Pay {formatCurrency(amount)}
          </>
        )}
      </button>
    </form>
  );
}

export default function PaymentForm({ bookingId, amount, onSuccess, onError }: PaymentFormProps) {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [initError, setInitError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const initPayment = async () => {
      try {
        const { data } = await api.post('/payments/intent', { bookingId });
        if (!cancelled) setClientSecret(data.clientSecret);
      } catch (err: any) {
        if (cancelled) return;
        const msg = err?.response?.data?.message || 'Failed to initialize payment.';
        setInitError(msg);
        onError(msg);
      }
    };

    initPayment();
    return () => { cancelled = true; };
  }, [bookingId, onError]);

  if (initError) {
    return (
      <div className="glass-strong rounded-2xl p-8 text-center">
        <div className="w-16 h-16 bg-error/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-8 h-8 text-error" />
        </div>
        <h3 className="text-xl font-bold text-navy dark:text-white font-display mb-2">Unable to Initialize Payment</h3>
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">{initError}</p>
        <button onClick={() => { setInitError(''); setClientSecret(null); }} className="btn-outline btn-sm">
          Try Again
        </button>
      </div>
    );
  }

  return (
    <StripeProvider clientSecret={clientSecret}>
      <PaymentFormInner bookingId={bookingId} amount={amount} onSuccess={onSuccess} onError={onError} />
    </StripeProvider>
  );
}
