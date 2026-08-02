import { Request, Response } from 'express';
import { body, query, validationResult } from 'express-validator';
import { Op } from 'sequelize';
import Video, { VideoStatus } from '../db/models/Video.js';
import Category from '../db/models/Category.js';
import User from '../db/models/User.js';
import Like from '../db/models/Like.js';
import Comment from '../db/models/Comment.js';
import { handleAsyncError, AppError } from '../utils/error.js';
import { AuthRequest } from '../middleware/auth.js';
import s3Service from '../services/s3.js';
import AuditLog, { AuditAction } from '../db/models/AuditLog.js';

// Public - Get videos feed (only published)
export const getFeed = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 }),
  query('category').optional(),
  
  handleAsyncError(async (req: AuthRequest, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError(errors.array()[0].msg, 400);
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;
    const categorySlug = req.query.category as string | undefined;

    const where: any = { status: VideoStatus.PUBLISHED };
    
    if (categorySlug) {
      const category = await Category.findOne({ where: { slug: categorySlug } });
      if (category) {
        where.categoryId = category.id;
      }
    }

    const { count, rows: videos } = await Video.findAndCountAll({
      where,
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
        { model: User, as: 'uploader', attributes: ['id', 'name', 'avatar'] },
      ],
      order: [['publishedAt', 'DESC']],
      limit,
      offset,
    });

    res.json({
      videos: videos.map(v => ({
        id: v.id,
        title: v.title,
        description: v.description,
        thumbnailUrl: v.thumbnailUrl,
        duration: v.duration,
        views: v.views,
        publishedAt: v.publishedAt,
        category: v.category,
        uploader: v.uploader,
      })),
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    });
  }),
];

// Member only - Get video details with playback URL
export const getVideo = handleAsyncError(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const video = await Video.findByPk(id, {
    include: [
      { model: Category, as: 'category' },
      { model: User, as: 'uploader', attributes: ['id', 'name', 'avatar'] },
    ],
  });

  if (!video) {
    throw new AppError('Video not found', 404);
  }

  if (video.status !== VideoStatus.PUBLISHED && req.user?.role !== 'admin') {
    throw new AppError('Video not available', 404);
  }

  // Increment view count
  video.views += 1;
  await video.save();

  // Generate signed playback URL if HLS
  let playbackUrl = video.videoUrl;
  if (video.hlsManifestUrl && s3Service.isEnabled()) {
    playbackUrl = s3Service.getSignedUrl(video.hlsManifestUrl, 3600);
  }

  res.json({
    video: {
      id: video.id,
      title: video.title,
      description: video.description,
      thumbnailUrl: video.thumbnailUrl,
      videoUrl: playbackUrl,
      hlsManifestUrl: video.hlsManifestUrl,
      duration: video.duration,
      views: video.views,
      likesCount: video.likesCount,
      commentsCount: video.commentsCount,
      publishedAt: video.publishedAt,
      category: video.category,
      uploader: video.uploader,
    },
  });
});

// Admin only - Upload video metadata
export const createVideo = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').optional().trim(),
  body('categoryId').optional().isUUID(),
  
  handleAsyncError(async (req: AuthRequest, res: Response) => {
    if (!req.user) {
      throw new AppError('Not authenticated', 401);
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError(errors.array()[0].msg, 400);
    }

    const { title, description, categoryId } = req.body;

    const video = await Video.create({
      title,
      description: description || null,
      categoryId: categoryId || null,
      videoUrl: '',
      status: VideoStatus.DRAFT,
      uploadedBy: req.user.id,
    });

    await AuditLog.create({
      userId: req.user.id,
      action: AuditAction.VIDEO_UPLOAD,
      entityType: 'video',
      entityId: video.id,
    });

    res.status(201).json({ video });
  }),
];

// Admin only - Update video
export const updateVideo = [
  body('title').optional().trim().notEmpty(),
  body('description').optional(),
  body('categoryId').optional().allow(null).isUUID(),
  body('status').optional().isIn(Object.values(VideoStatus)),
  body('thumbnailUrl').optional().allow(null).isURL(),
  
  handleAsyncError(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const video = await Video.findByPk(id);

    if (!video) {
      throw new AppError('Video not found', 404);
    }

    const { title, description, categoryId, status, thumbnailUrl } = req.body;

    if (title) video.title = title;
    if (description !== undefined) video.description = description;
    if (categoryId !== undefined) video.categoryId = categoryId;
    if (status) {
      video.status = status;
      if (status === VideoStatus.PUBLISHED && !video.publishedAt) {
        video.publishedAt = new Date();
      }
    }
    if (thumbnailUrl !== undefined) video.thumbnailUrl = thumbnailUrl;

    await video.save();

    res.json({ video });
  }),
];

// Admin only - Delete video
export const deleteVideo = handleAsyncError(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  
  const video = await Video.findByPk(id);
  if (!video) {
    throw new AppError('Video not found', 404);
  }

  video.status = VideoStatus.DELETED;
  await video.save();

  await AuditLog.create({
    userId: req.user?.id,
    action: AuditAction.VIDEO_DELETE,
    entityType: 'video',
    entityId: id,
  });

  res.json({ message: 'Video deleted' });
});

// Toggle like on video
export const toggleLike = handleAsyncError(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    throw new AppError('Not authenticated', 401);
  }

  const { id } = req.params;
  const video = await Video.findByPk(id);

  if (!video) {
    throw new AppError('Video not found', 404);
  }

  const existingLike = await Like.findOne({
    where: { userId: req.user.id, videoId: id },
  });

  if (existingLike) {
    await existingLike.destroy();
    video.likesCount = Math.max(0, video.likesCount - 1);
  } else {
    await Like.create({ userId: req.user.id, videoId: id });
    video.likesCount += 1;
  }

  await video.save();

  res.json({ liked: !existingLike, likesCount: video.likesCount });
});

// Get categories
export const getCategories = handleAsyncError(async (req: Request, res: Response) => {
  const categories = await Category.findAll({
    where: { isActive: true },
    order: [['sortOrder', 'ASC']],
  });

  res.json({ categories });
});
