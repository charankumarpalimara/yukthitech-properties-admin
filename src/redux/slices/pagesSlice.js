import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { API_URL } from '../../service/api';

const PAGES_URL = `${API_URL}/pages`;

// Async thunks
export const fetchPages = createAsyncThunk(
  'pages/fetchPages',
  async ({ page = 1, limit = 10, search = '', status = 'all', type = 'all' }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) throw new Error('No authentication token found');

      const queryParams = new URLSearchParams({
        page,
        limit,
        ...(search && { search }),
        ...(status && status !== 'all' && { status }),
        ...(type && type !== 'all' && { type })
      });

      const response = await fetch(`${PAGES_URL}?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to fetch pages');
      }

      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchPageById = createAsyncThunk(
  'pages/fetchPageById',
  async (pageId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) throw new Error('No authentication token found');

      const response = await fetch(`${PAGES_URL}/${pageId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to fetch page');
      }

      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createPage = createAsyncThunk(
  'pages/createPage',
  async (pageData, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) throw new Error('No authentication token found');

      const response = await fetch(`${PAGES_URL}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(pageData)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to create page');
      }

      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updatePage = createAsyncThunk(
  'pages/updatePage',
  async ({ id, ...pageData }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) throw new Error('No authentication token found');

      const response = await fetch(`${PAGES_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(pageData)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to update page');
      }

      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deletePage = createAsyncThunk(
  'pages/deletePage',
  async (pageId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) throw new Error('No authentication token found');

      const response = await fetch(`${PAGES_URL}/${pageId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to delete page');
      }

      return pageId;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchPageStats = createAsyncThunk(
  'pages/fetchPageStats',
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) throw new Error('No authentication token found');

      const response = await fetch(`${PAGES_URL}/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to fetch page stats');
      }

      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const initializeFixedPages = createAsyncThunk(
  'pages/initializeFixedPages',
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) throw new Error('No authentication token found');

      const response = await fetch(`${PAGES_URL}/initialize`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to initialize fixed pages');
      }

      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const duplicatePage = createAsyncThunk(
  'pages/duplicatePage',
  async (pageId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) throw new Error('No authentication token found');

      const response = await fetch(`${PAGES_URL}/${pageId}/duplicate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to duplicate page');
      }

      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Initial state
const initialState = {
  pages: [],
  currentPage: 1,
  totalPages: 0,
  totalItems: 0,
  pageSize: 10,
  loading: false,
  error: null,
  stats: {
    total: 0,
    published: 0,
    draft: 0,
    archived: 0,
    fixed: 0,
    custom: 0,
    totalViews: 0
  },
  currentPageData: null,
  currentPageLoading: false,
  currentPageError: null
};

// Slice
const pagesSlice = createSlice({
  name: 'pages',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
      state.currentPageError = null;
    },
    clearCurrentPage: (state) => {
      state.currentPageData = null;
      state.currentPageError = null;
    },
    resetPages: (state) => {
      state.pages = [];
      state.currentPage = 1;
      state.totalPages = 0;
      state.totalItems = 0;
      state.loading = false;
      state.error = null;
    },
    setPage: (state, action) => {
      state.currentPage = action.payload;
    }
  },
  extraReducers: (builder) => {
    // Fetch pages
    builder
      .addCase(fetchPages.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPages.fulfilled, (state, action) => {
        state.loading = false;
        state.pages = action.payload.data || [];
        state.currentPage = action.payload.pagination?.current || 1;
        state.totalPages = action.payload.pagination?.pages || 0;
        state.totalItems = action.payload.pagination?.total || 0;
        state.pageSize = action.payload.pagination?.pageSize || 10;
        state.error = null;
      })
      .addCase(fetchPages.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Fetch page by ID
    builder
      .addCase(fetchPageById.pending, (state) => {
        state.currentPageLoading = true;
        state.currentPageError = null;
      })
      .addCase(fetchPageById.fulfilled, (state, action) => {
        state.currentPageLoading = false;
        state.currentPageData = action.payload.data;
        state.currentPageError = null;
      })
      .addCase(fetchPageById.rejected, (state, action) => {
        state.currentPageLoading = false;
        state.currentPageError = action.payload;
      });

    // Create page
    builder
      .addCase(createPage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createPage.fulfilled, (state, action) => {
        state.loading = false;
        state.pages.unshift(action.payload.data);
        state.totalItems += 1;
        state.error = null;
      })
      .addCase(createPage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Update page
    builder
      .addCase(updatePage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updatePage.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.pages.findIndex(page => page._id === action.payload.data._id);
        if (index !== -1) {
          state.pages[index] = action.payload.data;
        }
        if (state.currentPageData && state.currentPageData._id === action.payload.data._id) {
          state.currentPageData = action.payload.data;
        }
        state.error = null;
      })
      .addCase(updatePage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Delete page
    builder
      .addCase(deletePage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deletePage.fulfilled, (state, action) => {
        state.loading = false;
        state.pages = state.pages.filter(page => page._id !== action.payload);
        state.totalItems -= 1;
        state.error = null;
      })
      .addCase(deletePage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Fetch page stats
    builder
      .addCase(fetchPageStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPageStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload.data || initialState.stats;
        state.error = null;
      })
      .addCase(fetchPageStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Initialize fixed pages
    builder
      .addCase(initializeFixedPages.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(initializeFixedPages.fulfilled, (state, action) => {
        state.loading = false;
        // Add new fixed pages to the existing pages
        const newPages = action.payload.data || [];
        newPages.forEach(newPage => {
          const existingIndex = state.pages.findIndex(page => page._id === newPage._id);
          if (existingIndex === -1) {
            state.pages.unshift(newPage);
            state.totalItems += 1;
          }
        });
        state.error = null;
      })
      .addCase(initializeFixedPages.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Duplicate page
    builder
      .addCase(duplicatePage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(duplicatePage.fulfilled, (state, action) => {
        state.loading = false;
        state.pages.unshift(action.payload.data);
        state.totalItems += 1;
        state.error = null;
      })
      .addCase(duplicatePage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { clearError, clearCurrentPage, resetPages, setPage } = pagesSlice.actions;
export default pagesSlice.reducer;
