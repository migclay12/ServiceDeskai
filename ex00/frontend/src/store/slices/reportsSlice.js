import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

const initialState = {
  reports: [],
  currentReport: null,
  loading: false,
  error: null,
  filters: {
    status: '',
    assigned: '',
  },
};

// Async thunks
export const fetchReports = createAsyncThunk(
  'reports/fetchReports',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.assigned !== undefined && filters.assigned !== '') params.append('assigned', filters.assigned);

      const url = params.toString() ? `/reports?${params.toString()}` : '/reports';
      console.log('[fetchReports] Fetching from:', url);
      const response = await api.get(url);
      console.log('[fetchReports] Received', response.data.reports?.length || 0, 'reports');
      return response.data.reports;
    } catch (error) {
      console.error('Error fetching reports:', error);
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch reports');
    }
  }
);

export const fetchReport = createAsyncThunk(
  'reports/fetchReport',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/reports/${id}`);
      return response.data.report;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch report');
    }
  }
);

export const createReport = createAsyncThunk(
  'reports/createReport',
  async (reportData, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append('title', reportData.title);
      formData.append('description', reportData.description);
      
      if (reportData.office) formData.append('office', reportData.office);
      if (reportData.workstation) formData.append('workstation', reportData.workstation);
      if (reportData.tags && reportData.tags.length > 0) {
        formData.append('tags', JSON.stringify(reportData.tags));
      }

      // Append media files
      if (reportData.media && reportData.media.length > 0) {
        reportData.media.forEach((file) => {
          formData.append('media', file);
        });
      }

      const response = await api.post('/reports', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data.report;
    } catch (error) {
      console.error('Create report error:', error);
      const errorMessage = error.response?.data?.message || 
                           error.message || 
                           'Failed to create report';
      return rejectWithValue(errorMessage);
    }
  }
);

export const updateReportStatus = createAsyncThunk(
  'reports/updateStatus',
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/reports/${id}/status`, { status });
      return response.data.report;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update status');
    }
  }
);

export const shareReport = createAsyncThunk(
  'reports/shareReport',
  async ({ id, email }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/reports/${id}/share`, { email });
      return { message: response.data.message };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to share report');
    }
  }
);

const reportsSlice = createSlice({
  name: 'reports',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearCurrentReport: (state) => {
      state.currentReport = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Reports
      .addCase(fetchReports.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReports.fulfilled, (state, action) => {
        state.loading = false;
        state.reports = action.payload;
      })
      .addCase(fetchReports.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Report
      .addCase(fetchReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReport.fulfilled, (state, action) => {
        state.loading = false;
        state.currentReport = action.payload;
      })
      .addCase(fetchReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create Report
      .addCase(createReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createReport.fulfilled, (state, action) => {
        state.loading = false;
        // Add the new report to the beginning of the list
        state.reports.unshift(action.payload);
      })
      .addCase(createReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Status
      .addCase(updateReportStatus.fulfilled, (state, action) => {
        const index = state.reports.findIndex(r => r._id === action.payload._id);
        if (index !== -1) {
          state.reports[index] = action.payload;
        }
        if (state.currentReport && state.currentReport._id === action.payload._id) {
          state.currentReport = action.payload;
        }
      });
  },
});

export const { setFilters, clearCurrentReport, clearError } = reportsSlice.actions;
export default reportsSlice.reducer;

