/**
 * Multer file upload middleware
 * Handles doctor photos, user photos, and gallery images
 */
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directories exist
const uploadsDir = path.join(__dirname, '../../uploads');
const doctorPhotosDir = path.join(uploadsDir, 'doctors');
const userPhotosDir = path.join(uploadsDir, 'users');
const galleryDir = path.join(uploadsDir, 'gallery');

[uploadsDir, doctorPhotosDir, userPhotosDir, galleryDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// File filter — images only
const imageFilter = (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    const extOk = allowed.test(path.extname(file.originalname).toLowerCase());
    const mimeOk = allowed.test(file.mimetype);
    if (extOk && mimeOk) {
        cb(null, true);
    } else {
        cb(new Error('Only image files (jpg, png, gif, webp) are allowed'), false);
    }
};

// Storage config for doctor photos
const doctorStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, doctorPhotosDir),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, `doctor-${req.params.id || 'new'}-${Date.now()}${ext}`);
    }
});

// Storage config for user photos
const userStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, userPhotosDir),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        // Using req.user.id requires authMiddleware to run before this
        cb(null, `user-${req.user ? req.user.id : 'temp'}-${Date.now()}${ext}`);
    }
});

// Storage config for gallery images
const galleryStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, galleryDir),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, `gallery-${Date.now()}${ext}`);
    }
});

const uploadDoctorPhoto = multer({
    storage: doctorStorage,
    fileFilter: imageFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB
}).single('photo');

const uploadUserPhoto = multer({
    storage: userStorage,
    fileFilter: imageFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB
}).single('photo');

const uploadGalleryImage = multer({
    storage: galleryStorage,
    fileFilter: imageFilter,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB
}).single('image');

module.exports = { uploadDoctorPhoto, uploadGalleryImage, uploadUserPhoto };
