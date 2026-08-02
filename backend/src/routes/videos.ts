import { Router } from 'express';
import * as videoController from '../controllers/videos.js';
import { authenticate, requireSubscription, optionalAuth } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

// Public routes
router.get('/', optionalAuth, videoController.getFeed);
router.get('/categories', videoController.getCategories);

// Member-only routes (requires active subscription or admin)
router.get('/:id', authenticate, requireSubscription, videoController.getVideo);
router.post('/:id/like', authenticate, requireSubscription, videoController.toggleLike);

// Admin-only routes
router.post('/', authenticate, requireAdmin, videoController.createVideo);
router.put('/:id', authenticate, requireAdmin, videoController.updateVideo);
router.delete('/:id', authenticate, requireAdmin, videoController.deleteVideo);

export default router;
