const express = require('express');
const router = express.Router();
const cloudinary = require('../middleware/upload');
const upload = require('../middleware/upload');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, upload.single('image'), async (req, res, next) => {
    try {
        if (!req.file) return res.status(400).json({
            success: false,
            message: 'No file uploaded'
        });

        const streamUpload = (req) => {
            return new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream((err, res) => {
                    if (res) resolve(res);
                    else reject(err);
                });
                stream.end(req.file.buffer);
            });
        };

        const result = await streamUpload(req);
        res.json({
            success: true,
            url: result.secure_url,
            publicId: result.public_id
        });
    } catch (error) {
        next(error);
    }
});

router.use((err, req, res, next) => {
    res.status(400).json({
        success: false,
        message: err.message
    });
});

module.exports = router;