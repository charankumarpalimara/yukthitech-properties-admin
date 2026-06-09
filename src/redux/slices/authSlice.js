import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { API_URL } from '../../service/api';
import { apiRequest } from '../../service/apiClient';
import { requestNotificationPermission } from '../../service/firebaseNotifications';

const AUTH_URL = `${API_URL}/auth`;

const persistUser = (user) => {
  if (user) {
    localStorage.setItem('adminUser', JSON.stringify(user));
  } else {
    localStorage.removeItem('adminUser');
  }
};

const applyUserToState = (state, user) => {
  state.user = user;
  state.accountType = user?.accountType || user?.type || 'admin';
  state.permissions = user?.permissions ?? null;
  state.isFullAccess = user?.isFullAccess === true || state.accountType === 'admin';
  persistUser(user);
};
// ─── Send OTP ────────────────────────────────────────────────────────────────
export const sendOtp = createAsyncThunk(
  'auth/sendOtp',
  async ({ mobile }, { rejectWithValue }) => {
    try {
      const res = await fetch(`${AUTH_URL}/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error || json.message);
      return { otp: json.otp };
    } catch (e) {
      return rejectWithValue(e.message);
    }
  }
);

// ─── Verify OTP (Login) ───────────────────────────────────────────────────────
export const verifyOtp = createAsyncThunk(
  'auth/verifyOtp',
  async ({ mobile, otp }, { rejectWithValue }) => {
    try {
      // Get FCM token before verification
      const fcmToken = await requestNotificationPermission();

      const res = await fetch(`${AUTH_URL}/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile, otp, fcmToken }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error || json.message);

      if (json.token) localStorage.setItem('adminToken', json.token);
      localStorage.setItem('isAdminAuth', 'true');
      return json.data;
    } catch (e) {
      return rejectWithValue(e.message);
    }
  }
);

// ─── Get current user (profile + permissions) ─────────────────────────────────
export const fetchMe = createAsyncThunk(
  'auth/fetchMe',
  async (_, { rejectWithValue }) => {
    try {
      const json = await apiRequest('/auth/me', { method: 'GET' });
      return json.data;
    } catch (e) {
      return rejectWithValue(e.message);
    }
  }
);

/** @deprecated use fetchMe — kept for existing screens */
export const fetchProfile = fetchMe;

// ─── Update Profile ──────────────────────────────────────────────────────────
export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (profileData, { rejectWithValue }) => {
    try {
      const json = await apiRequest('/profile', {
        method: 'PUT',
        body: JSON.stringify(profileData),
      });
      return json.data;
    } catch (e) {
      return rejectWithValue(e.message);
    }
  }
);

// ─── Update Avatar ────────────────────────────────────────────────────────────
export const updateAvatar = createAsyncThunk(
  'auth/updateAvatar',
  async (file, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token || localStorage.getItem('adminToken');
      const formData = new FormData();
      formData.append('avatar', file);

      const res = await fetch(`${API_URL}/profile/avatar`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const json = await res.json();
      if (!json.success) throw new Error(json.error || json.message);

      if (json.data) localStorage.setItem('adminUser', JSON.stringify(json.data));
      return json.data;
    } catch (e) {
      return rejectWithValue(e.message);
    }
  }
);







const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: (() => {
      try {
        const saved = localStorage.getItem('adminUser');
        return saved ? JSON.parse(saved) : null;
      } catch {
        return null;
      }
    })(),
    token: localStorage.getItem('adminToken') || null,
    isAdminAuth: localStorage.getItem('isAdminAuth') === 'true',
    accountType: (() => {
      try {
        const saved = localStorage.getItem('adminUser');
        const u = saved ? JSON.parse(saved) : null;
        return u?.accountType || u?.type || 'admin';
      } catch {
        return 'admin';
      }
    })(),
    permissions: (() => {
      try {
        const saved = localStorage.getItem('adminUser');
        const u = saved ? JSON.parse(saved) : null;
        return u?.permissions ?? null;
      } catch {
        return null;
      }
    })(),
    isFullAccess: (() => {
      try {
        const saved = localStorage.getItem('adminUser');
        const u = saved ? JSON.parse(saved) : null;
        return u?.isFullAccess === true || u?.accountType === 'admin' || u?.type === 'admin';
      } catch {
        return true;
      }
    })(),
    meLoaded: false,
    meLoading: false,
    isLoading: false,
    error: null,
    otpSent: false,
    devOtp: null,
  },
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAdminAuth = false;
      state.accountType = 'admin';
      state.permissions = null;
      state.isFullAccess = true;
      state.meLoaded = false;
      state.meLoading = false;
      state.otpSent = false;
      state.devOtp = null;
      localStorage.removeItem('adminUser');
      localStorage.removeItem('adminToken');
      localStorage.removeItem('isAdminAuth');
    },
    clearError: (state) => {
      state.error = null;
    },
    resetOtpState: (state) => {
      state.otpSent = false;
      state.devOtp = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // sendOtp
      .addCase(sendOtp.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(sendOtp.fulfilled, (state, action) => {
        state.isLoading = false;
        state.otpSent = true;
        state.devOtp = action.payload?.otp || null;
      })
      .addCase(sendOtp.rejected, (state, action) => { state.isLoading = false; state.error = action.payload; })

      // verifyOtp
      .addCase(verifyOtp.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(verifyOtp.fulfilled, (state, action) => {
        state.isLoading = false;
        applyUserToState(state, action.payload);
        state.token = localStorage.getItem('adminToken');
        state.isAdminAuth = true;
        state.meLoaded = true;
        state.otpSent = false;
        state.devOtp = null;
      })
      .addCase(verifyOtp.rejected, (state, action) => { state.isLoading = false; state.error = action.payload; })

      // fetchMe / fetchProfile
      .addCase(fetchMe.pending, (state) => {
        state.meLoading = true;
        state.error = null;
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.meLoading = false;
        state.meLoaded = true;
        applyUserToState(state, action.payload);
      })
      .addCase(fetchMe.rejected, (state, action) => {
        state.meLoading = false;
        state.error = action.payload;
      })

      // updateProfile
      .addCase(updateProfile.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        applyUserToState(state, action.payload);
      })
      .addCase(updateProfile.rejected, (state, action) => { state.isLoading = false; state.error = action.payload; });
  },
});

export const { logout, clearError, resetOtpState } = authSlice.actions;
export default authSlice.reducer;
