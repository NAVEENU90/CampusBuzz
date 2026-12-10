import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { X, Plus, Image, Send, MessagesSquare } from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";
import { getCommunities } from "../../services/communityService";
import { createPost } from "../../services/postService";

const CreatePostModal = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { user } = useAuth();

  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    community: location.state?.communityId || "",
    title: "",
    content: "",
    image: "",
  });

  // FETCH JOINED COMMUNITIES

  useEffect(() => {
    const fetchCommunities = async () => {
      try {
        const data = await getCommunities();

        const joinedCommunities = data.filter((community) =>
          community.members.includes(user?._id),
        );

        setCommunities(joinedCommunities);

        setFormData((prev) => ({
          ...prev,
          community: joinedCommunities.some(
            (community) => community._id === prev.community,
          )
            ? prev.community
            : joinedCommunities[0]?._id || "",
        }));
      } catch (error) {
        toast.error("Failed to load communities");
      } finally {
        setLoading(false);
      }
    };

    fetchCommunities();
  }, [user?._id]);

  // HANDLE INPUT CHANGES

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // CLOSE MODAL

  const handleClose = () => {
    navigate("/", { replace: true });
  };

  // CREATE POST

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    if (!formData.community) {
      toast.error("Please select a community");
      return;
    }

    if (!formData.title.trim()) {
      toast.error("Please enter a title");
      return;
    }

    if (!formData.content.trim()) {
      toast.error("Please enter post content");
      return;
    }

    try {
      setSubmitting(true);

      const data = await createPost({
        community: formData.community,
        title: formData.title.trim(),
        content: formData.content.trim(),
        image: formData.image.trim(),
      });

      toast.success(data.message);

      navigate(`/posts/${data.post._id}`, {
        replace: true,
      });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create post");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-campus-card border border-campus-border rounded-2xl shadow-2xl">
        {/* MODAL HEADER */}

        <div className="flex items-center justify-between p-5 sm:p-6 border-b border-campus-border">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-campus-primary/10 text-campus-primary flex items-center justify-center">
              <Plus size={24} />
            </div>

            <div>
              <h2 className="text-xl font-bold">Create Post</h2>

              <p className="text-xs text-campus-muted mt-1">
                Start a conversation with your campus.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            aria-label="Close modal"
            className="p-2 rounded-lg text-campus-muted hover:bg-campus-bg"
          >
            <X size={22} />
          </button>
        </div>

        {/* POST FORM */}

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
          {/* COMMUNITY SELECTION */}

          <div>
            <label className="block text-sm font-semibold mb-2">
              Select Community
            </label>

            <select
              name="community"
              value={formData.community}
              onChange={handleChange}
              disabled={loading || submitting}
              required
              className="w-full bg-campus-bg border border-campus-border rounded-xl px-4 py-3 text-sm outline-none focus:border-campus-primary"
            >
              <option value="">
                {loading ? "Loading communities..." : "Choose a community"}
              </option>

              {communities.map((community) => (
                <option key={community._id} value={community._id}>
                  {community.icon} c/{community.name}
                </option>
              ))}
            </select>

            {!loading && communities.length === 0 && (
              <div className="flex items-center gap-2 text-sm text-campus-muted mt-3">
                <MessagesSquare size={17} />

                <span>Join a community before creating a post.</span>

                <button
                  type="button"
                  onClick={() => navigate("/communities")}
                  className="text-campus-primary font-semibold"
                >
                  Explore
                </button>
              </div>
            )}
          </div>

          {/* POST TITLE */}

          <div>
            <label className="block text-sm font-semibold mb-2">Title</label>

            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Give your post a title"
              required
              className="w-full bg-campus-bg border border-campus-border rounded-xl px-4 py-3 text-sm outline-none focus:border-campus-primary"
            />
          </div>

          {/* POST CONTENT */}

          <div>
            <label className="block text-sm font-semibold mb-2">Content</label>

            <textarea
              name="content"
              value={formData.content}
              onChange={handleChange}
              placeholder="What's on your mind?"
              rows={6}
              required
              className="w-full bg-campus-bg border border-campus-border rounded-xl px-4 py-3 text-sm outline-none focus:border-campus-primary resize-none"
            />
          </div>

          {/* OPTIONAL IMAGE */}

          <div>
            <label className="flex items-center gap-2 text-sm font-semibold mb-2">
              <Image size={17} />
              Image URL (Optional)
            </label>

            <input
              type="url"
              name="image"
              value={formData.image}
              onChange={handleChange}
              placeholder="https://example.com/image.jpg"
              className="w-full bg-campus-bg border border-campus-border rounded-xl px-4 py-3 text-sm outline-none focus:border-campus-primary"
            />
          </div>

          {/* FORM ACTIONS */}

          <div className="flex justify-end gap-3 pt-5 border-t border-campus-border">
            <button
              type="button"
              onClick={handleClose}
              disabled={submitting}
              className="px-5 py-3 rounded-xl border border-campus-border text-sm font-semibold hover:bg-campus-bg"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || loading || communities.length === 0}
              className="flex items-center gap-2 bg-campus-primary hover:bg-campus-hover text-white px-5 py-3 rounded-xl text-sm font-semibold disabled:opacity-50"
            >
              <Send size={17} />

              {submitting ? "Publishing..." : "Publish Post"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePostModal;
