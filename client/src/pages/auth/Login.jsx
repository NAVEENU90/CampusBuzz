import { useState } from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";
import {
  MessagesSquare,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  Users,
  Sparkles,
  GraduationCap,
} from "lucide-react";

const Login = () => {
  const navigate = useNavigate();
  const { login, loading } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = await login(formData);

      toast.success("Login successful");

      if (data.user.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch (error) {
      console.error(error);

      toast.error(error.response?.data?.message || "Login failed");
    }
  };

  return (
    <main className="min-h-screen bg-white flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-7xl min-h-180 grid lg:grid-cols-2 bg-campus-card rounded-4xl border border-campus-border shadow-2xl shadow-campus-text/10 overflow-hidden">
        {/* left side of form */}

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

          <div className="flex-1 flex items-center justify-center py-12">
            <div className="w-full max-w-105">
              <div className="mb-9">
                <div className="inline-flex items-center gap-2 bg-campus-primary/5 text-campus-primary border border-campus-primary/10 rounded-full px-3 py-1.5 text-xs font-semibold mb-6">
                  <GraduationCap size={16} />
                  Your student community
                </div>

                <h2 className="text-4xl sm:text-5xl font-bold tracking-tight mb-2">
                  Welcome back.
                </h2>

                <p className="text-campus-muted text-xs leading-relaxed">
                  Your campus conversations are waiting for you. Sign in to
                  continue.
                </p>
              </div>

              {/* Login Form */}

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Email */}

                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-semibold mb-2.5"
                  >
                    Email address
                  </label>

                  <div className="relative group">
                    <Mail
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-campus-muted group-focus-within:text-campus-primary"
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
                      className="w-full h-14 bg-campus-bg border border-campus-border rounded-xl pl-12 pr-4 text-sm outline-none focus:border-campus-primary focus:ring-4 focus:ring-campus-primary/10 transition-all"
                    />
                  </div>
                </div>

                {/* Password */}

                <div>
                  <label
                    htmlFor="password"
                    className="block text-sm font-semibold mb-2.5"
                  >
                    Password
                  </label>

                  <div className="relative group">
                    <LockKeyhole
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-campus-muted group-focus-within:text-campus-primary"
                    />

                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      required
                      className="w-full h-14 bg-campus-bg border border-campus-border rounded-xl pl-12 pr-12 text-sm outline-none focus:border-campus-primary focus:ring-4 focus:ring-campus-primary/10 transition-all"
                    />

                    <button
                      type="button"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-campus-muted hover:text-campus-primary"
                    >
                      {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>
                </div>

                {/* Sign In Button */}

                <button
                  type="submit"
                  className="group w-full h-14 bg-campus-primary hover:bg-campus-hover text-white font-semibold rounded-xl flex items-center justify-center gap-3 shadow-lg shadow-campus-primary/15 transition-all active:scale-[0.98]"
                >
                  Sign in to CampusBuzz
                  <ArrowRight
                    size={19}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </button>
              </form>

              {/* Register */}

              <div className="flex items-center gap-4 mt-8">
                <div className="h-px flex-1 bg-campus-border" />

                <span className="text-xs text-campus-muted">
                  New to CampusBuzz?
                </span>

                <div className="h-px flex-1 bg-campus-border" />
              </div>

              <Link
                to="/register"
                className="mt-5 h-13 w-full flex items-center justify-center gap-2 rounded-xl border border-campus-border text-campus-primary font-semibold text-sm hover:bg-campus-primary/5 hover:border-campus-primary transition-all"
              >
                Create an account
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          {/* Footer */}

          <footer className="flex items-center justify-between gap-4 border-t border-campus-border pt-5 text-xs text-campus-muted">
            <span>© {new Date().getFullYear()} CampusBuzz</span>

            <span>Built with♥️</span>
          </footer>
        </section>

        {/* Right Section */}

        <section className="hidden lg:block p-3">
          <div className="relative h-full min-h-172.5 rounded-3xl overflow-hidden bg-campus-secondary flex flex-col justify-between p-10 xl:p-12">
            <img
              src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1400&q=80"
              alt="University students spending time together"
              className="absolute inset-0 w-full h-full object-cover"
              fetchPriority="high"
            />

            {/* Overlay */}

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

export default Login;
