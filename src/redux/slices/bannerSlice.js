import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { API_URL } from '../../service/api';

const BASE_URL = `${API_URL}/admin-banners`;

const authHeaders = (includeJson = false) => {
  const token = localStorage.getItem('adminToken');
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (includeJson) headers['Content-Type'] = 'application/json';
  return headers;
};

export const fetchBanners = createAsyncThunk('banners/fetchBanners', async (params = {}, { rejectWithValue }) => {
  try {
    const { page = 1, limit = 10, search = '', status = '' } = params;
    const url = new URL(BASE_URL);
    url.searchParams.append('page', page);
    url.searchParams.append('limit', limit);
    if (search) url.searchParams.append('search', search);
    if (status && status !== 'All') {
      url.searchParams.append('status', status.toLowerCase());
    }

    const res = await fetch(url.toString(), { headers: authHeaders() });
    const json = await res.json();
    if (!json.success) throw new Error(json.message);
    return json;
  } catch (e) { return rejectWithValue(e.message); }
});

export const createBanner = createAsyncThunk('banners/createBanner', async (data, { rejectWithValue }) => {
  try {
    const isFormData = data instanceof FormData;
    const res = await fetch(BASE_URL, {
      method: 'POST',
      headers: authHeaders(!isFormData),
      body: isFormData ? data : JSON.stringify(data),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.message);
    return json.data;
  } catch (e) { return rejectWithValue(e.message); }
});

export const updateBanner = createAsyncThunk('banners/updateBanner', async ({ id, bannerData }, { rejectWithValue }) => {
  try {
    const isFormData = bannerData instanceof FormData;
    const res = await fetch(`${BASE_URL}/${id}`, {
      method: 'PUT',
      headers: authHeaders(!isFormData),
      body: isFormData ? bannerData : JSON.stringify(bannerData),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.message);
    return json.data;
  } catch (e) { return rejectWithValue(e.message); }
});

export const deleteBanner = createAsyncThunk('banners/deleteBanner', async (id, { rejectWithValue }) => {
  try {
    const res = await fetch(`${BASE_URL}/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.message);
    return id;
  } catch (e) { return rejectWithValue(e.message); }
});

const bannerSlice = createSlice({
  name: 'banners',
  initialState: {
    list: [],
    counts: { totalBanners: 0, activeBanners: 0 },
    pagination: { total: 0, page: 1, pages: 1, limit: 12 },
    loading: false,
    error: null,
    statusFilter: 'All',
    searchQuery: '',
    currentPage: 1,
  },
  reducers: {
    setStatusFilter: (state, action) => { state.statusFilter = action.payload; state.currentPage = 1; },
    setSearchQuery: (state, action) => { state.searchQuery = action.payload; state.currentPage = 1; },
    setCurrentPage: (state, action) => { state.currentPage = action.payload; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBanners.pending, (state) => { state.loading = true; })
      .addCase(fetchBanners.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.data;
        state.counts = action.payload.counts;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchBanners.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(createBanner.fulfilled, (state, action) => { state.list.unshift(action.payload); })
      .addCase(updateBanner.fulfilled, (state, action) => {
        const i = state.list.findIndex(b => b._id === action.payload._id);
        if (i !== -1) state.list[i] = action.payload;
      })
      .addCase(deleteBanner.fulfilled, (state, action) => {
        state.list = state.list.filter(b => b._id !== action.payload);
      });
  },
});

export const { setStatusFilter, setSearchQuery, setCurrentPage } = bannerSlice.actions;
export default bannerSlice.reducer;
