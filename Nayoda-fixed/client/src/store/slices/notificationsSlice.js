import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// FETCH NOTIFICATIONS
export const fetchNotifications = createAsyncThunk(
  "notifications/fetchNotifications",
  async (params = {}, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth?.token;

      if (!token) {
        return rejectWithValue("No token found");
      }

      const response = await axios.get(
        `${API_URL}/notifications`,
        {
          params,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          "Failed to fetch notifications"
      );
    }
  }
);

// MARK READ
export const markNotificationRead = createAsyncThunk(
  "notifications/markRead",
  async (notificationId, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth?.token;

      const response = await axios.put(
        `${API_URL}/notifications/${notificationId}/read`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          "Failed to mark notification read"
      );
    }
  }
);

// MARK ALL READ
export const markAllNotificationsRead = createAsyncThunk(
  "notifications/markAllRead",
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth?.token;

      const response = await axios.put(
        `${API_URL}/notifications/read-all`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          "Failed to mark all notifications read"
      );
    }
  }
);

// DELETE
export const deleteNotification = createAsyncThunk(
  "notifications/delete",
  async (notificationId, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth?.token;

      await axios.delete(
        `${API_URL}/notifications/${notificationId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return notificationId;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          "Failed to delete notification"
      );
    }
  }
);

const notificationsSlice = createSlice({
  name: "notifications",

  initialState: {
    notifications: [],
    unreadCount: 0,

    pagination: {
      page: 1,
      limit: 20,
      total: 0,
      totalPages: 0,
    },

    isLoading: false,
    error: null,
  },

  reducers: {
    addNotification: (state, action) => {
      const exists = state.notifications.find(
        n => n._id === action.payload._id
      );

      if (!exists) {
        state.notifications.unshift(action.payload);

        if (!action.payload.isRead) {
          state.unreadCount += 1;
        }
      }
    },

    clearError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // FETCH
      .addCase(fetchNotifications.pending, (state) => {
        state.isLoading = true;
      })

      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.isLoading = false;

        state.notifications =
          action.payload.notifications || [];

        state.unreadCount =
          action.payload.unreadCount || 0;

        state.pagination =
          action.payload.pagination || state.pagination;
      })

      .addCase(fetchNotifications.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // MARK READ
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        const notification = state.notifications.find(
          n => n._id === action.payload._id
        );

        if (notification && !notification.isRead) {
          notification.isRead = true;

          state.unreadCount = Math.max(
            0,
            state.unreadCount - 1
          );
        }
      })

      // MARK ALL
      .addCase(markAllNotificationsRead.fulfilled, (state) => {
        state.notifications.forEach((n) => {
          n.isRead = true;
        });

        state.unreadCount = 0;
      })

      // DELETE
      .addCase(deleteNotification.fulfilled, (state, action) => {
        state.notifications =
          state.notifications.filter(
            n => n._id !== action.payload
          );
      });
  },
});

export const {
  addNotification,
  clearError,
} = notificationsSlice.actions;

export default notificationsSlice.reducer;