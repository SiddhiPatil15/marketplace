import Payment from "../models/Payment.js";
import { createAndEmitNotification } from "../services/notificationService.js";

// GET user's payments
export const getPayments = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, role } = req.query;
    const skip = (page - 1) * limit;

    const query = role === "client" ? { client: req.user.id } : { freelancer: req.user.id };
    if (status) query.status = status;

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

    // Summary stats
    const allPayments = await Payment.find(query);
    const totalEarned = allPayments.filter(p => p.status === "completed").reduce((s, p) => s + p.amount, 0);
    const inEscrow = allPayments.filter(p => p.status === "processing" && p.escrow?.isHeld).reduce((s, p) => s + p.amount, 0);

    res.status(200).json({
      success: true,
      payments,
      stats: { totalEarned, inEscrow },
      pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// INITIATE payment (client pays for gig)
export const initiatePayment = async (req, res) => {
  try {
    const { gigId, freelancerId, amount, currency = "INR", paymentMethod } = req.body;

    const transactionId = `TXN${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    const payment = await Payment.create({
      gig: gigId,
      client: req.user.id,
      freelancer: freelancerId,
      amount,
      currency,
      paymentMethod,
      transactionId,
      status: "pending",
      escrow: { isHeld: true },
    });

    // Notify freelancer
    await createAndEmitNotification({
      userId: freelancerId,
      type: "payment_received",
      title: "Payment Initiated",
      message: `A payment of ${currency} ${amount} has been initiated and placed in escrow.`,
      data: { paymentId: payment._id, gigId },
      priority: "high",
    });

    res.status(201).json({ success: true, payment, transactionId });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// RELEASE escrow (client releases payment to freelancer)
export const releaseEscrow = async (req, res) => {
  try {
    const payment = await Payment.findOne({ _id: req.params.id, client: req.user.id });
    if (!payment) return res.status(404).json({ success: false, message: "Payment not found" });
    if (!payment.escrow?.isHeld) return res.status(400).json({ success: false, message: "Payment already released" });

    payment.status = "completed";
    payment.escrow.isHeld = false;
    payment.escrow.releasedAt = new Date();
    payment.escrow.releaseReason = req.body.reason || "Work approved";
    await payment.save();

    // Notify freelancer
    await createAndEmitNotification({
      userId: payment.freelancer,
      type: "payment_released",
      title: "Payment Released! 🎉",
      message: `${payment.currency} ${payment.amount.toLocaleString()} has been released to your account.`,
      data: { paymentId: payment._id },
      priority: "high",
    });

    res.status(200).json({ success: true, payment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET single payment
export const getPayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate("gig", "title description")
      .populate("client", "name email")
      .populate("freelancer", "name email");

    if (!payment) return res.status(404).json({ success: false, message: "Payment not found" });

    const isAuthorized = payment.client._id.toString() === req.user.id ||
      payment.freelancer._id.toString() === req.user.id;
    if (!isAuthorized) return res.status(403).json({ success: false, message: "Not authorized" });

    res.status(200).json({ success: true, payment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
