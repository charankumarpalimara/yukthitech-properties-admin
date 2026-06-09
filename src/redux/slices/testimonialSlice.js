import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { API_URL } from "../../service/api";

const TESTIMONIAL_URL = `${API_URL}/testimonials`;

// ── Thunks ──
export const fetchTestimonials = createAsyncThunk(
    "testimonials/fetchAll",
    async (payload = {}, { rejectWithValue }) => {
        try {
            const { sourceFilter, searchTerm, page = 1 } = payload;
            const url = new URL(TESTIMONIAL_URL);
            if (sourceFilter && sourceFilter !== 'All') url.searchParams.append('source', sourceFilter);
            if (searchTerm) url.searchParams.append('search', searchTerm);
            url.searchParams.append('page', page);

            const res = await fetch(url.toString());
            const json = await res.json();
            if (!json.success) throw new Error(json.error || json.message || "Failed to fetch");
            return { reviews: json.data, counts: json.counts, pagination: json.pagination };

        } catch (e) { return rejectWithValue(e.message); }
    }
);

export const addTestimonial = createAsyncThunk(
    "testimonials/add",
    async (payload, { rejectWithValue }) => {
        try {
            const res = await fetch(TESTIMONIAL_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const json = await res.json();
            if (!json.success) throw new Error(json.error || json.message || "Failed to add");
            return json.data;
        } catch (e) { return rejectWithValue(e.message); }
    }
);

export const updateTestimonial = createAsyncThunk(
    "testimonials/update",
    async (payload, { rejectWithValue }) => {
        try {
            const id = payload._id || payload.id;
            const res = await fetch(`${TESTIMONIAL_URL}/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const json = await res.json();
            if (!json.success) throw new Error(json.error || json.message || "Failed to update");
            return json.data;
        } catch (e) { return rejectWithValue(e.message); }
    }
);

export const deleteTestimonial = createAsyncThunk(
    "testimonials/delete",
    async (id, { rejectWithValue }) => {
        try {
            const res = await fetch(`${TESTIMONIAL_URL}/${id}`, { method: "DELETE" });
            const json = await res.json();
            if (!json.success) throw new Error(json.message || "Failed to delete");
            return id;
        } catch (e) { return rejectWithValue(e.message); }
    }
);

// ── Slice ──
const testimonialSlice = createSlice({
    name: "testimonials",
    initialState: {
        reviews: [],
        counts: { totalWebsiteReviews: 0, totalMobileReviews: 0 },
        pagination: null,
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            // Fetch
            .addCase(fetchTestimonials.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(fetchTestimonials.fulfilled, (state, action) => {
                state.loading = false;
                state.reviews = action.payload.reviews || [];
                state.counts = action.payload.counts || { totalWebsiteReviews: 0, totalMobileReviews: 0 };
                state.pagination = action.payload.pagination || null;
            })
            .addCase(fetchTestimonials.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Add
            .addCase(addTestimonial.pending, (state) => { state.loading = true; })
            .addCase(addTestimonial.fulfilled, (state, action) => {
                state.loading = false;
                state.reviews.unshift(action.payload);
            })
            .addCase(addTestimonial.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Update
            .addCase(updateTestimonial.pending, (state) => { state.loading = true; })
            .addCase(updateTestimonial.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.reviews.findIndex(r => (r._id || r.id) === (action.payload._id || action.payload.id));
                if (index !== -1) state.reviews[index] = action.payload;
            })
            .addCase(updateTestimonial.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Delete
            .addCase(deleteTestimonial.pending, (state) => { state.loading = true; })
            .addCase(deleteTestimonial.fulfilled, (state, action) => {
                state.loading = false;
                state.reviews = state.reviews.filter(r => (r._id || r.id) !== action.payload);
            })
            .addCase(deleteTestimonial.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
});

export default testimonialSlice.reducer;
