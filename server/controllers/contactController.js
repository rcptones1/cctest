const { Contact } = require('../models');
const { Op } = require('sequelize');
const { validationResult } = require('express-validator');
const csv = require('csv-parser');
const { createObjectCsvWriter } = require('csv-writer');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const getAllContacts = async (req, res) => {
  try {
    const { page = 1, limit = 50, search = '', status = '' } = req.query;
    const offset = (page - 1) * limit;

    const where = { userId: req.user.id };

    if (search) {
      where[Op.or] = [
        { email: { [Op.iLike]: `%${search}%` } },
        { firstName: { [Op.iLike]: `%${search}%` } },
        { lastName: { [Op.iLike]: `%${search}%` } },
        { company: { [Op.iLike]: `%${search}%` } }
      ];
    }

    if (status) {
      where.subscriptionStatus = status;
    }

    const { count, rows } = await Contact.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    res.json({
      contacts: rows,
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / limit)
    });
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({ error: 'Failed to fetch contacts' });
  }
};

const getContact = async (req, res) => {
  try {
    const contact = await Contact.findOne({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    res.json(contact);
  } catch (error) {
    console.error('Get contact error:', error);
    res.status(500).json({ error: 'Failed to fetch contact' });
  }
};

const createContact = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, firstName, lastName, company, phone, tags, customFields } = req.body;

    const existingContact = await Contact.findOne({
      where: { email, userId: req.user.id }
    });

    if (existingContact) {
      return res.status(400).json({ error: 'Contact with this email already exists' });
    }

    const unsubscribeToken = crypto.randomBytes(32).toString('hex');

    const contact = await Contact.create({
      email,
      firstName,
      lastName,
      company,
      phone,
      tags: tags || [],
      customFields: customFields || {},
      unsubscribeToken,
      userId: req.user.id
    });

    res.status(201).json(contact);
  } catch (error) {
    console.error('Create contact error:', error);
    res.status(500).json({ error: 'Failed to create contact' });
  }
};

const updateContact = async (req, res) => {
  try {
    const contact = await Contact.findOne({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    const { email, firstName, lastName, company, phone, tags, customFields, subscriptionStatus } = req.body;

    await contact.update({
      email: email || contact.email,
      firstName: firstName !== undefined ? firstName : contact.firstName,
      lastName: lastName !== undefined ? lastName : contact.lastName,
      company: company !== undefined ? company : contact.company,
      phone: phone !== undefined ? phone : contact.phone,
      tags: tags || contact.tags,
      customFields: customFields || contact.customFields,
      subscriptionStatus: subscriptionStatus || contact.subscriptionStatus
    });

    res.json(contact);
  } catch (error) {
    console.error('Update contact error:', error);
    res.status(500).json({ error: 'Failed to update contact' });
  }
};

const deleteContact = async (req, res) => {
  try {
    const contact = await Contact.findOne({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    await contact.destroy();
    res.json({ message: 'Contact deleted successfully' });
  } catch (error) {
    console.error('Delete contact error:', error);
    res.status(500).json({ error: 'Failed to delete contact' });
  }
};

const importContacts = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const contacts = [];
    const errors = [];

    fs.createReadStream(req.file.path)
      .pipe(csv())
      .on('data', (row) => {
        if (!row.email) {
          errors.push({ row, reason: 'Missing email' });
          return;
        }
        contacts.push({
          email: row.email,
          firstName: row.firstName || row.first_name || '',
          lastName: row.lastName || row.last_name || '',
          company: row.company || '',
          phone: row.phone || '',
          tags: row.tags ? row.tags.split(',').map(t => t.trim()) : [],
          customFields: {},
          unsubscribeToken: crypto.randomBytes(32).toString('hex'),
          userId: req.user.id
        });
      })
      .on('end', async () => {
        try {
          const imported = [];
          const skipped = [];

          for (const contact of contacts) {
            const existing = await Contact.findOne({
              where: { email: contact.email, userId: req.user.id }
            });

            if (existing) {
              skipped.push(contact.email);
            } else {
              const created = await Contact.create(contact);
              imported.push(created);
            }
          }

          // Clean up uploaded file
          fs.unlinkSync(req.file.path);

          res.json({
            message: 'Import completed',
            imported: imported.length,
            skipped: skipped.length,
            errors: errors.length,
            contacts: imported
          });
        } catch (error) {
          console.error('Import processing error:', error);
          res.status(500).json({ error: 'Failed to import contacts' });
        }
      })
      .on('error', (error) => {
        console.error('CSV parsing error:', error);
        res.status(500).json({ error: 'Failed to parse CSV file' });
      });
  } catch (error) {
    console.error('Import contacts error:', error);
    res.status(500).json({ error: 'Failed to import contacts' });
  }
};

const exportContacts = async (req, res) => {
  try {
    const contacts = await Contact.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']]
    });

    const exportPath = path.join(__dirname, '../../uploads', `contacts-${Date.now()}.csv`);

    const csvWriter = createObjectCsvWriter({
      path: exportPath,
      header: [
        { id: 'email', title: 'Email' },
        { id: 'firstName', title: 'First Name' },
        { id: 'lastName', title: 'Last Name' },
        { id: 'company', title: 'Company' },
        { id: 'phone', title: 'Phone' },
        { id: 'tags', title: 'Tags' },
        { id: 'subscriptionStatus', title: 'Status' },
        { id: 'createdAt', title: 'Created At' }
      ]
    });

    const records = contacts.map(contact => ({
      email: contact.email,
      firstName: contact.firstName || '',
      lastName: contact.lastName || '',
      company: contact.company || '',
      phone: contact.phone || '',
      tags: contact.tags.join(', '),
      subscriptionStatus: contact.subscriptionStatus,
      createdAt: contact.createdAt.toISOString()
    }));

    await csvWriter.writeRecords(records);

    res.download(exportPath, 'contacts.csv', (err) => {
      if (err) {
        console.error('Download error:', err);
      }
      // Clean up file after download
      fs.unlinkSync(exportPath);
    });
  } catch (error) {
    console.error('Export contacts error:', error);
    res.status(500).json({ error: 'Failed to export contacts' });
  }
};

const unsubscribe = async (req, res) => {
  try {
    const { token } = req.params;

    const contact = await Contact.findOne({
      where: { unsubscribeToken: token }
    });

    if (!contact) {
      return res.status(404).json({ error: 'Invalid unsubscribe link' });
    }

    await contact.update({ subscriptionStatus: 'unsubscribed' });

    res.json({ message: 'Successfully unsubscribed' });
  } catch (error) {
    console.error('Unsubscribe error:', error);
    res.status(500).json({ error: 'Failed to unsubscribe' });
  }
};

module.exports = {
  getAllContacts,
  getContact,
  createContact,
  updateContact,
  deleteContact,
  importContacts,
  exportContacts,
  unsubscribe
};
