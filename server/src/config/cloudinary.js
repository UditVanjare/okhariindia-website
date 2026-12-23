import { v2 as cloudinary } from 'cloudinary';
import { ENV } from './env.js';

const PLACEHOLDER_VALUES = new Set(['', 'your_cloud_name', 'your_api_key', 'your_api_secret']);

export const isCloudinaryConfigured = () => {
  const name = (ENV.CLOUDINARY_CLOUD_NAME || '').trim();
  const key = (ENV.CLOUDINARY_API_KEY || '').trim();
  const secret = (ENV.CLOUDINARY_API_SECRET || '').trim();
  return !PLACEHOLDER_VALUES.has(name) && !PLACEHOLDER_VALUES.has(key) && !PLACEHOLDER_VALUES.has(secret);
};

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: ENV.CLOUDINARY_CLOUD_NAME.trim(),
    api_key: ENV.CLOUDINARY_API_KEY.trim(),
    api_secret: ENV.CLOUDINARY_API_SECRET.trim(),
    secure: true,
  });
}

/**
 * Uploads an in-memory image buffer to Cloudinary and resolves { url, publicId }.
 */
export const uploadBufferToCloudinary = (buffer, folder = ENV.CLOUDINARY_FOLDER) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error) return reject(error);
        return resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    stream.end(buffer);
  });

/**
 * Uploads a local file path or data URI string directly to Cloudinary.
 */
export const uploadSourceToCloudinary = async (source, folder = ENV.CLOUDINARY_FOLDER) => {
  const result = await cloudinary.uploader.upload(source, {
    folder,
    resource_type: 'image',
    transformation: [{ quality: 'auto', fetch_format: 'auto' }],
  });
  return {
    url: result.secure_url,
    publicId: result.public_id,
  };
};

export default cloudinary;
