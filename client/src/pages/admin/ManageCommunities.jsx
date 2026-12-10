import { useState, useEffect } from "react";
import {
  MessagesSquare,
  Users,
  Plus,
  Search,
  Pencil,
  Trash2,
  RefreshCw,
  X,
  AlertTriangle,
  Save,
} from "lucide-react";

import toast from "react-hot-toast";

import {
  getAllCommunities,
  createCommunity,
  updateCommunity,
  deleteCommunity,
} from "../../services/adminService";

const ManageCommunities = () => {
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingCommunity, setEditingCommunity] = useState(null);
  const [selectedCommunity, setSelectedCommunity] = useState(null);

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    icon: "",
  });

  // FETCH COMMUNITIES

  const fetchCommunities = async () => {
    try {
      setLoading(true);
      setError(false);

      const data = await getAllCommunities();

      setCommunities(data);
    } catch (error) {
      setError(true);

      toast.error(
        error.response?.data?.message || "Failed to load communities",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCommunities();
  }, []);

  // HANDLE INPUT CHANGES

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // OPEN CREATE MODAL

  const openCreateModal = () => {
    setEditingCommunity(null);

    setFormData({
      name: "",
      description: "",
      icon: "",
    });

    setShowModal(true);
  };

  // OPEN EDIT MODAL

  const openEditModal = (community) => {
    setEditingCommunity(community);

    setFormData({
      name: community.name,
      description: community.description,
      icon: community.icon || "",
    });

    setShowModal(true);
  };

  // CLOSE MODAL

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingCommunity(null);
  };

  // CREATE OR UPDATE COMMUNITY

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    if (!formData.name.trim() || !formData.description.trim()) {
      toast.error("Name and description are required");
      return;
    }

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      icon: formData.icon.trim(),
    };

    try {
      setSaving(true);

      if (editingCommunity) {
        const data = await updateCommunity(editingCommunity._id, payload);

        setCommunities((prev) =>
          prev.map((community) =>
            community._id === editingCommunity._id ? data.community : community,
          ),
        );

        toast.success(data.message);
      } else {
        const data = await createCommunity(payload);

        setCommunities((prev) => [data.community, ...prev]);

        toast.success(data.message);
      }

      setShowModal(false);
      setEditingCommunity(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save community");
    } finally {
      setSaving(false);
    }
  };

  // DELETE COMMUNITY

  const handleDelete = async () => {
    if (!selectedCommunity || deleting) return;

    try {
      setDeleting(true);

      const data = await deleteCommunity(selectedCommunity._id);

      setCommunities((prev) =>
        prev.filter((community) => community._id !== selectedCommunity._id),
      );

      toast.success(data.message);

      setSelectedCommunity(null);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to delete community",
      );
    } finally {
      setDeleting(false);
    }
  };

  // SEARCH COMMUNITIES

  const filteredCommunities = communities.filter((community) => {
    const searchTerm = search.toLowerCase().trim();

    return (
      community.name.toLowerCase().includes(searchTerm) ||
      community.description.toLowerCase().includes(searchTerm)
    );
  });

  // CALCULATE STATISTICS

  const totalMemberships = communities.reduce(
    (total, community) => total + (community.members?.length || 0),
    0,
  );

  const largestCommunity = communities.reduce(
    (largest, community) =>
      !largest ||
      (community.members?.length || 0) > (largest.members?.length || 0)
        ? community
        : largest,
    null,
  );

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Manage Communities</h1>

          <p className="text-sm text-campus-muted mt-1">
            Create and manage CampusBuzz communities.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchCommunities}
            disabled={loading || saving || deleting}
            aria-label="Refresh communities"
            className="p-3 bg-campus-card border border-campus-border rounded-xl hover:border-campus-primary disabled:opacity-50"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>

          <button
            onClick={openCreateModal}
            disabled={loading || saving || deleting}
            className="flex items-center gap-2 bg-campus-primary hover:bg-campus-hover text-white px-4 py-3 rounded-xl text-sm font-semibold disabled:opacity-50"
          >
            <Plus size={18} />
            Create Community
          </button>
        </div>
      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-campus-card border border-campus-border rounded-2xl p-5">
          <div className="flex justify-between items-center">
            <p className="text-sm text-campus-muted">Total Communities</p>

            <div className="p-3 rounded-xl bg-campus-primary/10 text-campus-primary">
              <MessagesSquare size={22} />
            </div>
          </div>

          <h2 className="text-3xl font-bold mt-3">
            {loading || error ? "—" : communities.length}
          </h2>
        </div>

        <div className="bg-campus-card border border-campus-border rounded-2xl p-5">
          <div className="flex justify-between items-center">
            <p className="text-sm text-campus-muted">Total Memberships</p>

            <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400">
              <Users size={22} />
            </div>
          </div>

          <h2 className="text-3xl font-bold mt-3">
            {loading || error ? "—" : totalMemberships}
          </h2>
        </div>

        <div className="bg-campus-card border border-campus-border rounded-2xl p-5">
          <div className="flex justify-between items-center">
            <p className="text-sm text-campus-muted">Largest Community</p>

            <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400">
              <MessagesSquare size={22} />
            </div>
          </div>

          <h2 className="text-xl font-bold mt-3 truncate">
            {loading || error ? "—" : largestCommunity?.name || "None"}
          </h2>
        </div>
      </div>

      {/* SEARCH */}

      <div className="relative max-w-md">
        <Search
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-campus-muted"
        />

        <input
          type="text"
          placeholder="Search communities..."
          aria-label="Search communities"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-campus-card border border-campus-border rounded-xl pl-11 pr-4 py-3 text-sm outline-none focus:border-campus-primary"
        />
      </div>

      {/* LOADING STATE */}

      {loading ? (
        <div className="flex flex-col items-center py-16">
          <div className="w-8 h-8 border-4 border-campus-border border-t-campus-primary rounded-full animate-spin" />

          <p className="text-sm text-campus-muted mt-4">
            Loading communities...
          </p>
        </div>
      ) : error ? (
        /* ERROR STATE */

        <div className="bg-campus-card border border-campus-border rounded-2xl text-center py-16">
          <p className="font-semibold">Unable to load communities</p>

          <button
            onClick={fetchCommunities}
            className="text-campus-primary text-sm mt-3"
          >
            Try Again
          </button>
        </div>
      ) : filteredCommunities.length === 0 ? (
        /* EMPTY STATE */

        <div className="bg-campus-card border border-campus-border rounded-2xl flex flex-col items-center py-16">
          <MessagesSquare size={44} className="text-campus-muted mb-4" />

          <h3 className="font-semibold">No communities found</h3>

          <p className="text-sm text-campus-muted mt-2">
            Create a community or change your search.
          </p>

          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 bg-campus-primary text-white px-4 py-2.5 rounded-xl text-sm font-semibold mt-5"
          >
            <Plus size={17} />
            Create Community
          </button>
        </div>
      ) : (
        /* COMMUNITY CARDS */

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredCommunities.map((community) => (
            <div
              key={community._id}
              className="bg-campus-card border border-campus-border rounded-2xl p-5 flex flex-col hover:border-campus-primary/30 transition-colors"
            >
              {/* COMMUNITY ICON AND NAME */}

              <div className="flex items-center gap-3">
                <div className="w-14 h-14 shrink-0 rounded-2xl bg-campus-primary/10 text-campus-primary flex items-center justify-center text-2xl">
                  {community.icon || <MessagesSquare size={27} />}
                </div>

                <div className="min-w-0">
                  <h2 className="font-bold text-lg truncate">
                    {community.name}
                  </h2>

                  <p className="text-xs text-campus-muted mt-1 truncate">
                    c/{community.slug}
                  </p>
                </div>
              </div>

              {/* DESCRIPTION */}

              <p className="text-sm text-campus-muted leading-relaxed mt-4 line-clamp-3">
                {community.description}
              </p>

              {/* COMMUNITY INFORMATION */}

              <div className="flex items-center gap-2 mt-5 mb-5">
                <Users size={17} className="text-campus-primary" />

                <span className="text-sm font-medium">
                  {community.members?.length || 0} members
                </span>
              </div>

              {/* ACTION BUTTONS */}

              <div className="flex gap-3 pt-4 mt-auto border-t border-campus-border">
                <button
                  onClick={() => openEditModal(community)}
                  className="flex-1 flex items-center justify-center gap-2 bg-campus-bg border border-campus-border hover:border-campus-primary px-3 py-2.5 rounded-xl text-sm font-medium"
                >
                  <Pencil size={16} />
                  Edit
                </button>

                <button
                  onClick={() => setSelectedCommunity(community)}
                  className="flex-1 flex items-center justify-center gap-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 px-3 py-2.5 rounded-xl text-sm font-medium"
                >
                  <Trash2 size={16} />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE / EDIT MODAL */}

      {showModal && (
        <div className="fixed inset-0 z-100 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="community-modal-title"
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-campus-card border border-campus-border rounded-2xl p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 id="community-modal-title" className="text-xl font-bold">
                {editingCommunity ? "Edit Community" : "Create Community"}
              </h2>

              <button
                onClick={closeModal}
                disabled={saving}
                aria-label="Close modal"
                className="text-campus-muted hover:text-campus-text"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* COMMUNITY NAME */}

              <div>
                <label
                  htmlFor="community-name"
                  className="block text-sm font-semibold mb-2"
                >
                  Community Name
                </label>

                <input
                  id="community-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Programming"
                  disabled={saving}
                  required
                  className="w-full bg-campus-bg border border-campus-border rounded-xl px-4 py-3 text-sm outline-none focus:border-campus-primary"
                />
              </div>

              {/* DESCRIPTION */}

              <div>
                <label
                  htmlFor="community-description"
                  className="block text-sm font-semibold mb-2"
                >
                  Description
                </label>

                <textarea
                  id="community-description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="What is this community about?"
                  rows={4}
                  disabled={saving}
                  required
                  className="w-full bg-campus-bg border border-campus-border rounded-xl px-4 py-3 text-sm outline-none focus:border-campus-primary resize-none"
                />
              </div>

              {/* ICON */}

              <div>
                <label
                  htmlFor="community-icon"
                  className="block text-sm font-semibold mb-2"
                >
                  Community Icon (Optional)
                </label>

                <input
                  id="community-icon"
                  type="text"
                  name="icon"
                  value={formData.icon}
                  onChange={handleChange}
                  placeholder="e.g. 💻"
                  disabled={saving}
                  className="w-full bg-campus-bg border border-campus-border rounded-xl px-4 py-3 text-sm outline-none focus:border-campus-primary"
                />

                <div className="flex flex-wrap gap-2 mt-3">
                  {["💻", "📚", "🎮", "🎨", "⚽", "🎵", "🚀", "🎓"].map(
                    (emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        disabled={saving}
                        aria-label={`Select ${emoji} icon`}
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            icon: emoji,
                          }))
                        }
                        className={`w-10 h-10 rounded-lg text-xl border ${
                          formData.icon === emoji
                            ? "border-campus-primary bg-campus-primary/10"
                            : "border-campus-border bg-campus-bg"
                        }`}
                      >
                        {emoji}
                      </button>
                    ),
                  )}
                </div>
              </div>

              {/* FORM ACTIONS */}

              <div className="flex justify-end gap-3 pt-5 border-t border-campus-border">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="px-4 py-2.5 border border-campus-border rounded-xl text-sm font-medium"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 bg-campus-primary hover:bg-campus-hover text-white px-4 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-50"
                >
                  <Save size={17} />

                  {saving
                    ? "Saving..."
                    : editingCommunity
                      ? "Save Changes"
                      : "Create Community"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}

      {selectedCommunity && (
        <div className="fixed inset-0 z-100 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-community-title"
            className="w-full max-w-md bg-campus-card border border-campus-border rounded-2xl p-6"
          >
            <div className="w-12 h-12 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center">
              <AlertTriangle size={25} />
            </div>

            <h2 id="delete-community-title" className="text-xl font-bold mt-5">
              Delete Community?
            </h2>

            <p className="text-sm text-campus-muted leading-relaxed mt-3">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-campus-text">
                "{selectedCommunity.name}"
              </span>
              ? All posts and associated comments in this community will also be
              permanently deleted. This action cannot be undone.
            </p>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setSelectedCommunity(null)}
                disabled={deleting}
                className="px-4 py-2.5 border border-campus-border rounded-xl text-sm font-medium"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-50"
              >
                <Trash2 size={16} />

                {deleting ? "Deleting..." : "Delete Community"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageCommunities;
