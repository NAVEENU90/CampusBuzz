import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

import User from "../models/User.js";
import Community from "../models/Community.js";
import Post from "../models/Post.js";
import Comment from "../models/Comment.js";

dotenv.config();

// DEMO STUDENTS

const studentNames = [
  "Arjun Kumar",
  "Sarah Thomas",
  "Rahul Nair",
  "Priya Joseph",
  "John Adams",
];

// DEMO COMMUNITIES

const communityData = [
  {
    name: "Programming",
    slug: "programming",
    description: "Discuss coding, projects and technology.",
    icon: "💻",
  },
  {
    name: "Academics",
    slug: "academics",
    description: "Share study tips and academic discussions.",
    icon: "📚",
  },
  {
    name: "Campus Life",
    slug: "campus-life",
    description: "Everything happening around our campus.",
    icon: "🎓",
  },
  {
    name: "Career",
    slug: "career",
    description: "Placements, internships and career guidance.",
    icon: "🚀",
  },
  {
    name: "Gaming",
    slug: "gaming",
    description: "Connect with fellow gamers on campus.",
    icon: "🎮",
  },
  {
    name: "Sports",
    slug: "sports",
    description: "Discuss sports and college tournaments.",
    icon: "⚽",
  },
];

// DEMO POSTS

const postData = [
  {
    community: "programming",
    title: "Best roadmap to learn MERN stack",
    content:
      "I recently started learning web development. Can anyone suggest a good roadmap for learning MongoDB, Express, React and Node.js?",
  },
  {
    community: "programming",
    title: "React vs Angular for beginners",
    content:
      "Which frontend framework should a beginner learn first? I would love to hear your experiences.",
  },
  {
    community: "programming",
    title: "Share your GitHub projects",
    content:
      "Let's share our personal projects and give each other constructive feedback.",
  },
  {
    community: "programming",
    title: "Understanding JavaScript promises",
    content:
      "I am learning asynchronous JavaScript. Can someone explain promises and async await with simple examples?",
  },
  {
    community: "programming",
    title: "Anyone interested in a coding club?",
    content:
      "Planning to start a coding club where we can solve problems and build projects together.",
  },
  {
    community: "academics",
    title: "Tips for preparing for semester exams",
    content:
      "Exams are approaching. Share your preparation strategies and useful study resources.",
  },
  {
    community: "academics",
    title: "How do you manage your study time?",
    content:
      "Balancing assignments, projects and exams is difficult. What study techniques work for you?",
  },
  {
    community: "academics",
    title: "Computer Networks study resources",
    content:
      "Does anyone have useful notes or recommended resources for Computer Networks?",
  },
  {
    community: "campus-life",
    title: "Ideas for our upcoming college fest",
    content:
      "What events and activities would you like to see at our next college festival?",
  },
  {
    community: "campus-life",
    title: "Favourite memories from college",
    content:
      "Share your funniest or most memorable moments from campus life.",
  },
  {
    community: "campus-life",
    title: "Let's organize a campus photography contest",
    content:
      "We could showcase the best photographs taken around our college campus.",
  },
  {
    community: "career",
    title: "Most asked JavaScript interview questions",
    content:
      "Preparing for developer interviews. What JavaScript concepts should I focus on?",
  },
  {
    community: "career",
    title: "How to prepare for campus placements?",
    content:
      "Looking for advice on aptitude tests, technical interviews and HR rounds.",
  },
  {
    community: "career",
    title: "Resume tips for freshers",
    content:
      "What projects and technical skills should a fresher include in their resume?",
  },
  {
    community: "career",
    title: "Looking for MERN stack internships",
    content:
      "I have completed a few full-stack projects and am looking for internship opportunities.",
  },
  {
    community: "gaming",
    title: "Anyone interested in a Valorant tournament?",
    content:
      "Let's organize a friendly gaming tournament among students this weekend.",
  },
  {
    community: "gaming",
    title: "Best multiplayer games for students",
    content:
      "Suggest some fun multiplayer games that can run on regular laptops.",
  },
  {
    community: "sports",
    title: "Intercollege football tournament",
    content:
      "Anyone interested in forming a football team for the next college tournament?",
  },
  {
    community: "sports",
    title: "Looking for cricket team members",
    content:
      "We are planning weekend cricket matches and looking for interested players.",
  },
  {
    community: "sports",
    title: "Morning fitness group on campus",
    content:
      "Would anyone like to join a regular morning running and fitness group?",
  },
];

// DEMO COMMENTS

