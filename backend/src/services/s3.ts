import AWS from 'aws-sdk';
import { v4 as uuidv4 } from 'uuid';
import config from '../config/index.js';
import path from 'path';
import fs from 'fs';

class S3Service {
  private s3: AWS.S3 | null = null;

  constructor() {
    if (config.awsAccessKeyId && config.awsSecretAccessKey) {
      const options: AWS.S3.ClientConfiguration = {
        accessKeyId: config.awsAccessKeyId,
        secretAccessKey: config.awsSecretAccessKey,
        region: config.awsRegion,
      };

      if (config.s3Endpoint) {
        options.endpoint = config.s3Endpoint;
        options.s3ForcePathStyle = true;
      }

      this.s3 = new AWS.S3(options);
    }
  }

  isEnabled(): boolean {
    return this.s3 !== null;
  }

  async uploadFile(
    fileBuffer: Buffer,
    fileName: string,
    contentType: string,
    folder: string = 'uploads'
  ): Promise<string> {
    if (!this.s3) {
      throw new Error('S3 not configured');
    }

    const ext = path.extname(fileName) || '.bin';
    const key = `${folder}/${uuidv4()}${ext}`;

    const params: AWS.S3.PutObjectRequest = {
      Bucket: config.s3Bucket,
      Key: key,
      Body: fileBuffer,
      ContentType: contentType,
      ACL: 'private',
    };

    await this.s3.putObject(params).promise();
    return this.getSignedUrl(key);
  }

  async uploadVideo(fileBuffer: Buffer, fileName: string): Promise<{ key: string; url: string }> {
    if (!this.s3) {
      throw new Error('S3 not configured');
    }

    const ext = path.extname(fileName) || '.mp4';
    const key = `videos/${uuidv4()}${ext}`;

    const params: AWS.S3.PutObjectRequest = {
      Bucket: config.s3Bucket,
      Key: key,
      Body: fileBuffer,
      ContentType: 'video/mp4',
      ACL: 'private',
    };

    await this.s3.putObject(params).promise();
    return { key, url: this.getPrivateUrl(key) };
  }

  getSignedUrl(key: string, expiresIn: number = 3600): string {
    if (!this.s3) {
      throw new Error('S3 not configured');
    }

    const params: AWS.S3.GetSignedUrlRequest = {
      Bucket: config.s3Bucket,
      Key: key,
      Expires: expiresIn,
    };

    return this.s3.getSignedUrl('getObject', params);
  }

  getPrivateUrl(key: string): string {
    if (config.s3Endpoint) {
      return `${config.s3Endpoint}/${config.s3Bucket}/${key}`;
    }
    return `https://${config.s3Bucket}.s3.${config.awsRegion}.amazonaws.com/${key}`;
  }

  async deleteFile(key: string): Promise<void> {
    if (!this.s3) {
      throw new Error('S3 not configured');
    }

    const params: AWS.S3.DeleteObjectRequest = {
      Bucket: config.s3Bucket,
      Key: key,
    };

    await this.s3.deleteObject(params).promise();
  }

  async generateHlsSignedUrls(manifestKey: string, segmentKeys: string[]): Promise<{ manifest: string; segments: string[] }> {
    const manifest = this.getSignedUrl(manifestKey, 7200); // 2 hours for manifest
    const segments = segmentKeys.map(key => this.getSignedUrl(key, 3600)); // 1 hour for segments
    return { manifest, segments };
  }
}

export default new S3Service();
