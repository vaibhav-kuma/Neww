import Razorpay from 'razorpay';
import crypto from 'crypto';
import config from '../config/index.js';

class RazorpayService {
  private razorpay: Razorpay | null = null;

  constructor() {
    if (config.razorpayKeyId && config.razorpayKeySecret) {
      this.razorpay = new Razorpay({
        key_id: config.razorpayKeyId,
        key_secret: config.razorpayKeySecret,
      });
    }
  }

  isEnabled(): boolean {
    return this.razorpay !== null;
  }

  async createOrder(amount: number, currency: string = 'INR'): Promise<Razorpay.Orders> {
    if (!this.razorpay) {
      throw new Error('Razorpay not configured');
    }

    const options = {
      amount: Math.round(amount * 100), // Razorpay expects amount in paise
      currency,
      receipt: `receipt_${Date.now()}`,
    };

    return this.razorpay.orders.create(options);
  }

  async createSubscription(customerId: string, planId: string): Promise<Razorpay.Subscriptions> {
    if (!this.razorpay) {
      throw new Error('Razorpay not configured');
    }

    const options = {
      plan_id: planId,
      customer_notify: 1,
      total_count: 12, // 12 months
    };

    return this.razorpay.subscriptions.create(options);
  }

  verifyWebhookSignature(payload: string, signature: string): boolean {
    if (!config.razorpayWebhookSecret) {
      return false;
    }

    const expectedSignature = crypto
      .createHmac('sha256', config.razorpayWebhookSecret)
      .update(payload)
      .digest('hex');

    return expectedSignature === signature;
  }

  async cancelSubscription(subscriptionId: string): Promise<Razorpay.Subscriptions> {
    if (!this.razorpay) {
      throw new Error('Razorpay not configured');
    }

    return this.razorpay.subscriptions.cancel(subscriptionId);
  }

  async fetchSubscription(subscriptionId: string): Promise<Razorpay.Subscriptions> {
    if (!this.razorpay) {
      throw new Error('Razorpay not configured');
    }

    return this.razorpay.subscriptions.fetch(subscriptionId);
  }
}

export default new RazorpayService();
