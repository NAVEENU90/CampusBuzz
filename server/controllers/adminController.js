import mongoose from "mongoose";

import User from "../models/User.js";
import Post from "../models/Post.js";
import Community from "../models/Community.js";
import Comment from "../models/Comment.js";

// Get dashboard statistics
export const getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalPosts,
      totalCommunities,
      totalComments,
      blockedUsers,
    ] = await Promise.all([
      User.countDocuments({ role: "student" }),
      Post.countDocuments(),
      Community.countDocuments(),
      Comment.countDocuments(),
      User.countDocuments({
        role: "student",
        isBlocked: true,
      }),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalPosts,
        totalCommunities,
        totalComments,
        blockedUsers,
        activeUsers: totalUsers - blockedUsers,
      },
    });

  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// Get all users
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      users,
      totalUsers: users.length,
    });

  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// Block or unblock a student
export const toggleBlockUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Prevent blocking admin accounts
    if (user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin accounts cannot be blocked",
      });
    }

    const updatedUser = await User.findOneAndUpdate(
      { _id: id, role: "student" },
      [
        {
          $set: {
            isBlocked: { $not: ["$isBlocked"] },
          },
        },
      ],
      {
        new: true,
        updatePipeline: true,
      }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: updatedUser.isBlocked
        ? "User blocked successfully"
        : "User unblocked successfully",
      user: updatedUser,
    });

  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// Get all posts for moderation
export const getAllPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("author", "name username avatar")
      .populate("community", "name slug icon")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      posts,
      totalPosts: posts.length,
    });

  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};