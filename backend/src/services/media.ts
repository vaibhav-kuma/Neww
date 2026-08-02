import ffmpeg from 'fluent-ffmpeg';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import config from '../config/index.js';

interface TranscodeResult {
  hlsManifestKey: string;
  segmentKeys: string[];
  thumbnailKey: string;
  duration: number;
}

class MediaService {
  private ffmpegPath: string;

  constructor() {
    this.ffmpegPath = config.ffmpegPath;
    ffmpeg.setFfmpegPath(this.ffmpegPath);
  }

  async transcodeToHLS(inputPath: string, outputDir: string): Promise<TranscodeResult> {
    return new Promise((resolve, reject) => {
      const videoId = uuidv4();
      const manifestName = 'index.m3u8';
      const segmentPattern = 'segment_%03d.ts';
      
      let duration = 0;

      // First, get video duration
      ffmpeg.ffprobe(inputPath, (err, metadata) => {
        if (err) {
          reject(err);
          return;
        }
        duration = Math.floor(metadata.format.duration || 0);
      });

      // Create output directory
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      const outputPath = path.join(outputDir, manifestName);

      ffmpeg(inputPath)
        .outputOptions([
          '-preset fast',
          '-crf 23',
          '-g 48',
          '-sc_threshold 0',
          '-s 1280x720',
          '-vf scale=1280:-2:force_original_aspect_ratio=decrease',
        ])
        .output(outputPath)
        .outputOptions([
          `-hls_time 10`,
          `-hls_list_size 0`,
          `-hls_segment_filename ${path.join(outputDir, segmentPattern)}`,
          `-hls_playlist_type vod`,
          `-hls_base_url ${videoId}/`,
        ])
        .on('start', (cmd) => {
          console.log('FFmpeg started:', cmd);
        })
        .on('end', () => {
          console.log('FFmpeg finished transcoding');
          
          // Generate thumbnail
          const thumbnailPath = path.join(outputDir, 'thumbnail.jpg');
          ffmpeg(inputPath)
            .screenshots({
              timestamps: ['5%'],
              filename: 'thumbnail.jpg',
              folder: outputDir,
              size: '320x?',
            })
            .on('end', () => {
              resolve({
                hlsManifestKey: `${videoId}/${manifestName}`,
                segmentKeys: this.getSegmentKeys(videoId, outputDir),
                thumbnailKey: `${videoId}/thumbnail.jpg`,
                duration,
              });
            })
            .on('error', (err) => {
              console.error('Thumbnail error:', err);
              resolve({
                hlsManifestKey: `${videoId}/${manifestName}`,
                segmentKeys: this.getSegmentKeys(videoId, outputDir),
                thumbnailKey: '',
                duration,
              });
            });
        })
        .on('error', (err) => {
          console.error('Transcoding error:', err);
          reject(err);
        })
        .run();
    });
  }

  private getSegmentKeys(videoId: string, outputDir: string): string[] {
    try {
      const files = fs.readdirSync(outputDir).filter(f => f.endsWith('.ts'));
      return files.map(f => `${videoId}/${f}`);
    } catch {
      return [];
    }
  }

  async extractThumbnail(inputPath: string, outputPath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .screenshots({
          timestamps: ['5%'],
          filename: path.basename(outputPath),
          folder: path.dirname(outputPath),
          size: '320x?',
        })
        .on('end', () => resolve(outputPath))
        .on('error', reject);
    });
  }

  async getVideoDuration(inputPath: string): Promise<number> {
    return new Promise((resolve, reject) => {
      ffmpeg.ffprobe(inputPath, (err, metadata) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(Math.floor(metadata.format.duration || 0));
      });
    });
  }
}

export default new MediaService();
