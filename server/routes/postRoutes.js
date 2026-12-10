import express from "express";

import {
  createPost,
  getPosts,
  getPostById,
  deletePost,
  votePost,
} from "../controllers/postController.js";

import {
  createComment,
  getComments,
} from "../controllers/commentController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Post routes
router.post("/", protect, createPost);

router.get("/", protect, getPosts);

router.get("/:id", protect, getPostById);

router.delete("/:id", protect, deletePost);

// Voting route
router.patch("/:id/vote", protect, votePost);

// Comment routes
router.post("/:id/comments", protect, createComment);

router.get("/:id/comments", protect, getComments);

export default router;