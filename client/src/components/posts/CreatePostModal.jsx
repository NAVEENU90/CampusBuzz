import { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";

import { X, Image, LoaderCircle, RefreshCw, Users, Send } from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";

import { getCommunities } from "../../services/communityService";
import { createPost } from "../../services/postService";

import CommunityIcon from "../common/CommunityIcon";
import { Skeleton } from "../common/Skeleton";

import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  SelectGroup,
  SelectLabel,
} from "../ui/select";

const CreatePostModal = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { user } = useAuth();

  // FORM STATE

  const [formData, setFormData] = useState({
    community: location.state?.communityId || "",
    title: "",
    content: "",
    image: "",
  });

  // COMMUNITY STATE

  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  // SUBMISSION STATE

  const [submitting, setSubmitting] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [communitySelectOpen, setCommunitySelectOpen] = useState(false);

  // FETCH JOINED COMMUNITIES

  useEffect(() => {
    let cancelled = false;

    const fetchCommunities = async () => {
      try {
        setLoading(true);
        setError(false);

        const data = await getCommunities();

        const joined = data.filter((community) =>
          (community.members || []).some(
            (member) => String(member._id || member) === String(user?._id),
          ),
        );

        if (!cancelled) {
          setCommunities(joined);

          setFormData((prev) => ({
            ...prev,
            community: joined.some(
              (community) => community._id === prev.community,
            )
              ? prev.community
              : "",
          }));
        }
      } catch {
        if (!cancelled) {
          setError(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchCommunities();

    return () => {
      cancelled = true;
    };
  }, [user?._id, retry]);

  // PREVENT BACKGROUND SCROLLING

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  // CLOSE MODAL USING ESCAPE

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape" && !submitting && !communitySelectOpen && !event.defaultPrevented) {
        navigate("/", { replace: true });
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [navigate, submitting, communitySelectOpen]);

  // SELECTED COMMUNITY

  const selectedCommunity = communities.find(
    (community) => community._id === formData.community,
  );

  // HANDLE INPUT CHANGES

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "image") {
      setImageError(false);
    }
  };

  // VALIDATE IMAGE URL

  const isValidImageUrl = (value) => {
    try {
      const url = new URL(value);

      return url.protocol === "https:" || url.protocol === "http:";
    } catch {
      return false;
    }
  };

  const imageUrl = formData.image.trim();

  const validImage = !imageUrl || isValidImageUrl(imageUrl);

  // CLOSE MODAL

  const handleClose = () => {
    if (!submitting && !communitySelectOpen) {
      navigate("/", { replace: true });
    }
  };

  // CHECK FORM VALIDITY

  const canSubmit =
    !!selectedCommunity &&
    !!formData.title.trim() &&
    formData.title.trim().length <= 200 &&
    !!formData.content.trim() &&
    validImage &&
    !loading &&
    !error &&
    !submitting;

  // CREATE POST

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!canSubmit) return;

    try {
      setSubmitting(true);

      const data = await createPost({
        community: formData.community,
        title: formData.title.trim(),
        content: formData.content.trim(),
        image: imageUrl,
      });

      toast.success("Post created successfully");

      navigate(`/posts/${data.post._id}`, {
        replace: true,
      });
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to create post");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-3 sm:p-6"
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-post-title"
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-campus-border bg-campus-card shadow-xl"
      >
        {/* MODAL HEADER */}

        <header className="flex shrink-0 items-center justify-between border-b border-campus-border px-5 py-4">
          <h2
            id="create-post-title"
            className="text-xl font-bold tracking-tight"
          >
            Create a post
          </h2>

          <button
            type="button"
            aria-label="Close modal"
            disabled={submitting}
            onClick={handleClose}
            className="campus-icon-button"
          >
            <X size={21} />
          </button>
        </header>

        {/* POST FORM */}

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          {/* SCROLLABLE FORM BODY */}

          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
            {/* COMMUNITY SELECTOR */}

            <div>
              <label
                htmlFor="community"
                className="mb-2 block text-sm font-semibold"
              >
                Community
              </label>

              {loading ? (
                <div
                  role="status"
                  aria-label="Loading communities"
                  className="flex items-center gap-3"
                >
                  <Skeleton className="size-10 rounded-full" />
                  <Skeleton className="h-11 flex-1" />
                </div>
              ) : error ? (
                <div className="rounded-lg border border-campus-border p-4">
                  <p className="text-sm text-campus-muted">
                    Unable to load communities.
                  </p>

                  <button
                    type="button"
                    onClick={() => setRetry((prev) => prev + 1)}
                    className="mt-2 inline-flex items-center gap-2 text-sm text-campus-primary"
                  >
                    <RefreshCw size={15} />
                    Try again
                  </button>
                </div>
              ) : communities.length === 0 ? (
                <div className="rounded-xl border border-campus-border bg-campus-bg p-4">
                  <div className="flex items-center gap-2">
                    <Users size={19} />

                    <p className="text-sm font-semibold">
                      Join a community first
                    </p>
                  </div>

                  <p className="mt-2 text-sm text-campus-muted">
                    You must be a community member before creating a post.
                  </p>

                  <Link
                    to="/communities"
                    className="mt-3 inline-block text-sm font-semibold text-campus-primary"
                  >
                    Explore communities
                  </Link>
                </div>
              ) : (
                <div className="w-full">
                  <Select
                    open={communitySelectOpen}
                    onOpenChange={setCommunitySelectOpen}
                    value={formData.community}
                    onValueChange={(value) =>
                      setFormData((previous) => ({
                        ...previous,
                        community: value,
                      }))
                    }
                    disabled={submitting}
                  >
                    <SelectTrigger
                      id="community"
                      aria-label="Select a community"
                      className="min-h-12"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <CommunityIcon
                          community={selectedCommunity || "general"}
                          size="sm"
                        />

                        <SelectValue placeholder="Select a community">
                          {selectedCommunity
                            ? `c/${selectedCommunity.slug || selectedCommunity.name}`
                            : undefined}
                        </SelectValue>
                      </div>
                    </SelectTrigger>

                    <SelectContent
                      align="start"
                      className="w-[var(--radix-select-trigger-width)]"
                    >
                      <SelectGroup>
                        <SelectLabel>Your communities</SelectLabel>

                        {communities.map((community) => (
                          <SelectItem
                            key={community._id}
                            value={community._id}
                            textValue={community.name}
                            className="py-2.5"
                          >
                            <div className="flex items-center gap-3">
                              <CommunityIcon community={community} size="sm" />

                              <span className="font-medium">
                                c/{community.slug || community.name}
                              </span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            {/* POST TITLE */}

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label htmlFor="title" className="text-sm font-semibold">
                  Title
                </label>

                <span className="text-xs tabular-nums text-campus-muted">
                  {formData.title.length}/200
                </span>
              </div>

              <input
                id="title"
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Give your post a title"
                maxLength={200}
                disabled={submitting}
                required
                className="campus-input w-full"
              />
            </div>

            {/* POST CONTENT */}

            <div>
              <label
                htmlFor="content"
                className="mb-2 block text-sm font-semibold"
              >
                Content
              </label>

              <textarea
                id="content"
                name="content"
                value={formData.content}
                onChange={handleChange}
                placeholder="What would you like to discuss?"
                rows={6}
                disabled={submitting}
                required
                className="campus-input w-full resize-y leading-relaxed"
              />

              <p className="mt-1 text-right text-xs text-campus-muted">
                {formData.content.length} characters
              </p>
            </div>

            {/* OPTIONAL IMAGE URL */}

            <div>
              <label
                htmlFor="image"
                className="mb-2 flex items-center gap-2 text-sm font-semibold"
              >
                <Image size={17} />
                Image URL
                <span className="font-normal text-campus-muted">
                  (optional)
                </span>
              </label>

              <input
                id="image"
                type="url"
                name="image"
                value={formData.image}
                onChange={handleChange}
                placeholder="https://example.com/image.jpg"
                disabled={submitting}
                className="campus-input w-full"
              />

              {!validImage && (
                <p className="mt-2 text-xs text-campus-danger">
                  Enter a valid HTTP or HTTPS URL.
                </p>
              )}

              {/* IMAGE PREVIEW */}

              {imageUrl && validImage && (
                <div className="relative mt-3 overflow-hidden rounded-xl border border-campus-border bg-campus-bg">
                  <button
                    type="button"
                    aria-label="Remove image"
                    disabled={submitting}
                    onClick={() => {
                      setFormData((prev) => ({
                        ...prev,
                        image: "",
                      }));

                      setImageError(false);
                    }}
                    className="absolute right-2 top-2 z-10 flex size-8 items-center justify-center rounded-full bg-black/70 text-white"
                  >
                    <X size={17} />
                  </button>

                  {imageError ? (
                    <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
                      <Image size={30} className="text-campus-muted" />

                      <p className="text-sm text-campus-muted">
                        Unable to preview this image.
                      </p>
                    </div>
                  ) : (
                    <img
                      key={imageUrl}
                      src={imageUrl}
                      alt="Post image preview"
                      onError={() => setImageError(true)}
                      className="max-h-64 w-full object-contain"
                    />
                  )}
                </div>
              )}
            </div>
          </div>

          {/* MODAL FOOTER */}

          <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-campus-border px-5 py-4">
            <p className="max-w-full truncate text-xs text-campus-muted">
              {selectedCommunity
                ? `Posting to c/${
                    selectedCommunity.slug || selectedCommunity.name
                  }`
                : "Select a community to continue"}
            </p>

            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={handleClose}
                disabled={submitting}
                className="campus-button-secondary"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={!canSubmit}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-campus-primary px-5 py-2.5 text-sm font-semibold text-campus-on-primary transition-colors hover:bg-campus-hover disabled:opacity-40"
              >
                {submitting ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" />
                    Posting...
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    Post
                  </>
                )}
              </button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  );
};

export default CreatePostModal;
