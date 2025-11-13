const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getAllContacts,
  getContact,
  createContact,
  updateContact,
  deleteContact,
  importContacts,
  exportContacts,
  unsubscribe
} = require('../controllers/contactController');
const { authMiddleware } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', authMiddleware, getAllContacts);
router.get('/export', authMiddleware, exportContacts);
router.get('/:id', authMiddleware, getContact);

router.post(
  '/',
  authMiddleware,
  [body('email').isEmail().normalizeEmail()],
  createContact
);

router.post('/import', authMiddleware, upload.single('file'), importContacts);

router.put('/:id', authMiddleware, updateContact);
router.delete('/:id', authMiddleware, deleteContact);

// Public unsubscribe endpoint
router.post('/unsubscribe/:token', unsubscribe);

module.exports = router;
