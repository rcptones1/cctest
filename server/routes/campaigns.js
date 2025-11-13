const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getAllCampaigns,
  getCampaign,
  createCampaign,
  updateCampaign,
  deleteCampaign,
  addRecipients,
  sendCampaign,
  getCampaignStats
} = require('../controllers/campaignController');
const { authMiddleware } = require('../middleware/auth');

router.get('/', authMiddleware, getAllCampaigns);
router.get('/:id', authMiddleware, getCampaign);
router.get('/:id/stats', authMiddleware, getCampaignStats);

router.post(
  '/',
  authMiddleware,
  [
    body('name').notEmpty().trim(),
    body('subject').notEmpty().trim(),
    body('htmlContent').notEmpty()
  ],
  createCampaign
);

router.put('/:id', authMiddleware, updateCampaign);
router.delete('/:id', authMiddleware, deleteCampaign);

router.post('/:id/recipients', authMiddleware, addRecipients);
router.post('/:id/send', authMiddleware, sendCampaign);

module.exports = router;
