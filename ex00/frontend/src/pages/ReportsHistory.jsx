import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchReports, shareReport, setFilters } from '../store/slices/reportsSlice';
import './ReportsHistory.css';

const ReportsHistory = () => {
  const dispatch = useDispatch();
  const { reports, loading, filters } = useSelector((state) => state.reports);
  const { user } = useSelector((state) => state.auth);

  const [shareEmail, setShareEmail] = useState('');
  const [shareReportId, setShareReportId] = useState(null);
  const [activeTab, setActiveTab] = useState('all'); // all, open, closed

  useEffect(() => {
    loadReports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.status, filters.assigned, activeTab]);

  const loadReports = () => {
    const reportFilters = { ...filters };
    if (activeTab === 'open') {
      reportFilters.status = 'open';
    } else if (activeTab === 'closed') {
      reportFilters.status = 'closed';
    } else {
      reportFilters.status = '';
    }
    console.log('[ReportsHistory] Loading reports with filters:', reportFilters);
    dispatch(fetchReports(reportFilters));
  };

  const handleStatusFilter = (status) => {
    dispatch(setFilters({ status }));
    loadReports();
  };

  const handleShare = async (reportId) => {
    if (!shareEmail) {
      alert('Please enter an email address');
      return;
    }

    try {
      await dispatch(shareReport({ id: reportId, email: shareEmail })).unwrap();
      alert('Report shared successfully!');
      setShareEmail('');
      setShareReportId(null);
    } catch (error) {
      alert('Error sharing report: ' + error);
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

  const openReports = reports.filter(r => r.status !== 'closed');
  const closedReports = reports.filter(r => r.status === 'closed');

  const displayReports = activeTab === 'open' ? openReports : activeTab === 'closed' ? closedReports : reports;

  return (
    <div className="reports-history-container">
      <div className="reports-header">
        <h1>My Reports</h1>
        <Link to="/create-report" className="create-button">
          Create New Report
        </Link>
      </div>

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
          aria-label="Show all reports"
        >
          All ({reports.length})
        </button>
        <button
          className={`tab ${activeTab === 'open' ? 'active' : ''}`}
          onClick={() => setActiveTab('open')}
          aria-label="Show open reports"
        >
          Open ({openReports.length})
        </button>
        <button
          className={`tab ${activeTab === 'closed' ? 'active' : ''}`}
          onClick={() => setActiveTab('closed')}
          aria-label="Show closed reports"
        >
          Closed ({closedReports.length})
        </button>
      </div>

      {loading ? (
        <div className="loading">Loading reports...</div>
      ) : displayReports.length === 0 ? (
        <div className="no-reports">
          <p>No reports found.</p>
          <Link to="/create-report" className="create-button">
            Create Your First Report
          </Link>
        </div>
      ) : (
        <div className="reports-grid">
          {displayReports.map((report) => (
            <div key={report._id} className="report-card">
              <div className="report-header">
                <h3>{report.title}</h3>
                <span className={`status-badge ${getStatusColor(report.status)}`}>
                  {report.status}
                </span>
              </div>

              <p className="report-description">{report.description}</p>

              <div className="report-details">
                <div className="detail-item">
                  <strong>Created:</strong>{' '}
                  {new Date(report.createdAt).toLocaleDateString()}
                </div>
                {report.workstation && (
                  <div className="detail-item">
                    <strong>Workstation:</strong> {report.workstation}
                  </div>
                )}
                {report.assignedTo && (
                  <div className="detail-item">
                    <strong>Assigned to:</strong>{' '}
                    {report.assignedTo.personalData?.firstName || report.assignedTo.email}
                  </div>
                )}
              </div>

              {report.tags && report.tags.length > 0 && (
                <div className="report-tags">
                  {report.tags.map((tag) => (
                    <span key={tag} className="tag">
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {report.media && report.media.length > 0 && (
                <div className="report-media">
                  <strong>Media:</strong> {report.media.length} file(s)
                </div>
              )}

              <div className="report-actions">
                {shareReportId === report._id ? (
                  <div className="share-form">
                    <input
                      type="email"
                      placeholder="Enter email"
                      value={shareEmail}
                      onChange={(e) => setShareEmail(e.target.value)}
                      className="share-input"
                    />
                    <button
                      onClick={() => handleShare(report._id)}
                      className="share-submit-button"
                    >
                      Send
                    </button>
                    <button
                      onClick={() => {
                        setShareReportId(null);
                        setShareEmail('');
                      }}
                      className="cancel-button"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setShareReportId(report._id)}
                    className="share-button"
                  >
                    Share
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ReportsHistory;

