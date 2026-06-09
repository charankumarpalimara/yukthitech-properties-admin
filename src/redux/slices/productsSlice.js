import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { propertiesData } from '../../data/mockData';
import { API_URL } from '../../service/api';
const PROPERTIES_URL = `${API_URL}/properties`; // Assuming this is the endpoint

export const fetchProducts = createAsyncThunk('products/fetchProducts', async (params = {}, { rejectWithValue }) => {
  try {
    const { page = 1, limit = 8, search = '', status = '', propertyType = '', city = '' } = params;
    const url = new URL(PROPERTIES_URL);
    url.searchParams.append('page', page);
    url.searchParams.append('limit', limit);
    if (search) url.searchParams.append('search', search);
    if (status) url.searchParams.append('status', status);
    if (propertyType) url.searchParams.append('propertyType', propertyType);
    if (city) url.searchParams.append('city', city);

    const res = await fetch(url.toString());
    const json = await res.json();
    if (!json.success) throw new Error(json.message);
    return { data: json.data, pagination: json.pagination, counts: json.counts };
  } catch (e) { return rejectWithValue(e.message); }
});

export const fetchPropertyById = createAsyncThunk('products/fetchPropertyById', async (id, { rejectWithValue }) => {
  try {
    const res = await fetch(`${PROPERTIES_URL}/${id}`);
    const json = await res.json();
    if (!json.success) throw new Error(json.message);
    return json.data;
  } catch (e) { return rejectWithValue(e.message); }
});

export const updateProperty = createAsyncThunk('products/updateProperty', async ({ id, ...data }, { rejectWithValue }) => {
  try {
    const res = await fetch(`${PROPERTIES_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.message);
    return json.data;
  } catch (e) { return rejectWithValue(e.message); }
});

const productsSlice = createSlice({
  name: 'products',
  initialState: {
    list: [],
    loading: false,
    error: null,
    searchQuery: '',
    typeFilter: '',
    statusFilter: '',
    cityFilter: '',
    currentPage: 1,
    pageSize: 8,
    totalItems: 0,
    totalPages: 1,
    selectedProperty: null,
    counts: {
      processingCount: 0,
      draftCount: 0,
      verifiedCount: 0,
      rejectedCount: 0,
      inactiveCount: 0
    }
  },
  reducers: {
    setSearch: (state, action) => { state.searchQuery = action.payload; state.currentPage = 1; },
    setTypeFilter: (state, action) => { state.typeFilter = action.payload; state.currentPage = 1; },
    setStatusFilter: (state, action) => { state.statusFilter = action.payload; state.currentPage = 1; },
    setCityFilter: (state, action) => { state.cityFilter = action.payload; state.currentPage = 1; },
    setPage: (state, action) => { state.currentPage = action.payload; },
    setSelectedProperty: (state, action) => { state.selectedProperty = action.payload; },
    resetFilters: (state) => {
      state.searchQuery = '';
      state.typeFilter = '';
      state.statusFilter = '';
      state.cityFilter = '';
      state.currentPage = 1;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => { state.loading = true; })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.data;
        state.totalItems = action.payload.pagination.total;
        state.totalPages = action.payload.pagination.totalPages;
        state.counts = action.payload.counts;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchPropertyById.pending, (state) => { state.loading = true; })
      .addCase(fetchPropertyById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedProperty = action.payload;
      })
      .addCase(fetchPropertyById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateProperty.fulfilled, (state, action) => {
        if (state.selectedProperty?._id === action.payload._id) {
          state.selectedProperty = action.payload;
        }
        const index = state.list.findIndex(p => p._id === action.payload._id);
        if (index !== -1) {
          state.list[index] = action.payload;
        }
      });
  }
});

export const { setSearch, setTypeFilter, setStatusFilter, setCityFilter, setPage, setSelectedProperty, resetFilters } = productsSlice.actions;

export const selectFilteredProperties = (state) => state.products.list;

export const selectPropertiesByUserId = (state, id) => {
  return state.products.list.filter(p => (p.userId?._id || p.userId) === id);
};

export const selectPropertyById = (state, id) => {
  return state.products.list.find(p => p._id === id);
};

export const selectWishlistedProperties = (state, wishlistIds) => {
  if (!wishlistIds || !Array.isArray(wishlistIds)) return [];
  return state.products.list.filter(p => wishlistIds.includes(p._id) || wishlistIds.includes(p.id));
};

export default productsSlice.reducer;
