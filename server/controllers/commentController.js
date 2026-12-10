import mongoose from "mongoose";
import Comment from "../models/Comment.js";
import Post from "../models/Post.js";

// Create comment
export const createComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    // Validate post ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID",
      });
    }

    // Validate content
    if (
      typeof content !== "string" ||
      !content.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Comment content is required",
      });
    }

    // Check whether post exists
    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    // Create comment
    const comment = await Comment.create({
      post: id,
      author: req.user._id,
      content: content.trim(),
    });

    // Populate author details
    await comment.populate(
      "author",
      "name username avatar"
    );

    return res.status(201).json({
      success: true,
      message: "Comment added successfully",
      comment,
    });

  } catch (error) {
    console.error("Create Comment Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// Get comments of a post
export const getComments = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate post ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID",
      });
    }

    // Check whether post exists
    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    // Retrieve comments
    const comments = await Comment.find({
      post: id,
    })
      .populate("author", "name username avatar")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      comments,
      totalComments: comments.length,
    });

  } catch (error) {
    console.error("Get Comments Error:", error.message);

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

      // Find associated posts
      const posts = await Post.find({ community: id })
        .select("_id")
        .session(session);

      const postIds = posts.map((post) => post._id);

      // Delete associated comments
      await Comment.deleteMany(
        { post: { $in: postIds } },
        { session }
      );

      // Delete associated posts
      await Post.deleteMany(
        { community: id },
        { session }
      );

      // Delete community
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