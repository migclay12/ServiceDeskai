import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import api from '../services/api';
import { checkAuth } from '../store/slices/authSlice';
import './Profile.css';

const Profile = () => {
  const { user: authUser } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [offices, setOffices] = useState([]);
  const [formData, setFormData] = useState({
    personalData: {
      firstName: '',
      lastName: '',
    },
    preferredOffice: '',
  });

  useEffect(() => {
    loadProfile();
    loadOffices();
  }, []);

  const loadOffices = async () => {
    try {
      const response = await api.get('/offices');
      setOffices(response.data.offices);
    } catch (error) {
      console.error('Error loading offices:', error);
    }
  };

  const loadProfile = async () => {
    try {
      setLoading(true);
      const response = await api.get('/profile');
      const { user } = response.data;
      
      setFormData({
        personalData: {
          firstName: user.personalData?.firstName || '',
          lastName: user.personalData?.lastName || '',
        },
        preferredOffice: user.preferredOffice?._id || '',
      });
    } catch (error) {
      setMessage('Error loading profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('personalData.')) {
      const field = name.split('.')[1];
      setFormData({
        ...formData,
        personalData: {
          ...formData.personalData,
          [field]: value,
        },
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setMessage('');
      
      await api.put('/profile', formData);
      await dispatch(checkAuth());
      
      setMessage('Profile updated successfully!');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Error updating profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="profile-container">Loading...</div>;
  }

  return (
    <div className="profile-container">
      <h1>Profile Settings</h1>
      
      {message && (
        <div className={`message ${message.includes('Error') ? 'error' : 'success'}`} role="alert">
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="profile-form">
        <section className="form-section">
          <h2>Personal Information</h2>
          
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              value={authUser?.email || ''}
              disabled
              className="disabled-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="firstName">First Name</label>
            <input
              type="text"
              id="firstName"
              name="personalData.firstName"
              value={formData.personalData.firstName}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="lastName">Last Name</label>
            <input
              type="text"
              id="lastName"
              name="personalData.lastName"
              value={formData.personalData.lastName}
              onChange={handleChange}
            />
          </div>
        </section>

        <section className="form-section">
          <h2>Preferences</h2>
          
          <div className="form-group">
            <label htmlFor="preferredOffice">Preferred Office</label>
            <select
              id="preferredOffice"
              name="preferredOffice"
              value={formData.preferredOffice}
              onChange={handleChange}
            >
              <option value="">Select an office</option>
              {offices.map((office) => (
                <option key={office._id} value={office._id}>
                  {office.name}
                </option>
              ))}
            </select>
          </div>
        </section>

        <button
          type="submit"
          className="submit-button"
          disabled={saving}
          aria-label="Save profile"
        >
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
};

export default Profile;

