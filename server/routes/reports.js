const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getAllReports,
  getReport,
  createReport,
  updateReport,
  deleteReport,
  generateReport,
  downloadReport
} = require('../controllers/reportController');
const { authMiddleware } = require('../middleware/auth');

router.get('/', authMiddleware, getAllReports);
router.get('/:id', authMiddleware, getReport);
router.get('/:id/download', authMiddleware, downloadReport);

router.post(
  '/',
  authMiddleware,
  [
    body('title').notEmpty().trim(),
    body('propertyType').isIn(['commercial', 'industrial', 'residential']),
    body('reportType').isIn(['market_analysis', 'property_listing', 'comparative_analysis', 'weekly_market']),
    body('data').isObject()
  ],
  createReport
);

router.put('/:id', authMiddleware, updateReport);
router.delete('/:id', authMiddleware, deleteReport);

router.post('/:id/generate', authMiddleware, generateReport);

module.exports = router;
