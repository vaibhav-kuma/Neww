import { Router } from 'express';
import * as liveController from '../controllers/live.js';
import { authenticate, requireSubscription } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

// Public routes
router.get('/upcoming', liveController.getUpcomingStreams);
router.get('/live', liveController.getLiveStreams);

// Member-only routes (requires active subscription or admin)
router.get('/:id', authenticate, requireSubscription, liveController.getLiveStream);

// Admin-only routes
router.post('/', authenticate, requireAdmin, liveController.createLiveStream);
router.post('/:id/start', authenticate, requireAdmin, liveController.startLiveStream);
router.post('/:id/end', authenticate, requireAdmin, liveController.endLiveStream);
router.delete('/:id', authenticate, requireAdmin, liveController.deleteLiveStream);

export default router;
