const express = require('express');
const {
  createNote,
  getProjectNotes,
  updateNote,
  deleteNote,
} = require('../controllers/noteController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', authMiddleware, createNote);
router.get('/project/:projectId', authMiddleware, getProjectNotes);
router.put('/:id', authMiddleware, updateNote);
router.delete('/:id', authMiddleware, deleteNote);

module.exports = router;
