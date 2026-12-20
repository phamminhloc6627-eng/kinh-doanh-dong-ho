const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const sharp = require('sharp');

// Đảm bảo các thư mục tồn tại
const uploadsDir = path.join(__dirname, '..', 'uploads');
const newsUploadsDir = path.join(uploadsDir, 'news');

if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
if (!fs.existsSync(newsUploadsDir)) fs.mkdirSync(newsUploadsDir, { recursive: true });

// Cấu hình lưu trữ Multer (lưu tạm file trước khi tối ưu)
const storage = multer.diskStorage({
  destination(req, file, cb) {
    const targetFolder = req.query.folder === 'news' ? newsUploadsDir : uploadsDir;
    cb(null, targetFolder);
  },
  filename(req, file, cb) {
    const ext = path.extname(file.originalname);
    const baseName = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
    cb(null, `${baseName}-${Date.now()}${ext}`);
  },
});

function checkFileType(file, cb) {
  const filetypes = /jpg|jpeg|png|webp|avif|gif|svg/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = filetypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  }
  cb(new Error('Chỉ chấp nhận file hình ảnh (jpg, jpeg, png, webp, avif, gif, svg)!'));
}

const upload = multer({
  storage,
  limits: { fileSize: 30 * 1024 * 1024 }, // Hỗ trợ ảnh dung lượng lớn tới 30MB
  fileFilter(req, file, cb) {
    checkFileType(file, cb);
  },
});

// @desc    Upload và tự động tối ưu / thu nhỏ kích cỡ ảnh nếu ảnh quá to
// @route   POST /api/upload
// @access  Public / Staff / Admin
router.post('/', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Vui lòng chọn một file ảnh' });
    }

    const filePath = req.file.path;
    const ext = path.extname(req.file.filename).toLowerCase();

    // Tự động thu nhỏ kích cỡ nếu ảnh quá to (ví dụ chụp máy ảnh > 1600px)
    if (['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) {
      try {
        const metadata = await sharp(filePath).metadata();
        if (metadata.width && metadata.width > 1600) {
          const tempPath = filePath + '.tmp';
          await sharp(filePath)
            .resize({ width: 1600, withoutEnlargement: true })
            .toFile(tempPath);

          // Ghi đè file tạm lên file gốc
          fs.unlinkSync(filePath);
          fs.renameSync(tempPath, filePath);
        }
      } catch (sharpErr) {
        console.warn('Cảnh báo sharp optimize:', sharpErr.message);
      }
    }

    const subPath = req.query.folder === 'news' ? 'uploads/news' : 'uploads';
    const relativeUrl = `/${subPath}/${req.file.filename}`;
    const baseUrl = (process.env.BACKEND_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const fullUrl = `${baseUrl}${relativeUrl}`;

    res.json({
      message: 'Tải và tối ưu kích thước ảnh thành công',
      imageUrl: fullUrl,
      relativePath: relativeUrl,
      filename: req.file.filename,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Lấy danh sách các file ảnh đang có sẵn trong thư mục uploads
// @route   GET /api/upload/files
// @access  Public
router.get('/files', (req, res) => {
  try {
    const baseUrl = (process.env.BACKEND_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const filesList = [];
    const validExts = ['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif', '.svg'];

    // Đọc thư mục uploads chính
    if (fs.existsSync(uploadsDir)) {
      const rootFiles = fs.readdirSync(uploadsDir);
      for (const f of rootFiles) {
        const fullPath = path.join(uploadsDir, f);
        const stat = fs.statSync(fullPath);
        if (stat.isFile() && validExts.includes(path.extname(f).toLowerCase())) {
          filesList.push({
            name: f,
            folder: 'uploads',
            url: `${baseUrl}/uploads/${encodeURIComponent(f)}`,
            size: (stat.size / 1024).toFixed(1) + ' KB',
            createdAt: stat.mtime,
          });
        }
      }
    }

    // Đọc thư mục uploads/news
    if (fs.existsSync(newsUploadsDir)) {
      const newsFiles = fs.readdirSync(newsUploadsDir);
      for (const f of newsFiles) {
        const fullPath = path.join(newsUploadsDir, f);
        const stat = fs.statSync(fullPath);
        if (stat.isFile() && validExts.includes(path.extname(f).toLowerCase())) {
          filesList.push({
            name: f,
            folder: 'uploads/news',
            url: `${baseUrl}/uploads/news/${encodeURIComponent(f)}`,
            size: (stat.size / 1024).toFixed(1) + ' KB',
            createdAt: stat.mtime,
          });
        }
      }
    }

    // Sắp xếp file mới nhất lên đầu
    filesList.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json(filesList);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Tự động quét và nén/thu nhỏ toàn bộ ảnh trong thư mục uploads nếu ảnh quá to (> 1600px)
// @route   POST /api/upload/optimize-folder
// @access  Public / Staff / Admin
router.post('/optimize-folder', async (req, res) => {
  try {
    const validExts = ['.jpg', '.jpeg', '.png', '.webp'];
    const directories = [newsUploadsDir, uploadsDir];
    let optimizedCount = 0;

    for (const dir of directories) {
      if (!fs.existsSync(dir)) continue;
      const files = fs.readdirSync(dir);

      for (const file of files) {
        const filePath = path.join(dir, file);
        const ext = path.extname(file).toLowerCase();

        if (fs.statSync(filePath).isFile() && validExts.includes(ext)) {
          try {
            const meta = await sharp(filePath).metadata();
            if (meta.width && meta.width > 1600) {
              const tempPath = filePath + '.tmp';
              await sharp(filePath)
                .resize({ width: 1600, withoutEnlargement: true })
                .toFile(tempPath);

              fs.unlinkSync(filePath);
              fs.renameSync(tempPath, filePath);
              optimizedCount++;
            }
          } catch (e) {
            console.warn(`Bỏ qua file ${file}:`, e.message);
          }
        }
      }
    }

    res.json({ message: `Đã kiểm tra và tối ưu tự động ${optimizedCount} ảnh kích thước lớn.` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
