import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { API_URL } from "../../service/api";

const CITY_API_URL = `${API_URL}/cities`;

// Async Thunks
export const fetchCities = createAsyncThunk(
    "cities/fetchCities",
    async (params = {}, { rejectWithValue }) => {
        try {
            const { page = 1, limit = 10, search = '', status = '' } = params;
            const queryParams = new URLSearchParams({
                page,
                limit,
                search,
                status
            }).toString();

            const response = await fetch(`${CITY_API_URL}?${queryParams}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || "Failed to fetch cities");

            return {
                cities: data.data,
                pagination: data.pagination,
                counts: data.counts
            };
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const addCity = createAsyncThunk(
    "cities/addCity",
    async (formData, { rejectWithValue }) => {
        try {
            const isFormData = formData instanceof FormData;
            const response = await fetch(CITY_API_URL, {
                method: "POST",
                headers: isFormData ? {} : { "Content-Type": "application/json" },
                body: isFormData ? formData : JSON.stringify(formData),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || "Failed to add city");
            return data.data;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const updateCity = createAsyncThunk(
    "cities/updateCity",
    async ({ id, formData }, { rejectWithValue }) => {
        try {
            const isFormData = formData instanceof FormData;
            const response = await fetch(`${CITY_API_URL}/${id}`, {
                method: "PUT",
                headers: isFormData ? {} : { "Content-Type": "application/json" },
                body: isFormData ? formData : JSON.stringify(formData),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || "Failed to update city");
            return data.data;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const deleteCity = createAsyncThunk(
    "cities/deleteCity",
    async (id, { rejectWithValue }) => {
        try {
            const response = await fetch(`${CITY_API_URL}/${id}`, {
                method: "DELETE",
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || "Failed to delete city");
            return id;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const toggleCityStatus = createAsyncThunk(
    "cities/toggleStatus",
    async (id, { rejectWithValue }) => {
        try {
            const response = await fetch(`${CITY_API_URL}/${id}/toggle`, {
                method: "PATCH",
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || "Failed to toggle status");
            return data.data;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

const CitySlice = createSlice({
    name: "cities",
    initialState: {
        cities: [],
        counts: {
            total: 0,
            active: 0,
            inactive: 0
        },
        statusFilter: 'All',
        searchQuery: '',
        currentPage: 1,
        pageSize: 10,
        totalItems: 0,
        totalPages: 0,
        loading: false,
        error: null,
    },
    reducers: {
        setStatusFilter: (state, action) => {
            state.statusFilter = action.payload;
            state.currentPage = 1; // Reset to page 1 on filter change
        },
        setSearchQuery: (state, action) => {
            state.searchQuery = action.payload;
            state.currentPage = 1; // Reset to page 1 on search change
        },
        setPage: (state, action) => {
            state.currentPage = action.payload;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch
            .addCase(fetchCities.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(fetchCities.fulfilled, (state, action) => {
                state.loading = false;
                state.cities = action.payload.cities;
                state.counts = action.payload.counts;
                state.totalItems = action.payload.pagination.total;
                state.totalPages = action.payload.pagination.totalPages;
                state.currentPage = action.payload.pagination.page;
            })
            .addCase(fetchCities.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Add
            .addCase(addCity.pending, (state) => { state.loading = true; })
            .addCase(addCity.fulfilled, (state, action) => {
                state.loading = false;
                if (state.currentPage === 1) {
                    state.cities.unshift(action.payload);
                    if (state.cities.length > state.pageSize) {
                        state.cities.pop();
                    }
                }
                state.totalItems += 1;
                state.counts.total += 1;
                if (action.payload.isActive) state.counts.active += 1;
                else state.counts.inactive += 1;
            })
            .addCase(addCity.rejected, (state) => { state.loading = false; })
            // Update
            .addCase(updateCity.pending, (state) => { state.loading = true; })
            .addCase(updateCity.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.cities.findIndex(c => c._id === action.payload._id);
                if (index !== -1) {
                    const oldCity = state.cities[index];
                    if (oldCity.isActive !== action.payload.isActive) {
                        if (action.payload.isActive) {
                            state.counts.active += 1;
                            state.counts.inactive -= 1;
                        } else {
                            state.counts.active -= 1;
                            state.counts.inactive += 1;
                        }
                    }
                    state.cities[index] = action.payload;
                }
            })
            .addCase(updateCity.rejected, (state) => { state.loading = false; })
            // Delete
            .addCase(deleteCity.pending, (state) => { state.loading = true; })
            .addCase(deleteCity.fulfilled, (state, action) => {
                state.loading = false;
                const deletedCity = state.cities.find(c => c._id === action.payload);
                if (deletedCity) {
                    if (deletedCity.isActive) state.counts.active -= 1;
                    else state.counts.inactive -= 1;
                }
                state.cities = state.cities.filter(c => c._id !== action.payload);
                state.totalItems -= 1;
                state.counts.total -= 1;
            })
            .addCase(deleteCity.rejected, (state) => { state.loading = false; })
            // Toggle Status
            .addCase(toggleCityStatus.fulfilled, (state, action) => {
                const index = state.cities.findIndex(c => c._id === action.payload._id);
                if (index !== -1) {
                    const oldCity = state.cities[index];
                    if (oldCity.isActive !== action.payload.isActive) {
                        if (action.payload.isActive) {
                            state.counts.active += 1;
                            state.counts.inactive -= 1;
                        } else {
                            state.counts.active -= 1;
                            state.counts.inactive += 1;
                        }
                    }
                    state.cities[index] = action.payload;
                }
            });
    }
});

export const { setStatusFilter, setSearchQuery, setPage } = CitySlice.actions;

export default CitySlice.reducer;
