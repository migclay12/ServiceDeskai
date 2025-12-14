import { useState, useEffect } from 'react';
import api from '../services/api';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('reports'); // reports, users, offices
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [offices, setOffices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showUserForm, setShowUserForm] = useState(false);
  const [showOfficeForm, setShowOfficeForm] = useState(false);
  const [userForm, setUserForm] = useState({
    email: '',
    password: '',
    role: 'standard',
    firstName: '',
    lastName: '',
  });
  const [officeForm, setOfficeForm] = useState({
    name: '',
    address: '',
    latitude: '',
    longitude: '',
  });

  useEffect(() => {
    if (activeTab === 'reports') {
      loadReports();
    } else if (activeTab === 'users') {
      loadUsers();
    } else if (activeTab === 'offices') {
      loadOffices();
    }
  }, [activeTab]);

  const loadReports = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/reports');
      setReports(response.data.reports);
      setStats(response.data.stats);
    } catch (error) {
      console.error('Error loading reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/users');
      setUsers(response.data.users);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadOffices = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/offices');
      setOffices(response.data.offices);
    } catch (error) {
      console.error('Error loading offices:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/users', {
        email: userForm.email,
        password: userForm.password,
        role: userForm.role,
        personalData: {
          firstName: userForm.firstName,
          lastName: userForm.lastName,
        },
      });
      setShowUserForm(false);
      setUserForm({ email: '', password: '', role: 'standard', firstName: '', lastName: '' });
      loadUsers();
    } catch (error) {
      alert('Error creating user: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleCreateOffice = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/offices', {
        name: officeForm.name,
        address: officeForm.address,
        geolocation: {
          latitude: parseFloat(officeForm.latitude),
          longitude: parseFloat(officeForm.longitude),
        },
      });
      setShowOfficeForm(false);
      setOfficeForm({ name: '', address: '', latitude: '', longitude: '' });
      loadOffices();
    } catch (error) {
      alert('Error creating office: ' + (error.response?.data?.message || error.message));
    }
  };

  return (
    <div className="admin-dashboard">
      <h1>Admin Dashboard</h1>

      <div className="admin-tabs">
        <button
          className={`admin-tab ${activeTab === 'reports' ? 'active' : ''}`}
          onClick={() => setActiveTab('reports')}
        >
          Reports & Statistics
        </button>
        <button
          className={`admin-tab ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          Users
        </button>
        <button
          className={`admin-tab ${activeTab === 'offices' ? 'active' : ''}`}
          onClick={() => setActiveTab('offices')}
        >
          Offices
        </button>
      </div>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <>
          {activeTab === 'reports' && (
            <div className="reports-section">
              {stats && (
                <div className="stats-grid">
                  <div className="stat-card">
                    <h3>Total Reports</h3>
                    <p className="stat-number">{stats.total}</p>
                  </div>
                  <div className="stat-card">
                    <h3>Open</h3>
                    <p className="stat-number">{stats.open}</p>
                  </div>
                  <div className="stat-card">
                    <h3>Assigned</h3>
                    <p className="stat-number">{stats.assigned}</p>
                  </div>
                  <div className="stat-card">
                    <h3>In Progress</h3>
                    <p className="stat-number">{stats.inProgress}</p>
                  </div>
                  <div className="stat-card">
                    <h3>Closed</h3>
                    <p className="stat-number">{stats.closed}</p>
                  </div>
                </div>
              )}

              <h2>All Reports</h2>
              <div className="reports-list">
                {reports.length === 0 ? (
                  <p>No reports found.</p>
                ) : (
                  reports.map((report) => (
                    <div key={report._id} className="report-card">
                      <div className="report-header">
                        <h3>{report.title}</h3>
                        <span className={`status-badge status-${report.status}`}>
                          {report.status}
                        </span>
                      </div>
                      <p>{report.description}</p>
                      <div className="report-details">
                        <p><strong>Created by:</strong> {report.userId?.email}</p>
                        <p><strong>Office:</strong> {report.office?.name}</p>
                        <p><strong>Created:</strong> {new Date(report.createdAt).toLocaleString()}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="users-section">
              <div className="section-header">
                <h2>Users</h2>
                <button
                  onClick={() => setShowUserForm(!showUserForm)}
                  className="create-button"
                >
                  {showUserForm ? 'Cancel' : 'Create User'}
                </button>
              </div>

              {showUserForm && (
                <form onSubmit={handleCreateUser} className="user-form">
                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      value={userForm.email}
                      onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Password</label>
                    <input
                      type="password"
                      value={userForm.password}
                      onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Role</label>
                    <select
                      value={userForm.role}
                      onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                    >
                      <option value="standard">Standard</option>
                      <option value="serviceDesk">Service Desk</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>First Name</label>
                    <input
                      type="text"
                      value={userForm.firstName}
                      onChange={(e) => setUserForm({ ...userForm, firstName: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Last Name</label>
                    <input
                      type="text"
                      value={userForm.lastName}
                      onChange={(e) => setUserForm({ ...userForm, lastName: e.target.value })}
                    />
                  </div>
                  <button type="submit" className="submit-button">
                    Create User
                  </button>
                </form>
              )}

              <div className="users-list">
                {users.map((user) => (
                  <div key={user._id} className="user-card">
                    <h3>{user.email}</h3>
                    <p>Role: {user.role}</p>
                    {user.personalData?.firstName && (
                      <p>
                        {user.personalData.firstName} {user.personalData.lastName}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'offices' && (
            <div className="offices-section">
              <div className="section-header">
                <h2>Offices</h2>
                <button
                  onClick={() => setShowOfficeForm(!showOfficeForm)}
                  className="create-button"
                >
                  {showOfficeForm ? 'Cancel' : 'Create Office'}
                </button>
              </div>

              {showOfficeForm && (
                <form onSubmit={handleCreateOffice} className="office-form">
                  <div className="form-group">
                    <label>Name</label>
                    <input
                      type="text"
                      value={officeForm.name}
                      onChange={(e) => setOfficeForm({ ...officeForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Address</label>
                    <input
                      type="text"
                      value={officeForm.address}
                      onChange={(e) => setOfficeForm({ ...officeForm, address: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Latitude</label>
                    <input
                      type="number"
                      step="any"
                      value={officeForm.latitude}
                      onChange={(e) => setOfficeForm({ ...officeForm, latitude: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Longitude</label>
                    <input
                      type="number"
                      step="any"
                      value={officeForm.longitude}
                      onChange={(e) => setOfficeForm({ ...officeForm, longitude: e.target.value })}
                      required
                    />
                  </div>
                  <button type="submit" className="submit-button">
                    Create Office
                  </button>
                </form>
              )}

              <div className="offices-list">
                {offices.map((office) => (
                  <div key={office._id} className="office-card">
                    <h3>{office.name}</h3>
                    <p>{office.address}</p>
                    <p>
                      Location: {office.geolocation.latitude}, {office.geolocation.longitude}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminDashboard;

