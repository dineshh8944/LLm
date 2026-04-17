import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// ── Axios instance: base URL from .env, never hardcoded ───────────────────
const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
  timeout: 15000,                  // 15 s timeout — no silent hangs
  headers: { 'Content-Type': 'application/json' },
});

// ── Request interceptor: attach any auth token if present ──────────────────
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Response interceptor: normalise errors ─────────────────────────────────
API.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.detail ||
      err.response?.data?.message ||
      err.message ||
      'Unknown error';
    return Promise.reject(new Error(message));
  }
);

// ── Async thunks ───────────────────────────────────────────────────────────
export const fetchInteractions = createAsyncThunk(
  'interactions/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const res = await API.get('/interactions');
      return res.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const createInteraction = createAsyncThunk(
  'interactions/create',
  async (data, { rejectWithValue }) => {
    try {
      const res = await API.post('/interactions', data);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateInteraction = createAsyncThunk(
  'interactions/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await API.put(`/interactions/${id}`, data);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const deleteInteraction = createAsyncThunk(
  'interactions/delete',
  async (id, { rejectWithValue }) => {
    try {
      await API.delete(`/interactions/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ── Slice ──────────────────────────────────────────────────────────────────
const interactionsSlice = createSlice({
  name: 'interactions',
  initialState: { list: [], loading: false, error: null },
  reducers: {
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      // fetch
      .addCase(fetchInteractions.pending,   (state)          => { state.loading = true; state.error = null; })
      .addCase(fetchInteractions.fulfilled, (state, action)  => { state.loading = false; state.list = action.payload; })
      .addCase(fetchInteractions.rejected,  (state, action)  => { state.loading = false; state.error = action.payload; })
      // create
      .addCase(createInteraction.fulfilled, (state, action)  => { state.list.unshift(action.payload); })
      .addCase(createInteraction.rejected,  (state, action)  => { state.error = action.payload; })
      // update
      .addCase(updateInteraction.fulfilled, (state, action)  => {
        const idx = state.list.findIndex(i => i.id === action.payload.id);
        if (idx !== -1) state.list[idx] = action.payload;
      })
      .addCase(updateInteraction.rejected,  (state, action)  => { state.error = action.payload; })
      // delete
      .addCase(deleteInteraction.fulfilled, (state, action)  => {
        state.list = state.list.filter(i => i.id !== action.payload);
      })
      .addCase(deleteInteraction.rejected,  (state, action)  => { state.error = action.payload; });
  },
});

export const { clearError } = interactionsSlice.actions;
export default interactionsSlice.reducer;