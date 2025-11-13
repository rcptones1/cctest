import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import './Campaigns.css';

function Campaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    try {
      const response = await axios.get('/api/campaigns');
      setCampaigns(response.data.campaigns || response.data);
    } catch (error) {
      toast.error('Failed to fetch campaigns');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this campaign?')) return;

    try {
      await axios.delete(`/api/campaigns/${id}`);
      toast.success('Campaign deleted successfully');
      fetchCampaigns();
    } catch (error) {
      toast.error('Failed to delete campaign');
    }
  };

  const handleSend = async (id) => {
    if (!window.confirm('Are you sure you want to send this campaign?')) return;

    try {
      await axios.post(`/api/campaigns/${id}/send`);
      toast.success('Campaign queued for sending');
      fetchCampaigns();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to send campaign');
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="campaigns-page">
      <div className="page-header">
        <h1>Campaigns</h1>
        <Link to="/campaigns/new" className="btn btn-primary">
          Create Campaign
        </Link>
      </div>

      {campaigns.length === 0 ? (
        <div className="card">
          <p>No campaigns yet. <Link to="/campaigns/new">Create your first campaign</Link></p>
        </div>
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Subject</th>
                <th>Status</th>
                <th>Recipients</th>
                <th>Sent</th>
                <th>Opens</th>
                <th>Clicks</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map(campaign => (
                <tr key={campaign.id}>
                  <td><strong>{campaign.name}</strong></td>
                  <td>{campaign.subject}</td>
                  <td>
                    <span className={`status-badge status-${campaign.status}`}>
                      {campaign.status}
                    </span>
                  </td>
                  <td>{campaign.totalRecipients}</td>
                  <td>{campaign.sentCount}</td>
                  <td>
                    {campaign.openCount}
                    {campaign.sentCount > 0 && (
                      <span className="rate">
                        ({((campaign.openCount / campaign.sentCount) * 100).toFixed(1)}%)
                      </span>
                    )}
                  </td>
                  <td>
                    {campaign.clickCount}
                    {campaign.sentCount > 0 && (
                      <span className="rate">
                        ({((campaign.clickCount / campaign.sentCount) * 100).toFixed(1)}%)
                      </span>
                    )}
                  </td>
                  <td>{format(new Date(campaign.createdAt), 'MMM d, yyyy')}</td>
                  <td>
                    <div className="action-buttons">
                      <Link to={`/campaigns/${campaign.id}`} className="btn-icon">
                        View
                      </Link>
                      {(campaign.status === 'draft' || campaign.status === 'scheduled') && (
                        <>
                          <button onClick={() => handleSend(campaign.id)} className="btn-icon">
                            Send
                          </button>
                          <button onClick={() => handleDelete(campaign.id)} className="btn-icon danger">
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Campaigns;
