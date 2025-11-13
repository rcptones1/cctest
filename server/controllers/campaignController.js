const { Campaign, CampaignRecipient, Contact } = require('../models');
const { validationResult } = require('express-validator');
const crypto = require('crypto');

const getAllCampaigns = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const where = { userId: req.user.id };
    if (status) {
      where.status = status;
    }

    const { count, rows } = await Campaign.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    res.json({
      campaigns: rows,
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / limit)
    });
  } catch (error) {
    console.error('Get campaigns error:', error);
    res.status(500).json({ error: 'Failed to fetch campaigns' });
  }
};

const getCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findOne({
      where: { id: req.params.id, userId: req.user.id },
      include: [
        {
          model: CampaignRecipient,
          include: [Contact]
        }
      ]
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    res.json(campaign);
  } catch (error) {
    console.error('Get campaign error:', error);
    res.status(500).json({ error: 'Failed to fetch campaign' });
  }
};

const createCampaign = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, subject, htmlContent, textContent, templateId, scheduledAt } = req.body;

    const campaign = await Campaign.create({
      name,
      subject,
      htmlContent,
      textContent,
      templateId,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
      status: scheduledAt ? 'scheduled' : 'draft',
      userId: req.user.id
    });

    res.status(201).json(campaign);
  } catch (error) {
    console.error('Create campaign error:', error);
    res.status(500).json({ error: 'Failed to create campaign' });
  }
};

const updateCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findOne({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    if (campaign.status === 'sent') {
      return res.status(400).json({ error: 'Cannot update a sent campaign' });
    }

    const { name, subject, htmlContent, textContent, scheduledAt } = req.body;

    await campaign.update({
      name: name || campaign.name,
      subject: subject || campaign.subject,
      htmlContent: htmlContent || campaign.htmlContent,
      textContent: textContent !== undefined ? textContent : campaign.textContent,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : campaign.scheduledAt
    });

    res.json(campaign);
  } catch (error) {
    console.error('Update campaign error:', error);
    res.status(500).json({ error: 'Failed to update campaign' });
  }
};

const deleteCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findOne({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    if (campaign.status === 'sending') {
      return res.status(400).json({ error: 'Cannot delete a campaign that is currently sending' });
    }

    await campaign.destroy();
    res.json({ message: 'Campaign deleted successfully' });
  } catch (error) {
    console.error('Delete campaign error:', error);
    res.status(500).json({ error: 'Failed to delete campaign' });
  }
};

const addRecipients = async (req, res) => {
  try {
    const { contactIds } = req.body;

    const campaign = await Campaign.findOne({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    if (campaign.status !== 'draft' && campaign.status !== 'scheduled') {
      return res.status(400).json({ error: 'Cannot add recipients to this campaign' });
    }

    // Verify all contacts belong to user
    const contacts = await Contact.findAll({
      where: {
        id: contactIds,
        userId: req.user.id,
        subscriptionStatus: 'subscribed'
      }
    });

    if (contacts.length !== contactIds.length) {
      return res.status(400).json({ error: 'Some contacts not found or unsubscribed' });
    }

    // Create campaign recipients
    const recipients = [];
    for (const contact of contacts) {
      const trackingToken = crypto.randomBytes(32).toString('hex');
      recipients.push({
        campaignId: campaign.id,
        contactId: contact.id,
        trackingToken
      });
    }

    await CampaignRecipient.bulkCreate(recipients, { ignoreDuplicates: true });

    // Update total recipients count
    const totalRecipients = await CampaignRecipient.count({
      where: { campaignId: campaign.id }
    });
    await campaign.update({ totalRecipients });

    res.json({ message: 'Recipients added successfully', count: recipients.length });
  } catch (error) {
    console.error('Add recipients error:', error);
    res.status(500).json({ error: 'Failed to add recipients' });
  }
};

const sendCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findOne({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    if (campaign.status !== 'draft' && campaign.status !== 'scheduled') {
      return res.status(400).json({ error: 'Campaign cannot be sent' });
    }

    const recipientCount = await CampaignRecipient.count({
      where: { campaignId: campaign.id }
    });

    if (recipientCount === 0) {
      return res.status(400).json({ error: 'Campaign has no recipients' });
    }

    // Update campaign status
    await campaign.update({
      status: 'sending',
      sentAt: new Date()
    });

    // The actual sending will be handled by the email service
    // This is just marking it as ready to send
    res.json({ message: 'Campaign queued for sending', campaign });
  } catch (error) {
    console.error('Send campaign error:', error);
    res.status(500).json({ error: 'Failed to send campaign' });
  }
};

const getCampaignStats = async (req, res) => {
  try {
    const campaign = await Campaign.findOne({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    const recipients = await CampaignRecipient.findAll({
      where: { campaignId: campaign.id }
    });

    const stats = {
      totalRecipients: campaign.totalRecipients,
      sent: campaign.sentCount,
      opens: campaign.openCount,
      clicks: campaign.clickCount,
      bounces: campaign.bounceCount,
      unsubscribes: campaign.unsubscribeCount,
      openRate: campaign.sentCount > 0 ? (campaign.openCount / campaign.sentCount * 100).toFixed(2) : 0,
      clickRate: campaign.sentCount > 0 ? (campaign.clickCount / campaign.sentCount * 100).toFixed(2) : 0,
      status: campaign.status,
      sentAt: campaign.sentAt,
      recipients: recipients
    };

    res.json(stats);
  } catch (error) {
    console.error('Get campaign stats error:', error);
    res.status(500).json({ error: 'Failed to fetch campaign stats' });
  }
};

module.exports = {
  getAllCampaigns,
  getCampaign,
  createCampaign,
  updateCampaign,
  deleteCampaign,
  addRecipients,
  sendCampaign,
  getCampaignStats
};