const commentData = [
  [
    "Start with JavaScript fundamentals before learning React.",
    "Building small projects helped me a lot.",
  ],
  [
    "React is a good starting point for beginners.",
    "Try both and see which one you prefer.",
  ],
  [
    "Great idea! I am working on a full-stack project.",
    "We should also review each other's code.",
  ],
  [
    "Learn promises first, then move to async await.",
    "Practising API requests makes it easier to understand.",
  ],
  [
    "Count me in! This would be really useful.",
    "We could organize weekly coding sessions.",
  ],
  [
    "Previous year question papers are very helpful.",
    "Make a revision timetable before the exams.",
  ],
  [
    "The Pomodoro technique works well for me.",
    "I usually prioritize difficult subjects first.",
  ],
  [
    "Start with the OSI and TCP/IP models.",
    "Neso Academy has useful networking lessons.",
  ],
  [
    "A hackathon would be a great addition.",
    "We should organize a music competition too.",
  ],
  [
    "The first college fest was unforgettable.",
    "Group projects gave me some great memories.",
  ],
  [
    "This sounds like a fun weekend activity.",
    "We could have separate photography categories.",
  ],
  [
    "Focus on closures, promises and the event loop.",
    "Array methods are also very important.",
  ],
  [
    "Practise aptitude questions every day.",
    "Mock interviews can improve your confidence.",
  ],
  [
    "Keep your resume to one page.",
    "Include GitHub links and deployed projects.",
  ],
  [
    "Make sure your portfolio is updated.",
    "Try reaching out to recruiters on LinkedIn.",
  ],
  [
    "I would definitely participate.",
    "Let's create teams based on availability.",
  ],
  [
    "Minecraft is always a fun option.",
    "Rocket League is worth trying.",
  ],
  [
    "I am interested in joining the team.",
    "We should schedule a practice session.",
  ],
  [
    "I can join during weekends.",
    "Let's decide on a suitable ground.",
  ],
  [
    "Morning running sounds great.",
    "We can start with short sessions.",
  ],
];

// MAIN SEED FUNCTION

const seedDatabase = async () => {
  try {
    if (process.env.NODE_ENV !== "development") {
      throw new Error(
        "Seeding is only allowed in development mode."
      );
    }

    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from .env");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected");
    console.log("Database:", mongoose.connection.name);

    if (mongoose.connection.name !== "campusbuzz") {
      throw new Error("Expected the campusbuzz database.");
    }

    // FIND EXISTING ADMIN

    const admin = await User.findOne({
      role: "admin",
      isBlocked: false,
    });

    if (!admin) {
      throw new Error("Create an admin account first.");
    }

    // CREATE DEMO STUDENTS

    const hashedPassword = await bcrypt.hash(
      "CampusDemo@123",
      10
    );

    const students = [];

    for (const name of studentNames) {
      const username =
        "demo_" + name.toLowerCase().replace(/\s+/g, "");

      const email = `${username}@example.com`;

      let student = await User.findOne({
        $or: [{ email }, { username }],
      });

      if (!student) {
        student = await User.create({
          name,
          username,
          email,
          password: hashedPassword,
          role: "student",
        });
      }

      if (
        student.role !== "student" ||
        student.isBlocked ||
        student.email !== email ||
        student.username !== username
      ) {
        throw new Error(`Demo account conflict: ${username}`);
      }

      students.push(student);
    }

    console.log("5 demo students ready");

    // CREATE OR REUSE COMMUNITIES

    const communities = {};

    for (const item of communityData) {
      let community = await Community.findOne({
        slug: item.slug,
      });

      if (!community) {
        community = await Community.create({
          ...item,
          createdBy: admin._id,
          members: [admin._id],
        });
      }

      communities[item.slug] = community;
    }

    console.log("6 communities ready");

    // ADD COMMUNITY MEMBERSHIPS

    const membershipData = [
      ["programming", "academics", "career", "gaming"],
      ["programming", "academics", "campus-life", "career"],
      ["programming", "campus-life", "gaming", "sports"],
      ["academics", "campus-life", "career", "sports"],
      ["programming", "career", "gaming", "sports"],
    ];

    for (let i = 0; i < students.length; i++) {
      for (const slug of membershipData[i]) {
        await Community.updateOne(
          { _id: communities[slug]._id },
          {
            $addToSet: {
              members: students[i]._id,
            },
          }
        );
      }
    }

    console.log("20 demo memberships ready");

    // CREATE POSTS, VOTES AND COMMENTS

    for (let i = 0; i < postData.length; i++) {
      const item = postData[i];

      const community = communities[item.community];

      const eligibleStudents = students.filter(
        (_, index) =>
          membershipData[index].includes(item.community)
      );

      const author =
        eligibleStudents[i % eligibleStudents.length];

      // SELECT VOTERS

      const voters = students.filter(
        (student) =>
          !student._id.equals(author._id)
      );

      const upvotes = [
        voters[i % voters.length]._id,
        voters[(i + 1) % voters.length]._id,
      ];

      const downvotes =
        i % 2 === 0
          ? [voters[(i + 2) % voters.length]._id]
          : [];

      // CREATE POST IF IT DOES NOT EXIST

      let post = await Post.findOne({
        title: item.title,
        author: author._id,
        community: community._id,
      });

      if (!post) {
        post = await Post.create({
          title: item.title,
          content: item.content,
          author: author._id,
          community: community._id,
          upvotes,
          downvotes,
          createdAt: new Date(
            Date.now() - i * 60 * 60 * 1000
          ),
        });
      }

      // CREATE TWO COMMENTS PER POST

      for (let j = 0; j < 2; j++) {
        const commenter =
          voters[(i + j) % voters.length];

        const content = commentData[i][j];

        const existingComment = await Comment.findOne({
          post: post._id,
          author: commenter._id,
          content,
        });

        if (!existingComment) {
          await Comment.create({
            post: post._id,
            author: commenter._id,
            content,
          });
        }
      }
    }

    console.log("20 demo posts ready");
    console.log("40 demo comments ready");
    console.log("50 votes on newly created demo posts");

    console.log("\nDatabase seeding completed successfully!");
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB disconnected");
  }
};

seedDatabase();