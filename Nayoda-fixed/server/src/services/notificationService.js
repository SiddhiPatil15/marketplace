import Notification from "../models/Notification.js";

// Global reference to io instance
let ioInstance = null;

export const setIOInstance = (io) => {
  ioInstance = io;
};

/**
 * Create a notification and emit it via Socket.io in real-time
 * @param {Object} params - Notification parameters
 * @param {String} params.userId - User ID who receives the notification
 * @param {String} params.type - Notification type (proposal_accepted, payment_received, etc.)
 * @param {String} params.title - Notification title
 * @param {String} params.message - Notification message
 * @param {Object} params.data - Additional data (gigId, proposalId, etc.)
 * @param {String} params.priority - Priority level (low, medium, high, urgent)
 * @returns {Promise<Object>} Created notification
 */
export const createAndEmitNotification = async (params) => {
  const { userId, type, title, message, data = {}, priority = "medium" } = params;

  try {
    // Save notification to database
    const notification = await Notification.create({
      user: userId,
      type,
      title,
      message,
      data,
      priority,
    });

    console.log(`📌 Notification created in DB:`, {
      userId,
      type,
      title,
      notificationId: notification._id,
    });

    // Emit notification in real-time via Socket.io
    if (ioInstance) {
      console.log(`🔊 Emitting notification to user room: ${userId}`);
      ioInstance.to(userId).emit("notification", notification);
      console.log(`✅ Notification emitted successfully`);
    } else {
      console.warn("⚠️ io instance not available for notification emission");
    }

    return notification;
  } catch (error) {
    console.error("❌ Error creating/emitting notification:", error);
    throw error;
  }
};

/**
 * Create multiple notifications for different users
 */
export const createAndEmitNotifications = async (notificationsList) => {
  try {
    const notifications = await Promise.all(
      notificationsList.map(notif => createAndEmitNotification(notif))
    );
    return notifications;
  } catch (error) {
    console.error("Error creating multiple notifications:", error);
    throw error;
  }
};

export default {
  createAndEmitNotification,
  createAndEmitNotifications,
};
