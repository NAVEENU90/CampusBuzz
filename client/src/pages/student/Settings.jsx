import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Sun,
  Moon,
  Monitor,
  Palette,
  ShieldCheck,
  LockKeyhole,
  Eye,
  EyeOff,
  LogOut,
  LoaderCircle,
  Check,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

import { changePassword } from "../../services/profileService";

// THEME OPTIONS

const themeOptions = [
  {
    label: "Light",
    value: "light",
    icon: Sun,
  },
  {
    label: "Dark",
    value: "dark",
    icon: Moon,
  },
  {
    label: "System",
    value: "system",
    icon: Monitor,
  },
];

// PASSWORD FIELDS

const passwordFields = [
  {
    name: "currentPassword",
    label: "Current password",
    autoComplete: "current-password",
  },
  {
    name: "newPassword",
    label: "New password",
    autoComplete: "new-password",
  },
  {
    name: "confirmPassword",
    label: "Confirm new password",
    autoComplete: "new-password",
  },
];

const Settings = ({ showHeader = true }) => {
  const navigate = useNavigate();

  const { logout } = useAuth();
  const { theme, setTheme } = useTheme();

  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  // HANDLE INPUT

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // TOGGLE PASSWORD VISIBILITY

  const togglePassword = (name) => {
    setShowPasswords((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  // LOGOUT

  const handleLogout = () => {
    logout();

    navigate("/login", {
      replace: true,
    });
  };

  // CHANGE PASSWORD

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    const { currentPassword, newPassword, confirmPassword } = formData;

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please complete all fields");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("Password must contain at least 8 characters");
      return;
    }

    if (new TextEncoder().encode(newPassword).length > 72) {
      toast.error("Password must not exceed 72 bytes");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (currentPassword === newPassword) {
      toast.error("Choose a different password");
      return;
    }

    try {
      setSaving(true);

      await changePassword({
        currentPassword,
        newPassword,
      });

      toast.success("Password updated. Please log in again.");

      setFormData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      handleLogout();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to change password");
    } finally {
      setSaving(false);
    }
  };

  const canSubmit =
    !!formData.currentPassword &&
    !!formData.newPassword &&
    !!formData.confirmPassword &&
    !saving;

  return (
    <div className="w-full min-w-0 space-y-5 animate-fade-in">
      {/* PAGE HEADER */}

      {showHeader && (
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>

          <p className="mt-1 text-sm text-campus-muted">
            Manage your account and preferences.
          </p>
        </div>
      )}

      {/* APPEARANCE SECTION */}

      <section className="campus-panel overflow-hidden">
        <div className="flex items-center gap-3 border-b border-campus-border p-5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-campus-secondary text-campus-primary">
            <Palette size={21} />
          </div>

          <div>
            <h2 className="font-semibold">Appearance</h2>

            <p className="mt-1 text-xs text-campus-muted">
              Customize how CampusBuzz looks.
            </p>
          </div>
        </div>

        <div className="p-5">
          <p className="mb-3 text-sm font-medium">Color theme</p>

          <div
            role="group"
            aria-label="Color theme"
            className="grid grid-cols-3 gap-3"
          >
            {themeOptions.map((option) => {
              const Icon = option.icon;

              const selected = theme === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setTheme(option.value)}
                  className={`
                    relative flex flex-col items-center
                    justify-center gap-3 rounded-xl
                    border p-4 transition-colors
                    ${
                      selected
                        ? "border-campus-primary bg-campus-secondary text-campus-primary"
                        : "border-campus-border text-campus-muted hover:bg-campus-surface"
                    }
                  `}
                >
                  {selected && (
                    <Check size={14} className="absolute right-2 top-2" />
                  )}

                  <Icon size={25} strokeWidth={1.7} />

                  <span className="text-xs font-semibold sm:text-sm">
                    {option.label}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mt-3 text-xs text-campus-muted">
            System mode follows your device appearance settings.
          </p>
        </div>
      </section>

      {/* PASSWORD SECTION */}

      <section className="campus-panel overflow-hidden">
        <div className="flex items-center gap-3 border-b border-campus-border p-5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-campus-secondary text-campus-primary">
            <ShieldCheck size={21} />
          </div>

          <div>
            <h2 className="font-semibold">Change password</h2>

            <p className="mt-1 text-xs text-campus-muted">
              Keep your account secure.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          {passwordFields.map((field) => (
            <div key={field.name}>
              <label
                htmlFor={field.name}
                className="mb-2 block text-sm font-medium"
              >
                {field.label}
              </label>

              <div className="relative">
                <LockKeyhole
                  size={17}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-campus-muted"
                />

                <input
                  id={field.name}
                  name={field.name}
                  type={showPasswords[field.name] ? "text" : "password"}
                  value={formData[field.name]}
                  onChange={handleChange}
                  autoComplete={field.autoComplete}
                  placeholder={`Enter ${field.label.toLowerCase()}`}
                  disabled={saving}
                  required
                  className="campus-input w-full pl-10 pr-11"
                />

                <button
                  type="button"
                  aria-label={
                    showPasswords[field.name]
                      ? `Hide ${field.label.toLowerCase()}`
                      : `Show ${field.label.toLowerCase()}`
                  }
                  onClick={() => togglePassword(field.name)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-campus-muted hover:text-campus-text"
                >
                  {showPasswords[field.name] ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              {field.name === "newPassword" && (
                <p className="mt-2 text-xs text-campus-muted">
                  Use at least 8 characters.
                </p>
              )}

              {field.name === "confirmPassword" &&
                formData.confirmPassword &&
                formData.newPassword !== formData.confirmPassword && (
                  <p className="mt-2 text-xs text-campus-danger">
                    Passwords do not match.
                  </p>
                )}
            </div>
          ))}

          {/* PASSWORD FOOTER */}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-campus-border pt-4">
            <p className="text-xs text-campus-muted">
              You will be logged out after updating.
            </p>

            <button
              type="submit"
              disabled={!canSubmit}
              className="campus-button-primary ml-auto disabled:opacity-50"
            >
              {saving ? (
                <>
                  <LoaderCircle size={16} className="animate-spin" />
                  Updating...
                </>
              ) : (
                "Update password"
              )}
            </button>
          </div>
        </form>
      </section>

      {/* ACCOUNT SESSION */}

      <section className="campus-panel flex flex-wrap items-center gap-3 p-5">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-campus-danger/10 text-campus-danger">
          <LogOut size={20} />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold">Account session</h2>

          <p className="mt-1 text-xs text-campus-muted">
            Sign out of your CampusBuzz account.
          </p>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-lg border border-campus-danger/30 px-4 py-2.5 text-sm font-semibold text-campus-danger transition-colors hover:bg-campus-danger/10 disabled:opacity-50"
        >
          <LogOut size={16} />
          Log out
        </button>
      </section>
    </div>
  );
};

export default Settings;
