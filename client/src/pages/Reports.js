import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import './Reports.css';

function Reports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await axios.get('/api/reports');
      setReports(response.data);
    } catch (error) {
      toast.error('Failed to fetch reports');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this report?')) return;

    try {
      await axios.delete(`/api/reports/${id}`);
      toast.success('Report deleted successfully');
      fetchReports();
    } catch (error) {
      toast.error('Failed to delete report');
    }
  };

  const handleGenerate = async (id) => {
    try {
      toast.info('Generating report...');
      await axios.post(`/api/reports/${id}/generate`);
      toast.success('Report generated successfully');
      fetchReports();
    } catch (error) {
      toast.error('Failed to generate report');
    }
  };

  const handleDownload = async (id) => {
    try {
      window.open(`/api/reports/${id}/download`, '_blank');
    } catch (error) {
      toast.error('Failed to download report');
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="reports-page">
      <div className="page-header">
        <h1>Real Estate Reports</h1>
        <Link to="/reports/new" className="btn btn-primary">
          Create Report
        </Link>
      </div>

      {reports.length === 0 ? (
        <div className="card">
          <p>No reports yet. <Link to="/reports/new">Create your first report</Link></p>
        </div>
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Type</th>
                <th>Property Type</th>
                <th>Status</th>
                <th>Scheduled</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.map(report => (
                <tr key={report.id}>
                  <td><strong>{report.title}</strong></td>
                  <td>
                    <span className="badge">
                      {report.reportType.replace('_', ' ')}
                    </span>
                  </td>
                  <td>
                    <span className={`property-type ${report.propertyType}`}>
                      {report.propertyType}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge status-${report.status}`}>
                      {report.status}
                    </span>
                  </td>
                  <td>
                    {report.isScheduled ? (
                      <div>
                        <span className="scheduled-badge">Yes</span>
                        <small>{report.scheduleFrequency}</small>
                      </div>
                    ) : (
                      'No'
                    )}
                  </td>
                  <td>{format(new Date(report.createdAt), 'MMM d, yyyy')}</td>
                  <td>
                    <div className="action-buttons">
                      <Link to={`/reports/${report.id}`} className="btn-icon">
                        Edit
                      </Link>
                      {report.status === 'draft' && (
                        <button onClick={() => handleGenerate(report.id)} className="btn-icon">
                          Generate
                        </button>
                      )}
                      {report.status === 'completed' && report.pdfUrl && (
                        <button onClick={() => handleDownload(report.id)} className="btn-icon">
                          Download
                        </button>
                      )}
                      <button onClick={() => handleDelete(report.id)} className="btn-icon danger">
                        Delete
                      </button>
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

export default Reports;
