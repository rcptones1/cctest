import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import './Templates.css';

function Templates() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const response = await axios.get('/api/templates');
      setTemplates(response.data);
    } catch (error) {
      toast.error('Failed to fetch templates');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this template?')) return;

    try {
      await axios.delete(`/api/templates/${id}`);
      toast.success('Template deleted successfully');
      fetchTemplates();
    } catch (error) {
      toast.error('Failed to delete template');
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="templates-page">
      <div className="page-header">
        <h1>Email Templates</h1>
        <Link to="/templates/new" className="btn btn-primary">
          Create Template
        </Link>
      </div>

      {templates.length === 0 ? (
        <div className="card">
          <p>No templates yet. <Link to="/templates/new">Create your first template</Link></p>
        </div>
      ) : (
        <div className="templates-grid">
          {templates.map(template => (
            <div key={template.id} className="template-card">
              <div className="template-preview">
                {template.thumbnailUrl ? (
                  <img src={template.thumbnailUrl} alt={template.name} />
                ) : (
                  <div className="template-placeholder">
                    <span>Email Template</span>
                  </div>
                )}
              </div>
              <div className="template-info">
                <h3>{template.name}</h3>
                <p>{template.subject}</p>
                {template.category && (
                  <span className="template-category">{template.category}</span>
                )}
              </div>
              <div className="template-actions">
                <Link to={`/templates/${template.id}`} className="btn btn-secondary btn-sm">
                  Edit
                </Link>
                <button onClick={() => handleDelete(template.id)} className="btn btn-danger btn-sm">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Templates;
