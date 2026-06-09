import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { API_URL } from "../../service/api";

const ROLES_URL = `${API_URL}/roles`;

// Async thunks
export const fetchRoles = createAsyncThunk('roles/fetchRoles', async (_, { rejectWithValue }) => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(ROLES_URL, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    const data = await response.json();
    if (!data.success) {
      throw new Error(data.message || 'Failed to fetch roles');
    }
    return data.data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const createRole = createAsyncThunk('roles/createRole', async (roleData, { rejectWithValue }) => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(ROLES_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(roleData)
    });
    const data = await response.json();
    if (!data.success) {
      throw new Error(data.message || 'Failed to create role');
    }
    return data.data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const updateRole = createAsyncThunk('roles/updateRole', async ({ _id, ...roleData }, { rejectWithValue }) => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${ROLES_URL}/${_id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(roleData)
    });
    const data = await response.json();
    if (!data.success) {
      throw new Error(data.message || 'Failed to update role');
    }
    return data.data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const deleteRole = createAsyncThunk('roles/deleteRole', async (id, { rejectWithValue }) => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${ROLES_URL}/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    const data = await response.json();
    if (!data.success) {
      throw new Error(data.message || 'Failed to delete role');
    }
    return id;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

const initialState = {
  roles: [],
  loading: false,
  error: null,
}

const roleSlice = createSlice({
    name: "roles",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            // Fetch roles
            .addCase(fetchRoles.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchRoles.fulfilled, (state, action) => {
                state.loading = false;
                state.roles = action.payload;
            })
            .addCase(fetchRoles.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Create role
            .addCase(createRole.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createRole.fulfilled, (state, action) => {
                state.loading = false;
                state.roles.push(action.payload);
            })
            .addCase(createRole.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Update role
            .addCase(updateRole.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateRole.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.roles.findIndex(role => role._id === action.payload._id);
                if (index !== -1) {
                    state.roles[index] = action.payload;
                }
            })
            .addCase(updateRole.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Delete role
            .addCase(deleteRole.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteRole.fulfilled, (state, action) => {
                state.loading = false;
                state.roles = state.roles.filter(role => role._id !== action.payload);
            })
            .addCase(deleteRole.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
})

export default roleSlice.reducer;
