import { Router } from 'express';
import * as subscriptionController from '../controllers/subscriptions.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// Create checkout session
router.post('/checkout', authenticate, subscriptionController.createCheckout);

// Get subscription status
router.get('/status', authenticate, subscriptionController.getSubscriptionStatus);

// Cancel subscription
router.post('/cancel', authenticate, subscriptionController.cancelSubscription);

// Webhook endpoint (no auth required - Razorpay will sign requests)
router.post('/webhook', subscriptionController.webhook);

export default router;
