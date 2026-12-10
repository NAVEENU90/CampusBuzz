import mongoose from "mongoose";
import Post from "../models/Post.js";
import Community from "../models/Community.js";
import Comment from "../models/Comment.js";

// Create post
export const createPost = async (req, res) => {
  try {
    const { title, content, community, image } = req.body;

    if (
      typeof title !== "string" ||
      typeof content !== "string" ||
      !title.trim() ||
      !content.trim() ||
      !community
    ) {
      return res.status(400).json({
        success: false,
        message: "Title, content and community are required",
      });
    }

    if (!mongoose.isValidObjectId(community)) {
      return res.status(400).json({
        success: false,
        message: "Invalid community ID",
      });
    }

    const existingCommunity = await Community.findById(community);

    if (!existingCommunity) {
      return res.status(404).json({
        success: false,
        message: "Community not found",
      });
    }

    // Check community membership
    const isMember = existingCommunity.members.some(
      (member) => member.toString() === req.user._id.toString()
    );

    if (!isMember) {
      return res.status(403).json({
        success: false,
        message: "Join the community before creating a post",
      });
    }

    const post = await Post.create({
      title: title.trim(),
      content: content.trim(),
      image: typeof image === "string" ? image : "",
      community,
      author: req.user._id,
    });

    await post.populate([
      { path: "author", select: "name username avatar" },
      { path: "community", select: "name slug icon" },
    ]);

    return res.status(201).json({
      success: true,
      message: "Post created successfully",
      post,
    });

  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// Get all posts
export const getPosts = async (req, res) => {
  try {
    const { community, sort = "new" } = req.query;

    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = 10;
    const skip = (page - 1) * limit;

    const filter = {};

    if (community) {
      if (!mongoose.isValidObjectId(community)) {
        return res.status(400).json({
          success: false,
          message: "Invalid community ID",
        });
      }

      filter.community = new mongoose.Types.ObjectId(community);
    }

    const sortOrder =
      sort === "top"
        ? { score: -1, createdAt: -1, _id: -1 }
        : { createdAt: -1, _id: -1 };

    const posts = await Post.aggregate([
      { $match: filter },
      {
        $addFields: {
          score: {
            $subtract: [
              { $size: "$upvotes" },
              { $size: "$downvotes" },
            ],
          },
        },
      },
      { $sort: sortOrder },
      { $skip: skip },
      { $limit: limit },
    ]);

    await Post.populate(posts, [
      { path: "author", select: "name username avatar" },
      { path: "community", select: "name slug icon" },
    ]);

    const totalPosts = await Post.countDocuments(filter);

    return res.status(200).json({
      success: true,
      posts,
      currentPage: page,
      totalPages: Math.ceil(totalPosts / limit),
      totalPosts,
    });

  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// Get single post
export const getPostById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID",
      });
    }

    const post = await Post.findById(id)
      .populate("author", "name username avatar")
      .populate("community", "name slug icon");

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    return res.status(200).json({
      success: true,
      post: {
        ...post.toObject(),
        score: post.upvotes.length - post.downvotes.length,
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


// Delete post
export const deletePost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID",
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const isOwner =
      post.author.toString() === req.user._id.toString();

    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this post",
      });
    }

    // Delete associated comments and post together
    await mongoose.connection.transaction(async (session) => {
      await Comment.deleteMany({ post: id }, { session });
      await Post.deleteOne({ _id: id }, { session });
    });

    return res.status(200).json({
      success: true,
      message: "Post deleted successfully",
    });

  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Vote on a post
export const votePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { value } = req.body;
    const userId = req.user._id;

    // Validate post ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID",
      });
    }

    // Validate vote value
    if (![1, -1, 0].includes(value)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vote value",
      });
    }

    // Remove previous votes
    const removeUpvote = {
      $setDifference: ["$upvotes", [userId]],
    };

    const removeDownvote = {
      $setDifference: ["$downvotes", [userId]],
    };

    // Update votes atomically
    const post = await Post.findByIdAndUpdate(
      id,
      [
        {
          $set: {
            upvotes:
              value === 1
                ? { $setUnion: [removeUpvote, [userId]] }
                : removeUpvote,

            downvotes:
              value === -1
                ? { $setUnion: [removeDownvote, [userId]] }
                : removeDownvote,
          },
        },
      ],
      { new: true, updatePipeline: true }
    );

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Vote updated successfully",
      score: post.upvotes.length - post.downvotes.length,
      upvotes: post.upvotes.length,
      downvotes: post.downvotes.length,
      userVote: value,
    });

  } catch (error) {
    console.error("Voting Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};