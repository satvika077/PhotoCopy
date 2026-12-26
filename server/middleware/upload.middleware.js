const multer = require('multer');
const path = require('path');

const ALLOWED_MIME_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20 MB

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new multer.MulterError('LIMIT_UNEXPECTED_FILE', `Only PDF, JPG, and PNG files are allowed. Got: ${file.mimetype}`),
      false
    );
  }
};

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter,
});

/**
 * Single file upload handler — field name: "document"
 */
const uploadSingle = upload.single('document');

/**
 * Wraps multer in a promise for clean async/await usage.
 */
function handleUpload(req, res) {
  return new Promise((resolve, reject) => {
    uploadSingle(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return reject({ status: 400, message: 'File too large. Maximum size is 20MB.' });
        }
        return reject({ status: 400, message: err.message });
      }
      if (err) return reject({ status: 400, message: err.message });
      resolve();
    });
  });
}

module.exports = { handleUpload };
