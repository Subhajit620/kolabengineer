import express from 'express';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { protect, requireAdmin } from '../middleware/auth.js';

const router = express.Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.resolve(__dirname, '..', 'uploads');

const ALLOWED_MIMES = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

const MAX_BYTES = 4 * 1024 * 1024; // 4 MB

function sanitizeFilename(name = 'image') {
  return String(name)
    .toLowerCase()
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'image';
}

function matchesImageSignature(buf, ext) {
  if (!buf || buf.length < 12) return false;
  if (ext === 'png') {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (ext === 'jpg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (ext === 'gif') {
    const head = buf.subarray(0, 6).toString('ascii');
    return head === 'GIF87a' || head === 'GIF89a';
  }
  if (ext === 'webp') {
    return buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP';
  }
  return false;
}

// POST /api/upload — Admin only base64 data-URL image upload (with binary magic-byte check)
router.post('/', protect, requireAdmin, async (req, res) => {
  try {
    const { dataUrl, filename = 'upload' } = req.body || {};
    if (typeof dataUrl !== 'string') {
      return res.status(400).json({ message: 'Please provide an image file to upload.' });
    }

    const match = dataUrl.match(/^data:(image\/(?:png|jpeg|webp|gif));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      return res.status(400).json({ message: 'Only PNG, JPG, WebP, and GIF images are supported.' });
    }

    const [, mime, base64Data] = match;
    const ext = ALLOWED_MIMES[mime];
    const buffer = Buffer.from(base64Data, 'base64');

    if (!buffer.length || buffer.length > MAX_BYTES) {
      return res.status(400).json({ message: 'Image must be smaller than 4 MB.' });
    }

    if (!matchesImageSignature(buffer, ext)) {
      return res.status(400).json({ message: 'Invalid image file signature. Upload a genuine PNG, JPG, WebP, or GIF.' });
    }

    await fs.mkdir(UPLOADS_DIR, { recursive: true });
    const safeName = `${sanitizeFilename(filename)}-${Date.now()}.${ext}`;
    const targetPath = path.join(UPLOADS_DIR, safeName);
    await fs.writeFile(targetPath, buffer);

    return res.status(201).json({
      url: `/uploads/${safeName}`,
      filename: safeName,
      size: buffer.length,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Image upload failed.' });
  }
});

export default router;
