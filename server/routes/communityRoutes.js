import express from "express";

import {
  createCommunity,
  getCommunities,
  getCommunityById,
  toggleMembership,
} from "../controllers/communityController.js";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, adminOnly, createCommunity);

router.get("/", protect, getCommunities);

router.get("/:id", protect, getCommunityById);

router.post("/:id/join", protect, toggleMembership);

export default router;