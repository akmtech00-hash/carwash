'use client';

import { ReactNode, useMemo } from 'react';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe, StripeElementsOptions } from '@stripe/stripe-js';

const stripePromise = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
  ? loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY, { apiVersion: '2024-12-18.acacia' })
  : null;

interface StripeProviderProps {
  children: ReactNode;
  clientSecret?: string | null;
}

export default function StripeProvider({ children, clientSecret }: StripeProviderProps) {
  const options: StripeElementsOptions = useMemo(
    () => ({
      clientSecret: clientSecret ?? undefined,
      appearance: {
        theme: 'stripe' as const,
        variables: {
          colorPrimary: '#00D4FF',
          colorBackground: 'transparent',
          colorText: '#0F1B2D',
          colorDanger: '#EF4444',
          fontFamily: 'Inter, sans-serif',
          borderRadius: '12px',
          spacingUnit: '4px',
          spacingGridRow: '16px',
        },
        rules: {
          '.Input': {
            border: '1.5px solid #e2e8f0',
            padding: '12px 16px',
            borderRadius: '12px',
            backgroundColor: 'rgba(255,255,255,0.7)',
            backdropFilter: 'blur(8px)',
          },
          '.Input:focus': {
            border: '1.5px solid #00D4FF',
            boxShadow: '0 0 0 3px rgba(0,212,255,0.1)',
          },
          '.Label': {
            fontWeight: '500',
            fontSize: '0.875rem',
            color: '#0F1B2D',
          },
        },
      },
    }),
    [clientSecret]
  );

  if (!stripePromise) return null;

  if (!clientSecret) {
    return <>{children}</>;
  }

  return (
    <Elements stripe={stripePromise} options={options}>
      {children}
    </Elements>
  );
}
