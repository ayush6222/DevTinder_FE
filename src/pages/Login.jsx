import { useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import axiosInstance from "../utils/axios";
import { useAuth } from "../context/AuthContext";
import Logo from "../components/ui/Logo";
import FormField from "../components/ui/FormField";

export default function Login() {
  const [form, setForm]     = useState({ emailId: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { setUser } = useAuth();
  const navigate = useNavigate();

  const handleChange = useCallback(
    (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value })),
    []
  );

  const togglePw = useCallback(() => setShowPw((p) => !p), []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setLoading(true);
      try {
        await axiosInstance.post("/login", form);
        const res = await axiosInstance.get("/profile/view");
        setUser(res.data);
        toast.success(`Welcome back, ${res.data.firstName}!`);
        navigate("/feed");
      } catch (err) {
        toast.error(err.response?.data || "Login failed.");
      } finally {
        setLoading(false);
      }
    },
    [form, setUser, navigate]
  );

  return (
    <div className="min-h-[calc(100vh-56px)] bg-base-100 flex items-center justify-center px-4 py-10">
      {/* Background blobs — GPU composited */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="blob absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
        <div className="blob absolute -bottom-40 -left-40 w-80 h-80 bg-secondary/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-sm animate-slideUp relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex mb-4" aria-label="StackMate home">
            <Logo size="lg" />
          </Link>
          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="text-sm text-base-content/50 mt-1">Sign in to continue discovering developers</p>
        </div>

        {/* Card */}
        <div className="bg-base-200 border border-base-300 rounded-3xl shadow-2xl p-7">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>

            <FormField label="Email" htmlFor="login-email">
              <input
                id="login-email"
                type="email"
                name="emailId"
                value={form.emailId}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete="email"
                autoFocus
                required
                aria-required="true"
                className="w-full px-4 py-3 rounded-xl border border-base-300 bg-base-100 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-base-content/30"
              />
            </FormField>

            <FormField label="Password" htmlFor="login-password">
              <div className="relative">
                <input
                  id="login-password"
                  type={showPw ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                  aria-required="true"
                  className="w-full pl-4 pr-12 py-3 rounded-xl border border-base-300 bg-base-100 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-base-content/30"
                />
                <button
                  type="button"
                  onClick={togglePw}
                  aria-label={showPw ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-base-content/40 hover:text-base-content transition-colors"
                >
                  {showPw
                    ? <EyeOff className="w-4 h-4" aria-hidden="true" />
                    : <Eye    className="w-4 h-4" aria-hidden="true" />}
                </button>
              </div>
            </FormField>

            <button
              type="submit"
              disabled={loading}
              aria-disabled={loading}
              aria-busy={loading}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-content font-semibold hover:bg-primary/90 disabled:opacity-60 transition-all hover:shadow-lg hover:shadow-primary/30 active:scale-95 mt-2"
            >
              {loading
                ? <span className="loading loading-spinner loading-sm" aria-label="Signing in…" />
                : <><span>Sign In</span><ArrowRight className="w-4 h-4" aria-hidden="true" /></>}
            </button>
          </form>

          <div className="divider text-xs text-base-content/30 my-5">New to StackMate?</div>

          <Link
            to="/signup"
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-base-300 font-semibold text-sm hover:border-primary hover:text-primary hover:bg-primary/5 transition-all"
          >
            Create free account
          </Link>
        </div>
      </div>
    </div>
  );
}
