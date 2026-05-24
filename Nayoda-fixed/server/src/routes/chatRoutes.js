import express from "express";
import authMiddleware from "../middlewares/auth.js";

const router = express.Router();

// Protect all chat routes
router.use(authMiddleware);

router.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Chat routes working",
  });
});

export default router;