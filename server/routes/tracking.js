const express = require('express');
const router = express.Router();
const { CampaignRecipient, Campaign } = require('../models');

// Track email opens
router.get('/open/:token', async (req, res) => {
  try {
    const { token } = req.params;

    const recipient = await CampaignRecipient.findOne({
      where: { trackingToken: token }
    });

    if (recipient) {
      const isFirstOpen = !recipient.openedAt;

      await recipient.update({
        openedAt: recipient.openedAt || new Date(),
        openCount: recipient.openCount + 1
      });

      // Update campaign stats
      if (isFirstOpen) {
        const campaign = await Campaign.findByPk(recipient.campaignId);
        await campaign.update({
          openCount: campaign.openCount + 1
        });
      }
    }

    // Return 1x1 transparent pixel
    const pixel = Buffer.from(
      'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
      'base64'
    );

    res.writeHead(200, {
      'Content-Type': 'image/gif',
      'Content-Length': pixel.length,
      'Cache-Control': 'no-cache, no-store, must-revalidate'
    });
    res.end(pixel);
  } catch (error) {
    console.error('Track open error:', error);
    res.status(500).end();
  }
});

// Track link clicks
router.get('/click/:token', async (req, res) => {
  try {
    const { token } = req.params;
    const { url } = req.query;

    const recipient = await CampaignRecipient.findOne({
      where: { trackingToken: token }
    });

    if (recipient) {
      const isFirstClick = !recipient.clickedAt;

      await recipient.update({
        clickedAt: recipient.clickedAt || new Date(),
        clickCount: recipient.clickCount + 1
      });

      // Update campaign stats
      if (isFirstClick) {
        const campaign = await Campaign.findByPk(recipient.campaignId);
        await campaign.update({
          clickCount: campaign.clickCount + 1
        });
      }
    }

    // Redirect to original URL
    res.redirect(url || '/');
  } catch (error) {
    console.error('Track click error:', error);
    res.redirect('/');
  }
});

module.exports = router;
