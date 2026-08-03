import { useState, useEffect } from 'react';
import { Video, Category, LiveStream } from '../types';

export function useVideos() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchVideos();
    fetchCategories();
  }, []);

  async function fetchVideos() {
    try {
      const response = await fetch('/api/videos');
      if (response.ok) {
        const data = await response.json();
        setVideos(data.videos || []);
      }
    } catch (err) {
      setError('Failed to fetch videos');
    } finally {
      setLoading(false);
    }
  }

  async function fetchCategories() {
    try {
      const response = await fetch('/api/videos/categories');
      if (response.ok) {
        const data = await response.json();
        setCategories(data.categories || []);
      }
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  }

  async function fetchVideo(id: string): Promise<Video | null> {
    try {
      const response = await fetch(`/api/videos/${id}`);
      if (response.ok) {
        const data = await response.json();
        return data.video;
      }
      return null;
    } catch (err) {
      setError('Failed to fetch video');
      return null;
    }
  }

  return { videos, categories, loading, error, fetchVideo };
}

export function useLiveStreams() {
  const [liveStreams, setLiveStreams] = useState<LiveStream[]>([]);
  const [upcomingStreams, setUpcomingStreams] = useState<LiveStream[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLiveStreams();
    fetchUpcomingStreams();
  }, []);

  async function fetchLiveStreams() {
    try {
      const response = await fetch('/api/live/live');
      if (response.ok) {
        const data = await response.json();
        setLiveStreams(data.streams || []);
      }
    } catch (err) {
      console.error('Failed to fetch live streams:', err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchUpcomingStreams() {
    try {
      const response = await fetch('/api/live/upcoming');
      if (response.ok) {
        const data = await response.json();
        setUpcomingStreams(data.streams || []);
      }
    } catch (err) {
      console.error('Failed to fetch upcoming streams:', err);
    }
  }

  return { liveStreams, upcomingStreams, loading };
}
