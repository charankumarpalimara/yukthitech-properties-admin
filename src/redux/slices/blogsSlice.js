import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { API_URL } from '../../service/api';

const BLOGS_URL = `${API_URL}/blogs`;

export const fetchBlogs = createAsyncThunk(
  'blogs/fetchBlogs',
  async ({ page = 1, limit = 8, search = '', status = 'all' }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) throw new Error('No authentication token found');

      const queryParams = new URLSearchParams({
        page,
        limit,
        ...(search && { search }),
        ...(status && status !== 'all' && { status }),
      });

      const response = await fetch(`${BLOGS_URL}?${queryParams}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to fetch blog posts');
      }

      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchBlogStats = createAsyncThunk(
  'blogs/fetchBlogStats',
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) throw new Error('No authentication token found');

      const response = await fetch(`${BLOGS_URL}/stats`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to fetch blog stats');
      }

      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createBlog = createAsyncThunk(
  'blogs/createBlog',
  async (blogData, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) throw new Error('No authentication token found');

      const isFormData = blogData instanceof FormData;
      const response = await fetch(`${BLOGS_URL}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
        },
        body: isFormData ? blogData : JSON.stringify(blogData),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to create blog post');
      }

      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateBlog = createAsyncThunk(
  'blogs/updateBlog',
  async (payload, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) throw new Error('No authentication token found');

      const isFormData = payload instanceof FormData;
      const id = isFormData ? payload.get('id') : payload.id;
      const body = isFormData ? payload : { ...payload };
      if (!isFormData) delete body.id;

      const response = await fetch(`${BLOGS_URL}/${id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
        },
        body: isFormData ? payload : JSON.stringify(body),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to update blog post');
      }

      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteBlog = createAsyncThunk(
  'blogs/deleteBlog',
  async (blogId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) throw new Error('No authentication token found');

      const response = await fetch(`${BLOGS_URL}/${blogId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to delete blog post');
      }

      return blogId;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  posts: [],
  currentPage: 1,
  totalPages: 0,
  totalItems: 0,
  pageSize: 8,
  loading: false,
  error: null,
  stats: {
    total: 0,
    published: 0,
    draft: 0,
    archived: 0,
  },
};

const blogsSlice = createSlice({
  name: 'blogs',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    resetBlogs: (state) => {
      state.posts = [];
      state.currentPage = 1;
      state.totalPages = 0;
      state.totalItems = 0;
      state.loading = false;
      state.error = null;
    },
    setBlogPage: (state, action) => {
      state.currentPage = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBlogs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBlogs.fulfilled, (state, action) => {
        state.loading = false;
        state.posts = action.payload.data || [];
        state.currentPage = action.payload.pagination?.current || 1;
        state.totalPages = action.payload.pagination?.pages || 0;
        state.totalItems = action.payload.pagination?.total || 0;
        state.pageSize = action.payload.pagination?.pageSize || 8;
        state.error = null;
      })
      .addCase(fetchBlogs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    builder
      .addCase(fetchBlogStats.fulfilled, (state, action) => {
        state.stats = action.payload.data || initialState.stats;
      })
      .addCase(fetchBlogStats.rejected, (state, action) => {
        state.error = action.payload;
      });

    builder
      .addCase(createBlog.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createBlog.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(createBlog.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    builder
      .addCase(updateBlog.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateBlog.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(updateBlog.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    builder
      .addCase(deleteBlog.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteBlog.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(deleteBlog.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, resetBlogs, setBlogPage } = blogsSlice.actions;
export default blogsSlice.reducer;
