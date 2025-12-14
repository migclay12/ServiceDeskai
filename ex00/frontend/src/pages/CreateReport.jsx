import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { createReport } from '../store/slices/reportsSlice';
import api from '../services/api';
import './CreateReport.css';

const CreateReport = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((state) => state.reports);
  const { user } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    workstation: '',
    office: '',
    tags: [],
    media: [],
  });

  const [offices, setOffices] = useState([]);
  const [loadingOffices, setLoadingOffices] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [error, setError] = useState('');

  // Load offices (42 campuses)
  useEffect(() => {
    const loadOffices = async () => {
      try {
        setLoadingOffices(true);
        const response = await api.get('/offices');
        setOffices(response.data.offices);
      } catch (error) {
        console.error('Error loading offices:', error);
      } finally {
        setLoadingOffices(false);
      }
    };
    loadOffices();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setFormData({
      ...formData,
      media: [...formData.media, ...files],
    });
  };

  const removeFile = (index) => {
    setFormData({
      ...formData,
      media: formData.media.filter((_, i) => i !== index),
    });
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, tagInput.trim()],
      });
      setTagInput('');
    }
  };

  const removeTag = (tag) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter((t) => t !== tag),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.office) {
      setError('Please select a campus');
      return;
    }

    if (!formData.title || !formData.description) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      await dispatch(createReport({
        ...formData,
      })).unwrap();
      // Navigate to reports page
      navigate('/reports');
    } catch (error) {
      console.error('Error creating report:', error);
      setError(error || 'Failed to create report. Please try again.');
    }
  };

  return (
    <div className="create-report-container">
      <h1>Create New Report</h1>

      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="create-report-form">
        <div className="form-group">
          <label htmlFor="title">Title *</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            aria-required="true"
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description *</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
            rows="5"
            aria-required="true"
          />
        </div>

        <div className="form-group">
          <label htmlFor="workstation">Workstation</label>
          <input
            type="text"
            id="workstation"
            name="workstation"
            value={formData.workstation}
            onChange={handleChange}
            placeholder="e.g., Desk A-12"
          />
        </div>

        <div className="form-group">
          <label htmlFor="office">42 Campus *</label>
          {loadingOffices ? (
            <p>Loading campuses...</p>
          ) : (
            <select
              id="office"
              name="office"
              value={formData.office}
              onChange={handleChange}
              required
              className="campus-select"
            >
              <option value="">Select a campus</option>
              {offices.map((office) => (
                <option key={office._id} value={office._id}>
                  {office.name}
                </option>
              ))}
            </select>
          )}
          {offices.length === 0 && !loadingOffices && (
            <p className="error-text">
              No campuses available. Please contact an administrator.
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="media">Upload Images/Videos</label>
          <input
            type="file"
            id="media"
            name="media"
            accept="image/*,video/*"
            multiple
            onChange={handleFileChange}
          />
          {formData.media.length > 0 && (
            <div className="media-preview">
              {formData.media.map((file, index) => (
                <div key={index} className="media-item">
                  <span>{file.name}</span>
                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    className="remove-file-button"
                    aria-label={`Remove ${file.name}`}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="tags">Tags</label>
          <div className="tags-input">
            <input
              type="text"
              id="tags"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddTag();
                }
              }}
              placeholder="Type a tag and press Enter"
            />
            <button
              type="button"
              onClick={handleAddTag}
              className="add-tag-button"
            >
              Add Tag
            </button>
          </div>
          {formData.tags.length > 0 && (
            <div className="tags-list">
              {formData.tags.map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="remove-tag-button"
                    aria-label={`Remove tag ${tag}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <button
          type="submit"
          className="submit-button"
          disabled={loading || !formData.office}
          aria-label="Submit report"
        >
          {loading ? 'Creating...' : 'Create Report'}
        </button>
      </form>
    </div>
  );
};

export default CreateReport;

