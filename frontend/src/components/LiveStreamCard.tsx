import { Link } from 'react-router-dom';
import { LiveStream } from '../../types';

interface LiveStreamCardProps {
  stream: LiveStream;
}

export default function LiveStreamCard({ stream }: LiveStreamCardProps) {
  const isLive = stream.status === 'live';

  return (
    <Link to={`/live/${stream.id}`} className="card hover:shadow-xl transition-shadow duration-300 block">
      <div className="relative aspect-video">
        <img
          src={stream.thumbnailUrl}
          alt={stream.title}
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/640x360/1e293b/64748b?text=No+Thumbnail';
          }}
        />
        {isLive && (
          <>
            <div className="absolute top-2 left-2 bg-red-600 text-white text-xs font-semibold px-2 py-1 rounded flex items-center space-x-1">
              <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
              <span>LIVE</span>
            </div>
            <div className="absolute bottom-2 right-2 bg-dark-900 bg-opacity-90 text-white text-xs px-2 py-1 rounded">
              👁 {stream.viewers.toLocaleString()} watching
            </div>
          </>
        )}
        {!isLive && stream.scheduledAt && (
          <div className="absolute bottom-2 left-2 right-2 bg-dark-900 bg-opacity-90 text-white text-xs px-2 py-2 rounded text-center">
            Starts: {new Date(stream.scheduledAt).toLocaleString()}
          </div>
        )}
        <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-30 transition-all flex items-center justify-center">
          <svg className="w-12 h-12 text-white opacity-0 hover:opacity-100 transition-opacity" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" />
          </svg>
        </div>
      </div>
      <div className="p-4">
        <h3 className="text-white font-semibold line-clamp-2 mb-2">{stream.title}</h3>
        <p className="text-gray-400 text-sm line-clamp-2">{stream.description}</p>
        {isLive && (
          <div className="mt-2 flex items-center text-red-400 text-sm">
            <span className="w-2 h-2 bg-red-500 rounded-full mr-2 animate-pulse"></span>
            Streaming now
          </div>
        )}
      </div>
    </Link>
  );
}
