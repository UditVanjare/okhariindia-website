import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { AppError } from '../utils/AppError.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError('Only image files (JPEG, PNG, WEBP) under 5MB are allowed.', 400), false);
  }
};

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter,
});

// Video upload storage on disk so Express serves streamable MP4/WebM files with HTTP range support
const videoUploadDir = path.resolve(__dirname, '../../uploads/videos');
fs.mkdirSync(videoUploadDir, { recursive: true });

const videoStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, videoUploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.mp4';
    cb(null, `reel_${Date.now()}_${Math.round(Math.random() * 1e6)}${ext}`);
  },
});

const videoFileFilter = (_req, file, cb) => {
  const allowedVideoMimeTypes = ['video/mp4', 'video/webm', 'video/quicktime'];
  if (allowedVideoMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError('Only MP4, WebM, or MOV video files under 25MB are allowed.', 400), false);
  }
};

export const uploadVideoMiddleware = multer({
  storage: videoStorage,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB
  fileFilter: videoFileFilter,
});

