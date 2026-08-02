import { Request, Response } from 'express';
import { body, query, validationResult } from 'express-validator';
import Comment from '../db/models/Comment.js';
import Like from '../db/models/Like.js';
import Follow from '../db/models/Follow.js';
import Notification, { NotificationType } from '../db/models/Notification.js';
import User from '../db/models/User.js';
import Video from '../db/models/Video.js';
import { handleAsyncError, AppError } from '../utils/error.js';
import { AuthRequest } from '../middleware/auth.js';

// Get comments for a video
export const getComments = [
  query('videoId').isUUID().withMessage('Valid videoId required'),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  
  handleAsyncError(async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError(errors.array()[0].msg, 400);
    }

    const { videoId } = req.query;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;

    const { count, rows: comments } = await Comment.findAndCountAll({
      where: { videoId, parentId: null, isDeleted: false },
      include: [
        { model: User, as: 'author', attributes: ['id', 'name', 'avatar'] },
        { 
          model: Comment, 
          as: 'replies',
          include: [{ model: User, as: 'author', attributes: ['id', 'name', 'avatar'] }],
        },
      ],
      order: [['createdAt', 'DESC']],
      limit,
      offset,
    });

    res.json({
      comments,
      pagination: { page, limit, total: count, totalPages: Math.ceil(count / limit) },
    });
  }),
];

// Add comment to video
export const addComment = [
  body('content').trim().notEmpty().withMessage('Comment content required'),
  body('videoId').isUUID().withMessage('Valid videoId required'),
  body('parentId').optional().allow(null).isUUID(),
  
  handleAsyncError(async (req: AuthRequest, res: Response) => {
    if (!req.user) {
      throw new AppError('Not authenticated', 401);
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError(errors.array()[0].msg, 400);
    }

    const { content, videoId, parentId } = req.body;

    const comment = await Comment.create({
      content,
      videoId,
      userId: req.user.id,
      parentId: parentId || null,
    });

    // Update video comment count
    await Video.increment('commentsCount', { where: { id: videoId } });

    // Notify video uploader if not self
    const video = await Video.findByPk(videoId);
    if (video && video.uploadedBy !== req.user.id) {
      await Notification.create({
        userId: video.uploadedBy,
        type: NotificationType.COMMENT_REPLY,
        title: 'New comment on your video',
        message: content.substring(0, 100),
        videoId,
        fromUserId: req.user.id,
      });
    }

    const fullComment = await Comment.findByPk(comment.id, {
      include: [{ model: User, as: 'author', attributes: ['id', 'name', 'avatar'] }],
    });

    res.status(201).json({ comment: fullComment });
  }),
];

// Delete comment (admin or own)
export const deleteComment = handleAsyncError(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const comment = await Comment.findByPk(id);
  if (!comment) {
    throw new AppError('Comment not found', 404);
  }

  // Check if user owns comment or is admin
  if (comment.userId !== req.user?.id && req.user?.role !== 'admin') {
    throw new AppError('Not authorized', 403);
  }

  comment.isDeleted = true;
  comment.content = '[Deleted]';
  await comment.save();

  // Decrement video comment count
  if (comment.videoId) {
    await Video.decrement('commentsCount', { where: { id: comment.videoId } });
  }

  res.json({ message: 'Comment deleted' });
});

// Toggle like on comment
export const toggleCommentLike = handleAsyncError(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    throw new AppError('Not authenticated', 401);
  }

  const { id } = req.params;
  const comment = await Comment.findByPk(id);

  if (!comment) {
    throw new AppError('Comment not found', 404);
  }

  const existingLike = await Like.findOne({
    where: { userId: req.user.id, commentId: id },
  });

  if (existingLike) {
    await existingLike.destroy();
    comment.likesCount = Math.max(0, comment.likesCount - 1);
  } else {
    await Like.create({ userId: req.user.id, commentId: id });
    comment.likesCount += 1;

    // Notify comment author if not self
    if (comment.userId !== req.user.id) {
      await Notification.create({
        userId: comment.userId,
        type: NotificationType.LIKE_RECEIVED,
        title: 'Someone liked your comment',
        commentId: id,
        fromUserId: req.user.id,
      });
    }
  }

  await comment.save();

  res.json({ liked: !existingLike, likesCount: comment.likesCount });
});

// Follow/unfollow user
export const toggleFollow = handleAsyncError(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    throw new AppError('Not authenticated', 401);
  }

  const { userId } = req.params;

  if (userId === req.user.id) {
    throw new AppError('Cannot follow yourself', 400);
  }

  const targetUser = await User.findByPk(userId);
  if (!targetUser) {
    throw new AppError('User not found', 404);
  }

  const existingFollow = await Follow.findOne({
    where: { followerId: req.user.id, followingId: userId },
  });

  if (existingFollow) {
    await existingFollow.destroy();
    res.json({ following: false });
  } else {
    await Follow.create({
      followerId: req.user.id,
      followingId: userId,
    });

    // Notify the followed user
    await Notification.create({
      userId: userId,
      type: NotificationType.FOLLOWED,
      title: 'New follower',
      message: `${req.user.email} started following you`,
      fromUserId: req.user.id,
    });

    res.json({ following: true });
  }
});

// Get user's followers
export const getFollowers = handleAsyncError(async (req: Request, res: Response) => {
  const { userId } = req.params;

  const followers = await Follow.findAll({
    where: { followingId: userId },
    include: [{ model: User, as: 'follower', attributes: ['id', 'name', 'avatar'] }],
  });

  res.json({ followers: followers.map(f => f.follower) });
});

// Get users that a user follows
export const getFollowing = handleAsyncError(async (req: Request, res: Response) => {
  const { userId } = req.params;

  const following = await Follow.findAll({
    where: { followerId: userId },
    include: [{ model: User, as: 'followed', attributes: ['id', 'name', 'avatar'] }],
  });

  res.json({ following: following.map(f => f.followed) });
});

// Get user notifications
export const getNotifications = handleAsyncError(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    throw new AppError('Not authenticated', 401);
  }

  const notifications = await Notification.findAll({
    where: { userId: req.user.id },
    include: [
      { model: User, as: 'sender', attributes: ['id', 'name', 'avatar'] },
    ],
    order: [['createdAt', 'DESC']],
    limit: 50,
  });

  res.json({ notifications });
});

// Mark notification as read
export const markNotificationRead = handleAsyncError(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    throw new AppError('Not authenticated', 401);
  }

  const { id } = req.params;

  const notification = await Notification.findOne({
    where: { id, userId: req.user.id },
  });

  if (!notification) {
    throw new AppError('Notification not found', 404);
  }

  notification.isRead = true;
  await notification.save();

  res.json({ message: 'Notification marked as read' });
});

// Mark all notifications as read
export const markAllNotificationsRead = handleAsyncError(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    throw new AppError('Not authenticated', 401);
  }

  await Notification.update(
    { isRead: true },
    { where: { userId: req.user.id, isRead: false } }
  );

  res.json({ message: 'All notifications marked as read' });
});

// Get unread notification count
export const getUnreadCount = handleAsyncError(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    throw new AppError('Not authenticated', 401);
  }

  const count = await Notification.count({
    where: { userId: req.user.id, isRead: false },
  });

  res.json({ count });
});
