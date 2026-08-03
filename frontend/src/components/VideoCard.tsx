import { Link } from 'react-router-dom';
import { Video } from '../../types';

interface VideoCardProps {
  video: Video;
}

export default function VideoCard({ video }: VideoCardProps) {
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Link to={`/video/${video.id}`} className="card hover:shadow-xl transition-shadow duration-300 block">
      <div className="relative aspect-video">
        <img
          src={video.thumbnailUrl}
          alt={video.title}
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/640x360/1e293b/64748b?text=No+Thumbnail';
          }}
        />
        <div className="absolute bottom-2 right-2 bg-dark-900 bg-opacity-90 text-white text-xs px-2 py-1 rounded">
          {formatDuration(video.duration)}
        </div>
        <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-30 transition-all flex items-center justify-center">
          <svg className="w-12 h-12 text-white opacity-0 hover:opacity-100 transition-opacity" fill="currentColor" viewBox="0 0 20 20">
            <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
          </svg>
        </div>
      </div>
      <div className="p-4">
        <h3 className="text-white font-semibold line-clamp-2 mb-2">{video.title}</h3>
        <div className="flex items-center text-sm text-gray-400">
          <span>{video.views.toLocaleString()} views</span>
          <span className="mx-2">•</span>
          <span>{new Date(video.createdAt).toLocaleDateString()}</span>
        </div>
        {video.category && (
          <div className="mt-2">
            <span className="text-xs bg-dark-700 text-gray-300 px-2 py-1 rounded">
              {video.category.name}
            </span>
          </div>
        )}
      </div>
    </Link>
  );
}
