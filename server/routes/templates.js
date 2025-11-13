const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getAllTemplates,
  getTemplate,
  createTemplate,
  updateTemplate,
  deleteTemplate
} = require('../controllers/templateController');
const { authMiddleware } = require('../middleware/auth');

router.get('/', authMiddleware, getAllTemplates);
router.get('/:id', authMiddleware, getTemplate);

router.post(
  '/',
  authMiddleware,
  [
    body('name').notEmpty().trim(),
    body('subject').notEmpty().trim(),
    body('htmlContent').notEmpty()
  ],
  createTemplate
);

router.put('/:id', authMiddleware, updateTemplate);
router.delete('/:id', authMiddleware, deleteTemplate);

module.exports = router;
