import Post from "../models/Post.js";
import Community from "../models/Community.js";

export const searchCampusBuzz = async (req, res) => {
  try {
    const query = req.query.q;

    if (
      typeof query !== "string" ||
      query.trim().length < 2
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter at least 2 characters",
      });
    }

    if (query.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Search query is too long",
      });
    }

    const escapedQuery = query
      .trim()
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const searchRegex = new RegExp(escapedQuery, "i");

    const [posts, communities] = await Promise.all([
      Post.find({
        $or: [
          { title: searchRegex },
          { content: searchRegex },
        ],
      })
        .select("title community")
        .populate("community", "name icon")
        .sort({ createdAt: -1 })
        .limit(5),

      Community.find({
        name: searchRegex,
      })
        .select("name icon members")
        .limit(5),
    ]);

    return res.status(200).json({
      success: true,
      posts,
      communities,
    });
  } catch (error) {
    console.error("Search error:", error);

    return res.status(500).json({
      success: false,
      message: "Search failed",
    });
  }
};