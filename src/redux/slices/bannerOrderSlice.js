import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { API_URL } from '../../service/api.js';

// Get token helper
const getToken = () => localStorage.getItem('adminToken') || sessionStorage.getItem('adminToken');

// Fetch all banner orders
export const fetchBannerOrders = createAsyncThunk(
  'bannerOrders/fetchAll',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const queryParams = new URLSearchParams(filters).toString();
      const url = `${API_URL}/banner-orders${queryParams ? `?${queryParams}` : ''}`;
      
      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });

      if (!response.ok) throw new Error('Failed to fetch orders');
      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Fetch pending stats
export const fetchPendingStats = createAsyncThunk(
  'bannerOrders/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/banner-orders/stats/pending`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });

      if (!response.ok) throw new Error('Failed to fetch stats');
      const data = await response.json();
      return data.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Get single order
export const fetchOrderById = createAsyncThunk(
  'bannerOrders/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/banner-orders/${id}`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });

      if (!response.ok) throw new Error('Failed to fetch order');
      const data = await response.json();
      return data.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Verify/Approve banner
export const verifyBanner = createAsyncThunk(
  'bannerOrders/verify',
  async ({ id, remarks }, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/banner-orders/${id}/verify`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${getToken()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ remarks })
      });

      if (!response.ok) throw new Error('Failed to verify banner');
      const data = await response.json();
      return data.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Reject banner
export const rejectBanner = createAsyncThunk(
  'bannerOrders/reject',
  async ({ id, rejectionReason }, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/banner-orders/${id}/reject`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${getToken()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ rejectionReason })
      });

      if (!response.ok) throw new Error('Failed to reject banner');
      const data = await response.json();
      return data.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Toggle banner status
export const toggleBannerStatus = createAsyncThunk(
  'bannerOrders/toggle',
  async (id, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/banner-orders/${id}/toggle`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });

      if (!response.ok) throw new Error('Failed to toggle status');
      const data = await response.json();
      return data.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Delete order
export const deleteBannerOrder = createAsyncThunk(
  'bannerOrders/delete',
  async (id, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/banner-orders/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });

      if (!response.ok) throw new Error('Failed to delete order');
      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const bannerOrderSlice = createSlice({
  name: 'bannerOrders',
  initialState: {
    orders: [],
    currentOrder: null,
    stats: {
      pendingVerification: 0,
      active: 0,
      rejected: 0
    },
    isLoading: false,
    error: null,
    successMessage: null,
    pagination: {
      total: 0,
      page: 1,
      limit: 10,
      totalPages: 0
    }
  },
  reducers: {
    clearError: (state) => { state.error = null; },
    clearSuccessMessage: (state) => { state.successMessage = null; },
    clearCurrentOrder: (state) => { state.currentOrder = null; }
  },
  extraReducers: (builder) => {
    builder
      // Fetch all orders
      .addCase(fetchBannerOrders.pending, (state) => { state.isLoading = true; })
      .addCase(fetchBannerOrders.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orders = action.payload.data || [];
        if (action.payload.pagination) {
          state.pagination = action.payload.pagination;
        }
      })
      .addCase(fetchBannerOrders.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch stats
      .addCase(fetchPendingStats.fulfilled, (state, action) => {
        state.stats = action.payload;
      })
      // Fetch single order
      .addCase(fetchOrderById.pending, (state) => { state.isLoading = true; })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentOrder = action.payload;
      })
      .addCase(fetchOrderById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Verify banner
      .addCase(verifyBanner.fulfilled, (state, action) => {
        const index = state.orders.findIndex(o => o._id === action.payload._id);
        if (index !== -1) state.orders[index] = action.payload;
        if (state.currentOrder?._id === action.payload._id) {
          state.currentOrder = action.payload;
        }
        state.successMessage = 'Banner approved and activated';
        state.stats.pendingVerification = Math.max(0, state.stats.pendingVerification - 1);
        state.stats.active += 1;
      })
      // Reject banner
      .addCase(rejectBanner.fulfilled, (state, action) => {
        const index = state.orders.findIndex(o => o._id === action.payload._id);
        if (index !== -1) state.orders[index] = action.payload;
        if (state.currentOrder?._id === action.payload._id) {
          state.currentOrder = action.payload;
        }
        state.successMessage = 'Banner rejected';
        state.stats.pendingVerification = Math.max(0, state.stats.pendingVerification - 1);
        state.stats.rejected += 1;
      })
      // Toggle status
      .addCase(toggleBannerStatus.fulfilled, (state, action) => {
        const index = state.orders.findIndex(o => o._id === action.payload._id);
        if (index !== -1) state.orders[index] = action.payload;
        if (state.currentOrder?._id === action.payload._id) {
          state.currentOrder = action.payload;
        }
      })
      // Delete order
      .addCase(deleteBannerOrder.fulfilled, (state, action) => {
        state.orders = state.orders.filter(o => o._id !== action.payload);
      });
  }
});

export const { clearError, clearSuccessMessage, clearCurrentOrder } = bannerOrderSlice.actions;
export default bannerOrderSlice.reducer;
