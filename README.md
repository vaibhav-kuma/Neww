# Streamly - Subscription Video & Live Streaming Platform

A modern, family-safe, India-focused subscription video and live streaming platform built with React, Express, PostgreSQL, and Razorpay integration.

## 🎯 Overview

Streamly is a membership-based video platform where:
- Users subscribe monthly to access videos and live streams
- Only admins can upload content, manage livestreams, and moderate the platform
- Adult content is excluded to comply with payment gateway policies (Razorpay)
- Real-time features include live chat, comments, likes, follows, and notifications

## ✨ Features

### User Features
- **Subscription Access**: Monthly recurring plans via Razorpay
- **Video Library**: Browse categories, search, and watch on-demand content
- **Live Streaming**: Watch live events with real-time chat
- **Social Interactions**: Comments, likes, follows, and notifications
- **Profile Management**: View subscription status, follow history, and preferences
- **Mobile-First UI**: Responsive design optimized for all devices

### Admin Features
- **Content Management**: Upload, publish, unpublish, and delete videos
- **Live Stream Control**: Schedule, start, end, and record livestreams
- **Moderation Tools**: Delete comments/messages, block users, manage reports
- **Subscriber Overview**: Track subscriptions and revenue
- **Notification System**: Publish platform-wide announcements
- **Audit Logs**: Track all administrative actions

### Technical Features
- **Secure Authentication**: Email/password with hashed passwords, HTTP-only sessions/JWT
- **Role-Based Access**: Admin and subscriber roles with appropriate permissions
- **Payment Integration**: Razorpay recurring payments with verified webhooks
- **Media Pipeline**: Signed uploads, FFmpeg transcoding to HLS, private playback URLs
- **Live Streaming**: RTMP ingest (OBS-compatible) → HLS delivery
- **Real-Time Communication**: WebSocket layer for chat and live updates
- **Family-Safe Policies**: Content moderation, report flow, and legal compliance

## 🏗️ Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   React/Vite    │────▶│   Express.js     │────▶│   PostgreSQL    │
│   Frontend      │◀────│   Backend API    │◀────│   Database      │
└─────────────────┘     └──────────────────┘     └─────────────────┘
        │                       │                        │
        │                       ▼                        │
        │              ┌──────────────────┐              │
        │              │   Razorpay       │              │
        │              │   Payment Gateway│              │
        │              └──────────────────┘              │
        │                       │                        │
        ▼                       ▼                        ▼
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  Object Storage │     │   FFmpeg         │     │   WebSocket     │
│  (Private S3)   │◀────│   Transcoding    │     │   Server        │
└─────────────────┘     └──────────────────┘     └─────────────────┘
```

## 📁 Project Structure

```
streamly/
├── backend/                 # Express.js backend
│   ├── src/
│   │   ├── config/         # Database, Redis, storage configs
│   │   ├── controllers/    # Request handlers
│   │   ├── middleware/     # Auth, validation, error handling
│   │   ├── models/         # Sequelize/Prisma models
│   │   ├── routes/         # API route definitions
│   │   ├── services/       # Business logic (payments, media, etc.)
│   │   ├── utils/          # Helpers, validators, constants
│   │   └── server.ts       # Entry point
│   ├── tests/              # Unit and integration tests
│   └── package.json
│
├── frontend/               # React + Vite frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── contexts/       # React contexts (Auth, Player, etc.)
│   │   ├── services/       # API client, WebSocket client
│   │   ├── utils/          # Helpers, formatters, validators
│   │   ├── styles/         # Global styles, Tailwind config
│   │   ├── types/          # TypeScript type definitions
│   │   └── App.tsx         # Main app component
│   ├── public/             # Static assets
│   └── package.json
│
├── infrastructure/         # Deployment configs, Docker, scripts
│   ├── docker-compose.yml
│   ├── Dockerfile.backend
│   ├── Dockerfile.frontend
│   └── scripts/            # DB migrations, seeding, deployment
│
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn
- PostgreSQL 14+
- Redis (for sessions and caching)
- FFmpeg (for video transcoding)
- Object Storage (S3-compatible)
- Razorpay account (for payments)
- SSL certificate (for production)

