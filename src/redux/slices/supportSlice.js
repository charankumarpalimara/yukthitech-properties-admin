import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { API_URL } from "../../service/api";

const STATUS_API_MAP = {
    Open: 'open',
    'In Progress': 'in-progress',
    Resolved: 'resolved',
};

// Async thunks for API calls
export const fetchSupportTickets = createAsyncThunk(
    'tickets/fetchSupportTickets',
    async (filters = {}, { rejectWithValue }) => {
        try {
            const queryParams = new URLSearchParams();
            const page = filters.page || 1;
            const limit = filters.limit || 10;

            queryParams.append('page', page);
            queryParams.append('limit', limit);

            if (filters.status && filters.status !== 'All') {
                queryParams.append('status', STATUS_API_MAP[filters.status] || filters.status.toLowerCase());
            }
            if (filters.priority && filters.priority !== 'All') {
                queryParams.append('priority', filters.priority);
            }
            if (filters.category && filters.category !== 'All') {
                queryParams.append('category', filters.category);
            }
            if (filters.ticketType && filters.ticketType !== 'All') {
                queryParams.append('ticketType', filters.ticketType);
            }
            if (filters.search) {
                queryParams.append('search', filters.search);
            }
            
            const response = await fetch(`${API_URL}/support/tickets?${queryParams}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
                }
            });
            
            if (!response.ok) {
                throw new Error('Failed to fetch tickets');
            }
            
            const data = await response.json();
            return data.data;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const fetchSupportTicketById = createAsyncThunk(
    'tickets/fetchSupportTicketById',
    async (ticketId, { rejectWithValue }) => {
        try {
            const response = await fetch(`${API_URL}/support/tickets/${ticketId}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
                }
            });
            
            if (!response.ok) {
                throw new Error('Failed to fetch ticket');
            }
            
            const data = await response.json();
            return data.data;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const updateTicketStatus = createAsyncThunk(
    'tickets/updateTicketStatus',
    async ({ ticketId, status }, { rejectWithValue }) => {
        try {
            const response = await fetch(`${API_URL}/support/tickets/${ticketId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
                },
                body: JSON.stringify({ status })
            });
            
            if (!response.ok) {
                throw new Error('Failed to update ticket status');
            }
            
            const data = await response.json();
            return data.data;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const sendAdminMessage = createAsyncThunk(
    'tickets/sendAdminMessage',
    async ({ ticketId, message }, { rejectWithValue }) => {
        try {
            const response = await fetch(`${API_URL}/support/tickets/${ticketId}/messages`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
                },
                body: JSON.stringify({ message })
            });
            
            if (!response.ok) {
                throw new Error('Failed to send message');
            }
            
            const data = await response.json();
            return data.data;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

const SupportSlice = createSlice({
    name: "tickets",
    initialState: {
        statusFilter: 'All',
        categoryFilter: 'All',
        priorityFilter: 'All',
        ticketTypeFilter: 'All',
        tickets: [],
        currentTicket: null,
        currentTicketLoading: false,
        currentTicketError: null,
        loading: false,
        error: null,
        stats: {
            open: 0,
            inProgress: 0,
            resolvedToday: 0,
            avgResponseTime: '0.0h'
        },
        currentPage: 1,
        pageSize: 10,
        totalItems: 0,
        totalPages: 1,
    },
    reducers: {
        setStatusFilter: (state, action) => { state.statusFilter = action.payload; state.currentPage = 1; },
        setCategoryFilter: (state, action) => { state.categoryFilter = action.payload; state.currentPage = 1; },
        setPriorityFilter: (state, action) => { state.priorityFilter = action.payload; state.currentPage = 1; },
        setTicketTypeFilter: (state, action) => { state.ticketTypeFilter = action.payload; state.currentPage = 1; },
        setPage: (state, action) => { state.currentPage = action.payload; },
        clearError: (state) => { state.error = null; }
    },
    extraReducers: (builder) => {
        builder
            // Fetch tickets
            .addCase(fetchSupportTickets.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchSupportTickets.fulfilled, (state, action) => {
                state.loading = false;
                state.tickets = action.payload.tickets;
                state.stats = action.payload.stats;
                if (action.payload.pagination) {
                    state.currentPage = action.payload.pagination.current;
                    state.totalPages = action.payload.pagination.total || 1;
                    state.totalItems = action.payload.pagination.count || 0;
                }
            })
            .addCase(fetchSupportTickets.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Fetch single ticket
            .addCase(fetchSupportTicketById.pending, (state) => {
                state.currentTicketLoading = true;
                state.currentTicketError = null;
            })
            .addCase(fetchSupportTicketById.fulfilled, (state, action) => {
                state.currentTicketLoading = false;
                state.currentTicket = action.payload;
            })
            .addCase(fetchSupportTicketById.rejected, (state, action) => {
                state.currentTicketLoading = false;
                state.currentTicketError = action.payload;
            })
            // Update ticket status
            .addCase(updateTicketStatus.fulfilled, (state, action) => {
                const index = state.tickets.findIndex(ticket => ticket._id === action.payload._id);
                if (index !== -1) {
                    state.tickets[index] = action.payload;
                }
                
                // Update current ticket if it's the same ticket
                if (state.currentTicket && state.currentTicket._id === action.payload._id) {
                    state.currentTicket = action.payload;
                }
            })
            .addCase(updateTicketStatus.rejected, (state, action) => {
                state.error = action.payload;
            })
            // Send admin message
            .addCase(sendAdminMessage.fulfilled, (state, action) => {
                const { ticketId, message, status } = action.payload;
                
                // Update tickets list
                const index = state.tickets.findIndex(ticket => ticket._id === ticketId);
                if (index !== -1) {
                    state.tickets[index].status = status;
                }
                
                // Update current ticket
                if (state.currentTicket && state.currentTicket._id === ticketId) {
                    state.currentTicket.status = status;
                    // Add the new message to the current ticket
                    if (!state.currentTicket.messages) {
                        state.currentTicket.messages = [];
                    }
                    state.currentTicket.messages.push({
                        sender: 'admin',
                        content: message,
                        timestamp: new Date()
                    });
                }
            })
            .addCase(sendAdminMessage.rejected, (state, action) => {
                state.error = action.payload;
            });
    }
})

export const { setStatusFilter, setCategoryFilter, setPriorityFilter, setTicketTypeFilter, setPage, clearError } = SupportSlice.actions;

export const selectFilteredTickets = (state) => {
    const { statusFilter, categoryFilter, priorityFilter, tickets } = state.tickets;
    return tickets.filter(s =>
        (statusFilter === 'All' || s.status === statusFilter.toLowerCase()) &&
        (categoryFilter === 'All' || s.category === categoryFilter) &&
        (priorityFilter === 'All' || s.priority === priorityFilter)
    );
};

export const selectSupportStats = (state) => state.tickets.stats;
export const selectSupportLoading = (state) => state.tickets.loading;
export const selectSupportError = (state) => state.tickets.error;
export const selectCurrentTicket = (state) => state.tickets.currentTicket;
export const selectCurrentTicketLoading = (state) => state.tickets.currentTicketLoading;
export const selectCurrentTicketError = (state) => state.tickets.currentTicketError;

export default SupportSlice.reducer;
