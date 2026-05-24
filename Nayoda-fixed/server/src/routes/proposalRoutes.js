import express from "express";

import {
  createProposal,
  acceptProposal,
  getGigProposals,
} from "../controllers/proposalController.js";

import authMiddleware from "../middlewares/authMiddleware.js";

const router = express.Router();

// CREATE PROPOSAL
router.post("/", authMiddleware, createProposal);

// GET GIG PROPOSALS — /proposals/gig/:gigId
router.get("/gig/:gigId", authMiddleware, getGigProposals);

// ACCEPT PROPOSAL
router.put("/accept/:id", authMiddleware, acceptProposal);

export default router;