### Environment Variables

Create `.env` files in both `backend/` and `frontend/` directories:

#### Backend (.env)
```bash
# Server
NODE_ENV=development
PORT=5000
API_URL=http://localhost:5000

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/streamly_db

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRY=7d

# Session
SESSION_SECRET=your-session-secret-change-in-production

# Razorpay
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
RAZORPAY_PLAN_ID=plan_your_plan_id

# Storage (S3-compatible)
STORAGE_ENDPOINT=s3.amazonaws.com
STORAGE_BUCKET=streamly-videos
STORAGE_ACCESS_KEY=your-access-key
STORAGE_SECRET_KEY=your-secret-key
STORAGE_REGION=ap-south-1
STORAGE_USE_SSL=true

# Media
FFMPEG_PATH=/usr/bin/ffmpeg
VIDEO_UPLOAD_FOLDER=uploads
THUMBNAIL_GENERATION=true

# Live Streaming
RTMP_SERVER_URL=rtmp://localhost/live
HLS_OUTPUT_PATH=/var/www/hls

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173

# Admin
ADMIN_EMAIL=admin@streamly.com
ADMIN_PASSWORD=change-this-immediately
```

#### Frontend (.env)
```bash
VITE_API_URL=http://localhost:5000
VITE_RAZORPAY_KEY_ID=rzp_test_your_key_id
VITE_WS_URL=ws://localhost:5000
```

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/your-org/streamly.git
cd streamly
```

2. **Install backend dependencies**
```bash
cd backend
npm install
```

3. **Install frontend dependencies**
```bash
cd ../frontend
npm install
```

4. **Set up the database**
```bash
cd ../backend
npx prisma migrate dev
npx prisma db seed
```

5. **Start Redis** (if not running)
```bash
redis-server
```

6. **Start the backend server**
```bash
cd backend
npm run dev
```

7. **Start the frontend development server**
```bash
cd frontend
npm run dev
```

8. **Access the application**
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api
- API Documentation: http://localhost:5000/api/docs

## 📡 API Endpoints

### Authentication (`/api/auth`)
- `POST /register` - User registration
- `POST /login` - User login
- `POST /logout` - User logout
- `GET /me` - Get current user

### Subscriptions (`/api/subscriptions`)
- `POST /checkout` - Create Razorpay checkout session
- `GET /status` - Get subscription status
- `POST /webhook` - Razorpay webhook handler
- `POST /cancel` - Cancel subscription

### Videos (`/api/videos`)
- `GET /` - List videos (authenticated members only)
- `GET /:id` - Get video details
- `GET /:id/play` - Get signed playback URL
- `POST /` - Upload video (admin only)
- `PUT /:id` - Update video metadata (admin only)
- `DELETE /:id` - Delete video (admin only)
- `POST /:id/publish` - Publish video (admin only)
- `POST /:id/unpublish` - Unpublish video (admin only)

### Live Streams (`/api/live`)
- `GET /` - List active/upcoming streams
- `GET /:id` - Get stream details
- `GET /:id/watch` - Get signed HLS URL
- `POST /` - Create stream schedule (admin only)
- `POST /:id/start` - Start stream (admin only)
- `POST /:id/end` - End stream (admin only)
- `POST /:id/record` - Toggle recording (admin only)

### Social (`/api/social`)
- `GET /comments/:videoId` - Get comments for video
- `POST /comments` - Add comment
- `DELETE /comments/:id` - Delete comment
- `POST /comments/:id/like` - Like/unlike comment
- `GET /follows` - Get user's follows/followers
- `POST /follows/:userId` - Follow/unfollow user
- `GET /notifications` - Get user notifications
- `PUT /notifications/:id/read` - Mark notification as read

### Admin (`/api/admin`)
- `GET /dashboard` - Dashboard stats
- `GET /users` - List all users
- `PUT /users/:id/block` - Block user
- `GET /reports` - Get content reports
- `PUT /reports/:id/resolve` - Resolve report
- `POST /notifications` - Send platform notification
- `GET /audit-logs` - View audit logs

## 🎨 Frontend Pages

- `/` - Home feed with recommended videos
- `/browse` - Browse by categories
- `/search` - Search videos and live streams
- `/video/:id` - Video detail page with player
- `/live` - Live streaming page with chat
- `/live/:id` - Specific live stream
- `/subscribe` - Subscription plans and checkout
- `/profile` - User profile and settings
- `/profile/subscription` - Manage subscription
- `/profile/follows` - Following/followers list
- `/notifications` - Notification center
- `/login` - Login page
- `/register` - Registration page
- `/admin` - Admin dashboard
- `/admin/videos` - Video management
- `/admin/live` - Live stream management
- `/admin/users` - User management
- `/admin/moderation` - Content moderation
- `/terms` - Terms of service
- `/privacy` - Privacy policy
- `/guidelines` - Community guidelines

## 🔒 Security Features

- **Password Hashing**: bcrypt with salt rounds
- **Session Management**: HTTP-only cookies with secure flags
- **JWT Tokens**: Short-lived access tokens, refresh tokens
- **CORS Protection**: Configured for specific origins
- **Rate Limiting**: Prevent brute force attacks
- **Input Validation**: Sanitize all user inputs
- **SQL Injection Prevention**: ORM with parameterized queries
- **XSS Protection**: Content Security Policy headers
- **CSRF Protection**: Token-based validation
- **Signed URLs**: Time-limited access to media files
- **Webhook Verification**: HMAC signature validation

## 🧪 Testing

### Run Backend Tests
```bash
cd backend
npm test
npm run test:coverage
```

### Run Frontend Tests
```bash
cd frontend
npm test
npm run test:coverage
```

### Type Checking
```bash
cd frontend
npm run type-check
```

### Build Production
```bash
# Backend
cd backend
npm run build

