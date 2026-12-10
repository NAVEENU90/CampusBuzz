import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  MessagesSquare,
  User,
  AtSign,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  Users,
  Sparkles,
  GraduationCap,
} from "lucide-react";

const Register = () => {
  const navigate = useNavigate();
  const { register, loading } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (formData.password.length < 8) {
      toast.error("Password must contain at least 8 characters");
      return;
    }

    try {
      await register({
        name: formData.name,
        username: formData.username,
        email: formData.email,
        password: formData.password,
      });

      toast.success("Account created successfully!");

      navigate("/dashboard", { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed");
    }
  };

  return (
    <main className="min-h-screen bg-white flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-7xl min-h-180 grid lg:grid-cols-2 bg-campus-card rounded-4xl border border-campus-border shadow-2xl shadow-campus-text/10 overflow-hidden">
        {/* LEFT SECTION */}

        <section className="flex flex-col px-6 sm:px-12 xl:px-20 py-8">
          {/* Logo */}

          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-campus-primary rounded-2xl flex items-center justify-center">
              <MessagesSquare size={24} className="text-white" />
            </div>

            <h1 className="text-2xl font-bold tracking-tight">
              campus<span className="text-campus-primary">buzz.</span>
            </h1>
          </div>

          {/* Form Container */}

          <div className="flex-1 flex items-center justify-center py-6">
            <div className="w-full max-w-105">
              {/* Heading */}

              <div className="mb-6">
                <div className="inline-flex items-center gap-2 bg-campus-primary/5 text-campus-primary border border-campus-primary/10 rounded-full px-3 py-1.5 text-xs font-semibold mb-4">
                  <GraduationCap size={16} />
                  Join the community
                </div>

                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
                  Find your people.
                </h2>

                <p className="text-campus-muted text-sm leading-relaxed">
                  Create your account and join the conversation.
                </p>
              </div>

              {/* Registration Form */}

              <form onSubmit={handleSubmit} className="space-y-3">
                {/* Full Name */}

                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-semibold mb-2"
                  >
                    Full name
                  </label>

                  <div className="relative">
                    <User
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-campus-muted"
                    />

                    <input
                      id="name"
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      autoComplete="name"
                      required
                      className="w-full h-12 bg-campus-bg border border-campus-border rounded-xl pl-12 pr-4 text-sm outline-none focus:border-campus-primary focus:ring-4 focus:ring-campus-primary/10 transition-all"
                    />
                  </div>
                </div>

                {/* Username */}

                <div>
                  <label
                    htmlFor="username"
                    className="block text-sm font-semibold mb-2"
                  >
                    Username
                  </label>

                  <div className="relative">
                    <AtSign
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-campus-muted"
                    />

                    <input
                      id="username"
                      type="text"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      placeholder="Choose a username"
                      autoComplete="username"
                      required
                      className="w-full h-12 bg-campus-bg border border-campus-border rounded-xl pl-12 pr-4 text-sm outline-none focus:border-campus-primary focus:ring-4 focus:ring-campus-primary/10 transition-all"
                    />
                  </div>
                </div>

                {/* Email */}

                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-semibold mb-2"
                  >
                    Email address
                  </label>

                  <div className="relative">
                    <Mail
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-campus-muted"
                    />

                    <input
                      id="email"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="name@college.edu"
                      autoComplete="email"
                      required
                      className="w-full h-12 bg-campus-bg border border-campus-border rounded-xl pl-12 pr-4 text-sm outline-none focus:border-campus-primary focus:ring-4 focus:ring-campus-primary/10 transition-all"
                    />
                  </div>
                </div>

                {/* Password */}

                <div>
                  <label
                    htmlFor="password"
                    className="block text-sm font-semibold mb-2"
                  >
                    Password
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-campus-muted"
                    />

                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="At least 8 characters"
                      autoComplete="new-password"
                      required
                      className="w-full h-12 bg-campus-bg border border-campus-border rounded-xl pl-12 pr-12 text-sm outline-none focus:border-campus-primary focus:ring-4 focus:ring-campus-primary/10 transition-all"
                    />

                    <button
                      type="button"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-campus-muted hover:text-campus-primary"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}

                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="block text-sm font-semibold mb-2"
                  >
                    Confirm password
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-campus-muted"
                    />

                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Confirm your password"
                      autoComplete="new-password"
                      required
                      className="w-full h-12 bg-campus-bg border border-campus-border rounded-xl pl-12 pr-12 text-sm outline-none focus:border-campus-primary focus:ring-4 focus:ring-campus-primary/10 transition-all"
                    />

                    <button
                      type="button"
                      aria-label={
                        showConfirmPassword
                          ? "Hide confirmation password"
                          : "Show confirmation password"
                      }
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-campus-muted hover:text-campus-primary"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </div>

                {/* Submit Button */}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-campus-primary
  py-3 font-semibold text-white
  hover:bg-campus-hover transition
  disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? "Creating account..." : "Create Account"}
                </button>
              </form>

              {/* Login Link */}

              <p className="text-center text-sm text-campus-muted mt-5">
                Already a member?{" "}
                <Link
                  to="/login"
                  className="text-campus-primary font-semibold hover:underline"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>

          {/* Footer */}

          <footer className="flex items-center justify-between gap-4 border-t border-campus-border pt-5 text-xs text-campus-muted">
            <span>© {new Date().getFullYear()} CampusBuzz</span>

            <span>Built for students.</span>
          </footer>
        </section>

        {/* RIGHT SECTION */}

        <section className="hidden lg:block p-3">
          <div className="relative h-full min-h-172.5 rounded-3xl overflow-hidden bg-campus-secondary flex flex-col justify-between p-10 xl:p-12">
            {/* Background Image */}

            <img
              src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1400&q=80"
              alt="University students spending time together"
              className="absolute inset-0 w-full h-full object-cover"
              fetchPriority="high"
            />

            {/* Gradient Overlay */}

            <div className="absolute inset-0 bg-linear-to-t from-[#242831] via-[#393F4B]/50 to-black/15" />

            <div className="absolute inset-0 bg-campus-primary/10 mix-blend-multiply" />

            {/* Top Badge */}

            <div className="relative z-10 self-start flex items-center gap-2.5 bg-white/15 backdrop-blur-xl border border-white/25 rounded-full px-4 py-2.5">
              <span className="w-2 h-2 rounded-full bg-white" />

              <span className="text-xs text-white font-medium">
                Built for students, by students
              </span>
            </div>

            {/* Bottom Content */}

            <div className="relative z-10">
              <h2 className="text-5xl xl:text-6xl font-bold text-white leading-[1.1] tracking-tight">
                Your campus.
                <br />
                Your community.
                <br />
                <span className="text-white">Your voice.</span>
              </h2>

              <p className="mt-6 text-white text-sm leading-relaxed max-w-md">
                Connect with students, discover new perspectives and make every
                conversation count.
              </p>

              {/* Feature Cards */}

              <div className="grid grid-cols-3 gap-3 mt-9">
                {[
                  { icon: Users, label: "Connect" },
                  { icon: MessagesSquare, label: "Discuss" },
                  { icon: Sparkles, label: "Discover" },
                ].map(({ icon: Icon, label }) => (
                  <div
                    key={label}
                    className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-4 flex flex-col gap-3 hover:bg-white/20 transition-colors"
                  >
                    <Icon size={22} className="text-white" />

                    <span className="text-white text-sm font-medium">
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Register;
