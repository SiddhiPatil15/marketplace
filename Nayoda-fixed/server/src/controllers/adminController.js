import User from "../models/User.js";
import Gig from "../models/Gig.js";
import Payment from "../models/Payment.js";
import Notification from "../models/Notification.js";
import Dispute from "../models/Dispute.js";
import AdminLog from "../models/AdminLog.js";
import { createNotification } from "./notificationController.js";

// Helper: log admin action
const logAction = async (adminId, action, targetType, targetId, details) => {
  try {
    await AdminLog.create({ admin: adminId, action, targetType, targetId, details });
  } catch (e) { console.error("Log error:", e); }
};

// GET dashboard overview
export const getDashboard = async (req, res) => {
  try {
    const [totalUsers, totalGigs, totalPayments, openDisputes, recentUsers, recentDisputes] = await Promise.all([
      User.countDocuments(),
      Gig.countDocuments(),
      Payment.countDocuments({ status: "completed" }),
      Dispute.countDocuments({ status: "open" }),
      User.find().sort({ createdAt: -1 }).limit(5).select("name email role createdAt"),
      Dispute.find({ status: "open" }).sort({ createdAt: -1 }).limit(5).populate("gig", "title").populate("raisedBy", "name"),
    ]);

    const totalRevenue = await Payment.aggregate([
      { $match: { status: "completed" } },
      { $group: { _id: null, total: { $sum: "$fees.platform" } } },
    ]);

    res.status(200).json({
      success: true,
      dashboard: {
        stats: {
          totalUsers,
          totalGigs,
          totalPayments,
          openDisputes,
          platformRevenue: totalRevenue[0]?.total || 0,
        },
        recentUsers,
        recentDisputes,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET all users
export const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, role, status, search } = req.query;
    const skip = (page - 1) * limit;

    const query = {};
    if (role) query.role = role;
    if (status) query.status = status;
    if (search) query.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];

    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).select("-password"),
      User.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      users,
      pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// SUSPEND / ACTIVATE user
export const updateUserStatus = async (req, res) => {
  try {
    const { status, reason } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { status }, { new: true }).select("-password");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    await logAction(req.user.id, `user_${status}`, "User", user._id, { reason });

    // Notify user
    await createNotification({
      userId: user._id,
      type: "admin_alert",
      title: status === "suspended" ? "Account Suspended" : "Account Activated",
      message: reason || (status === "suspended" ? "Your account has been suspended." : "Your account has been activated."),
      priority: "urgent",
    });

    res.status(200).json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET all gigs (admin view)
export const getAllGigs = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const skip = (page - 1) * limit;
    const query = status ? { status } : {};

    const [gigs, total] = await Promise.all([
      Gig.find(query).populate("client", "name email").sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Gig.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      gigs,
      pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET all disputes
export const getAllDisputes = async (req, res) => {
  try {
    const { status } = req.query;
    const query = status ? { status } : {};

    const disputes = await Dispute.find(query)
      .populate("gig", "title")
      .populate("raisedBy", "name email role")
      .populate("raisedAgainst", "name email role")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, disputes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// RESOLVE dispute
export const resolveDispute = async (req, res) => {
  try {
    const { resolution, favorOf, reason } = req.body;
    const dispute = await Dispute.findById(req.params.id)
      .populate("gig")
      .populate("raisedBy", "name")
      .populate("raisedAgainst", "name");

    if (!dispute) return res.status(404).json({ success: false, message: "Dispute not found" });

    dispute.status = "resolved";
    dispute.resolution = resolution;
    dispute.resolvedBy = req.user.id;
    dispute.resolvedAt = new Date();
    await dispute.save();

    await logAction(req.user.id, "dispute_resolved", "Dispute", dispute._id, { resolution, favorOf, reason });

    // Notify both parties
    const winnerMsg = `The dispute for "${dispute.gig?.title}" has been resolved in your favor.`;
    const loserMsg = `The dispute for "${dispute.gig?.title}" was resolved against you.`;

    await createNotification({ userId: dispute.raisedBy._id, type: "dispute_resolved", title: "Dispute Resolved", message: favorOf === "raisedBy" ? winnerMsg : loserMsg, priority: "high" });
    await createNotification({ userId: dispute.raisedAgainst._id, type: "dispute_resolved", title: "Dispute Resolved", message: favorOf === "raisedAgainst" ? winnerMsg : loserMsg, priority: "high" });

    res.status(200).json({ success: true, dispute });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET all payments (admin)
export const getAllPayments = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const skip = (page - 1) * limit;
    const query = status ? { status } : {};

    const [payments, total] = await Promise.all([
      Payment.find(query)
        .populate("gig", "title")
        .populate("client", "name email")
        .populate("freelancer", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Payment.countDocuments(query),
    ]);

    const stats = await Payment.aggregate([
      { $group: { _id: "$status", total: { $sum: "$amount" }, count: { $sum: 1 } } },
    ]);

    res.status(200).json({ success: true, payments, stats, pagination: { page: Number(page), limit: Number(limit), total } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// SEND admin notification to user
export const sendAdminNotification = async (req, res) => {
  try {
    const { userId, title, message, priority = "medium" } = req.body;
    const notification = await createNotification({ userId, type: "admin_alert", title, message, priority });
    await logAction(req.user.id, "admin_notification_sent", "User", userId, { title });
    res.status(201).json({ success: true, notification });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
