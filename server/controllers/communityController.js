import mongoose from "mongoose";
import Community from "../models/Community.js";
import Post from "../models/Post.js";
import Comment from "../models/Comment.js";

// Create community
export const createCommunity = async (req, res) => {
  try {
    const { name, description, icon } = req.body;

    if (
      typeof name !== "string" ||
      typeof description !== "string" ||
      !name.trim() ||
      !description.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Name and description are required",
      });
    }

    // Generate slug
    const slug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    if (!slug) {
      return res.status(400).json({
        success: false,
        message: "Invalid community name",
      });
    }

    // Check existing community
    const existingCommunity = await Community.findOne({
      slug,
    });

    if (existingCommunity) {
      return res.status(409).json({
        success: false,
        message: "Community already exists",
      });
    }

    // Create community
    const community = await Community.create({
      name: name.trim(),
      slug,
      description: description.trim(),
      icon: typeof icon === "string" ? icon : "",
      createdBy: req.user._id,
      members: [req.user._id],
    });

    return res.status(201).json({
      success: true,
      message: "Community created successfully",
      community,
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Community already exists",
      });
    }

    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// Get all communities
export const getCommunities = async (req, res) => {
  try {
    const communities = await Community.find()
      .populate("createdBy", "name username avatar")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      communities,
    });

  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// Get single community
export const getCommunityById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid community ID",
      });
    }

    const community = await Community.findById(id)
      .populate("createdBy", "name username avatar");

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found",
      });
    }

    return res.status(200).json({
      success: true,
      community,
    });

  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// Join or leave community
export const toggleMembership = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid community ID",
      });
    }

    const community = await Community.findById(id);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found",
      });
    }

    const isMember = community.members.some(
      (member) => member.toString() === userId.toString()
    );

    const updatedCommunity =
      await Community.findByIdAndUpdate(
        id,
        isMember
          ? { $pull: { members: userId } }
          : { $addToSet: { members: userId } },
        { new: true }
      );

    if (!updatedCommunity) {
      return res.status(404).json({
        success: false,
        message: "Community not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: isMember
        ? "Community left successfully"
        : "Community joined successfully",
      isMember: !isMember,
      community: updatedCommunity,
    });

  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Delete community
export const deleteCommunity = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid community ID",
      });
    }

    let deleted = false;

    await mongoose.connection.transaction(async (session) => {
      deleted = false;

      const community = await Community.findById(id)
        .session(session);

      if (!community) {
        return;
      }

      const posts = await Post.find({ community: id })
        .select("_id")
        .session(session);

      const postIds = posts.map((post) => post._id);

      await Comment.deleteMany(
        { post: { $in: postIds } },
        { session }
      );

      await Post.deleteMany(
        { community: id },
        { session }
      );

      await Community.deleteOne(
        { _id: id },
        { session }
      );

      deleted = true;
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Community not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Community deleted successfully",
    });

  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Update community
export const updateCommunity = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, icon } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid community ID",
      });
    }

    if (
      typeof name !== "string" ||
      typeof description !== "string" ||
      !name.trim() ||
      !description.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Name and description are required",
      });
    }

    const slug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    if (!slug) {
      return res.status(400).json({
        success: false,
        message: "Invalid community name",
      });
    }

    const existingCommunity = await Community.findOne({
      slug,
      _id: { $ne: id },
    });

    if (existingCommunity) {
      return res.status(409).json({
        success: false,
        message: "Community already exists",
      });
    }

    const updates = {
      name: name.trim(),
      description: description.trim(),
      slug,
    };

    if (typeof icon === "string") {
      updates.icon = icon;
    }

    const community = await Community.findByIdAndUpdate(
      id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Community updated successfully",
      community,
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Community already exists",
      });
    }

    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};