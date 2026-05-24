import express from "express";
import { protect } from "../middlewares/auth.js";
import { adminOnly } from "../middlewares/adminAuth.js";
import {
  getDashboard, getAllUsers, updateUserStatus,
  getAllGigs, getAllDisputes, resolveDispute,
  getAllPayments, sendAdminNotification,
} from "../controllers/adminController.js";

const router = express.Router();
router.use(protect, adminOnly);
router.get("/dashboard", getDashboard);
router.get("/users", getAllUsers);
router.put("/users/:id/status", updateUserStatus);
router.get("/gigs", getAllGigs);
router.get("/disputes", getAllDisputes);
router.put("/disputes/:id/resolve", resolveDispute);
router.get("/payments", getAllPayments);
router.post("/notify", sendAdminNotification);
export default router;
