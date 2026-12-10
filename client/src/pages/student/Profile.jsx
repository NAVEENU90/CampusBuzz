import { useState, useEffect } from "react";
import {
  UserRound,
  Mail,
  AtSign,
  CalendarDays,
  ShieldCheck,
  Pencil,
  Save,
  X,
  Image,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";
import { updateProfile } from "../../services/profileService";

const Profile = () => {
  const { user, setUser } = useAuth();

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    avatar: "",
  });

  // INITIALIZE PROFILE DATA

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        username: user.username || "",
        avatar: user.avatar || "",
      });
    }
  }, [user]);

  // HANDLE INPUT CHANGES

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // CANCEL EDITING

  const handleCancel = () => {
    setFormData({
      name: user.name || "",
      username: user.username || "",
      avatar: user.avatar || "",
    });

    setEditing(false);
  };

  // UPDATE PROFILE

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    if (!formData.name.trim() || !formData.username.trim()) {
      toast.error("Name and username are required");
      return;
    }

    try {
      setSaving(true);

      const data = await updateProfile({
        name: formData.name.trim(),
        username: formData.username.trim(),
        avatar: formData.avatar.trim(),
      });

      setUser(data.user);

      setEditing(false);

      toast.success(data.message);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="space-y-5">
      {/* PAGE HEADER */}

      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">My Profile</h1>

        <p className="text-sm text-campus-muted mt-1">
          View and manage your personal information.
        </p>
      </div>

      {/* PROFILE CARD */}

      <section className="bg-campus-card border border-campus-border rounded-2xl overflow-hidden">
        {/* BANNER */}

        <div className="h-32 bg-linear-to-r from-campus-primary/30 to-campus-secondary relative overflow-hidden">
          <div className="absolute -top-16 -right-10 w-56 h-56 rounded-full bg-white/5" />
        </div>

        <div className="px-5 sm:px-7 pb-7">
          {/* PROFILE AVATAR */}

          <div className="flex flex-wrap items-end justify-between gap-4 -mt-12 relative">
            <div className="w-24 h-24 rounded-2xl border-4 border-campus-card bg-campus-secondary flex items-center justify-center overflow-hidden">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <UserRound size={44} className="text-campus-primary" />
              )}
            </div>

            {!editing && (
              <button
                onClick={() => setEditing(true)}
                className="flex items-center gap-2 bg-campus-primary hover:bg-campus-hover text-white px-4 py-2.5 rounded-xl text-sm font-semibold"
              >
                <Pencil size={16} />
                Edit Profile
              </button>
            )}
          </div>

          {/* USER INFORMATION */}

          <div className="mt-4">
            <h2 className="text-2xl font-bold">{user.name}</h2>

            <p className="text-sm text-campus-muted mt-1">@{user.username}</p>

            <span className="inline-flex items-center gap-1.5 mt-3 bg-campus-primary/10 text-campus-primary px-3 py-1.5 rounded-full text-xs font-semibold capitalize">
              <ShieldCheck size={15} />

              {user.role}
            </span>
          </div>
        </div>
      </section>

      {/* PERSONAL INFORMATION */}

      <section className="bg-campus-card border border-campus-border rounded-2xl p-5 sm:p-7">
        <h2 className="text-lg font-bold mb-6">Personal Information</h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* FULL NAME */}

            <div>
              <label className="flex items-center gap-2 text-sm font-medium mb-2">
                <UserRound size={17} />
                Full Name
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                disabled={!editing || saving}
                required
                className="w-full bg-campus-bg border border-campus-border rounded-xl px-4 py-3 text-sm outline-none focus:border-campus-primary disabled:opacity-70"
              />
            </div>

            {/* USERNAME */}

            <div>
              <label className="flex items-center gap-2 text-sm font-medium mb-2">
                <AtSign size={17} />
                Username
              </label>

              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                disabled={!editing || saving}
                minLength={3}
                maxLength={30}
                pattern="[a-zA-Z0-9_]+"
                required
                className="w-full bg-campus-bg border border-campus-border rounded-xl px-4 py-3 text-sm outline-none focus:border-campus-primary disabled:opacity-70"
              />
            </div>

            {/* EMAIL */}

            <div>
              <label className="flex items-center gap-2 text-sm font-medium mb-2">
                <Mail size={17} />
                Email Address
              </label>

              <input
                type="email"
                value={user.email}
                disabled
                className="w-full bg-campus-bg border border-campus-border rounded-xl px-4 py-3 text-sm opacity-70"
              />
            </div>

            {/* ACCOUNT ROLE */}

            <div>
              <label className="flex items-center gap-2 text-sm font-medium mb-2">
                <ShieldCheck size={17} />
                Account Role
              </label>

              <input
                type="text"
                value={user.role}
                disabled
                className="w-full bg-campus-bg border border-campus-border rounded-xl px-4 py-3 text-sm capitalize opacity-70"
              />
            </div>
          </div>

          {/* PROFILE IMAGE */}

          <div>
            <label className="flex items-center gap-2 text-sm font-medium mb-2">
              <Image size={17} />
              Profile Image URL
            </label>

            <input
              type="url"
              name="avatar"
              value={formData.avatar}
              onChange={handleChange}
              disabled={!editing || saving}
              placeholder="https://example.com/avatar.jpg"
              className="w-full bg-campus-bg border border-campus-border rounded-xl px-4 py-3 text-sm outline-none focus:border-campus-primary disabled:opacity-70"
            />
          </div>

          {/* MEMBER SINCE */}

          {user.createdAt && (
            <div className="flex items-center gap-2 text-sm text-campus-muted">
              <CalendarDays size={17} />
              Member since{" "}
              {new Date(user.createdAt).toLocaleDateString("en-IN", {
                month: "long",
                year: "numeric",
              })}
            </div>
          )}

          {/* FORM ACTIONS */}

          {editing && (
            <div className="flex justify-end gap-3 pt-5 border-t border-campus-border">
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="flex items-center gap-2 border border-campus-border hover:bg-campus-bg px-4 py-3 rounded-xl text-sm font-semibold"
              >
                <X size={17} />
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 bg-campus-primary hover:bg-campus-hover text-white px-5 py-3 rounded-xl text-sm font-semibold disabled:opacity-50"
              >
                <Save size={17} />

                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </form>
      </section>
    </div>
  );
};

export default Profile;
