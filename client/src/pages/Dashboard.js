import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './Dashboard.css';

function Dashboard() {
  const [stats, setStats] = useState({
    contacts: 0,
    campaigns: 0,
    templates: 0,
    reports: 0
  });
  const [recentCampaigns, setRecentCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [contactsRes, campaignsRes, templatesRes, reportsRes] = await Promise.all([
        axios.get('/api/contacts'),
        axios.get('/api/campaigns?limit=5'),
        axios.get('/api/templates'),
        axios.get('/api/reports')
      ]);

      setStats({
        contacts: contactsRes.data.total || contactsRes.data.contacts?.length || 0,
        campaigns: campaignsRes.data.total || campaignsRes.data.campaigns?.length || 0,
        templates: templatesRes.data.length || 0,
        reports: reportsRes.data.length || 0
      });

      setRecentCampaigns(campaignsRes.data.campaigns || []);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const chartData = [
    { name: 'Contacts', count: stats.contacts },
    { name: 'Campaigns', count: stats.campaigns },
    { name: 'Templates', count: stats.templates },
    { name: 'Reports', count: stats.reports }
  ];

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Contacts</h3>
          <p className="stat-number">{stats.contacts}</p>
          <Link to="/contacts">View all</Link>
        </div>

        <div className="stat-card">
          <h3>Campaigns</h3>
          <p className="stat-number">{stats.campaigns}</p>
          <Link to="/campaigns">View all</Link>
        </div>

        <div className="stat-card">
          <h3>Email Templates</h3>
          <p className="stat-number">{stats.templates}</p>
          <Link to="/templates">View all</Link>
        </div>

        <div className="stat-card">
          <h3>Reports</h3>
          <p className="stat-number">{stats.reports}</p>
          <Link to="/reports">View all</Link>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <h2>Overview</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#007bff" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2>Recent Campaigns</h2>
          {recentCampaigns.length === 0 ? (
            <p>No campaigns yet. <Link to="/campaigns/new">Create your first campaign</Link></p>
          ) : (
            <div className="recent-campaigns">
              {recentCampaigns.map(campaign => (
                <div key={campaign.id} className="campaign-item">
                  <div>
                    <strong>{campaign.name}</strong>
                    <span className={`status-badge status-${campaign.status}`}>
                      {campaign.status}
                    </span>
                  </div>
                  <div className="campaign-stats">
                    <span>Recipients: {campaign.totalRecipients}</span>
                    {campaign.status === 'sent' && (
                      <>
                        <span>Opens: {campaign.openCount}</span>
                        <span>Clicks: {campaign.clickCount}</span>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="action-buttons">
          <Link to="/campaigns/new" className="btn btn-primary">
            Create Campaign
          </Link>
          <Link to="/templates/new" className="btn btn-primary">
            New Template
          </Link>
          <Link to="/reports/new" className="btn btn-primary">
            Generate Report
          </Link>
          <Link to="/contacts" className="btn btn-secondary">
            Manage Contacts
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
