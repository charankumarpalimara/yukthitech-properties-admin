import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { usersData } from '../../data/mockData';


import { API_URL } from '../../service/api';

const USERS_URL = `${API_URL}/users`;
const SELLER_TYPES = new Set(['seller', 'owner', 'agent', 'builder']);
const BUYER_TYPE = 'buyer';



// ── Plan Thunks ──
export const fetchUsers = createAsyncThunk('users/fetchUsers', async (params = {}, { rejectWithValue }) => {
  try {
    const { role, status, search, page = 1, limit = 10 } = params;
    const url = new URL(USERS_URL);
    if (role && role !== 'all' && role !== 'All') url.searchParams.append('type', role);
    if (status && status !== 'All') url.searchParams.append('status', status.toLowerCase());
    if (search) url.searchParams.append('search', search);
    url.searchParams.append('page', page);
    url.searchParams.append('limit', limit);

    const res = await fetch(url.toString());
    const json = await res.json();
    if (!json.success) throw new Error(json.message);
    return json; // Return the whole object to get pagination and count
  } catch (e) { return rejectWithValue(e.message); }
});


export const fetchUserById = createAsyncThunk('users/fetchUserById', async (id, { rejectWithValue }) => {
  try {
    const res = await fetch(`${USERS_URL}/${id}`);
    const json = await res.json();
    if (!json.success) throw new Error(json.message);
    return json.data;
  } catch (e) { return rejectWithValue(e.message); }
});


export const changeUserStatus = createAsyncThunk('users/changeUserStatus', async ({ id, status }, { rejectWithValue }) => {
  try {
    const res = await fetch(`${USERS_URL}/status/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.message);
    return json.data;
  } catch (e) { return rejectWithValue(e.message); }
});



const usersSlice = createSlice({
  name: 'users',
  initialState: {
    list: [],
    loading: false,
    error: null,
    pagination: null,
    totalUsers: 0,
    stats: {
      segment: 'seller',
      totalBuyers: 0,
      activeBuyers: 0,
      suspendedBuyers: 0,
      totalSellers: 0,
      activeSellers: 0,
      suspendedSellers: 0,
    },
    searchQuery: '',
    roleFilter: 'All',
    statusFilter: 'All',
    currentPage: 1,
    pageSize: 8,
    selectedUser: null,
  },
  reducers: {
    setSearch: (state, action) => { state.searchQuery = action.payload; state.currentPage = 1; },
    setRoleFilter: (state, action) => { state.roleFilter = action.payload; state.currentPage = 1; },
    setStatusFilter: (state, action) => {
      state.statusFilter = action.payload;
      state.currentPage = 1;
    },
    setPage: (state, action) => { state.currentPage = action.payload; },
    setSelectedUser: (state, action) => { state.selectedUser = action.payload; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state, action) => {
        state.loading = true;
        const requestedType = String(action.meta?.arg?.role || '').toLowerCase();
        if (requestedType === BUYER_TYPE) {
          state.stats = {
            segment: 'buyer',
            totalBuyers: 0,
            activeBuyers: 0,
            suspendedBuyers: 0,
          };
        } else if (requestedType) {
          state.stats = {
            segment: 'seller',
            totalSellers: 0,
            activeSellers: 0,
            suspendedSellers: 0,
          };
        }
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.data || [];
        state.pagination = action.payload.pagination || null;
        state.totalUsers = action.payload.count || 0;
        if (action.payload.stats) {
          state.stats = action.payload.stats;
        }
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchUserById.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUserById.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.list.findIndex(u => (u._id || u.id) === action.payload._id);
        if (index !== -1) {
          state.list[index] = action.payload;
        } else {
          state.list.push(action.payload);
        }
      })
      .addCase(fetchUserById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(changeUserStatus.pending, (state) => {
        state.loading = true;
      })
      .addCase(changeUserStatus.fulfilled, (state, action) => {
        state.loading = false;
        const updatedUser = action.payload;
        const index = state.list.findIndex(u => (u._id || u.id) === updatedUser._id);
        const prevUser = index !== -1 ? state.list[index] : null;
        if (index !== -1) {
          state.list[index] = updatedUser;
        }
        if (state.selectedUser && (state.selectedUser._id || state.selectedUser.id) === updatedUser._id) {
          state.selectedUser = updatedUser;
        }

        const userType = String(updatedUser.type || '').toLowerCase();
        if (prevUser && prevUser.status !== updatedUser.status) {
          const prevStatus = String(prevUser.status || '').toLowerCase();
          const nextStatus = String(updatedUser.status || '').toLowerCase();

          if (state.stats.segment === 'buyer' && userType === BUYER_TYPE) {
            if (prevStatus === 'active') state.stats.activeBuyers = Math.max(0, state.stats.activeBuyers - 1);
            if (prevStatus === 'suspended') state.stats.suspendedBuyers = Math.max(0, state.stats.suspendedBuyers - 1);
            if (nextStatus === 'active') state.stats.activeBuyers += 1;
            if (nextStatus === 'suspended') state.stats.suspendedBuyers += 1;
          } else if (state.stats.segment === 'seller' && SELLER_TYPES.has(userType)) {
            if (prevStatus === 'active') state.stats.activeSellers = Math.max(0, state.stats.activeSellers - 1);
            if (prevStatus === 'suspended') state.stats.suspendedSellers = Math.max(0, state.stats.suspendedSellers - 1);
            if (nextStatus === 'active') state.stats.activeSellers += 1;
            if (nextStatus === 'suspended') state.stats.suspendedSellers += 1;
          }
        }
      })
      .addCase(changeUserStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { setSearch, setRoleFilter, setStatusFilter, setPage, setSelectedUser } = usersSlice.actions;

export const selectFilteredUsers = (state) => {
  const { list, searchQuery, roleFilter, statusFilter } = state.users;
  return list.filter(u => {
    const matchSearch = !searchQuery ||
      (u.name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
      (u.email?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
      (u.city?.toLowerCase() || '').includes(searchQuery.toLowerCase());

    // API uses 'type', UI might use 'role'
    const userRole = u.type || u.role || 'All';
    const matchRole = roleFilter === 'All' || userRole.toLowerCase() === roleFilter.toLowerCase();
    const matchStatus = statusFilter === 'All' || u.status === statusFilter;
    return matchSearch && matchRole && matchStatus;
  });
};

export const selectUserById = (state, id) => {
  return state.users.list.find(u => (u._id || u.id) === id);
};

export default usersSlice.reducer;
