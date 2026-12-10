import { useState, useEffect } from "react";
import { X, MessagesSquare, Save } from "lucide-react";
import toast from "react-hot-toast";

const CommunityModal = ({ community, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: community?.name || "",
    description: community?.description || "",
  });

  const isEditing = Boolean(community);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Enter a community name");
      return;
    }

    if (!formData.description.trim()) {
      toast.error("Enter a community description");
      return;
    }

    onSave({
      name: formData.name.trim(),
      description: formData.description.trim(),
    });
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-100 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="community-modal-title"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
        }}
        className="w-full max-w-lg max-h-[90dvh] overflow-y-auto bg-campus-card rounded-2xl shadow-2xl"
      >
        {/* MODAL HEADER */}

        <div className="flex items-center justify-between gap-4 p-6 border-b border-campus-border">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-campus-primary/10 text-campus-primary flex items-center justify-center">
              <MessagesSquare size={23} />
            </div>

            <div>
              <h2 id="community-modal-title" className="text-lg font-bold">
                {isEditing ? "Edit Community" : "Create Community"}
              </h2>

              <p className="text-xs text-campus-muted mt-1">
                Manage community information
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-lg hover:bg-campus-bg text-campus-muted"
          >
            <X size={22} />
          </button>
        </div>

        {/* FORM */}

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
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
              placeholder="e.g. Sports"
              maxLength={40}
              autoFocus
              required
              className="w-full h-12 px-4 bg-campus-bg border border-campus-border rounded-xl text-sm outline-none focus:border-campus-primary"
            />
          </div>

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
              maxLength={250}
              required
              className="w-full p-4 bg-campus-bg border border-campus-border rounded-xl text-sm outline-none focus:border-campus-primary resize-none"
            />

            <p className="text-right text-xs text-campus-muted mt-1">
              {formData.description.length}/250
            </p>
          </div>

          {/* ACTIONS */}

          <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-campus-border">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-3 border border-campus-border rounded-xl text-sm font-semibold hover:bg-campus-bg"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-3 bg-campus-primary hover:bg-campus-hover text-white rounded-xl text-sm font-semibold"
            >
              <Save size={17} />

              {isEditing ? "Save Changes" : "Create Community"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CommunityModal;
