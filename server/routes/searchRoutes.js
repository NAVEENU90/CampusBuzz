import express from "express";
import { searchCampusBuzz } from "../controllers/searchController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, searchCampusBuzz);

export default router;