import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { API_URL } from '../../service/api.js';

// Get token helper
const getToken = () => localStorage.getItem('adminToken') || sessionStorage.getItem('adminToken');

// Async Thunks
export const fetchBannerSubscriptionPlans = createAsyncThunk(
  'bannerSubscription/fetchPlans',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const queryParams = new URLSearchParams(filters).toString();
      const url = `${API_URL}/banner-subscription-plans${queryParams ? `?${queryParams}` : ''}`;
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${getToken()}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch plans');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createBannerSubscriptionPlan = createAsyncThunk(
  'bannerSubscription/createPlan',
  async (planData, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/banner-subscription-plans`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${getToken()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(planData)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create plan');
      }

      const data = await response.json();
      return data.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateBannerSubscriptionPlan = createAsyncThunk(
  'bannerSubscription/updatePlan',
  async ({ id, updates }, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/banner-subscription-plans/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${getToken()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updates)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update plan');
      }

      const data = await response.json();
      return data.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteBannerSubscriptionPlan = createAsyncThunk(
  'bannerSubscription/deletePlan',
  async (id, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/banner-subscription-plans/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${getToken()}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to delete plan');
      }

      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const togglePlanStatus = createAsyncThunk(
  'bannerSubscription/toggleStatus',
  async (id, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/banner-subscription-plans/${id}/toggle`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${getToken()}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to toggle status');
      }

      const data = await response.json();
      return data.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Slice
const bannerSubscriptionSlice = createSlice({
  name: 'bannerSubscription',
  initialState: {
    plans: [],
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
    clearError: (state) => {
      state.error = null;
    },
    clearSuccessMessage: (state) => {
      state.successMessage = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Plans
      .addCase(fetchBannerSubscriptionPlans.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchBannerSubscriptionPlans.fulfilled, (state, action) => {
        state.isLoading = false;
        state.plans = action.payload.data || action.payload;
        if (action.payload.pagination) {
          state.pagination = action.payload.pagination;
        }
      })
      .addCase(fetchBannerSubscriptionPlans.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Create Plan
      .addCase(createBannerSubscriptionPlan.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createBannerSubscriptionPlan.fulfilled, (state, action) => {
        state.isLoading = false;
        state.plans.push(action.payload);
        state.successMessage = 'Plan created successfully';
      })
      .addCase(createBannerSubscriptionPlan.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Update Plan
      .addCase(updateBannerSubscriptionPlan.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateBannerSubscriptionPlan.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.plans.findIndex(p => p._id === action.payload._id);
        if (index !== -1) {
          state.plans[index] = action.payload;
        }
        state.successMessage = 'Plan updated successfully';
      })
      .addCase(updateBannerSubscriptionPlan.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Delete Plan
      .addCase(deleteBannerSubscriptionPlan.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteBannerSubscriptionPlan.fulfilled, (state, action) => {
        state.isLoading = false;
        state.plans = state.plans.filter(p => p._id !== action.payload);
        state.successMessage = 'Plan deleted successfully';
      })
      .addCase(deleteBannerSubscriptionPlan.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Toggle Status
      .addCase(togglePlanStatus.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(togglePlanStatus.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.plans.findIndex(p => p._id === action.payload._id);
        if (index !== -1) {
          state.plans[index] = action.payload;
        }
        state.successMessage = `Plan ${action.payload.isActive ? 'activated' : 'deactivated'}`;
      })
      .addCase(togglePlanStatus.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  }
});

export const { clearError, clearSuccessMessage } = bannerSubscriptionSlice.actions;
export default bannerSubscriptionSlice.reducer;
