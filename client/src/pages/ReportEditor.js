import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import './ReportEditor.css';

function ReportEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    propertyType: 'residential',
    reportType: 'market_analysis',
    data: {
      propertyAddress: '',
      city: '',
      state: '',
      zipCode: '',
      price: '',
      squareFeet: '',
      bedrooms: '',
      bathrooms: '',
      yearBuilt: '',
      description: '',
      marketTrends: '',
      comparables: '',
      recommendations: ''
    },
    isScheduled: false,
    scheduleFrequency: 'weekly',
    brandingSettings: {
      companyName: '',
      logo: '',
      primaryColor: '#007bff'
    }
  });

  useEffect(() => {
    if (id) {
      fetchReport();
    }
  }, [id]);

  const fetchReport = async () => {
    try {
      const response = await axios.get(`/api/reports/${id}`);
      setFormData(response.data);
    } catch (error) {
      toast.error('Failed to fetch report');
      navigate('/reports');
    }
  };

  const handleDataChange = (field, value) => {
    setFormData({
      ...formData,
      data: {
        ...formData.data,
        [field]: value
      }
    });
  };

  const handleBrandingChange = (field, value) => {
    setFormData({
      ...formData,
      brandingSettings: {
        ...formData.brandingSettings,
        [field]: value
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (id) {
        await axios.put(`/api/reports/${id}`, formData);
        toast.success('Report updated successfully');
      } else {
        await axios.post('/api/reports', formData);
        toast.success('Report created successfully');
      }
      navigate('/reports');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    if (!id) {
      toast.error('Please save the report first');
      return;
    }

    try {
      toast.info('Generating report...');
      await axios.post(`/api/reports/${id}/generate`);
      toast.success('Report generated successfully');
      fetchReport();
    } catch (error) {
      toast.error('Failed to generate report');
    }
  };

  return (
    <div className="report-editor-page">
      <div className="page-header">
        <h1>{id ? 'Edit Report' : 'Create Report'}</h1>
        <div className="header-actions">
          {id && (
            <button onClick={handleGenerate} className="btn btn-success">
              Generate PDF
            </button>
          )}
          <button onClick={() => navigate('/reports')} className="btn btn-secondary">
            Cancel
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="card">
          <h2>Report Configuration</h2>

          <div className="form-group">
            <label>Report Title *</label>
            <input
              type="text"
              className="form-control"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Property Type *</label>
              <select
                className="form-control"
                value={formData.propertyType}
                onChange={(e) => setFormData({ ...formData, propertyType: e.target.value })}
                required
              >
                <option value="residential">Residential</option>
                <option value="commercial">Commercial</option>
                <option value="industrial">Industrial</option>
              </select>
            </div>

            <div className="form-group">
              <label>Report Type *</label>
              <select
                className="form-control"
                value={formData.reportType}
                onChange={(e) => setFormData({ ...formData, reportType: e.target.value })}
                required
              >
                <option value="market_analysis">Market Analysis</option>
                <option value="property_listing">Property Listing</option>
                <option value="comparative_analysis">Comparative Analysis</option>
                <option value="weekly_market">Weekly Market Report</option>
              </select>
            </div>
          </div>
        </div>

        <div className="card">
          <h2>Property Information</h2>

          <div className="form-group">
            <label>Property Address</label>
            <input
              type="text"
              className="form-control"
              value={formData.data.propertyAddress}
              onChange={(e) => handleDataChange('propertyAddress', e.target.value)}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>City</label>
              <input
                type="text"
                className="form-control"
                value={formData.data.city}
                onChange={(e) => handleDataChange('city', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>State</label>
              <input
                type="text"
                className="form-control"
                value={formData.data.state}
                onChange={(e) => handleDataChange('state', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>ZIP Code</label>
              <input
                type="text"
                className="form-control"
                value={formData.data.zipCode}
                onChange={(e) => handleDataChange('zipCode', e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Price</label>
              <input
                type="text"
                className="form-control"
                value={formData.data.price}
                onChange={(e) => handleDataChange('price', e.target.value)}
                placeholder="$500,000"
              />
            </div>

            <div className="form-group">
              <label>Square Feet</label>
              <input
                type="text"
                className="form-control"
                value={formData.data.squareFeet}
                onChange={(e) => handleDataChange('squareFeet', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Year Built</label>
              <input
                type="text"
                className="form-control"
                value={formData.data.yearBuilt}
                onChange={(e) => handleDataChange('yearBuilt', e.target.value)}
              />
            </div>
          </div>

          {formData.propertyType === 'residential' && (
            <div className="form-row">
              <div className="form-group">
                <label>Bedrooms</label>
                <input
                  type="number"
                  className="form-control"
                  value={formData.data.bedrooms}
                  onChange={(e) => handleDataChange('bedrooms', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Bathrooms</label>
                <input
                  type="number"
                  className="form-control"
                  value={formData.data.bathrooms}
                  onChange={(e) => handleDataChange('bathrooms', e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label>Description</label>
            <textarea
              className="form-control"
              rows="4"
              value={formData.data.description}
              onChange={(e) => handleDataChange('description', e.target.value)}
              placeholder="Detailed property description..."
            />
          </div>

          <div className="form-group">
            <label>Market Trends</label>
            <textarea
              className="form-control"
              rows="4"
              value={formData.data.marketTrends}
              onChange={(e) => handleDataChange('marketTrends', e.target.value)}
              placeholder="Current market trends and analysis..."
            />
          </div>

          <div className="form-group">
            <label>Comparable Properties</label>
            <textarea
              className="form-control"
              rows="4"
              value={formData.data.comparables}
              onChange={(e) => handleDataChange('comparables', e.target.value)}
              placeholder="Similar properties in the area..."
            />
          </div>

          <div className="form-group">
            <label>Recommendations</label>
            <textarea
              className="form-control"
              rows="4"
              value={formData.data.recommendations}
              onChange={(e) => handleDataChange('recommendations', e.target.value)}
              placeholder="Professional recommendations..."
            />
          </div>
        </div>

        <div className="card">
          <h2>Branding</h2>

          <div className="form-group">
            <label>Company Name</label>
            <input
              type="text"
              className="form-control"
              value={formData.brandingSettings.companyName}
              onChange={(e) => handleBrandingChange('companyName', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Logo URL</label>
            <input
              type="text"
              className="form-control"
              value={formData.brandingSettings.logo}
              onChange={(e) => handleBrandingChange('logo', e.target.value)}
              placeholder="https://example.com/logo.png"
            />
          </div>

          <div className="form-group">
            <label>Primary Color</label>
            <input
              type="color"
              className="form-control"
              value={formData.brandingSettings.primaryColor}
              onChange={(e) => handleBrandingChange('primaryColor', e.target.value)}
            />
          </div>
        </div>

        <div className="card">
          <h2>Scheduling</h2>

          <div className="form-group">
            <label>
              <input
                type="checkbox"
                checked={formData.isScheduled}
                onChange={(e) => setFormData({ ...formData, isScheduled: e.target.checked })}
              />
              <span style={{ marginLeft: '10px' }}>Enable Automatic Generation</span>
            </label>
          </div>

          {formData.isScheduled && (
            <div className="form-group">
              <label>Frequency</label>
              <select
                className="form-control"
                value={formData.scheduleFrequency}
                onChange={(e) => setFormData({ ...formData, scheduleFrequency: e.target.value })}
              >
                <option value="weekly">Weekly</option>
                <option value="biweekly">Bi-weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
          )}
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Saving...' : id ? 'Update Report' : 'Create Report'}
        </button>
      </form>
    </div>
  );
}

export default ReportEditor;
