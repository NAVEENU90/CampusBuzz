import express from "express";

import { getAnalytics } from "../controllers/analyticsController.js";
import {
  getDashboardStats,
  getAllUsers,
  toggleBlockUser,
  getAllPosts,
} from "../controllers/adminController.js";

import {
  createCommunity,
  updateCommunity,
  deleteCommunity,
} from "../controllers/communityController.js";

import { deletePost } from "../controllers/postController.js";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Protect all admin routes
router.use(protect, adminOnly);

// Dashboard
router.get("/stats", getDashboardStats);
router.get("/analytics", getAnalytics);

// User management
router.get("/users", getAllUsers);
router.patch("/users/:id/block", toggleBlockUser);

// Post management
router.get("/posts", getAllPosts);
router.delete("/posts/:id", deletePost);

// Community management
router.post("/communities", createCommunity);
router.patch("/communities/:id", updateCommunity);
router.delete("/communities/:id", deleteCommunity);

export default router;