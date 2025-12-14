import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchReports, updateReportStatus } from '../store/slices/reportsSlice';
import './ServiceDeskDashboard.css';

const ServiceDeskDashboard = () => {
  const dispatch = useDispatch();
  const { reports, loading } = useSelector((state) => state.reports);
  const { user } = useSelector((state) => state.auth);

  const [filter, setFilter] = useState('all'); // all, unassigned, assigned, my-assigned

  useEffect(() => {
    loadReports();
  }, [filter]);

  const loadReports = () => {
    const filters = {};
    if (filter === 'unassigned') {
      filters.assigned = 'false';
    } else if (filter === 'assigned') {
      filters.assigned = 'true';
    } else if (filter === 'my-assigned') {
      filters.assigned = 'true';
    }
    dispatch(fetchReports(filters));
  };

  const handleStatusChange = async (reportId, newStatus) => {
    try {
      await dispatch(updateReportStatus({ id: reportId, status: newStatus })).unwrap();
      loadReports();
    } catch (error) {
      alert('Error updating status: ' + error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open':
        return 'status-open';
      case 'assigned':
        return 'status-assigned';
      case 'in-progress':
        return 'status-in-progress';
      case 'closed':
        return 'status-closed';
      default:
        return '';
    }
  };

  const displayReports = filter === 'my-assigned'
    ? reports.filter(r => r.assignedTo?._id === user?.id)
    : reports;

  return (
    <div className="service-desk-container">
      <h1>Service Desk Dashboard</h1>

      <div className="filters">
        <button
          className={`filter-button ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All Reports
        </button>
        <button
          className={`filter-button ${filter === 'unassigned' ? 'active' : ''}`}
          onClick={() => setFilter('unassigned')}
        >
          Unassigned
        </button>
        <button
          className={`filter-button ${filter === 'assigned' ? 'active' : ''}`}
          onClick={() => setFilter('assigned')}
        >
          Assigned
        </button>
        <button
          className={`filter-button ${filter === 'my-assigned' ? 'active' : ''}`}
          onClick={() => setFilter('my-assigned')}
        >
          My Assigned
        </button>
      </div>

      {loading ? (
        <div className="loading">Loading reports...</div>
      ) : displayReports.length === 0 ? (
        <div className="no-reports">No reports found.</div>
      ) : (
        <div className="reports-list">
          {displayReports.map((report) => (
            <div key={report._id} className="report-item">
              <div className="report-item-header">
                <h3>{report.title}</h3>
                <span className={`status-badge ${getStatusColor(report.status)}`}>
                  {report.status}
                </span>
              </div>

              <p className="report-item-description">{report.description}</p>

              <div className="report-item-details">
                <div>
                  <strong>Created by:</strong>{' '}
                  {report.userId?.personalData?.firstName || report.userId?.email}
                </div>
                <div>
                  <strong>Created:</strong>{' '}
                  {new Date(report.createdAt).toLocaleString()}
                </div>
                {report.assignedTo && (
                  <div>
                    <strong>Assigned to:</strong>{' '}
                    {report.assignedTo.personalData?.firstName || report.assignedTo.email}
                  </div>
                )}
                {report.workstation && (
                  <div>
                    <strong>Workstation:</strong> {report.workstation}
                  </div>
                )}
              </div>

              {report.media && report.media.length > 0 && (
                <div className="report-item-media">
                  <strong>Media:</strong> {report.media.length} file(s)
                </div>
              )}

              <div className="report-item-actions">
                <div className="status-actions">
                  <label htmlFor={`status-${report._id}`}>Change Status:</label>
                  <select
                    id={`status-${report._id}`}
                    value={report.status}
                    onChange={(e) => handleStatusChange(report._id, e.target.value)}
                    className="status-select"
                  >
                    <option value="open">Open</option>
                    <option value="assigned">Assigned</option>
                    <option value="in-progress">In Progress</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>

              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default ServiceDeskDashboard;

