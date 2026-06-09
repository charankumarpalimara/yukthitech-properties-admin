import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { API_URL } from '../../service/api';

// ─── Helper: auth header from store token ────────────────────────────────────
const authHeader = (getState) => {
  const token = getState().auth.token || localStorage.getItem('adminToken');
  return { Authorization: `Bearer ${token}` };
};

// ─── Async Thunks ─────────────────────────────────────────────────────────────

export const fetchNotifications = createAsyncThunk(
  'adminNotifications/fetchAll',
  async (_, { getState, rejectWithValue }) => {
    try {
      const res = await fetch(`${API_URL}/notifications`, {
        headers: authHeader(getState),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      return json.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const markNotificationRead = createAsyncThunk(
  'adminNotifications/markRead',
  async (id, { getState, rejectWithValue }) => {
    try {
      await fetch(`${API_URL}/notifications/${id}/read`, {
        method: 'PUT',
        headers: authHeader(getState),
      });
      return id;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const markAllNotificationsRead = createAsyncThunk(
  'adminNotifications/markAllRead',
  async (_, { getState, rejectWithValue }) => {
    try {
      await fetch(`${API_URL}/notifications/mark-all-read`, {
        method: 'PUT',
        headers: authHeader(getState),
      });
      return true;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const deleteNotification = createAsyncThunk(
  'adminNotifications/delete',
  async (id, { getState, rejectWithValue }) => {
    try {
      await fetch(`${API_URL}/notifications/${id}`, {
        method: 'DELETE',
        headers: authHeader(getState),
      });
      return id;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const notificationSlice = createSlice({
  name: 'adminNotifications',
  initialState: {
    list: [],
    unreadCount: 0,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // fetchNotifications
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
        state.unreadCount = action.payload.filter((n) => !n.isRead).length;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // markNotificationRead — optimistic update
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        const notif = state.list.find((n) => n._id === action.payload);
        if (notif && !notif.isRead) {
          notif.isRead = true;
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      })

      // markAllNotificationsRead — optimistic update
      .addCase(markAllNotificationsRead.fulfilled, (state) => {
        state.list.forEach((n) => { n.isRead = true; });
        state.unreadCount = 0;
      })

      // deleteNotification — remove from list
      .addCase(deleteNotification.fulfilled, (state, action) => {
        const notif = state.list.find((n) => n._id === action.payload);
        if (notif && !notif.isRead) {
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
        state.list = state.list.filter((n) => n._id !== action.payload);
      });
  },
});

export default notificationSlice.reducer;
