import { ShieldCheck, Mail, UserRound, AtSign } from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import StudentSettings from "../student/Settings";

const Settings = () => {
  const { user } = useAuth();

  const accountDetails = [
    {
      label: "Full Name",
      value: user?.name,
      icon: UserRound,
    },
    {
      label: "Username",
      value: `@${user?.username || ""}`,
      icon: AtSign,
    },
    {
      label: "Email Address",
      value: user?.email,
      icon: Mail,
    },
    {
      label: "Account Role",
      value: user?.role,
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="space-y-6">
      {/* ADMIN ACCOUNT INFORMATION */}

      <section className="bg-campus-card border border-campus-border rounded-2xl p-5 sm:p-7">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-2xl bg-campus-primary/10 text-campus-primary flex items-center justify-center">
            <ShieldCheck size={28} />
          </div>

          <div>
            <h1 className="text-xl font-bold">Administrator Account</h1>

            <p className="text-sm text-campus-muted mt-1">
              View your administrator account information.
            </p>
          </div>
        </div>

        {/* ACCOUNT DETAILS */}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {accountDetails.map((detail) => {
            const Icon = detail.icon;

            return (
              <div
                key={detail.label}
                className="bg-campus-bg border border-campus-border rounded-xl p-4"
              >
                <div className="flex items-center gap-2 text-campus-muted text-sm">
                  <Icon size={17} />

                  {detail.label}
                </div>

                <p className="font-semibold mt-2 break-all">
                  {detail.value || "—"}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* REUSE EXISTING SETTINGS COMPONENT */}

      <StudentSettings />
    </div>
  );
};

export default Settings;
