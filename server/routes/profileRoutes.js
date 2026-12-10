import express from "express";

import {
  updateProfile,
  changePassword,
} from "../controllers/profileController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.patch("/", updateProfile);

router.patch("/password", changePassword);

export default router;