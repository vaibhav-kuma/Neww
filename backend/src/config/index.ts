import dotenv from 'dotenv';

dotenv.config();

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  
  // Database
  databaseUrl: process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/streamly_dev',
  
  // JWT
  jwtSecret: process.env.JWT_SECRET || 'change-this-secret-in-production',
  jwtExpiresIn: '7d',
  
  // Razorpay
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || '',
  razorpayPlanId: process.env.RAZORPAY_PLAN_ID || '',
  razorpayWebhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',
  
  // AWS S3
  awsAccessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
  awsSecretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  awsRegion: process.env.AWS_REGION || 'ap-south-1',
  s3Bucket: process.env.S3_BUCKET || 'streamly-videos-private',
  s3Endpoint: process.env.S3_ENDPOINT || undefined,
  
  // Media
  ffmpegPath: process.env.FFMPEG_PATH || '/usr/bin/ffmpeg',
  videoUploadDir: process.env.VIDEO_UPLOAD_DIR || './uploads/videos',
  thumbnailUploadDir: process.env.THUMBNAIL_UPLOAD_DIR || './uploads/thumbnails',
  
  // Admin defaults
  adminEmail: process.env.ADMIN_EMAIL || 'admin@streamly.local',
  adminPassword: process.env.ADMIN_PASSWORD || 'AdminSecurePassword123!',
  
  // Subscription
  subscriptionPrice: parseInt(process.env.SUBSCRIPTION_PRICE || '299', 10),
  subscriptionCurrency: process.env.SUBSCRIPTION_CURRENCY || 'INR',
  subscriptionPeriod: process.env.SUBSCRIPTION_PERIOD || 'monthly',
};

export default config;
