import User from "../models/User.js";
import Post from "../models/Post.js";
import Comment from "../models/Comment.js";
import Community from "../models/Community.js";

const TIMEZONE = "Asia/Kolkata";

const getDailyCounts = (Model, startDate, endDate, filter = {}) => {
  return Model.aggregate([
    {
      $match: {
        ...filter,
        createdAt: {
          $gte: startDate,
          $lt: endDate,
        },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: {
            format: "%Y-%m-%d",
            date: "$createdAt",
            timezone: TIMEZONE,
          },
        },
        count: { $sum: 1 },
      },
    },
    {
      $sort: { _id: 1 },
    },
  ]);
};

export const getAnalytics = async (req, res) => {
  try {
    const days = Number(req.query.days || 7);

    if (![7, 30, 90].includes(days)) {
      return res.status(400).json({
        success: false,
        message: "Days must be 7, 30 or 90",
      });
    }

    // Calculate calendar dates in Indian Standard Time

    const offset = 330 * 60 * 1000;

    const today = new Date(Date.now() + offset);

    today.setUTCHours(0, 0, 0, 0);

    const start = new Date(today);

    start.setUTCDate(start.getUTCDate() - days + 1);

    const end = new Date(today);

    end.setUTCDate(end.getUTCDate() + 1);

    const startDate = new Date(start.getTime() - offset);
    const endDate = new Date(end.getTime() - offset);

    // Execute database queries in parallel

    const [
      dailyStudents,
      dailyPosts,
      dailyComments,
      dailyCommunities,
      studentStatus,
      topCommunities,
      recentStudents,
      recentPosts,
      recentCommunities,
    ] = await Promise.all([
      getDailyCounts(User, startDate, endDate, {
        role: "student",
      }),

      getDailyCounts(Post, startDate, endDate),

      getDailyCounts(Comment, startDate, endDate),

      getDailyCounts(Community, startDate, endDate),

      User.aggregate([
        {
          $match: { role: "student" },
        },
        {
          $group: {
            _id: "$isBlocked",
            count: { $sum: 1 },
          },
        },
      ]),

      Community.aggregate([
        {
          $project: {
            name: 1,
            slug: 1,
            memberCount: {
              $size: {
                $ifNull: ["$members", []],
              },
            },
          },
        },
        {
          $sort: {
            memberCount: -1,
            name: 1,
          },
        },
        {
          $limit: 5,
        },
      ]),

      User.find({ role: "student" })
        .select("name username avatar createdAt")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),

      Post.find()
        .select("title author community createdAt")
        .populate("author", "name username")
        .populate("community", "name slug")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),

      Community.find()
        .select("name slug createdAt")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    // Convert aggregation results into lookup maps

    const toMap = (items) =>
      new Map(
        items.map((item) => [item._id, item.count])
      );

    const studentMap = toMap(dailyStudents);
    const postMap = toMap(dailyPosts);
    const commentMap = toMap(dailyComments);
    const communityMap = toMap(dailyCommunities);

    // Fill missing dates with zero

    const activity = Array.from(
      { length: days },
      (_, index) => {
        const date = new Date(start);

        date.setUTCDate(date.getUTCDate() + index);

        const key = date.toISOString().slice(0, 10);

        return {
          date: key,
          students: studentMap.get(key) || 0,
          posts: postMap.get(key) || 0,
          comments: commentMap.get(key) || 0,
          communities: communityMap.get(key) || 0,
        };
      }
    );

    // Student account status

    const blocked =
      studentStatus.find((item) => item._id === true)
        ?.count || 0;

    const unblocked = studentStatus
      .filter((item) => item._id !== true)
      .reduce((sum, item) => sum + item.count, 0);

    // Combine recent activity

    const recentActivity = [
      ...recentStudents.map((student) => ({
        id: `student-${student._id}`,
        type: "student",
        title: `${student.name} registered`,
        description: `@${student.username}`,
        createdAt: student.createdAt,
      })),

      ...recentPosts.map((post) => ({
        id: `post-${post._id}`,
        type: "post",
        title: post.title,
        description: `${
          post.author?.name || "Unknown user"
        } · ${post.community?.name || "Community"}`,
        createdAt: post.createdAt,
      })),

      ...recentCommunities.map((community) => ({
        id: `community-${community._id}`,
        type: "community",
        title: `${community.name} created`,
        description: "New community",
        createdAt: community.createdAt,
      })),
    ]
      .sort(
        (a, b) =>
          new Date(b.createdAt) -
          new Date(a.createdAt)
      )
      .slice(0, 8);

    return res.status(200).json({
      success: true,
      analytics: {
        days,
        timezone: TIMEZONE,
        activity,
        studentStatus: [
          {
            name: "Unblocked",
            value: unblocked,
          },
          {
            name: "Blocked",
            value: blocked,
          },
        ],
        topCommunities,
        recentActivity,
      },
    });
  } catch (error) {
    console.error("Analytics error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch analytics",
    });
  }
};