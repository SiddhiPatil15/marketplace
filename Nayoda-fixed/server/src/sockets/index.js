import Message from '../models/Chat.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';

const onlineUsers = new Map();

export const initializeSocket = (io) => {
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // User comes online
    socket.on('user_online', async (userId) => {
      onlineUsers.set(userId, socket.id);
      socket.userId = userId;

      // Update user's online status
      await User.findByIdAndUpdate(userId, { lastLogin: new Date() });

      // Notify friends/contacts about online status
      socket.broadcast.emit('user_status_change', {
        userId,
        status: 'online'
      });
    });

    // Join conversation room
    socket.on('join_conversation', (conversationId) => {
      socket.join(conversationId);
      console.log(`User ${socket.userId} joined conversation ${conversationId}`);
    });

    // Leave conversation room
    socket.on('leave_conversation', (conversationId) => {
      socket.leave(conversationId);
      console.log(`User ${socket.userId} left conversation ${conversationId}`);
    });

    // Send message
    socket.on('send_message', async (data) => {
      try {
        const { conversationId, receiverId, content, messageType, attachments } = data;

        // Save message to database
        const message = new Message({
          conversationId,
          sender: socket.userId,
          receiver: receiverId,
          content,
          messageType: messageType || 'text',
          attachments: attachments || []
        });

        await message.save();

        // Emit to conversation room
        io.to(conversationId).emit('receive_message', {
          ...message.toObject(),
          sender: socket.userId
        });

        // Create notification
const notification = new Notification({
  user: receiverId,
  type: 'new_message',
  title: 'New Message',
  message: `You have a new message`,
  data: {
    conversationId,
    messageId: message._id
  }
});

await notification.save();

// Emit realtime notification
io.to(receiverId.toString()).emit('new_notification', {
  _id: notification._id,
  title: notification.title,
  message: notification.message,
  type: notification.type,
  createdAt: notification.createdAt,
  data: notification.data
});

console.log(`📢 Notification sent to user ${receiverId}`);
        // Emit typing stop
        socket.to(conversationId).emit('typing_stop', { userId: socket.userId });

      } catch (error) {
        console.error('Send message error:', error);
        socket.emit('message_error', { error: 'Failed to send message' });
      }
    });

    // Typing indicators
    socket.on('typing_start', (data) => {
      const { conversationId } = data;
      socket.to(conversationId).emit('typing_start', {
        userId: socket.userId,
        conversationId
      });
    });

    socket.on('typing_stop', (data) => {
      const { conversationId } = data;
      socket.to(conversationId).emit('typing_stop', {
        userId: socket.userId,
        conversationId
      });
    });

    // Mark messages as read
    socket.on('mark_read', async (data) => {
      try {
        const { conversationId, messageIds } = data;

        await Message.updateMany(
          {
            _id: { $in: messageIds },
            receiver: socket.userId
          },
          {
            isRead: true,
            readAt: new Date()
          }
        );

        // Notify sender that messages were read
        socket.to(conversationId).emit('messages_read', {
          messageIds,
          readBy: socket.userId
        });

      } catch (error) {
        console.error('Mark read error:', error);
      }
    });

    // Real-time notifications
    socket.on('join_notifications', (userId) => {
      socket.join(userId);
      console.log(`✅ User ${userId} joined notifications room with socket ${socket.id}`);
    });

    // Proposal updates
    socket.on('proposal_update', (data) => {
      const { gigId, freelancerId, status } = data;
      io.to(freelancerId).emit('proposal_status_update', {
        gigId,
        status
      });
    });

    // Payment updates
    socket.on('payment_update', (data) => {
      const { userId, paymentId, status } = data;
      io.to(userId).emit('payment_status_update', {
        paymentId,
        status
      });
    });

    // Admin alerts
    socket.on('admin_alert', (data) => {
      const { userId, message, type } = data;
      io.to(userId).emit('admin_notification', {
        message,
        type,
        timestamp: new Date()
      });
    });

    // User disconnects
    socket.on('disconnect', () => {
      if (socket.userId) {
        onlineUsers.delete(socket.userId);

        // Notify others about offline status
        socket.broadcast.emit('user_status_change', {
          userId: socket.userId,
          status: 'offline'
        });

        console.log('User disconnected:', socket.userId);
      }
    });

    // Error handling
    socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  });
};