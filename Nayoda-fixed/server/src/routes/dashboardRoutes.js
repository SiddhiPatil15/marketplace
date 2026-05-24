import express from "express";

import authMiddleware from "../middlewares/authMiddleware.js";

import {
  getClientDashboard,
  getFreelancerDashboard,
} from "../controllers/dashboardController.js";

const router = express.Router();


// CLIENT DASHBOARD
router.get(
  "/client",
  authMiddleware,
  getClientDashboard
);


// FREELANCER DASHBOARD
router.get(
  "/freelancer",
  authMiddleware,
  getFreelancerDashboard
);

export default router;