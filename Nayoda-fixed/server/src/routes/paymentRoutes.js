import express from "express";
import { protect } from "../middlewares/auth.js";
import { getPayments, initiatePayment, releaseEscrow, getPayment } from "../controllers/paymentController.js";

const router = express.Router();
router.use(protect);
router.get("/", getPayments);
router.post("/", initiatePayment);
router.get("/:id", getPayment);
router.put("/:id/release", releaseEscrow);
export default router;
