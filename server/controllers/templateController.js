const { EmailTemplate } = require('../models');
const { validationResult } = require('express-validator');

const getAllTemplates = async (req, res) => {
  try {
    const { category } = req.query;
    const where = { userId: req.user.id };

    if (category) {
      where.category = category;
    }

    const templates = await EmailTemplate.findAll({
      where,
      order: [['createdAt', 'DESC']]
    });

    res.json(templates);
  } catch (error) {
    console.error('Get templates error:', error);
    res.status(500).json({ error: 'Failed to fetch templates' });
  }
};

const getTemplate = async (req, res) => {
  try {
    const template = await EmailTemplate.findOne({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    res.json(template);
  } catch (error) {
    console.error('Get template error:', error);
    res.status(500).json({ error: 'Failed to fetch template' });
  }
};

const createTemplate = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, subject, htmlContent, textContent, category, thumbnailUrl } = req.body;

    const template = await EmailTemplate.create({
      name,
      subject,
      htmlContent,
      textContent,
      category,
      thumbnailUrl,
      userId: req.user.id
    });

    res.status(201).json(template);
  } catch (error) {
    console.error('Create template error:', error);
    res.status(500).json({ error: 'Failed to create template' });
  }
};

const updateTemplate = async (req, res) => {
  try {
    const template = await EmailTemplate.findOne({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    const { name, subject, htmlContent, textContent, category, thumbnailUrl } = req.body;

    await template.update({
      name: name || template.name,
      subject: subject || template.subject,
      htmlContent: htmlContent || template.htmlContent,
      textContent: textContent !== undefined ? textContent : template.textContent,
      category: category !== undefined ? category : template.category,
      thumbnailUrl: thumbnailUrl !== undefined ? thumbnailUrl : template.thumbnailUrl
    });

    res.json(template);
  } catch (error) {
    console.error('Update template error:', error);
    res.status(500).json({ error: 'Failed to update template' });
  }
};

const deleteTemplate = async (req, res) => {
  try {
    const template = await EmailTemplate.findOne({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    await template.destroy();
    res.json({ message: 'Template deleted successfully' });
  } catch (error) {
    console.error('Delete template error:', error);
    res.status(500).json({ error: 'Failed to delete template' });
  }
};

module.exports = {
  getAllTemplates,
  getTemplate,
  createTemplate,
  updateTemplate,
  deleteTemplate
};
