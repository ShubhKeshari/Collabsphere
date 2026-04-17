const express = require('express');
const {
  createProject,
  getProjects,
  getProject,
  addMember,
  makeProjectPublic,
  getPublicProject,
} = require('../controllers/projectController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', authMiddleware, createProject);
router.get('/', authMiddleware, getProjects);
router.get('/:id', authMiddleware, getProject);
router.put('/:id/members', authMiddleware, addMember);
router.put('/:id/public', authMiddleware, makeProjectPublic);
router.get('/public/:publicUrl', getPublicProject);

module.exports = router;
