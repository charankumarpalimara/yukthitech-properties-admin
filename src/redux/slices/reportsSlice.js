import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { API_URL } from '../../service/api';

export const fetchReportsOverview = createAsyncThunk(
  'reports/fetchOverview',
  async (range = '6months', { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${API_URL}/reports/overview?range=${range}`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to fetch reports');
      }
      return json.data;
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to fetch reports');
    }
  }
);

const reportsSlice = createSlice({
  name: 'reports',
  initialState: {
    dateRange: '6months',
    activeTab: 'revenue',
    loading: false,
    error: null,
    summary: null,
    revenueByMonth: [],
    revenueByPlan: [],
    planKeys: [],
    revenueMomentum: { change: '0%', trend: 'neutral' },
    userGrowth: [],
    propertyByType: [],
    generatedAt: null,
  },
  reducers: {
    setDateRange: (state, action) => {
      state.dateRange = action.payload;
    },
    setActiveTab: (state, action) => {
      state.activeTab = action.payload;
    },
    clearReportsError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchReportsOverview.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReportsOverview.fulfilled, (state, action) => {
        state.loading = false;
        state.summary = action.payload.summary;
        state.revenueByMonth = action.payload.revenueByMonth;
        state.revenueByPlan = action.payload.revenueByPlan;
        state.planKeys = action.payload.planKeys;
        state.revenueMomentum = action.payload.revenueMomentum;
        state.userGrowth = action.payload.userGrowth;
        state.propertyByType = action.payload.propertyByType;
        state.generatedAt = action.payload.generatedAt;
      })
      .addCase(fetchReportsOverview.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setDateRange, setActiveTab, clearReportsError } = reportsSlice.actions;
export default reportsSlice.reducer;
