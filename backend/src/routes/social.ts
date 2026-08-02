import { Router } from 'express';
import * as socialController from '../controllers/social.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// Comments
router.get('/comments', socialController.getComments);
router.post('/comments', authenticate, socialController.addComment);
router.delete('/comments/:id', authenticate, socialController.deleteComment);

// Comment likes
router.post('/comments/:id/like', authenticate, socialController.toggleCommentLike);

// Follows
router.post('/users/:userId/follow', authenticate, socialController.toggleFollow);
router.get('/users/:userId/followers', socialController.getFollowers);
router.get('/users/:userId/following', socialController.getFollowing);

// Notifications
router.get('/notifications', authenticate, socialController.getNotifications);
router.get('/notifications/unread-count', authenticate, socialController.getUnreadCount);
router.post('/notifications/:id/read', authenticate, socialController.markNotificationRead);
router.post('/notifications/read-all', authenticate, socialController.markAllNotificationsRead);

export default router;
