import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import EmailEditor from '../components/EmailEditor';
import './TemplateEditor.css';

function TemplateEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    htmlContent: '',
    category: ''
  });
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (id) {
      fetchTemplate();
    }
  }, [id]);

  const fetchTemplate = async () => {
    try {
      const response = await axios.get(`/api/templates/${id}`);
      setFormData({
        name: response.data.name,
        subject: response.data.subject,
        htmlContent: response.data.htmlContent,
        category: response.data.category || ''
      });
    } catch (error) {
      toast.error('Failed to fetch template');
      navigate('/templates');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (id) {
        await axios.put(`/api/templates/${id}`, formData);
        toast.success('Template updated successfully');
      } else {
        await axios.post('/api/templates', formData);
        toast.success('Template created successfully');
      }
      navigate('/templates');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="template-editor-page">
      <div className="page-header">
        <h1>{id ? 'Edit Template' : 'Create Template'}</h1>
        <div className="header-actions">
          <button onClick={() => setShowPreview(!showPreview)} className="btn btn-secondary">
            {showPreview ? 'Hide' : 'Show'} Preview
          </button>
          <button onClick={() => navigate('/templates')} className="btn btn-secondary">
            Cancel
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="editor-layout">
          <div className="editor-main">
            <div className="card">
              <div className="form-group">
                <label>Template Name *</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Subject Line *</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  required
                  placeholder="e.g., Weekly Market Update for {{firstName}}"
                />
              </div>

              <div className="form-group">
                <label>Category</label>
                <select
                  className="form-control"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                  <option value="">Select Category</option>
                  <option value="newsletter">Newsletter</option>
                  <option value="announcement">Announcement</option>
                  <option value="promotional">Promotional</option>
                  <option value="transactional">Transactional</option>
                </select>
              </div>

              <div className="form-group">
                <label>Email Content *</label>
                <EmailEditor
                  content={formData.htmlContent}
                  onChange={(html) => setFormData({ ...formData, htmlContent: html })}
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Saving...' : 'Save Template'}
              </button>
            </div>
          </div>

          {showPreview && (
            <div className="editor-sidebar">
              <div className="card">
                <h3>Preview</h3>
                <div className="preview-container">
                  <div className="preview-subject">
                    <strong>Subject:</strong> {formData.subject || 'No subject'}
                  </div>
                  <div
                    className="preview-content"
                    dangerouslySetInnerHTML={{ __html: formData.htmlContent || '<p>No content yet</p>' }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}

export default TemplateEditor;
