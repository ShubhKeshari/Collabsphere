const express = require('express');
const multer = require('multer');
const {
  uploadFile,
  getProjectFiles,
  deleteFile,
  togglePin,
} = require('../controllers/fileController');
const authMiddleware = require('../middleware/authMiddleware');

// Multer configuration for file uploads
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
});

const router = express.Router();

router.post('/', authMiddleware, upload.single('file'), uploadFile);
router.get('/project/:projectId', authMiddleware, getProjectFiles);
router.delete('/:id', authMiddleware, deleteFile);
router.put('/:id/pin', authMiddleware, togglePin);

module.exports = router;
