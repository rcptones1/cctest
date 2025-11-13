import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import EmailEditor from '../components/EmailEditor';
import './CampaignEditor.css';

function CampaignEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    htmlContent: '',
    scheduledAt: null
  });
  const [showPreview, setShowPreview] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  useEffect(() => {
    fetchTemplates();
    fetchContacts();
    if (id) {
      fetchCampaign();
    }
  }, [id]);

  const fetchTemplates = async () => {
    try {
      const response = await axios.get('/api/templates');
      setTemplates(response.data);
    } catch (error) {
      console.error('Failed to fetch templates');
    }
  };

  const fetchContacts = async () => {
    try {
      const response = await axios.get('/api/contacts?status=subscribed');
      setContacts(response.data.contacts || response.data);
    } catch (error) {
      console.error('Failed to fetch contacts');
    }
  };

  const fetchCampaign = async () => {
    try {
      const response = await axios.get(`/api/campaigns/${id}`);
      const campaign = response.data;
      setFormData({
        name: campaign.name,
        subject: campaign.subject,
        htmlContent: campaign.htmlContent,
        scheduledAt: campaign.scheduledAt ? new Date(campaign.scheduledAt) : null
      });
      setSelectedContacts(campaign.CampaignRecipients?.map(r => r.contactId) || []);
    } catch (error) {
      toast.error('Failed to fetch campaign');
      navigate('/campaigns');
    }
  };

  const handleTemplateSelect = (templateId) => {
    const template = templates.find(t => t.id === templateId);
    if (template) {
      setFormData({
        ...formData,
        subject: template.subject,
        htmlContent: template.htmlContent
      });
    }
  };

  const handleContactToggle = (contactId) => {
    setSelectedContacts(prev =>
      prev.includes(contactId)
        ? prev.filter(id => id !== contactId)
        : [...prev, contactId]
    );
  };

  const handleSelectAll = () => {
    if (selectedContacts.length === contacts.length) {
      setSelectedContacts([]);
    } else {
      setSelectedContacts(contacts.map(c => c.id));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let campaignId = id;

      if (id) {
        await axios.put(`/api/campaigns/${id}`, formData);
        toast.success('Campaign updated successfully');
      } else {
        const response = await axios.post('/api/campaigns', formData);
        campaignId = response.data.id;
        toast.success('Campaign created successfully');
      }

      // Add recipients
      if (selectedContacts.length > 0) {
        await axios.post(`/api/campaigns/${campaignId}/recipients`, {
          contactIds: selectedContacts
        });
      }

      navigate('/campaigns');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="campaign-editor-page">
      <div className="page-header">
        <h1>{id ? 'Edit Campaign' : 'Create Campaign'}</h1>
        <button onClick={() => navigate('/campaigns')} className="btn btn-secondary">
          Cancel
        </button>
      </div>

      <div className="campaign-steps">
        <div className={`step ${currentStep >= 1 ? 'active' : ''}`}>
          <span>1</span> Campaign Details
        </div>
        <div className={`step ${currentStep >= 2 ? 'active' : ''}`}>
          <span>2</span> Select Recipients
        </div>
        <div className={`step ${currentStep >= 3 ? 'active' : ''}`}>
          <span>3</span> Review & Send
        </div>
      </div>

      <form onSubmit={handleSave}>
        {currentStep === 1 && (
          <div className="card">
            <h2>Campaign Details</h2>

            <div className="form-group">
              <label>Campaign Name *</label>
              <input
                type="text"
                className="form-control"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Use Template (Optional)</label>
              <select
                className="form-control"
                onChange={(e) => handleTemplateSelect(e.target.value)}
              >
                <option value="">Start from scratch</option>
                {templates.map(template => (
                  <option key={template.id} value={template.id}>
                    {template.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Subject Line *</label>
              <input
                type="text"
                className="form-control"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Email Content *</label>
              <EmailEditor
                content={formData.htmlContent}
                onChange={(html) => setFormData({ ...formData, htmlContent: html })}
              />
            </div>

            <div className="form-group">
              <label>Schedule Send (Optional)</label>
              <DatePicker
                selected={formData.scheduledAt}
                onChange={(date) => setFormData({ ...formData, scheduledAt: date })}
                showTimeSelect
                dateFormat="MMMM d, yyyy h:mm aa"
                minDate={new Date()}
                className="form-control"
                placeholderText="Send immediately"
              />
            </div>

            <button type="button" onClick={() => setCurrentStep(2)} className="btn btn-primary">
              Next: Select Recipients
            </button>
          </div>
        )}

        {currentStep === 2 && (
          <div className="card">
            <h2>Select Recipients</h2>

            <div className="recipients-header">
              <button type="button" onClick={handleSelectAll} className="btn btn-secondary">
                {selectedContacts.length === contacts.length ? 'Deselect All' : 'Select All'}
              </button>
              <span>Selected: {selectedContacts.length} / {contacts.length}</span>
            </div>

            <div className="recipients-list">
              {contacts.map(contact => (
                <div key={contact.id} className="recipient-item">
                  <label>
                    <input
                      type="checkbox"
                      checked={selectedContacts.includes(contact.id)}
                      onChange={() => handleContactToggle(contact.id)}
                    />
                    <div className="recipient-info">
                      <strong>{contact.email}</strong>
                      <span>{contact.firstName} {contact.lastName}</span>
                      {contact.company && <span>{contact.company}</span>}
                    </div>
                  </label>
                </div>
              ))}
            </div>

            <div className="step-actions">
              <button type="button" onClick={() => setCurrentStep(1)} className="btn btn-secondary">
                Back
              </button>
              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className="btn btn-primary"
                disabled={selectedContacts.length === 0}
              >
                Next: Review
              </button>
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className="card">
            <h2>Review & Send</h2>

            <div className="review-section">
              <h3>Campaign Details</h3>
              <div className="review-item">
                <strong>Name:</strong> {formData.name}
              </div>
              <div className="review-item">
                <strong>Subject:</strong> {formData.subject}
              </div>
              <div className="review-item">
                <strong>Recipients:</strong> {selectedContacts.length} contacts
              </div>
              <div className="review-item">
                <strong>Schedule:</strong> {formData.scheduledAt
                  ? new Date(formData.scheduledAt).toLocaleString()
                  : 'Send immediately'}
              </div>
            </div>

            <div className="review-section">
              <h3>Email Preview</h3>
              <div className="preview-box">
                <div className="preview-subject">{formData.subject}</div>
                <div
                  className="preview-content"
                  dangerouslySetInnerHTML={{ __html: formData.htmlContent }}
                />
              </div>
            </div>

            <div className="step-actions">
              <button type="button" onClick={() => setCurrentStep(2)} className="btn btn-secondary">
                Back
              </button>
              <button type="submit" className="btn btn-success" disabled={loading}>
                {loading ? 'Saving...' : id ? 'Update Campaign' : 'Create Campaign'}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}

export default CampaignEditor;
