import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// FETCH MESSAGES
export const fetchMessages = createAsyncThunk(
  'chat/fetchMessages',
  async ({ conversationId, page = 1 }, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth?.token;

      const response = await axios.get(
        `${API_URL}/messages/${conversationId}`,
        {
          params: {
            page,
            limit: 50,
          },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          'Failed to fetch messages'
      );
    }
  }
);

// SEND MESSAGE
export const sendMessage = createAsyncThunk(
  'chat/sendMessage',
  async (messageData, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth?.token;

      const response = await axios.post(
        `${API_URL}/messages`,
        messageData,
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
          'Failed to send message'
      );
    }
  }
);

// MARK READ
export const markMessagesRead = createAsyncThunk(
  'chat/markMessagesRead',
  async (
    { conversationId, messageIds },
    { getState, rejectWithValue }
  ) => {
    try {
      const token = getState().auth?.token;

      await axios.put(
        `${API_URL}/messages/read`,
        {
          conversationId,
          messageIds,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return {
        conversationId,
        messageIds,
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          'Failed to mark messages read'
      );
    }
  }
);

const chatSlice = createSlice({
  name: 'chat',

  initialState: {
    conversations: [],
    currentConversation: null,
    messages: [],

    // FIXED
    onlineUsers: [],

    // FIXED
    typingUsers: [],

    unreadCounts: {},

    isLoading: false,
    error: null,
  },

  reducers: {
    setCurrentConversation: (state, action) => {
      state.currentConversation = action.payload;
    },

    addMessage: (state, action) => {
      const message = action.payload;

      const conversationId = message.conversationId;

      // prevent duplicate messages
      const exists = state.messages.find(
        (m) => m._id === message._id
      );

      if (!exists) {
        if (state.currentConversation === conversationId) {
          state.messages.push(message);
        }

        if (
          state.currentConversation !== conversationId
        ) {
          state.unreadCounts[conversationId] =
            (state.unreadCounts[conversationId] || 0) + 1;
        }
      }
    },

    updateMessageStatus: (state, action) => {
      const { messageId, status } = action.payload;

      const message = state.messages.find(
        (m) => m._id === messageId
      );

      if (message) {
        message.status = status;
      }
    },

    // ONLINE USERS
    setOnlineUsers: (state, action) => {
      state.onlineUsers = action.payload || [];
    },

    addOnlineUser: (state, action) => {
      const userId = action.payload;

      if (!state.onlineUsers.includes(userId)) {
        state.onlineUsers.push(userId);
      }
    },

    removeOnlineUser: (state, action) => {
      const userId = action.payload;

      state.onlineUsers =
        state.onlineUsers.filter(
          (id) => id !== userId
        );
    },

    // TYPING USERS
    setTypingUsers: (state, action) => {
      state.typingUsers = action.payload || [];
    },

    addTypingUser: (state, action) => {
      const userId = action.payload;

      if (!state.typingUsers.includes(userId)) {
        state.typingUsers.push(userId);
      }
    },

    removeTypingUser: (state, action) => {
      const userId = action.payload;

      state.typingUsers =
        state.typingUsers.filter(
          (id) => id !== userId
        );
    },

    // UNREAD
    updateUnreadCount: (state, action) => {
      const { conversationId, count } =
        action.payload;

      state.unreadCounts[conversationId] = count;
    },

    decrementUnreadCount: (state, action) => {
      const { conversationId } = action.payload;

      if (
        state.unreadCounts[conversationId] > 0
      ) {
        state.unreadCounts[conversationId] -= 1;
      }
    },

    clearUnreadCount: (state, action) => {
      const { conversationId } = action.payload;

      state.unreadCounts[conversationId] = 0;
    },

    clearError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // FETCH MESSAGES
      .addCase(fetchMessages.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })

      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.isLoading = false;

        state.messages =
          action.payload.messages || [];
      })

      .addCase(fetchMessages.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // SEND MESSAGE
      .addCase(sendMessage.fulfilled, (state, action) => {
        const exists = state.messages.find(
          (m) => m._id === action.payload._id
        );

        if (!exists) {
          state.messages.push(action.payload);
        }
      })

      // MARK READ
      .addCase(markMessagesRead.fulfilled, (state, action) => {
        const { conversationId, messageIds } =
          action.payload;

        state.messages.forEach((message) => {
          if (messageIds.includes(message._id)) {
            message.isRead = true;
            message.readAt = new Date().toISOString();
          }
        });

        state.unreadCounts[conversationId] = 0;
      });
  },
});

export const {
  setCurrentConversation,
  addMessage,
  updateMessageStatus,

  setOnlineUsers,
  addOnlineUser,
  removeOnlineUser,

  setTypingUsers,
  addTypingUser,
  removeTypingUser,

  updateUnreadCount,
  decrementUnreadCount,
  clearUnreadCount,

  clearError,
} = chatSlice.actions;

export default chatSlice.reducer;