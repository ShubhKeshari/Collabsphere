const express = require('express');
const {
  explainContent,
  generateDocs,
  generateReadme,
} = require('../controllers/geminiController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/explain', authMiddleware, explainContent);
router.post('/docs', authMiddleware, generateDocs);
router.post('/readme', authMiddleware, generateReadme);

module.exports = router;
