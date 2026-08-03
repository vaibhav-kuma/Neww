import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Subscription, CheckoutResponse } from '../types';
import { useAuth } from './AuthContext';

interface SubscriptionContextType {
  subscription: Subscription | null;
  loading: boolean;
  checkSubscription: () => Promise<void>;
  createCheckout: () => Promise<CheckoutResponse>;
  cancelSubscription: () => Promise<void>;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      checkSubscription();
    } else {
      setSubscription(null);
      setLoading(false);
    }
  }, [user]);

  async function checkSubscription() {
    try {
      const response = await fetch('/api/subscriptions/status', {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setSubscription(data.subscription);
      } else {
        setSubscription(null);
      }
    } catch (error) {
      console.error('Subscription check failed:', error);
      setSubscription(null);
    } finally {
      setLoading(false);
    }
  }

  async function createCheckout(): Promise<CheckoutResponse> {
    const response = await fetch('/api/subscriptions/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || 'Failed to create checkout');
    }

    return await response.json();
  }

  async function cancelSubscription() {
    const response = await fetch('/api/subscriptions/cancel', {
      method: 'POST',
      credentials: 'include',
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || 'Failed to cancel subscription');
    }

    await checkSubscription();
  }

  return (
    <SubscriptionContext.Provider value={{ subscription, loading, checkSubscription, createCheckout, cancelSubscription }}>
      {children}
    </SubscriptionContext.Provider>
  );
}

export function useSubscription() {
  const context = useContext(SubscriptionContext);
  if (context === undefined) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
}