# Frontend
cd frontend
npm run build
```

## 🚢 Deployment

### Docker Deployment

```bash
# Build images
docker-compose build

# Start services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Production Checklist

- [ ] Set strong secrets in environment variables
- [ ] Enable HTTPS with valid SSL certificate
- [ ] Configure firewall rules
- [ ] Set up database backups
- [ ] Configure monitoring and alerting
- [ ] Set up log aggregation
- [ ] Enable CDN for static assets
- [ ] Configure auto-scaling
- [ ] Test disaster recovery
- [ ] Review security headers
- [ ] Enable rate limiting
- [ ] Set up error tracking (Sentry, etc.)

## 📋 Legal & Compliance

### Required Pages
- **Terms of Service**: `/terms`
- **Privacy Policy**: `/privacy`
- **Community Guidelines**: `/guidelines`
- **Copyright Policy**: `/copyright`
- **Contact Us**: `/contact`

### Content Policies
- No adult or sexually explicit content
- No hate speech or harassment
- No copyright infringement
- Family-friendly content only
- Report mechanism for inappropriate content

### Data Protection
- GDPR compliance for EU users
- Data minimization principles
- User data export capability
- Account deletion option
- Cookie consent banner

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: React Context + useReducer
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **WebSocket**: Native WebSocket API
- **Video Player**: Video.js / HLS.js
- **Icons**: Lucide React

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL 14+
- **ORM**: Prisma / Sequelize
- **Cache**: Redis
- **Authentication**: JWT + Sessions
- **Validation**: Zod / Joi
- **File Upload**: Multer + Signed URLs
- **Transcoding**: FFmpeg
- **Live Streaming**: Node-Media-Server / Custom RTMP

### Infrastructure
- **Containerization**: Docker & Docker Compose
- **Object Storage**: AWS S3 / MinIO
- **CDN**: CloudFront / Cloudflare
- **Monitoring**: Prometheus + Grafana
- **Logging**: Winston + ELK Stack
- **CI/CD**: GitHub Actions

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style
- Follow ESLint and Prettier configurations
- Write meaningful commit messages
- Add tests for new features
- Update documentation as needed

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Razorpay for payment gateway integration
- Video.js for video player capabilities
- Tailwind CSS for utility-first styling
- Prisma for database ORM
- FFmpeg for media processing

## 📞 Support

For support, email support@streamly.com or open an issue in the repository.

---

**Built with ❤️ for India's growing digital entertainment ecosystem**
