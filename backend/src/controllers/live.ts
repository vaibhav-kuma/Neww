import { Request, Response } from 'express';
import { body, query, validationResult } from 'express-validator';
import LiveStream, { LiveStreamStatus } from '../db/models/LiveStream.js';
import User from '../db/models/User.js';
import Category from '../db/models/Category.js';
import Video, { VideoStatus } from '../db/models/Video.js';
import { handleAsyncError, AppError } from '../utils/error.js';
import { AuthRequest } from '../middleware/auth.js';
import AuditLog, { AuditAction } from '../db/models/AuditLog.js';
import { v4 as uuidv4 } from 'uuid';

// Get scheduled/upcoming live streams
export const getUpcomingStreams = handleAsyncError(async (req: Request, res: Response) => {
  const streams = await LiveStream.findAll({
    where: { status: LiveStreamStatus.SCHEDULED },
    include: [
      { model: User, as: 'host', attributes: ['id', 'name', 'avatar'] },
      { model: Category, as: 'category' },
    ],
    order: [['scheduledAt', 'ASC']],
    limit: 10,
  });

  res.json({ streams });
});

// Get currently live streams
export const getLiveStreams = handleAsyncError(async (req: Request, res: Response) => {
  const streams = await LiveStream.findAll({
    where: { status: LiveStreamStatus.LIVE },
    include: [
      { model: User, as: 'host', attributes: ['id', 'name', 'avatar'] },
      { model: Category, as: 'category' },
    ],
    order: [['startedAt', 'DESC']],
  });

  res.json({ streams });
});

// Get specific live stream details (member only for playback)
export const getLiveStream = handleAsyncError(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const stream = await LiveStream.findByPk(id, {
    include: [
      { model: User, as: 'host', attributes: ['id', 'name', 'avatar'] },
      { model: Category, as: 'category' },
    ],
  });

  if (!stream) {
    throw new AppError('Live stream not found', 404);
  }

  // Only admins can view non-live streams
  if (stream.status !== LiveStreamStatus.LIVE && req.user?.role !== 'admin') {
    throw new AppError('Stream not available', 404);
  }

  res.json({
    stream: {
      id: stream.id,
      title: stream.title,
      description: stream.description,
      thumbnailUrl: stream.thumbnailUrl,
      status: stream.status,
      viewerCount: stream.viewerCount,
      scheduledAt: stream.scheduledAt,
      startedAt: stream.startedAt,
      hlsManifestUrl: stream.hlsManifestUrl,
      host: stream.host,
      category: stream.category,
    },
  });
});

// Admin - Create scheduled live stream
export const createLiveStream = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').optional().trim(),
  body('scheduledAt').isISO8601().withMessage('Valid schedule time required'),
  body('categoryId').optional().isUUID(),
  
  handleAsyncError(async (req: AuthRequest, res: Response) => {
    if (!req.user) {
      throw new AppError('Not authenticated', 401);
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new AppError(errors.array()[0].msg, 400);
    }

    const { title, description, scheduledAt, categoryId } = req.body;
    const streamKey = uuidv4();

    // RTMP URL would be configured based on your streaming server
    const rtmpUrl = `rtmp://your-streaming-server.com/live/${streamKey}`;

    const stream = await LiveStream.create({
      title,
      description: description || null,
      streamKey,
      rtmpUrl,
      status: LiveStreamStatus.SCHEDULED,
      scheduledAt: new Date(scheduledAt),
      categoryId: categoryId || null,
      hostedBy: req.user.id,
    });

    await AuditLog.create({
      userId: req.user.id,
      action: AuditAction.VIDEO_UPLOAD, // Could add LIVE_SCHEDULED action
      entityType: 'live_stream',
      entityId: stream.id,
    });

    res.status(201).json({
      stream: {
        id: stream.id,
        title: stream.title,
        streamKey: stream.streamKey,
        rtmpUrl: stream.rtmpUrl,
        scheduledAt: stream.scheduledAt,
      },
    });
  }),
];

// Admin - Start live stream
export const startLiveStream = handleAsyncError(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const stream = await LiveStream.findByPk(id);
  if (!stream) {
    throw new AppError('Stream not found', 404);
  }

  stream.status = LiveStreamStatus.LIVE;
  stream.startedAt = new Date();
  await stream.save();

  await AuditLog.create({
    userId: req.user?.id,
    action: AuditAction.LIVE_START,
    entityType: 'live_stream',
    entityId: id,
  });

  res.json({ message: 'Stream started', stream });
});

// Admin - End live stream
export const endLiveStream = [
  body('saveRecording').optional().isBoolean(),
  
  handleAsyncError(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { saveRecording } = req.body;

    const stream = await LiveStream.findByPk(id);
    if (!stream) {
      throw new AppError('Stream not found', 404);
    }

    stream.status = LiveStreamStatus.ENDED;
    stream.endedAt = new Date();
    
    if (saveRecording && stream.recordingVideoId) {
      // Update the recorded video to published
      const video = await Video.findByPk(stream.recordingVideoId);
      if (video) {
        video.status = VideoStatus.PUBLISHED;
        video.publishedAt = new Date();
        video.isLiveRecorded = true;
        await video.save();
      }
    }
    
    await stream.save();

    await AuditLog.create({
      userId: req.user?.id,
      action: AuditAction.LIVE_END,
      entityType: 'live_stream',
      entityId: id,
    });

    res.json({ message: 'Stream ended', stream });
  }),
];

// Admin - Delete live stream
export const deleteLiveStream = handleAsyncError(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const stream = await LiveStream.findByPk(id);
  if (!stream) {
    throw new AppError('Stream not found', 404);
  }

  await stream.destroy();

  res.json({ message: 'Stream deleted' });
});
