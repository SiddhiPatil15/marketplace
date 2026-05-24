import express from "express";

import {
  createGig,
  getGigs,
  getGigById,
  updateGig,
  deleteGig,
} from "../controllers/gigController.js";

import authMiddleware from "../middlewares/authMiddleware.js";

const router = express.Router();


// CREATE GIG
router.post("/", authMiddleware, createGig);


// GET ALL GIGS
router.get("/", getGigs);


// GET SINGLE GIG
router.get("/:id", getGigById);


// UPDATE GIG
router.put("/:id", authMiddleware, updateGig);


// DELETE GIG
router.delete("/:id", authMiddleware, deleteGig);

export default router;