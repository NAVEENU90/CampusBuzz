import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import { motion, AnimatePresence, useReducedMotion } from "motion/react";

import NumberFlow from "@number-flow/react";
import toast from "react-hot-toast";

import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "../../components/ui/select";

import {
  MessagesSquare,
  Users,
  Trophy,
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  ExternalLink,
  X,
  LoaderCircle,
  AlertTriangle,
} from "lucide-react";

import {
  getAllCommunities,
  createCommunity,
  updateCommunity,
  deleteCommunity,
} from "../../services/adminService";

import { Card } from "../../components/ui/card";
import CommunityIcon from "../../components/common/CommunityIcon";
import { Skeleton } from "../../components/common/Skeleton";

const emptyForm = {
  name: "",
  description: "",
};

const getMemberCount = (community) => community.members?.length || 0;

const ManageCommunities = () => {
  const reduceMotion = useReducedMotion();

  // STATE

  const [communities, setCommunities] = useState([]);

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("popular");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [modal, setModal] = useState(null);
  const [selectedCommunity, setSelectedCommunity] = useState(null);

  const [formData, setFormData] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  // FETCH COMMUNITIES

  useEffect(() => {
    let cancelled = false;

    const fetchCommunities = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getAllCommunities();

        if (!cancelled) {
          setCommunities(data);
        }
      } catch (error) {
        if (!cancelled) {
          setError(
            error.response?.data?.message || "Unable to load communities.",
          );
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
  }, [refreshKey]);

  // CLOSE MODAL

  const closeModal = () => {
    if (submitting) return;

    setModal(null);
    setSelectedCommunity(null);
    setFormData(emptyForm);
  };

  // MODAL KEYBOARD AND SCROLL HANDLING

  useEffect(() => {
    if (!modal) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !submitting) {
        setModal(null);
        setSelectedCommunity(null);
        setFormData(emptyForm);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;

      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [modal, submitting]);

  // STATISTICS

  const totalMemberships = communities.reduce(
    (sum, community) => sum + getMemberCount(community),
    0,
  );

  const largestCommunity = communities.reduce((largest, community) => {
    if (!largest || getMemberCount(community) > getMemberCount(largest)) {
      return community;
    }

    return largest;
  }, null);

  const stats = [
    {
      title: "Total communities",
      value: communities.length,
      icon: MessagesSquare,
      color: "var(--chart-2)",
    },
    {
      title: "Total memberships",
      value: totalMemberships,
      icon: Users,
      color: "var(--chart-3)",
    },
    {
      title: "Largest community",
      value: largestCommunity?.name || "—",
      icon: Trophy,
      color: "var(--chart-6)",
    },
  ];

  // SEARCH AND SORT

  const query = search.trim().toLowerCase();

  const filteredCommunities = communities
    .filter((community) =>
      [community.name, community.slug, community.description].some((value) =>
        (value || "").toLowerCase().includes(query),
      ),
    )
    .sort((a, b) => {
      if (sort === "name") {
        return a.name.localeCompare(b.name);
      }

      if (sort === "newest") {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }

      return getMemberCount(b) - getMemberCount(a);
    });

  // OPEN CREATE MODAL

  const openCreateModal = () => {
    setSelectedCommunity(null);
    setFormData(emptyForm);
    setModal("create");
  };

  // OPEN EDIT MODAL

  const openEditModal = (community) => {
    setSelectedCommunity(community);

    setFormData({
      name: community.name,
      description: community.description,
    });

    setModal("edit");
  };

  // OPEN DELETE MODAL

  const openDeleteModal = (community) => {
    setSelectedCommunity(community);
    setModal("delete");
  };

  // HANDLE FORM INPUT

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // CREATE OR UPDATE COMMUNITY

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    const name = formData.name.trim();
    const description = formData.description.trim();

    if (!name || !description) {
      toast.error("Please fill in all fields.");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        name,
        description,
      };

      if (modal === "edit") {
        const data = await updateCommunity(selectedCommunity._id, payload);

        setCommunities((previous) =>
          previous.map((community) =>
            community._id === selectedCommunity._id
              ? { ...community, ...data.community }
              : community,
          ),
        );

        toast.success(data.message || "Community updated.");
      } else {
        const data = await createCommunity(payload);

        setCommunities((previous) => [data.community, ...previous]);

        toast.success(data.message || "Community created.");
      }

      setModal(null);
      setSelectedCommunity(null);
      setFormData(emptyForm);

      window.dispatchEvent(new Event("communities:updated"));
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to save community.");
    } finally {
      setSubmitting(false);
    }
  };

  // DELETE COMMUNITY

  const handleDelete = async () => {
    if (!selectedCommunity || submitting) return;

    try {
      setSubmitting(true);

      const data = await deleteCommunity(selectedCommunity._id);

      setCommunities((previous) =>
        previous.filter((community) => community._id !== selectedCommunity._id),
      );

      toast.success(data?.message || "Community deleted.");

      setModal(null);
      setSelectedCommunity(null);

      window.dispatchEvent(new Event("communities:updated"));

      window.dispatchEvent(new Event("posts:updated"));
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to delete community.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const canSubmit =
    formData.name.trim() && formData.description.trim() && !submitting;

  return (
    <div className="w-full min-w-0 space-y-5">
      {/* PAGE HEADER */}

      <div
        className="flex flex-wrap items-center
        justify-between gap-4"
      >
        <div>
          <p className="mb-1 text-xs text-campus-muted">Community management</p>

          <h1 className="text-2xl font-semibold tracking-tight">Communities</h1>

          <p className="mt-1 text-sm text-campus-muted">
            Manage campus discussion spaces.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={loading || submitting}
            onClick={() => setRefreshKey((previous) => previous + 1)}
            className="campus-button-secondary
              flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={
                loading ? "animate-spin motion-reduce:animate-none" : ""
              }
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            disabled={loading || submitting}
            className="campus-button-primary
              flex items-center gap-2 disabled:opacity-50"
          >
            <Plus size={18} />
            Create community
          </button>
        </div>
      </div>

      {/* STATISTIC CARDS */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {stats.map((item, index) => {
          const Icon = item.icon;

          return (
            <motion.div
              key={item.title}
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduceMotion ? 0 : 0.3,
                delay: reduceMotion ? 0 : index * 0.07,
              }}
              className="min-w-0"
            >
              <Card className="h-full space-y-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium text-campus-muted">
                    {item.title}
                  </p>

                  <div
                    className="flex size-9 shrink-0
                      items-center justify-center rounded-lg"
                    style={{
                      color: item.color,
                      backgroundColor: `color-mix(
                        in srgb,
                        ${item.color} 12%,
                        transparent
                      )`,
                    }}
                  >
                    <Icon size={19} strokeWidth={1.8} />
                  </div>
                </div>

                {loading ? (
                  <Skeleton className="h-8 w-24" />
                ) : error ? (
                  <span className="text-2xl text-campus-muted">—</span>
                ) : (
                  <div className="truncate text-xl font-semibold">
                    {typeof item.value === "number" ? (
                      <NumberFlow value={item.value} animated={!reduceMotion} />
                    ) : (
                      item.value
                    )}
                  </div>
                )}
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* SEARCH AND SORT */}

      <Card className="flex flex-wrap items-center gap-3 p-3">
        <div className="relative min-w-[180px] flex-1">
          <Search
            size={17}
            className="absolute left-3 top-1/2
              -translate-y-1/2 text-campus-muted"
          />

          <input
            type="text"
            value={search}
            aria-label="Search communities"
            placeholder="Search communities..."
            onChange={(event) => setSearch(event.target.value)}
            className="campus-input w-full pl-10 pr-9 text-sm"
          />

          {search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2
                -translate-y-1/2 text-campus-muted"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger
            aria-label="Sort communities"
            className="w-full sm:w-[180px]"
          >
            <SelectValue placeholder="Sort communities" />
          </SelectTrigger>

          <SelectContent align="end">
            <SelectItem value="popular">Most popular</SelectItem>

            <SelectItem value="newest">Newest first</SelectItem>

            <SelectItem value="name">Name A–Z</SelectItem>
          </SelectContent>
        </Select>
      </Card>

      {/* COMMUNITY GRID */}

      {loading ? (
        <div
          className="grid grid-cols-1 gap-4
          sm:grid-cols-2 xl:grid-cols-3"
        >
          {Array.from({ length: 6 }).map((_, index) => (
            <Card key={index} className="space-y-4 p-4">
              <div className="flex items-center gap-3">
                <Skeleton className="size-12 rounded-full" />

                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>

              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-3/4" />
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-8 w-full" />
            </Card>
          ))}
        </div>
      ) : error ? (
        /* ERROR STATE */

        <Card
          className="flex min-h-64 flex-col
          items-center justify-center gap-3 p-6 text-center"
        >
          <AlertTriangle size={30} className="text-campus-danger" />

          <p className="text-sm text-campus-muted">{error}</p>

          <button
            type="button"
            onClick={() => setRefreshKey((previous) => previous + 1)}
            className="campus-button-secondary"
          >
            Try again
          </button>
        </Card>
      ) : filteredCommunities.length > 0 ? (
        /* COMMUNITY CARDS */

        <div
          className="grid grid-cols-1 gap-4
          sm:grid-cols-2 xl:grid-cols-3"
        >
          {filteredCommunities.map((community, index) => (
            <motion.div
              key={community._id}
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduceMotion ? 0 : 0.3,
                delay: reduceMotion ? 0 : Math.min(index * 0.04, 0.3),
              }}
              className="min-w-0"
            >
              <Card
                className="flex h-full flex-col
                transition-colors hover:border-campus-primary/30"
              >
                {/* CARD HEADER */}

                <div className="flex items-center gap-3 p-4">
                  <CommunityIcon community={community} size="lg" />

                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/communities/${community._id}`}
                      className="block truncate text-sm
                        font-semibold hover:text-campus-primary"
                    >
                      {community.name}
                    </Link>

                    <p className="mt-1 truncate text-xs text-campus-muted">
                      c/{community.slug}
                    </p>
                  </div>
                </div>

                {/* DESCRIPTION */}

                <div className="flex-1 px-4 pb-4">
                  <p
                    className="line-clamp-3 min-h-[60px]
                    text-sm leading-relaxed text-campus-muted"
                  >
                    {community.description}
                  </p>

                  <div className="mt-4 flex items-center gap-2">
                    <Users size={16} className="text-campus-muted" />

                    <span className="text-sm font-medium">
                      <NumberFlow
                        value={getMemberCount(community)}
                        animated={!reduceMotion}
                      />
                    </span>

                    <span className="text-xs text-campus-muted">members</span>
                  </div>
                </div>

                {/* CARD ACTIONS */}

                <div
                  className="flex items-center gap-1
                  border-t border-campus-border p-2"
                >
                  <Link
                    to={`/communities/${community._id}`}
                    className="flex flex-1 items-center
                      justify-center gap-1.5 rounded-lg
                      px-2 py-2 text-xs font-medium
                      text-campus-muted hover:bg-campus-surface"
                  >
                    <ExternalLink size={15} />
                    View
                  </Link>

                  <button
                    type="button"
                    onClick={() => openEditModal(community)}
                    disabled={submitting}
                    className="flex flex-1 items-center
                      justify-center gap-1.5 rounded-lg
                      px-2 py-2 text-xs font-medium
                      text-campus-primary
                      hover:bg-campus-secondary"
                  >
                    <Pencil size={15} />
                    Edit
                  </button>

                  <button
                    type="button"
                    aria-label={`Delete ${community.name}`}
                    title="Delete community"
                    disabled={submitting}
                    onClick={() => openDeleteModal(community)}
                    className="flex size-9 items-center
                      justify-center rounded-lg
                      text-campus-danger
                      hover:bg-campus-danger/10"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        /* EMPTY STATE */

        <Card
          className="flex min-h-64 flex-col
          items-center justify-center p-6 text-center"
        >
          <div
            className="mb-3 flex size-12 items-center
            justify-center rounded-full bg-campus-surface"
          >
            <MessagesSquare size={24} className="text-campus-muted" />
          </div>

          <p className="text-sm font-semibold">No communities found</p>

          <p className="mt-1 text-xs text-campus-muted">
            {communities.length === 0
              ? "Create your first campus community."
              : "Try searching with another keyword."}
          </p>

          <button
            type="button"
            onClick={
              communities.length === 0 ? openCreateModal : () => setSearch("")
            }
            className="campus-button-secondary mt-4"
          >
            {communities.length === 0 ? "Create community" : "Clear search"}
          </button>
        </Card>
      )}

      {!loading && !error && (
        <p className="text-xs text-campus-muted">
          Showing {filteredCommunities.length} of {communities.length}{" "}
          communities
        </p>
      )}

      {/* MODALS */}

      <AnimatePresence>
        {modal && (
          <motion.div
            initial={{ opacity: reduceMotion ? 1 : 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: reduceMotion ? 1 : 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.2,
            }}
            className="fixed inset-0 z-[100] flex
              items-center justify-center p-4"
          >
            {/* BACKDROP */}

            <div
              onClick={closeModal}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="community-modal-title"
              initial={reduceMotion ? false : { scale: 0.96, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              className="relative max-h-[90dvh] w-full
                max-w-lg overflow-y-auto rounded-xl
                border border-campus-border
                bg-campus-card shadow-xl"
            >
              {/* MODAL HEADER */}

              <div
                className="flex items-center
                justify-between gap-3 border-b
                border-campus-border p-5"
              >
                <h2
                  id="community-modal-title"
                  className="text-lg font-semibold"
                >
                  {modal === "create"
                    ? "Create community"
                    : modal === "edit"
                      ? "Edit community"
                      : "Delete community?"}
                </h2>

                <button
                  type="button"
                  aria-label="Close dialog"
                  disabled={submitting}
                  onClick={closeModal}
                  className="campus-icon-button"
                >
                  <X size={20} />
                </button>
              </div>

              {modal === "delete" ? (
                /* DELETE CONFIRMATION */

                <div className="space-y-4 p-5">
                  <div
                    className="flex size-12 items-center
                    justify-center rounded-xl
                    bg-campus-danger/10 text-campus-danger"
                  >
                    <AlertTriangle size={25} />
                  </div>

                  <p className="text-sm leading-relaxed text-campus-muted">
                    This will permanently delete the community, all its posts
                    and their associated comments. This action cannot be undone.
                  </p>

                  <div
                    className="flex items-center gap-3
                    rounded-lg border border-campus-border
                    bg-campus-secondary/40 p-3"
                  >
                    <CommunityIcon community={selectedCommunity} size="md" />

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {selectedCommunity?.name}
                      </p>

                      <p className="text-xs text-campus-muted">
                        {getMemberCount(selectedCommunity)} members
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap justify-end gap-2">
                    <button
                      type="button"
                      autoFocus
                      disabled={submitting}
                      onClick={closeModal}
                      className="campus-button-secondary"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleDelete}
                      className="flex items-center gap-2
                        rounded-lg bg-red-700 px-4 py-2.5
                        text-sm font-semibold text-white
                        hover:bg-red-800 disabled:opacity-50"
                    >
                      {submitting ? (
                        <LoaderCircle
                          size={16}
                          className="animate-spin motion-reduce:animate-none"
                        />
                      ) : (
                        <Trash2 size={16} />
                      )}

                      {submitting ? "Deleting..." : "Delete community"}
                    </button>
                  </div>
                </div>
              ) : (
                /* CREATE AND EDIT FORM */

                <form onSubmit={handleSubmit} className="space-y-5 p-5">
                  {/* LIVE COMMUNITY PREVIEW */}

                  <div
                    className="flex items-center gap-3
                    rounded-lg border border-campus-border
                    bg-campus-secondary/40 p-4"
                  >
                    <CommunityIcon
                      community={formData.name || "general"}
                      size="lg"
                    />

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {formData.name || "Community name"}
                      </p>

                      <p className="mt-1 text-xs text-campus-muted">
                        Automatic community icon
                      </p>
                    </div>
                  </div>

                  {/* COMMUNITY NAME */}

                  <div className="space-y-2">
                    <label
                      htmlFor="community-name"
                      className="text-sm font-medium"
                    >
                      Community name
                    </label>

                    <input
                      id="community-name"
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g. Programming"
                      maxLength={50}
                      disabled={submitting}
                      required
                      autoFocus
                      className="campus-input w-full"
                    />

                    <p className="text-right text-xs text-campus-muted">
                      {formData.name.length}/50
                    </p>
                  </div>

                  {/* DESCRIPTION */}

                  <div className="space-y-2">
                    <label
                      htmlFor="community-description"
                      className="text-sm font-medium"
                    >
                      Description
                    </label>

                    <textarea
                      id="community-description"
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Describe the purpose of this community..."
                      rows={4}
                      maxLength={500}
                      disabled={submitting}
                      required
                      className="campus-input w-full resize-y"
                    />

                    <p className="text-right text-xs text-campus-muted">
                      {formData.description.length}/500
                    </p>
                  </div>

                  {/* FORM ACTIONS */}

                  <div
                    className="flex justify-end gap-2
                    border-t border-campus-border pt-4"
                  >
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={closeModal}
                      className="campus-button-secondary"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={!canSubmit}
                      className="campus-button-primary
                        flex items-center gap-2
                        disabled:opacity-50"
                    >
                      {submitting && (
                        <LoaderCircle
                          size={16}
                          className="animate-spin motion-reduce:animate-none"
                        />
                      )}

                      {submitting
                        ? "Saving..."
                        : modal === "edit"
                          ? "Save changes"
                          : "Create community"}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ManageCommunities;
