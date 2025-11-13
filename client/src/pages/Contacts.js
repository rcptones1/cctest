import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { CSVLink } from 'react-csv';
import './Contacts.css';

function Contacts() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const [importFile, setImportFile] = useState(null);
  const [formData, setFormData] = useState({
    email: '',
    firstName: '',
    lastName: '',
    company: '',
    phone: '',
    tags: ''
  });

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      const response = await axios.get('/api/contacts');
      setContacts(response.data.contacts || response.data);
    } catch (error) {
      toast.error('Failed to fetch contacts');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = {
      ...formData,
      tags: formData.tags.split(',').map(t => t.trim()).filter(t => t)
    };

    try {
      if (editingContact) {
        await axios.put(`/api/contacts/${editingContact.id}`, data);
        toast.success('Contact updated successfully');
      } else {
        await axios.post('/api/contacts', data);
        toast.success('Contact created successfully');
      }

      setShowModal(false);
      resetForm();
      fetchContacts();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Operation failed');
    }
  };

  const handleEdit = (contact) => {
    setEditingContact(contact);
    setFormData({
      email: contact.email,
      firstName: contact.firstName || '',
      lastName: contact.lastName || '',
      company: contact.company || '',
      phone: contact.phone || '',
      tags: contact.tags.join(', ')
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this contact?')) return;

    try {
      await axios.delete(`/api/contacts/${id}`);
      toast.success('Contact deleted successfully');
      fetchContacts();
    } catch (error) {
      toast.error('Failed to delete contact');
    }
  };

  const handleImport = async (e) => {
    e.preventDefault();

    if (!importFile) {
      toast.error('Please select a file');
      return;
    }

    const formData = new FormData();
    formData.append('file', importFile);

    try {
      const response = await axios.post('/api/contacts/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success(`Imported ${response.data.imported} contacts`);
      setShowImportModal(false);
      setImportFile(null);
      fetchContacts();
    } catch (error) {
      toast.error('Failed to import contacts');
    }
  };

  const resetForm = () => {
    setFormData({
      email: '',
      firstName: '',
      lastName: '',
      company: '',
      phone: '',
      tags: ''
    });
    setEditingContact(null);
  };

  const exportHeaders = [
    { label: 'Email', key: 'email' },
    { label: 'First Name', key: 'firstName' },
    { label: 'Last Name', key: 'lastName' },
    { label: 'Company', key: 'company' },
    { label: 'Phone', key: 'phone' },
    { label: 'Tags', key: 'tagsString' },
    { label: 'Status', key: 'subscriptionStatus' }
  ];

  const exportData = contacts.map(contact => ({
    ...contact,
    tagsString: contact.tags.join(', ')
  }));

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="contacts-page">
      <div className="page-header">
        <h1>Contacts</h1>
        <div className="header-actions">
          <CSVLink data={exportData} headers={exportHeaders} filename="contacts.csv" className="btn btn-secondary">
            Export CSV
          </CSVLink>
          <button onClick={() => setShowImportModal(true)} className="btn btn-secondary">
            Import CSV
          </button>
          <button onClick={() => { resetForm(); setShowModal(true); }} className="btn btn-primary">
            Add Contact
          </button>
        </div>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Email</th>
              <th>Name</th>
              <th>Company</th>
              <th>Phone</th>
              <th>Tags</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {contacts.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center' }}>
                  No contacts yet. Add your first contact to get started.
                </td>
              </tr>
            ) : (
              contacts.map(contact => (
                <tr key={contact.id}>
                  <td>{contact.email}</td>
                  <td>{contact.firstName} {contact.lastName}</td>
                  <td>{contact.company || '-'}</td>
                  <td>{contact.phone || '-'}</td>
                  <td>
                    {contact.tags.map(tag => (
                      <span key={tag} className="tag">{tag}</span>
                    ))}
                  </td>
                  <td>
                    <span className={`status-badge status-${contact.subscriptionStatus}`}>
                      {contact.subscriptionStatus}
                    </span>
                  </td>
                  <td>
                    <button onClick={() => handleEdit(contact)} className="btn-icon">Edit</button>
                    <button onClick={() => handleDelete(contact.id)} className="btn-icon danger">Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{editingContact ? 'Edit Contact' : 'Add Contact'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  className="form-control"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>First Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Last Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Company</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Phone</label>
                <input
                  type="tel"
                  className="form-control"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Tags (comma-separated)</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="buyer, investor, commercial"
                />
              </div>

              <div className="modal-actions">
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingContact ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showImportModal && (
        <div className="modal-overlay" onClick={() => setShowImportModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Import Contacts</h2>
            <form onSubmit={handleImport}>
              <div className="form-group">
                <label>CSV File</label>
                <input
                  type="file"
                  accept=".csv"
                  onChange={(e) => setImportFile(e.target.files[0])}
                  required
                />
                <small>CSV should include columns: email, firstName, lastName, company, phone, tags</small>
              </div>

              <div className="modal-actions">
                <button type="button" onClick={() => setShowImportModal(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Import
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Contacts;
