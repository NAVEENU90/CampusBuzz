import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import {
  Pencil,
  X,
  Check,
  UserRound,
  Mail,
  AtSign,
  ShieldCheck,
  ChevronRight,
  LoaderCircle,
  Camera,
  CalendarDays,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";
import { updateProfile } from "../../services/profileService";

import { ProfileSkeleton } from "../../components/common/Skeleton";

// INITIALS HELPER

const getInitials = (name = "User") => {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();
};

const Profile = () => {
  const { user, setUser } = useAuth();

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [imageError, setImageError] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    avatar: "",
  });

  // INITIALIZE FORM

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        username: user.username || "",
        avatar: user.avatar || "",
      });
    }
  }, [user]);

  const avatarUrl = editing ? formData.avatar.trim() : user?.avatar;

  useEffect(() => {
    setImageError(false);
  }, [avatarUrl]);

  // HANDLE INPUT

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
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

  // SAVE PROFILE

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    const name = formData.name.trim();

    const username = formData.username.trim().toLowerCase();

    const avatar = formData.avatar.trim();

    if (!name) {
      toast.error("Name is required");
      return;
    }

    if (!/^[a-z0-9_]{3,30}$/.test(username)) {
      toast.error("Username must contain 3–30 letters, numbers or underscores");
      return;
    }

    if (avatar) {
      try {
        const url = new URL(avatar);

        if (!["http:", "https:"].includes(url.protocol)) {
          throw new Error("Invalid URL");
        }
      } catch {
        toast.error("Enter a valid avatar URL");
        return;
      }
    }

    try {
      setSaving(true);

      const data = await updateProfile({
        name,
        username,
        avatar,
      });

      setUser(data.user);
      setEditing(false);

      toast.success("Profile updated successfully");
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return <ProfileSkeleton />;
  }

  const accountType = user.role === "admin" ? "Administrator" : "Student";

  return (
    <div className="w-full min-w-0 animate-fade-in">
      {/* PAGE HEADER */}

      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">My profile</h1>

        <p className="mt-1 text-sm text-campus-muted">
          Manage your personal information.
        </p>
      </header>

      {/* PROFILE PANEL */}

      <section className="campus-panel overflow-hidden">
        {/* PROFILE HEADER */}

        <div className="flex flex-wrap items-center gap-4 p-5 sm:p-6">
          {/* AVATAR */}

          <div className="relative shrink-0">
            <div className="flex size-20 items-center justify-center overflow-hidden rounded-full bg-campus-secondary text-2xl font-bold text-campus-primary sm:size-24">
              {avatarUrl && !imageError ? (
                <img
                  key={avatarUrl}
                  src={avatarUrl}
                  alt="Profile avatar"
                  onError={() => setImageError(true)}
                  className="size-full object-cover"
                />
              ) : (
                getInitials(editing ? formData.name : user.name)
              )}
            </div>

            {editing && (
              <div className="absolute bottom-0 right-0 flex size-8 items-center justify-center rounded-full border-2 border-campus-card bg-campus-primary text-campus-on-primary">
                <Camera size={15} />
              </div>
            )}
          </div>

          {/* USER INFORMATION */}

          <div className="min-w-0 flex-1">
            <h2 className="wrap-break-word text-xl font-bold">{user.name}</h2>

            <p className="mt-1 truncate text-sm text-campus-muted">
              u/{user.username}
            </p>

            <span className="mt-2 inline-flex rounded-full bg-campus-secondary px-2.5 py-1 text-xs font-medium text-campus-primary">
              {accountType} account
            </span>
          </div>

          {/* EDIT BUTTON */}

          {!editing && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="campus-button-secondary"
            >
              <Pencil size={16} />
              Edit profile
            </button>
          )}
        </div>

        {/* PROFILE FORM */}

        <form
          onSubmit={handleSubmit}
          className="border-t border-campus-border p-5 sm:p-6"
        >
          <h3 className="mb-5 text-base font-semibold">Personal information</h3>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* FULL NAME */}

            <div>
              <label
                htmlFor="profile-name"
                className="mb-2 flex items-center gap-2 text-xs font-medium text-campus-muted"
              >
                <UserRound size={15} />
                Full name
              </label>

              {editing ? (
                <input
                  id="profile-name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={saving}
                  required
                  className="campus-input w-full"
                />
              ) : (
                <p className="wrap-break-word text-sm font-medium">
                  {user.name}
                </p>
              )}
            </div>

            {/* USERNAME */}

            <div>
              <label
                htmlFor="profile-username"
                className="mb-2 flex items-center gap-2 text-xs font-medium text-campus-muted"
              >
                <AtSign size={15} />
                Username
              </label>

              {editing ? (
                <input
                  id="profile-username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  disabled={saving}
                  minLength={3}
                  maxLength={30}
                  required
                  className="campus-input w-full"
                />
              ) : (
                <p className="wrap-break-word text-sm font-medium">
                  {user.username}
                </p>
              )}
            </div>

            {/* EMAIL */}

            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-medium text-campus-muted">
                <Mail size={15} />
                Email address
              </div>

              <p className="wrap-break-word text-sm font-medium">
                {user.email}
              </p>

              {editing && (
                <p className="mt-1 text-xs text-campus-muted">
                  Email cannot be changed here.
                </p>
              )}
            </div>

            {/* ACCOUNT TYPE */}

            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-medium text-campus-muted">
                <ShieldCheck size={15} />
                Account type
              </div>

              <p className="text-sm font-medium">{accountType}</p>
            </div>

            {/* MEMBER SINCE */}

            {user.createdAt && (
              <div>
                <div className="mb-2 flex items-center gap-2 text-xs font-medium text-campus-muted">
                  <CalendarDays size={15} />
                  Member since
                </div>

                <p className="text-sm font-medium">
                  {new Date(user.createdAt).toLocaleDateString("en-IN", {
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
            )}

            {/* AVATAR URL */}

            {editing && (
              <div className="sm:col-span-2">
                <label
                  htmlFor="profile-avatar"
                  className="mb-2 flex items-center gap-2 text-xs font-medium text-campus-muted"
                >
                  <Camera size={15} />
                  Avatar URL
                </label>

                <input
                  id="profile-avatar"
                  type="url"
                  name="avatar"
                  value={formData.avatar}
                  onChange={handleChange}
                  placeholder="https://example.com/avatar.jpg"
                  disabled={saving}
                  className="campus-input w-full"
                />

                <p className="mt-2 text-xs text-campus-muted">
                  Leave empty to use your initials.
                </p>

                {imageError && formData.avatar && (
                  <p className="mt-1 text-xs text-campus-danger">
                    Unable to preview this image.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* EDIT ACTIONS */}

          {editing && (
            <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-campus-border pt-5">
              <button
                type="button"
                disabled={saving}
                onClick={handleCancel}
                className="campus-button-secondary"
              >
                <X size={16} />
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="campus-button-primary disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Check size={16} />
                    Save changes
                  </>
                )}
              </button>
            </div>
          )}
        </form>
      </section>

      {/* ACCOUNT SECURITY */}

      <Link
        to="/settings"
        className="campus-panel mt-4 flex items-center gap-4 p-4 transition-colors hover:bg-campus-surface sm:p-5"
      >
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-campus-secondary text-campus-primary">
          <ShieldCheck size={22} />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold">Account security</h3>

          <p className="mt-1 text-xs text-campus-muted">
            Manage your password and account preferences.
          </p>
        </div>

        <ChevronRight size={19} className="shrink-0 text-campus-muted" />
      </Link>
    </div>
  );
};

export default Profile;
