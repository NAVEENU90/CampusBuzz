import { useState, useEffect } from "react";

import {
  UserRound,
  Mail,
  AtSign,
  ShieldCheck,
  CalendarDays,
} from "lucide-react";

import { motion, useReducedMotion } from "motion/react";

import { useAuth } from "../../context/AuthContext";

import { Card } from "../../components/ui/card";

import { ProfileSkeleton } from "../../components/common/Skeleton";

import StudentSettings from "../student/Settings";

const AdminSettings = () => {
  const { user } = useAuth();

  const reduceMotion = useReducedMotion();

  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [user?.avatar]);

  // LOADING STATE

  if (!user) {
    return <ProfileSkeleton />;
  }

  // AVATAR INITIALS

  const initials = (user.name || "Admin")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0))
    .join("")
    .toUpperCase();

  // ACCOUNT INFORMATION

  const accountFields = [
    {
      label: "Full name",
      value: user.name,
      icon: UserRound,
    },
    {
      label: "Username",
      value: user.username ? `@${user.username}` : "—",
      icon: AtSign,
    },
    {
      label: "Email address",
      value: user.email,
      icon: Mail,
    },
    {
      label: "Account role",
      value: user.role === "admin" ? "Administrator" : user.role,
      icon: ShieldCheck,
    },
  ];

  // JOINING DATE

  if (user.createdAt) {
    accountFields.push({
      label: "Member since",
      value: new Date(user.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      icon: CalendarDays,
    });
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5">
      {/* PAGE HEADER */}

      <div>
        <p className="mb-1 text-xs text-campus-muted">Account management</p>

        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>

        <p className="mt-1 text-sm text-campus-muted">
          Manage your administrator account and preferences.
        </p>
      </div>

      {/* ACCOUNT INFORMATION */}

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.3,
        }}
      >
        <Card className="overflow-hidden">
          {/* SECTION HEADER */}

          <div className="border-b border-campus-border p-5">
            <h2 className="text-sm font-semibold">Account information</h2>

            <p className="mt-1 text-xs text-campus-muted">
              Your administrator profile details.
            </p>
          </div>

          {/* PROFILE */}

          <div className="flex flex-wrap items-center gap-4 p-5">
            {/* AVATAR */}

            <div
              className="flex size-20 shrink-0
                items-center justify-center overflow-hidden
                rounded-full bg-campus-secondary
                text-2xl font-semibold text-campus-primary"
            >
              {user.avatar && !imageError ? (
                <img
                  src={user.avatar}
                  alt={user.name || "Administrator"}
                  onError={() => setImageError(true)}
                  className="size-full object-cover"
                />
              ) : (
                initials
              )}
            </div>

            {/* NAME AND ROLE */}

            <div className="min-w-0 flex-1">
              <h2 className="truncate text-xl font-semibold">{user.name}</h2>

              <p className="mt-1 text-sm text-campus-muted">@{user.username}</p>

              <span
                className="mt-2 inline-flex items-center
                  gap-1.5 rounded-full bg-campus-secondary
                  px-2.5 py-1 text-xs font-medium
                  text-campus-primary"
              >
                <ShieldCheck size={14} />
                Administrator
              </span>
            </div>
          </div>

          {/* ACCOUNT DETAILS */}

          <div
            className="grid grid-cols-1 gap-5
              border-t border-campus-border
              p-5 sm:grid-cols-2"
          >
            {accountFields.map((field) => {
              const Icon = field.icon;

              return (
                <div
                  key={field.label}
                  className="flex min-w-0 items-start gap-3"
                >
                  <div
                    className="flex size-9 shrink-0
                      items-center justify-center rounded-lg
                      bg-campus-surface text-campus-muted"
                  >
                    <Icon size={17} strokeWidth={1.8} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs text-campus-muted">{field.label}</p>

                    <p className="mt-1 break-all text-sm font-medium">
                      {field.value || "—"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ADMIN ROLE INFORMATION */}

          <div
            className="flex items-start gap-3
              border-t border-campus-border
              bg-campus-secondary/40 p-4"
          >
            <ShieldCheck
              size={19}
              className="mt-0.5 shrink-0 text-campus-primary"
            />

            <div>
              <p className="text-xs font-semibold">Administrator privileges</p>

              <p className="mt-1 text-xs leading-relaxed text-campus-muted">
                Your account has permission to manage students, moderate posts
                and manage campus communities.
              </p>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* REUSABLE SETTINGS */}

      <StudentSettings showHeader={false} />
    </div>
  );
};

export default AdminSettings;
