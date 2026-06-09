import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { API_URL } from '../../service/api';

const DASHBOARD_URL = `${API_URL}/dashboard`;

const authHeaders = () => {
  const token = localStorage.getItem('adminToken');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const fetchAllDashboardData = createAsyncThunk(
  'dashboard/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const res = await fetch(`${DASHBOARD_URL}/overview`, { headers: authHeaders() });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to fetch dashboard data');
      }
      return json.data;
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to fetch dashboard data');
    }
  }
);

export const sendAlertToExpiredSubscribers = createAsyncThunk(
  'dashboard/sendAlert',
  async ({ subject, message }, { rejectWithValue }) => {
    try {
      const res = await fetch(`${DASHBOARD_URL}/send-alert`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ subject, message }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        const apiMessage = json.error || json.message || 'Failed to send alert';
        return rejectWithValue(apiMessage);
      }
      return json.data;
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to send alert');
    }
  }
);

const initialState = {
  kpis: [],
  revenueData: [],
  userGrowthData: [],
  recentActivity: [],
  topCities: [],
  subscriptionPieData: [],
  expiredSubscribers: [],
  analytics: null,
  isLoading: false,
  error: null,
};

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllDashboardData.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAllDashboardData.fulfilled, (state, action) => {
        state.isLoading = false;
        state.kpis = action.payload.kpis || [];
        state.revenueData = action.payload.revenueData || [];
        state.userGrowthData = action.payload.userGrowthData || [];
        state.recentActivity = action.payload.recentActivity || [];
        state.topCities = action.payload.topCities || [];
        state.subscriptionPieData = action.payload.subscriptionPieData || [];
        state.expiredSubscribers = action.payload.expiredSubscribers || [];
        state.analytics = action.payload.analytics || null;
      })
      .addCase(fetchAllDashboardData.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(sendAlertToExpiredSubscribers.fulfilled, (state, action) => {
        if (action.payload?.user) {
          state.expiredSubscribers = state.expiredSubscribers.filter(
            (sub) => sub.userId?.email !== action.payload.user.email
          );
        }
      });
  },
});

export const { clearError } = dashboardSlice.actions;
export default dashboardSlice.reducer;
