import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { subscribersData, subscriptionPieData } from '../../data/mockData';
import { API_URL } from '../../service/api';

const PLANS_URL = `${API_URL}/subscription-plans`;
const FEATURES_URL = `${PLANS_URL}/features`;
const SUBSCRIBERS_URL = `${API_URL}/subscribers`;

// ── Feature Thunks ──
export const fetchFeatures = createAsyncThunk('subscriptions/fetchFeatures', async (_, { rejectWithValue }) => {
  try {
    const res = await fetch(FEATURES_URL);
    const json = await res.json();
    if (!json.success) return rejectWithValue(json.error || json.message || 'Failed to fetch features');
    return json.data;
  } catch (e) { return rejectWithValue(e.message); }
});

export const addFeature = createAsyncThunk('subscriptions/addFeature', async (name, { rejectWithValue }) => {
  try {
    const res = await fetch(FEATURES_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    });
    const json = await res.json();
    if (!json.success) return rejectWithValue(json.error || json.message || 'Failed to add feature');
    return json.data;
  } catch (e) { return rejectWithValue(e.message); }
});

export const updateFeature = createAsyncThunk('subscriptions/updateFeature', async ({ id, name }, { rejectWithValue }) => {
  try {
    const res = await fetch(`${FEATURES_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    });
    const json = await res.json();
    if (!json.success) return rejectWithValue(json.error || json.message || 'Failed to update feature');
    return json.data;
  } catch (e) { return rejectWithValue(e.message); }
});

export const deleteFeature = createAsyncThunk('subscriptions/deleteFeature', async (id, { rejectWithValue }) => {
  try {
    const res = await fetch(`${FEATURES_URL}/${id}`, { method: 'DELETE' });
    const json = await res.json();
    if (!json.success) return rejectWithValue(json.error || json.message || 'Failed to delete feature');
    return id;
  } catch (e) { return rejectWithValue(e.message); }
});

// ── Plan Thunks ──
export const fetchPlans = createAsyncThunk('subscriptions/fetchPlans', async (_, { rejectWithValue }) => {
  try {
    const res = await fetch(PLANS_URL, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error || json.message || 'Failed to fetch plans');
    return json.data;
  } catch (e) { return rejectWithValue(e.message); }
});

export const addPlan = createAsyncThunk('subscriptions/addPlan', async (planData, { rejectWithValue }) => {
  try {
    const res = await fetch(PLANS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(planData)
    });
    const json = await res.json();
    if (!json.success) return rejectWithValue(json.error || json.message || 'Failed to add plan');
    return json.data;
  } catch (e) { return rejectWithValue(e.message); }
});

export const updatePlanStatus = createAsyncThunk('subscriptions/updateStatus', async ({ id, status }, { rejectWithValue }) => {
  try {
    const res = await fetch(`${PLANS_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    const json = await res.json();
    if (!json.success) return rejectWithValue(json.error || json.message || 'Failed to update plan status');
    return json.data;
  } catch (e) { return rejectWithValue(e.message); }
});

export const updatePlan = createAsyncThunk('subscriptions/updatePlan', async ({ id, planData }, { rejectWithValue }) => {
  try {
    const res = await fetch(`${PLANS_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(planData)
    });
    const json = await res.json();
    if (!json.success) return rejectWithValue(json.error || json.message || 'Failed to update plan');
    return json.data;
  } catch (e) { return rejectWithValue(e.message); }
});

export const deletePlan = createAsyncThunk('subscriptions/deletePlan', async (id, { rejectWithValue }) => {
  try {
    const res = await fetch(`${PLANS_URL}/${id}`, { method: 'DELETE' });
    const json = await res.json();
    if (!json.success) return rejectWithValue(json.error || json.message || 'Failed to delete plan');
    return id;
  } catch (e) { return rejectWithValue(e.message); }
});

// ── Subscriber Thunks ──
export const fetchSubscribers = createAsyncThunk('subscriptions/fetchSubscribers', async (params, { rejectWithValue, signal }) => {
  try {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value).trim() !== '') {
        query.append(key, value);
      }
    });
    const token = localStorage.getItem('adminToken');
    const res = await fetch(`${SUBSCRIBERS_URL}?${query.toString()}`, {
      signal,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.message);
    return {
      data: json.data,
      pagination: json.pagination,
      counts: json.counts,
      expiringSoon: json.expiringSoon || { data: [], pagination: {} },
      expiredUsers: json.expiredUsers || { data: [], pagination: {} },
    };
  } catch (e) {
    if (e.name === 'AbortError') return rejectWithValue('Request cancelled');
    return rejectWithValue(e.message);
  }
});

export const fetchSubscriberById = createAsyncThunk('subscriptions/fetchSubscriberById', async ({ id, page, limit }, { rejectWithValue, signal }) => {
  try {
    const token = localStorage.getItem('adminToken');
    const res = await fetch(`${SUBSCRIBERS_URL}/${id}?page=${page}&limit=${limit}`, {
      signal,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.message);
    return json.data;
  } catch (e) {
    if (e.name === 'AbortError') return rejectWithValue('Request cancelled');
    return rejectWithValue(e.message);
  }
});

const subscriptionsSlice = createSlice({
  name: 'subscriptions',
  initialState: {
    plans: [],
    features: [],
    loading: false,
    subscribersLoading: false,
    subscriberDetailsLoading: false,
    error: null,
    subscriberList: [],
    subscriberDetails: null,
    subscriberPagination: {},
    subscriberCounts: { active: 0, expired: 0, pending: 0 },
    expiringSoonList: [],
    expiringSoonPagination: {},
    expiredUsersList: [],
    expiredUsersPagination: {},
    pieData: subscriptionPieData,
    billingCycle: 'annual',
    planFilter: 'All',
    statusFilter: 'All',
    typeFilter: 'All',
    searchQuery: '',
    editingPlan: null,
    showPlanModal: false,
  },
  reducers: {
    setBillingCycle: (state, action) => { state.billingCycle = action.payload; },
    setPlanFilter: (state, action) => { state.planFilter = action.payload; },
    setStatusFilter: (state, action) => { state.statusFilter = action.payload; },
    setTypeFilter: (state, action) => { state.typeFilter = action.payload; },
    setSearch: (state, action) => {
      state.searchQuery = typeof action.payload === 'string' ? action.payload.trim() : '';
    },
    setEditingPlan: (state, action) => { state.editingPlan = action.payload; },
    setShowPlanModal: (state, action) => { state.showPlanModal = action.payload; },
    clearSubscriberDetails: (state) => { state.subscriberDetails = null; }
  },
  extraReducers: (builder) => {
    builder
      // Features
      .addCase(fetchFeatures.fulfilled, (state, action) => { state.features = action.payload; state.loading = false; })
      .addCase(addFeature.fulfilled, (state, action) => { state.features.unshift(action.payload); })
      .addCase(updateFeature.fulfilled, (state, action) => {
        const index = state.features.findIndex(f => f._id === action.payload._id);
        if (index !== -1) state.features[index] = action.payload;
      })
      .addCase(deleteFeature.fulfilled, (state, action) => {
        state.features = state.features.filter(f => f._id !== action.payload);
      })
      // Plans
      .addCase(fetchPlans.fulfilled, (state, action) => { state.plans = action.payload; state.loading = false; })
      .addCase(addPlan.fulfilled, (state, action) => { state.plans.unshift(action.payload); })
      .addCase(updatePlan.fulfilled, (state, action) => {
        const index = state.plans.findIndex(p => p._id === action.payload._id);
        if (index !== -1) state.plans[index] = action.payload;
      })
      .addCase(updatePlanStatus.fulfilled, (state, action) => {
        const index = state.plans.findIndex(p => p._id === action.payload._id);
        if (index !== -1) state.plans[index] = action.payload;
      })
      .addCase(deletePlan.fulfilled, (state, action) => {
        state.plans = state.plans.filter(p => p._id !== action.payload);
      })
      // Subscribers
      .addCase(fetchSubscribers.pending, (state) => {
        state.subscribersLoading = true;
      })
      .addCase(fetchSubscribers.fulfilled, (state, action) => {
        state.subscriberList = action.payload.data;
        state.subscriberPagination = action.payload.pagination;
        state.subscriberCounts = action.payload.counts || { active: 0, expired: 0, pending: 0 };
        state.expiringSoonList = action.payload.expiringSoon?.data || [];
        state.expiringSoonPagination = action.payload.expiringSoon?.pagination || {};
        state.expiredUsersList = action.payload.expiredUsers?.data || [];
        state.expiredUsersPagination = action.payload.expiredUsers?.pagination || {};
        state.subscribersLoading = false;
      })
      .addCase(fetchSubscribers.rejected, (state, action) => {
        if (action.payload !== 'Request cancelled') {
          state.error = action.payload;
        }
        state.subscribersLoading = false;
      })
      .addCase(fetchSubscriberById.pending, (state) => {
        state.subscriberDetailsLoading = true;
      })
      .addCase(fetchSubscriberById.fulfilled, (state, action) => {
        state.subscriberDetails = action.payload;
        state.subscriberDetailsLoading = false;
      })
      .addCase(fetchSubscriberById.rejected, (state, action) => {
        if (action.payload !== 'Request cancelled') {
          state.error = action.payload;
        }
        state.subscriberDetailsLoading = false;
      })
      .addMatcher(
        (action) => action.type.startsWith('subscriptions/') && action.type.endsWith('/pending') && !action.type.includes('fetchSubscriberById') && !action.type.includes('fetchSubscribers'),
        (state) => { state.loading = true; }
      )
      .addMatcher(
        (action) => action.type.startsWith('subscriptions/') && action.type.endsWith('/rejected') && !action.type.includes('fetchSubscriberById') && !action.type.includes('fetchSubscribers'),
        (state, action) => {
          state.loading = false;
          state.error = action.payload;
        }
      );
  }
});

export const {
  setBillingCycle,
  setPlanFilter,
  setStatusFilter,
  setTypeFilter,
  setSearch,
  setEditingPlan,
  setShowPlanModal,
  clearSubscriberDetails
} = subscriptionsSlice.actions;

export default subscriptionsSlice.reducer;
