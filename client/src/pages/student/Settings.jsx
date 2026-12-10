import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  LogOut,
  Save,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";
import { changePassword } from "../../services/profileService";

const Settings = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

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

  // HANDLE INPUT CHANGES

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // TOGGLE PASSWORD VISIBILITY

  const togglePassword = (field) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  // CHANGE PASSWORD

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    if (formData.newPassword.length < 8) {
      toast.error("Password must contain at least 8 characters");
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (formData.currentPassword === formData.newPassword) {
      toast.error("New password must be different");
      return;
    }

    try {
      setSaving(true);

      const data = await changePassword({
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword,
      });

      toast.success(data.message);

      setFormData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      logout();

      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to change password");
    } finally {
      setSaving(false);
    }
  };

  // LOGOUT

  const handleLogout = () => {
    logout();

    toast.success("Logged out successfully");

    navigate("/login", { replace: true });
  };

  const passwordFields = [
    {
      name: "currentPassword",
      label: "Current Password",
      placeholder: "Enter current password",
      autoComplete: "current-password",
    },
    {
      name: "newPassword",
      label: "New Password",
      placeholder: "Enter new password",
      autoComplete: "new-password",
    },
    {
      name: "confirmPassword",
      label: "Confirm New Password",
      placeholder: "Confirm new password",
      autoComplete: "new-password",
    },
  ];

  return (
    <div className="space-y-5">
      {/* PAGE HEADER */}

      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Settings</h1>

        <p className="text-sm text-campus-muted mt-1">
          Manage your account and security preferences.
        </p>
      </div>

      {/* SECURITY SETTINGS */}

      <section className="bg-campus-card border border-campus-border rounded-2xl p-5 sm:p-7">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl bg-campus-primary/10 text-campus-primary flex items-center justify-center">
            <ShieldCheck size={24} />
          </div>

          <div>
            <h2 className="text-lg font-bold">Account Security</h2>

            <p className="text-sm text-campus-muted">
              Keep your account safe and secure.
            </p>
          </div>
        </div>

        {/* CHANGE PASSWORD FORM */}

        <form onSubmit={handleSubmit} className="space-y-5 max-w-xl">
          {passwordFields.map((field) => (
            <div key={field.name}>
              <label
                htmlFor={field.name}
                className="block text-sm font-semibold mb-2"
              >
                {field.label}
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-campus-muted"
                />

                <input
                  id={field.name}
                  type={showPasswords[field.name] ? "text" : "password"}
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  autoComplete={field.autoComplete}
                  disabled={saving}
                  required
                  className="w-full bg-campus-bg border border-campus-border rounded-xl pl-11 pr-12 py-3 text-sm outline-none focus:border-campus-primary"
                />

                <button
                  type="button"
                  onClick={() => togglePassword(field.name)}
                  aria-label={
                    showPasswords[field.name]
                      ? `Hide ${field.label}`
                      : `Show ${field.label}`
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-campus-muted hover:text-campus-primary"
                >
                  {showPasswords[field.name] ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>
          ))}

          <p className="text-xs text-campus-muted">
            Your new password must contain at least 8 characters.
          </p>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2 bg-campus-primary hover:bg-campus-hover text-white px-5 py-3 rounded-xl text-sm font-semibold disabled:opacity-50"
          >
            <Save size={17} />

            {saving ? "Updating..." : "Update Password"}
          </button>
        </form>
      </section>

      {/* LOGOUT SECTION */}

      <section className="bg-campus-card border border-campus-border rounded-2xl p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center">
              <LogOut size={24} />
            </div>

            <div>
              <h2 className="font-bold">Logout</h2>

              <p className="text-sm text-campus-muted mt-1">
                Sign out of your CampusBuzz account.
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            disabled={saving}
            className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 px-5 py-3 rounded-xl text-sm font-semibold disabled:opacity-50"
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </section>
    </div>
  );
};

export default Settings;
