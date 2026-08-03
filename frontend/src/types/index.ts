export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  avatar?: string;
  subscriptionStatus?: 'active' | 'expired' | 'cancelled';
  subscriptionExpiry?: string;
  createdAt?: string;
}

export interface Video {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  videoUrl: string;
  duration: number;
  categoryId: string;
  category?: Category;
  views: number;
  likes: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

export interface LiveStream {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  streamUrl: string;
  rtmpUrl?: string;
  streamKey?: string;
  status: 'upcoming' | 'live' | 'ended';
  scheduledAt?: string;
  startedAt?: string;
  endedAt?: string;
  viewers: number;
  saveRecording: boolean;
  recordingVideoId?: string;
  createdAt: string;
}

export interface Comment {
  id: string;
  userId: string;
  user?: User;
  videoId?: string;
  liveStreamId?: string;
  content: string;
  likes: number;
  isLiked?: boolean;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'new_video' | 'live_started' | 'comment' | 'like' | 'follow' | 'system';
  title: string;
  message: string;
  isRead: boolean;
  relatedVideoId?: string;
  relatedLiveStreamId?: string;
  relatedUserId?: string;
  createdAt: string;
}

export interface Subscription {
  id: string;
  userId: string;
  razorpaySubscriptionId: string;
  razorpayPlanId: string;
  status: 'active' | 'cancelled' | 'expired';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelledAt?: string;
  createdAt: string;
}

export interface CheckoutResponse {
  orderId: string;
  key: string;
  amount: number;
  currency: string;
  planId: string;
}
