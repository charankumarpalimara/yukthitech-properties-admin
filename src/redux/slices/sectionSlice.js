import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { API_URL } from '../../service/api';

// Async Thunks
export const fetchSections = createAsyncThunk('sections/fetchSections', async (params = {}, { rejectWithValue }) => {
    try {
        const queryParams = new URLSearchParams();
        if (params.search) queryParams.append('search', params.search);
        if (params.isActive !== undefined) queryParams.append('isActive', params.isActive);
        if (params.page) queryParams.append('page', params.page);
        if (params.limit) queryParams.append('limit', params.limit);

        const response = await fetch(`${API_URL}/dynamic-sections?${queryParams.toString()}`);
        const data = await response.json();
        if (!data.success) throw new Error(data.message);
        return { 
            sections: data.data, 
            pagination: data.pagination 
        };
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const createSection = createAsyncThunk('sections/createSection', async (sectionData, { rejectWithValue }) => {
    try {
        const response = await fetch(`${API_URL}/dynamic-sections`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(sectionData)
        });
        const data = await response.json();
        if (!data.success) throw new Error(data.message);
        return data.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const updateSection = createAsyncThunk('sections/updateSection', async ({ id, sectionData }, { rejectWithValue }) => {
    try {
        const response = await fetch(`${API_URL}/dynamic-sections/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(sectionData)
        });
        const data = await response.json();
        if (!data.success) throw new Error(data.message);
        return data.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const deleteSection = createAsyncThunk('sections/deleteSection', async (id, { rejectWithValue }) => {
    try {
        const response = await fetch(`${API_URL}/dynamic-sections/${id}`, {
            method: 'DELETE'
        });
        const data = await response.json();
        if (!data.success) throw new Error(data.message);
        return id;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

const sectionSlice = createSlice({
    name: 'sections',
    initialState: {
        sections: [],
        pagination: {
            total: 0,
            page: 1,
            limit: 10,
            pages: 1
        },
        statusFilter: 'All',
        loading: false,
        error: null
    },
    reducers: {
        setStatusFilter: (state, action) => {
            state.statusFilter = action.payload;
        }
    },
    extraReducers: (builder) => {
        builder
            // Fetch Sections
            .addCase(fetchSections.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchSections.fulfilled, (state, action) => {
                state.loading = false;
                state.sections = action.payload.sections;
                state.pagination = action.payload.pagination;
            })
            .addCase(fetchSections.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Create Section
            .addCase(createSection.fulfilled, (state, action) => {
                state.sections.unshift(action.payload);
                state.pagination.total += 1;
            })
            // Update Section
            .addCase(updateSection.fulfilled, (state, action) => {
                const index = state.sections.findIndex(s => s._id === action.payload._id);
                if (index !== -1) {
                    state.sections[index] = action.payload;
                }
            })
            // Delete Section
            .addCase(deleteSection.fulfilled, (state, action) => {
                state.sections = state.sections.filter(s => s._id !== action.payload);
                state.pagination.total -= 1;
            });
    }
});

export const { setStatusFilter } = sectionSlice.actions;

export const selectFilteredSections = (state) => state.sections.sections;

export default sectionSlice.reducer;
