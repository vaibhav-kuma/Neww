import { Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import User, { SubscriptionStatus } from '../db/models/User.js';
import razorpayService from '../services/razorpay.js';
import config from '../config/index.js';
import { handleAsyncError, AppError } from '../utils/error.js';
import { AuthRequest } from '../middleware/auth.js';

// Create subscription checkout
export const createCheckout = handleAsyncError(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    throw new AppError('Not authenticated', 401);
  }

  if (!razorpayService.isEnabled()) {
    throw new AppError('Payment gateway not configured', 503);
  }

  // For subscriptions, we need to create a subscription directly
  // This assumes you have a Razorpay Plan ID configured
  if (!config.razorpayPlanId) {
    throw new AppError('Subscription plan not configured', 503);
  }

  try {
    const subscription = await razorpayService.createSubscription(
      req.user.id,
      config.razorpayPlanId
    );

    res.json({
      subscriptionId: subscription.id,
      shortUrl: subscription.short_url,
    });
  } catch (error: any) {
    console.error('Subscription creation error:', error);
    throw new AppError('Failed to create subscription', 500);
  }
});

// Razorpay webhook handler
export const webhook = handleAsyncError(async (req: Request, res: Response) => {
  const signature = req.headers['x-razorpay-signature'] as string;
  const payload = JSON.stringify(req.body);

  // Verify webhook signature
  if (!razorpayService.verifyWebhookSignature(payload, signature)) {
    res.status(400).json({ error: 'Invalid webhook signature' });
    return;
  }

  const event = req.body;
  console.log('Razorpay webhook event:', event.event);

  try {
    switch (event.event) {
      case 'subscription.activated': {
        const subscription = event.payload.subscription.entity;
        const userId = subscription.customer_id; // We're using user ID as customer ID
        
        const user = await User.findByPk(userId);
        if (user) {
          user.subscriptionStatus = SubscriptionStatus.ACTIVE;
          user.razorpaySubscriptionId = subscription.id;
          // Set expiry based on plan period (assuming monthly)
          const expiryDate = new Date();
          expiryDate.setMonth(expiryDate.getMonth() + 1);
          user.subscriptionExpiry = expiryDate;
          await user.save();
        }
        break;
      }

      case 'subscription.expired':
      case 'subscription.cancelled': {
        const subscription = event.payload.subscription.entity;
        const userId = subscription.customer_id;
        
        const user = await User.findByPk(userId);
        if (user) {
          user.subscriptionStatus = SubscriptionStatus.EXPIRED;
          user.subscriptionExpiry = new Date();
          await user.save();
        }
        break;
      }

      case 'subscription.charged': {
        // Extend subscription expiry
        const subscription = event.payload.subscription.entity;
        const userId = subscription.customer_id;
        
        const user = await User.findByPk(userId);
        if (user) {
          const expiryDate = new Date();
          expiryDate.setMonth(expiryDate.getMonth() + 1);
          user.subscriptionExpiry = expiryDate;
          user.subscriptionStatus = SubscriptionStatus.ACTIVE;
          await user.save();
        }
        break;
      }

      case 'payment.captured': {
        // Handle one-time payments if needed
        break;
      }
    }

    res.json({ status: 'ok' });
  } catch (error) {
    console.error('Webhook processing error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

// Get current user subscription status
export const getSubscriptionStatus = handleAsyncError(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    throw new AppError('Not authenticated', 401);
  }

  const user = await User.findByPk(req.user.id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const isActive = 
    user.subscriptionStatus === SubscriptionStatus.ACTIVE &&
    (!user.subscriptionExpiry || new Date(user.subscriptionExpiry) > new Date());

  res.json({
    status: user.subscriptionStatus,
    expiry: user.subscriptionExpiry,
    isActive,
    razorpaySubscriptionId: user.razorpaySubscriptionId,
  });
});

// Cancel subscription
export const cancelSubscription = handleAsyncError(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    throw new AppError('Not authenticated', 401);
  }

  const user = await User.findByPk(req.user.id);
  if (!user || !user.razorpaySubscriptionId) {
    throw new AppError('No active subscription found', 404);
  }

  try {
    if (razorpayService.isEnabled()) {
      await razorpayService.cancelSubscription(user.razorpaySubscriptionId);
    }

    user.subscriptionStatus = SubscriptionStatus.CANCELLED;
    await user.save();

    res.json({ message: 'Subscription cancelled', status: user.subscriptionStatus });
  } catch (error: any) {
    console.error('Cancellation error:', error);
    throw new AppError('Failed to cancel subscription', 500);
  }
});
