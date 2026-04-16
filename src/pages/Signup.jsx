import { useState, useRef, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Camera, Eye, EyeOff, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import axiosInstance from "../utils/axios";
import { useAuth } from "../context/AuthContext";
import Logo from "../components/ui/Logo";
import FormField from "../components/ui/FormField";
import SkillInput from "../components/ui/SkillInput";

export default function Signup() {
  const [form, setForm] = useState({
    firstName: "", lastName: "", emailId: "",
    password: "", age: "", gender: "", shortDesc: "",
  });
  const [skills,      setSkills]      = useState([]);
  const [photo,       setPhoto]       = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [showPw,      setShowPw]      = useState(false);
  const [loading,     setLoading]     = useState(false);
  const fileRef = useRef();
  const { setUser } = useAuth();
  const navigate    = useNavigate();

  const handleChange = useCallback(
    (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value })),
    []
  );

  const handlePhoto = useCallback((e) => {
    const f = e.target.files[0];
    if (!f) return;
    setPhoto(f);
    setPhotoPreview(URL.createObjectURL(f));
  }, []);

  const togglePw = useCallback(() => setShowPw((p) => !p), []);

  // Stable callback for SkillInput — won't cause it to re-render
  const handleSkillsChange = useCallback((s) => setSkills(s), []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      if (!form.age || Number(form.age) < 18) return toast.error("Must be 18+");
      if (!form.gender) return toast.error("Please select gender");
      setLoading(true);
      try {
        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => { if (v) fd.append(k, v); });
        skills.forEach((s) => fd.append("skills", s));
        if (photo) fd.append("photo", photo);
        await axiosInstance.post("/signup", fd, { headers: { "Content-Type": "multipart/form-data" } });
        await axiosInstance.post("/login", { emailId: form.emailId, password: form.password });
        const res = await axiosInstance.get("/profile/view");
        setUser(res.data);
        toast.success(`Welcome to StackMate, ${res.data.firstName}!`);
        navigate("/feed");
      } catch (err) {
        toast.error(err.response?.data || "Signup failed.");
      } finally {
        setLoading(false);
      }
    },
    [form, skills, photo, setUser, navigate]
  );

  const openFilePicker = useCallback(() => fileRef.current?.click(), []);

  return (
    <div className="min-h-[calc(100vh-56px)] bg-base-100 flex items-center justify-center px-4 py-10 pb-20 sm:pb-10">
      {/* Background blobs — GPU composited */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="blob absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
        <div className="blob absolute bottom-0 left-0 w-80 h-80 bg-accent/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-lg animate-slideUp relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex mb-3" aria-label="StackMate home">
            <Logo size="md" />
          </Link>
          <h1 className="text-2xl font-bold">Create your profile</h1>
          <p className="text-sm text-base-content/50 mt-1">Join thousands of developers</p>
        </div>

        <div className="bg-base-200 border border-base-300 rounded-3xl shadow-2xl p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>

            {/* Photo upload */}
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={openFilePicker}
                aria-label={photoPreview ? "Change profile photo" : "Upload profile photo"}
                className="relative cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-2xl"
              >
                {photoPreview ? (
                  <div className="w-20 h-20 rounded-2xl overflow-hidden ring-4 ring-primary ring-offset-2 ring-offset-base-200 shadow-lg">
                    <img src={photoPreview} alt="Profile preview" className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="w-20 h-20 rounded-2xl bg-base-300 flex items-center justify-center ring-2 ring-base-300 group-hover:ring-primary transition-all shadow">
                    <Camera className="w-7 h-7 text-base-content/30" aria-hidden="true" />
                  </div>
                )}
                <div className="absolute -bottom-1.5 -right-1.5 w-7 h-7 bg-primary rounded-full flex items-center justify-center shadow-md" aria-hidden="true">
                  <Camera className="w-3.5 h-3.5 text-primary-content" />
                </div>
              </button>
              <p className="text-xs text-base-content/40">Click to upload photo (optional)</p>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhoto}
                aria-label="Upload profile photo file"
              />
            </div>

            {/* Name row */}
            <div className="grid grid-cols-2 gap-3">
              <FormField label="First Name" htmlFor="signup-firstname" required>
                <input
                  id="signup-firstname"
                  type="text" name="firstName" value={form.firstName}
                  onChange={handleChange} placeholder="John"
                  autoComplete="given-name" required aria-required="true" minLength={3}
                  className="w-full px-3 py-2.5 rounded-xl border border-base-300 bg-base-100 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-base-content/25"
                />
              </FormField>
              <FormField label="Last Name" htmlFor="signup-lastname">
                <input
                  id="signup-lastname"
                  type="text" name="lastName" value={form.lastName}
                  onChange={handleChange} placeholder="Doe" autoComplete="family-name"
                  className="w-full px-3 py-2.5 rounded-xl border border-base-300 bg-base-100 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-base-content/25"
                />
              </FormField>
            </div>

            <FormField label="Email" htmlFor="signup-email" required>
              <input
                id="signup-email"
                type="email" name="emailId" value={form.emailId}
                onChange={handleChange} placeholder="john@example.com"
                autoComplete="email" required aria-required="true"
                className="w-full px-3 py-2.5 rounded-xl border border-base-300 bg-base-100 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-base-content/25"
              />
            </FormField>

            <FormField label="Password" htmlFor="signup-password" required hint="8+ chars, A-Z, a-z, 0-9, symbol">
              <div className="relative">
                <input
                  id="signup-password"
                  type={showPw ? "text" : "password"}
                  name="password" value={form.password}
                  onChange={handleChange} placeholder="Strong password"
                  autoComplete="new-password" required aria-required="true"
                  className="w-full pl-3 pr-11 py-2.5 rounded-xl border border-base-300 bg-base-100 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-base-content/25"
                />
                <button
                  type="button" onClick={togglePw}
                  aria-label={showPw ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/40 hover:text-base-content transition-colors"
                >
                  {showPw
                    ? <EyeOff className="w-4 h-4" aria-hidden="true" />
                    : <Eye    className="w-4 h-4" aria-hidden="true" />}
                </button>
              </div>
            </FormField>

            {/* Age + Gender */}
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Age" htmlFor="signup-age" required>
                <input
                  id="signup-age"
                  type="number" name="age" value={form.age}
                  onChange={handleChange} placeholder="18+" min="18" max="100"
                  required aria-required="true"
                  className="w-full px-3 py-2.5 rounded-xl border border-base-300 bg-base-100 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-base-content/25"
                />
              </FormField>
              <FormField label="Gender" htmlFor="signup-gender" required>
                <select
                  id="signup-gender"
                  name="gender" value={form.gender}
                  onChange={handleChange} required aria-required="true"
                  className="w-full px-3 py-2.5 rounded-xl border border-base-300 bg-base-100 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                >
                  <option value="">Select…</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </FormField>
            </div>

            <FormField label="About Me" htmlFor="signup-bio" hint={`${form.shortDesc.length}/200`}>
              <textarea
                id="signup-bio"
                name="shortDesc" value={form.shortDesc}
                onChange={handleChange} rows={3} maxLength={200} autoComplete="off"
                placeholder="Tell developers about yourself, what you're building…"
                className="w-full px-3 py-2.5 rounded-xl border border-base-300 bg-base-100 text-sm resize-none outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-base-content/25"
              />
            </FormField>

            <FormField label="Skills" hint={`${skills.length}/10`}>
              <SkillInput skills={skills} onChange={handleSkillsChange} maxSkills={10} />
            </FormField>

            <button
              type="submit"
              disabled={loading}
              aria-disabled={loading}
              aria-busy={loading}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-content font-semibold hover:bg-primary/90 disabled:opacity-60 transition-all hover:shadow-lg hover:shadow-primary/30 active:scale-95 mt-2"
            >
              {loading
                ? <span className="loading loading-spinner loading-sm" aria-label="Creating account…" />
                : <><span>Create Account</span><ArrowRight className="w-4 h-4" aria-hidden="true" /></>}
            </button>
          </form>

          <p className="text-center text-sm text-base-content/50 mt-5">
            Already have an account?{" "}
            <Link to="/login" className="text-primary font-semibold hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
