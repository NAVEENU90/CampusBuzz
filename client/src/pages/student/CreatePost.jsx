import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronDown, Send, Info } from "lucide-react";
import toast from "react-hot-toast";

import { mockPosts } from "../../data/mockPosts";

const CreatePost = ({ isModal = false }) => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    community: "",
    title: "",
    content: "",
  });

  const communities = ["General", "Coding", "Academics", "Placements", "Memes"];

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!communities.includes(formData.community)) {
      toast.error("Please select a community");
      return;
    }

    if (!formData.title.trim()) {
      toast.error("Please enter a post title");
      return;
    }

    if (!formData.content.trim()) {
      toast.error("Please enter post content");
      return;
    }

    const newPost = {
      id: crypto.randomUUID(),
      community: formData.community,
      communitySlug: formData.community.toLowerCase(),
      author: "naveen",
      title: formData.title.trim(),
      content: formData.content.trim(),
      createdAt: new Date().toISOString(),
      time: "Just now",
      upvotes: 0,
      downvotes: 0,
      comments: 0,
    };

    mockPosts.unshift(newPost);

    toast.success("Post published successfully!");

    navigate("/");
  };

  return (
    <div className={isModal ? "p-5 sm:p-8" : "space-y-5"}>
      {/* BACK BUTTON */}

      {!isModal && (
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-campus-muted hover:text-campus-primary"
        >
          <ArrowLeft size={18} />
          Back to feed
        </Link>
      )}

      {/* HEADER */}

      <div className="mb-6 pr-10">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Create a post
        </h1>

        <p className="text-sm text-campus-muted mt-2">
          Start a conversation with your campus community.
        </p>
      </div>

      {/* FORM */}

      <form
        onSubmit={handleSubmit}
        className={`space-y-5 ${
          !isModal
            ? "bg-campus-card border border-campus-border rounded-2xl p-6"
            : ""
        }`}
      >
        {/* COMMUNITY */}

        <div>
          <label
            htmlFor="community"
            className="block text-sm font-semibold mb-2"
          >
            Choose a community
            <span className="text-campus-primary"> *</span>
          </label>

          <div className="relative">
            <select
              id="community"
              name="community"
              value={formData.community}
              onChange={handleChange}
              className="w-full h-12 appearance-none bg-campus-bg border border-campus-border rounded-xl px-4 pr-10 text-sm outline-none focus:border-campus-primary focus:ring-4 focus:ring-campus-primary/5"
            >
              <option value="">Select a community</option>

              {communities.map((community) => (
                <option key={community} value={community}>
                  c/{community}
                </option>
              ))}
            </select>

            <ChevronDown
              size={18}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-campus-muted pointer-events-none"
            />
          </div>
        </div>

        {/* TITLE */}

        <div>
          <div className="flex justify-between items-center mb-2">
            <label htmlFor="title" className="text-sm font-semibold">
              Post title
              <span className="text-campus-primary"> *</span>
            </label>

            <span className="text-xs text-campus-muted">
              {formData.title.length}/150
            </span>
          </div>

          <input
            id="title"
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            maxLength={150}
            placeholder="Give your post a title"
            className="w-full h-12 bg-campus-bg border border-campus-border rounded-xl px-4 text-sm outline-none focus:border-campus-primary focus:ring-4 focus:ring-campus-primary/5"
          />
        </div>

        {/* CONTENT */}

        <div>
          <div className="flex justify-between items-center mb-2">
            <label htmlFor="content" className="text-sm font-semibold">
              Content
              <span className="text-campus-primary"> *</span>
            </label>

            <span className="text-xs text-campus-muted">
              {formData.content.length}/3000
            </span>
          </div>

          <textarea
            id="content"
            name="content"
            value={formData.content}
            onChange={handleChange}
            maxLength={3000}
            rows={6}
            placeholder="What would you like to discuss?"
            className="w-full bg-campus-bg border border-campus-border rounded-xl p-4 text-sm leading-relaxed outline-none focus:border-campus-primary focus:ring-4 focus:ring-campus-primary/5 resize-y"
          />
        </div>

        {/* GUIDELINES */}

        <div className="flex items-start gap-3 bg-campus-bg rounded-xl p-3">
          <Info size={18} className="text-campus-primary shrink-0 mt-0.5" />

          <p className="text-xs text-campus-muted leading-relaxed">
            Be respectful, keep discussions relevant and follow the community
            guidelines.
          </p>
        </div>

        {/* ACTIONS */}

        <div className="flex flex-wrap justify-end gap-3 pt-5 border-t border-campus-border">
          <Link
            to="/"
            className="px-5 py-3 border border-campus-border rounded-xl text-sm font-semibold hover:bg-campus-bg transition-colors"
          >
            Cancel
          </Link>

          <button
            type="submit"
            className="flex items-center gap-2 px-5 py-3 bg-campus-primary hover:bg-campus-hover text-white rounded-xl text-sm font-semibold transition-colors"
          >
            <Send size={17} />
            Publish Post
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreatePost;
