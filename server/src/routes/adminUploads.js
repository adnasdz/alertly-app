const multer = require('multer');
const path = require('path');

// The extension comes from this list, never from the uploaded file name
const PHOTO_EXTENSIONS = {
  'image/jpeg': '.jpg',
  'image/pjpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif'
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../public/uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${PHOTO_EXTENSIONS[file.mimetype]}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (!PHOTO_EXTENSIONS[file.mimetype]) {
      return cb(Object.assign(new Error('Use a JPG, PNG, WebP or GIF image.'), { status: 400 }));
    }
    cb(null, true);
  },
});

// UPLOAD PROFILE PHOTO
function uploadPhoto(req, res) {
  if (!req.file) {
    return res.status(400).json({ error: 'Please select a photo.' });
  }

  res.status(201).json({
    message: 'Photo uploaded successfully.',
    imageUrl: `/uploads/${req.file.filename}`,
  });
}

module.exports = { receivePhoto: upload.single('photo'), uploadPhoto };
