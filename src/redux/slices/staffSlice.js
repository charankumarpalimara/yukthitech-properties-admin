import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { API_URL } from "../../service/api";

// Helper function for making API requests using existing structure
const apiRequest = async (endpoint, options = {}) => {
  try {
    const token = localStorage.getItem('adminToken');
    const response = await fetch(`${API_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('API Request Error:', error);
    throw error;
  }
};

// Async thunks for staff members using existing API structure
export const fetchStaffMembers = createAsyncThunk(
  'staff/fetchStaffMembers',
  async (params = {}, { rejectWithValue }) => {
    try {
      const { page = 1, limit = 10, search = '', status = '', role = '' } = params;
      const queryParams = new URLSearchParams();
      if (page) queryParams.append('page', page);
      if (limit) queryParams.append('limit', limit);
      if (search) queryParams.append('search', search);
      if (status) queryParams.append('status', status);
      if (role) queryParams.append('role', role);
      
      const endpoint = `/staff${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
      const response = await apiRequest(endpoint);
      return {
        data: response.data || response,
        pagination: response.pagination || { page: 1, limit: 10, pages: 1, total: 0, hasNext: false, hasPrev: false }
      };
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch staff members');
    }
  }
);

export const addStaffMember = createAsyncThunk(
  'staff/addStaffMember',
  async (staffData, { rejectWithValue }) => {
    try {
      const response = await apiRequest('/staff', {
        method: 'POST',
        body: JSON.stringify(staffData),
      });
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to add staff member');
    }
  }
);

export const updateStaffMember = createAsyncThunk(
  'staff/updateStaffMember',
  async ({ id, staffData }, { rejectWithValue }) => {
    try {
      const response = await apiRequest(`/staff/${id}`, {
        method: 'PUT',
        body: JSON.stringify(staffData),
      });
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to update staff member');
    }
  }
);

export const deleteStaffMember = createAsyncThunk(
  'staff/deleteStaffMember',
  async (id, { rejectWithValue }) => {
    try {
      await apiRequest(`/staff/${id}`, {
        method: 'DELETE',
      });
      return id;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to delete staff member');
    }
  }
);

// Async thunks for OTP using existing API structure
export const sendOTP = createAsyncThunk(
  'staff/sendOTP',
  async (mobile, { rejectWithValue }) => {
    try {
      const response = await apiRequest('/staff/send-otp', {
        method: 'POST',
        body: JSON.stringify({ mobile }),
      });
      return response;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to send OTP');
    }
  }
);

export const verifyOTP = createAsyncThunk(
  'staff/verifyOTP',
  async ({ mobile, otp }, { rejectWithValue }) => {
    try {
      const response = await apiRequest('/staff/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ mobile, otp }),
      });
      return response;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to verify OTP');
    }
  }
);

const initialState = {
    members: [],
    loading: false,
    error: null,
    otpLoading: false,
    otpError: null,
    lastOTPResponse: null,
    // Local state for OTP UI (not persisted in backend)
    localOTPSent: false,
    localOTPTimer: 0,
    localStoredOTP: null,
    // Pagination state
    pagination: {
        page: 1,
        limit: 10,
        pages: 1,
        total: 0,
        hasNext: false,
        hasPrev: false
    }
}

const staffSlice = createSlice({
    name: "staff",
    initialState,
    reducers: {
        // Redux Toolkit reducers for synchronous actions
        clearError: (state) => {
            state.error = null;
        },
        clearOTPError: (state) => {
            state.otpError = null;
        },
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
        setError: (state, action) => {
            state.error = action.payload;
        },
        resetOTPState: (state) => {
            state.otpLoading = false;
            state.otpError = null;
            state.lastOTPResponse = null;
        },
        // Local state management (not persisted in backend)
        setLocalOTPState: (state, action) => {
            state.localOTPSent = action.payload.otpSent;
            state.localOTPTimer = action.payload.timer;
            state.localStoredOTP = action.payload.otp;
        },
        decrementOTPTimer: (state) => {
            if (state.localOTPTimer > 0) {
                state.localOTPTimer -= 1;
            }
        },
    },
    extraReducers: (builder) => {
        // Redux Toolkit extraReducers for async thunks
        
        // Fetch staff members
        builder
            .addCase(fetchStaffMembers.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchStaffMembers.fulfilled, (state, action) => {
                state.loading = false;
                state.members = action.payload.data;
                state.pagination = action.payload.pagination;
            })
            .addCase(fetchStaffMembers.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });

        // Add staff member
        builder
            .addCase(addStaffMember.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(addStaffMember.fulfilled, (state, action) => {
                state.loading = false;
                // Handle both MongoDB _id and regular id
                const newMember = {
                    ...action.payload,
                    _id: action.payload._id || action.payload.id,
                    id: action.payload.id || action.payload._id
                };
                state.members.push(newMember);
            })
            .addCase(addStaffMember.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });

        // Update staff member
        builder
            .addCase(updateStaffMember.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateStaffMember.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.members.findIndex(m => 
                    (m._id === action.payload._id) || (m.id === action.payload.id)
                );
                if (index !== -1) {
                    state.members[index] = {
                        ...action.payload,
                        _id: action.payload._id || action.payload.id,
                        id: action.payload.id || action.payload._id
                    };
                }
            })
            .addCase(updateStaffMember.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });

        // Delete staff member
        builder
            .addCase(deleteStaffMember.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteStaffMember.fulfilled, (state, action) => {
                state.loading = false;
                state.members = state.members.filter(m => 
                    (m._id !== action.payload) && (m.id !== action.payload)
                );
            })
            .addCase(deleteStaffMember.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });

        // Send OTP
        builder
            .addCase(sendOTP.pending, (state) => {
                state.otpLoading = true;
                state.otpError = null;
            })
            .addCase(sendOTP.fulfilled, (state, action) => {
                state.otpLoading = false;
                state.lastOTPResponse = action.payload;
                // Set local OTP state for UI
                if (action.payload.success && action.payload.otp) {
                    state.localOTPSent = true;
                    state.localOTPTimer = 60;
                    state.localStoredOTP = action.payload.otp;
                }
            })
            .addCase(sendOTP.rejected, (state, action) => {
                state.otpLoading = false;
                state.otpError = action.payload;
            });

        // Verify OTP
        builder
            .addCase(verifyOTP.pending, (state) => {
                state.otpLoading = true;
                state.otpError = null;
            })
            .addCase(verifyOTP.fulfilled, (state, action) => {
                state.otpLoading = false;
                state.lastOTPResponse = action.payload;
                // Clear local OTP state on successful verification
                if (action.payload.success && action.payload.verified) {
                    state.localOTPSent = false;
                    state.localOTPTimer = 0;
                    state.localStoredOTP = null;
                }
            })
            .addCase(verifyOTP.rejected, (state, action) => {
                state.otpLoading = false;
                state.otpError = action.payload;
            });
    }
})

export const { 
    clearError, 
    clearOTPError, 
    setLoading, 
    setError,
    resetOTPState,
    setLocalOTPState,
    decrementOTPTimer
} = staffSlice.actions;
export default staffSlice.reducer;
