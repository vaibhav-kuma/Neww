import User, { UserRole } from './User.js';
import Video, { VideoStatus } from './Video.js';
import Category from './Category.js';
import LiveStream, { LiveStreamStatus } from './LiveStream.js';
import Comment from './Comment.js';
import Like from './Like.js';
import Follow from './Follow.js';
import Notification, { NotificationType } from './Notification.js';
import Report, { ReportType, ReportStatus } from './Report.js';
import AuditLog, { AuditAction } from './AuditLog.js';

// Define associations
export function setupAssociations(): void {
  // User - Videos (uploaded)
  User.hasMany(Video, { foreignKey: 'uploadedBy', as: 'uploadedVideos' });
  Video.belongsTo(User, { foreignKey: 'uploadedBy', as: 'uploader' });

  // User - Comments
  User.hasMany(Comment, { foreignKey: 'userId', as: 'comments' });
  Comment.belongsTo(User, { foreignKey: 'userId', as: 'author' });

  // Comment self-reference (replies)
  Comment.hasMany(Comment, { foreignKey: 'parentId', as: 'replies' });
  Comment.belongsTo(Comment, { foreignKey: 'parentId', as: 'parent' });

  // User - Likes
  User.hasMany(Like, { foreignKey: 'userId', as: 'likes' });
  Like.belongsTo(User, { foreignKey: 'userId', as: 'liker' });

  // Video - Likes
  Video.hasMany(Like, { foreignKey: 'videoId', as: 'likes' });
  Like.belongsTo(Video, { foreignKey: 'videoId', as: 'video' });

  // Comment - Likes
  Comment.hasMany(Like, { foreignKey: 'commentId', as: 'likes' });
  Like.belongsTo(Comment, { foreignKey: 'commentId', as: 'comment' });

  // User - Follows (follower/following)
  User.hasMany(Follow, { foreignKey: 'followerId', as: 'following' });
  User.hasMany(Follow, { foreignKey: 'followingId', as: 'followers' });
  Follow.belongsTo(User, { foreignKey: 'followerId', as: 'follower' });
  Follow.belongsTo(User, { foreignKey: 'followingId', as: 'followed' });

  // User - Notifications
  User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' });
  Notification.belongsTo(User, { foreignKey: 'userId', as: 'recipient' });
  Notification.belongsTo(User, { foreignKey: 'fromUserId', as: 'sender' });

  // User - Reports
  User.hasMany(Report, { foreignKey: 'reporterId', as: 'madeReports' });
  Report.belongsTo(User, { foreignKey: 'reporterId', as: 'reporter' });
  Report.belongsTo(User, { foreignKey: 'reviewedBy', as: 'reviewer' });

  // Category - Videos
  Category.hasMany(Video, { foreignKey: 'categoryId', as: 'videos' });
  Video.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

  // Category - LiveStreams
  Category.hasMany(LiveStream, { foreignKey: 'categoryId', as: 'liveStreams' });
  LiveStream.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

  // User - LiveStreams (hosted)
  User.hasMany(LiveStream, { foreignKey: 'hostedBy', as: 'hostedStreams' });
  LiveStream.belongsTo(User, { foreignKey: 'hostedBy', as: 'host' });

  // AuditLog - User
  AuditLog.belongsTo(User, { foreignKey: 'userId', as: 'user' });
}

export {
  User,
  Video,
  Category,
  LiveStream,
  Comment,
  Like,
  Follow,
  Notification,
  Report,
  AuditLog,
  UserRole,
  VideoStatus,
  LiveStreamStatus,
  NotificationType,
  ReportType,
  ReportStatus,
  AuditAction,
};
