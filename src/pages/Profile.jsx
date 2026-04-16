import { memo, useState, useRef, useEffect, useCallback, useMemo } from "react";
import {
  Camera, Eye, EyeOff, X, Save, Lock,
  ChevronDown, Mail, Calendar,
} from "lucide-react";
import toast from "react-hot-toast";
import axiosInstance from "../utils/axios";
import { useAuth } from "../context/AuthContext";
import { getPhotoUrl } from "../utils/helpers";
import Avatar from "../components/ui/Avatar";
import FormField from "../components/ui/FormField";
import SkillInput from "../components/ui/SkillInput";

// ── Accordion ──────────────────────────────────────────────
const Accordion = memo(function Accordion({
  id, title, icon, colorClass = "text-primary", open, onToggle, children,
}) {
  const contentId = `${id}-content`;
  return (
    <div
      className={`rounded-2xl border overflow-hidden transition-all duration-300 ${
        open ? "border-primary/30 shadow-md" : "border-base-300"
      }`}
    >
      <button
        type="button"
        id={id}
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={contentId}
        className={`w-full flex items-center justify-between px-5 py-4 transition-colors ${
          open ? "bg-primary/5" : "bg-base-200 hover:bg-base-300"
        }`}
      >
        <span className={`flex items-center gap-2 font-semibold ${colorClass}`}>
          {icon} {title}
        </span>
        <ChevronDown
          className="w-4 h-4 text-base-content/40 transition-transform duration-300"
          style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)" }}
          aria-hidden="true"
        />
      </button>
      <div
        id={contentId}
        role="region"
        aria-labelledby={id}
        className="overflow-hidden transition-all duration-300"
        style={{ maxHeight: open ? "2000px" : "0px" }}
        hidden={!open}
      >
        <div className="bg-base-100 border-t border-base-300 p-5">
          {children}
        </div>
      </div>
    </div>
  );
});

// ── Password field row ─────────────────────────────────────
const PW_FIELDS = [
  { key: "old",     name: "oldPassword",     label: "Current Password",     autocomplete: "current-password" },
  { key: "new",     name: "newPassword",     label: "New Password",         autocomplete: "new-password" },
  { key: "confirm", name: "confirmPassword", label: "Confirm New Password", autocomplete: "new-password" },
];

// ── Main ───────────────────────────────────────────────────
export default function Profile() {
  const { user, setUser } = useAuth();
  const [openSection, setOpenSection] = useState(null);

  // Edit form
  const [form, setForm] = useState({
    firstName: user?.firstName || "",
    lastName:  user?.lastName  || "",
    shortDesc: user?.shortDesc || "",
  });
  const [skills,       setSkills]       = useState(user?.skills || []);
  const [photo,        setPhoto]        = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [saving,       setSaving]       = useState(false);
  const fileRef = useRef();

  // Password form
  const [pw, setPw]             = useState({ oldPassword: "", newPassword: "", confirmPassword: "" });
  const [show, setShow]         = useState({ old: false, new: false, confirm: false });
  const [changingPw, setChangingPw] = useState(false);

  if (!user) return null;

  const displayPhoto = photoPreview || getPhotoUrl(user.photoUrl);

  const toggle = useCallback(
    (name) => setOpenSection((p) => (p === name ? null : name)),
    []
  );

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

  const openFilePicker = useCallback(() => fileRef.current?.click(), []);

  // Stable callback for SkillInput
  const handleSkillsChange = useCallback((s) => setSkills(s), []);

  const handleSave = useCallback(
    async (e) => {
      e.preventDefault();
      setSaving(true);
      try {
        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => { if (v !== undefined) fd.append(k, v); });
        skills.forEach((s) => fd.append("skills", s));
        if (photo) fd.append("photo", photo);
        const res = await axiosInstance.patch("/profile/update", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setUser(res.data.data);
        setPhoto(null);
        setPhotoPreview(null);
        setOpenSection(null);
        toast.success("Profile updated!");
      } catch (err) {
        toast.error(err.response?.data || "Update failed.");
      } finally {
        setSaving(false);
      }
    },
    [form, skills, photo, setUser]
  );

  const handlePwChange = useCallback(
    (e) => setPw((p) => ({ ...p, [e.target.name]: e.target.value })),
    []
  );

  const toggleShow = useCallback(
    (key) => setShow((p) => ({ ...p, [key]: !p[key] })),
    []
  );

  const handlePwSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      if (pw.newPassword !== pw.confirmPassword)
        return toast.error("Passwords don't match.");
      setChangingPw(true);
      try {
        await axiosInstance.patch("/profile/resetPassword", {
          oldPassword: pw.oldPassword,
          newPassword: pw.newPassword,
        });
        toast.success("Password changed!");
        setPw({ oldPassword: "", newPassword: "", confirmPassword: "" });
        setOpenSection(null);
      } catch (err) {
        toast.error(err.response?.data || "Failed.");
      } finally {
        setChangingPw(false);
      }
    },
    [pw]
  );

  const cancelSection = useCallback(() => setOpenSection(null), []);

  // Password mismatch derived value
  const pwMismatch = useMemo(
    () => !!(pw.confirmPassword && pw.confirmPassword !== pw.newPassword),
    [pw.confirmPassword, pw.newPassword]
  );

  return (
    <div className="min-h-[calc(100vh-64px)] bg-base-100 py-6 px-4 pb-20 sm:pb-6">
      <div className="max-w-xl mx-auto space-y-4">

        {/* ── Profile card ──────────────────────────────── */}
        <div className="card bg-base-200 border border-base-300 shadow-lg overflow-hidden animate-slideUp">
          <div className="h-28 bg-gradient-to-r from-primary/40 via-secondary/30 to-accent/30 relative" aria-hidden="true">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(120,80,255,0.3),transparent_70%)]" />
          </div>

          <div className="px-5 pb-5 -mt-10">
            <div className="flex items-end gap-4 mb-4">
              {displayPhoto ? (
                <div className="w-20 h-20 rounded-2xl overflow-hidden ring-4 ring-base-200 shadow-xl shrink-0">
                  <img src={displayPhoto} alt={`${user.firstName}'s profile photo`} className="w-full h-full object-cover" loading="eager" />
                </div>
              ) : (
                <Avatar
                  firstName={user.firstName}
                  lastName={user.lastName}
                  size="xl"
                  ring="ring-4 ring-base-200"
                  className="shadow-xl shrink-0"
                />
              )}
            </div>

            <h1 className="text-2xl font-bold">{user.firstName} {user.lastName}</h1>
            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-sm text-base-content/55">
              <span className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                {user.emailId}
              </span>
              {user.age && (
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                  {user.age} yrs
                </span>
              )}
              {user.gender && <span className="capitalize">{user.gender}</span>}
            </div>

            {user.shortDesc && (
              <div className="mt-3 px-4 py-3 rounded-xl bg-base-300/60 border border-base-300">
                <p className="text-sm text-base-content/80 leading-relaxed italic">"{user.shortDesc}"</p>
              </div>
            )}

            {user.skills?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4" role="list" aria-label="Skills">
                {user.skills.map((s) => (
                  <span key={s} role="listitem" className="badge badge-primary badge-outline font-medium">{s}</span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Edit Profile ──────────────────────────────── */}
        <Accordion
          id="accordion-edit"
          title="Edit Profile"
          icon={<Save className="w-4 h-4" aria-hidden="true" />}
          colorClass="text-primary"
          open={openSection === "edit"}
          onToggle={() => toggle("edit")}
        >
          <form onSubmit={handleSave} className="space-y-5">
            {/* Photo picker */}
            <div
              className="flex items-center gap-4 p-3 rounded-xl bg-base-200 cursor-pointer hover:bg-base-300 transition-colors group"
              onClick={openFilePicker}
              onKeyDown={(e) => e.key === "Enter" && openFilePicker()}
              role="button"
              tabIndex={0}
              aria-label={photo ? "Photo ready — click to change" : "Click to change profile photo"}
            >
              <div className="relative shrink-0">
                {displayPhoto ? (
                  <div className="w-12 h-12 rounded-xl overflow-hidden ring-2 ring-primary/40">
                    <img src={displayPhoto} alt="" aria-hidden="true" className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-base-300 flex items-center justify-center">
                    <Camera className="w-5 h-5 text-base-content/40" aria-hidden="true" />
                  </div>
                )}
                <div className="absolute -bottom-1 -right-1 bg-primary rounded-full p-1 shadow-md" aria-hidden="true">
                  <Camera className="w-2.5 h-2.5 text-primary-content" />
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold group-hover:text-primary transition-colors">
                  {photo ? "✓ Photo ready to save" : "Change profile photo"}
                </p>
                <p className="text-xs text-base-content/40">JPG · PNG · WEBP · Max 5MB</p>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhoto}
                aria-label="Select profile photo"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormField label="First Name" htmlFor="edit-firstname">
                <input id="edit-firstname" type="text" name="firstName" value={form.firstName} onChange={handleChange}
                  autoComplete="given-name" required minLength={3}
                  className="input input-bordered input-sm w-full bg-base-100" />
              </FormField>
              <FormField label="Last Name" htmlFor="edit-lastname">
                <input id="edit-lastname" type="text" name="lastName" value={form.lastName} onChange={handleChange}
                  autoComplete="family-name"
                  className="input input-bordered input-sm w-full bg-base-100" />
              </FormField>
            </div>

            <FormField label="About Me" htmlFor="edit-bio" hint={`${form.shortDesc.length}/200`}>
              <textarea
                id="edit-bio"
                name="shortDesc" value={form.shortDesc} onChange={handleChange}
                autoComplete="off" rows={3} maxLength={200}
                placeholder="Tell other developers about yourself…"
                className="w-full px-3 py-2 rounded-xl border border-base-300 bg-base-100 text-sm resize-none outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-base-content/30"
              />
            </FormField>

            <FormField label="Skills" hint={`${skills.length}/10`}>
              <SkillInput skills={skills} onChange={handleSkillsChange} maxSkills={10} />
            </FormField>

            <div className="flex gap-2 pt-1">
              <button type="submit" disabled={saving} aria-busy={saving}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-content text-sm font-semibold hover:bg-primary/90 disabled:opacity-60 transition-all hover:shadow-lg hover:shadow-primary/20 active:scale-95">
                {saving
                  ? <span className="loading loading-spinner loading-xs" aria-label="Saving…" />
                  : <><Save className="w-3.5 h-3.5" aria-hidden="true" /> Save Changes</>}
              </button>
              <button type="button" onClick={cancelSection}
                className="px-4 py-2.5 rounded-xl border border-base-300 text-sm font-medium hover:bg-base-200 transition-colors">
                Cancel
              </button>
            </div>
          </form>
        </Accordion>

        {/* ── Change Password ────────────────────────────── */}
        <Accordion
          id="accordion-password"
          title="Change Password"
          icon={<Lock className="w-4 h-4" aria-hidden="true" />}
          colorClass="text-warning"
          open={openSection === "password"}
          onToggle={() => toggle("password")}
        >
          <form onSubmit={handlePwSubmit} className="space-y-4">
            {PW_FIELDS.map(({ key, name, label, autocomplete }) => (
              <FormField key={name} label={label} htmlFor={`pw-${name}`}>
                <div className="relative">
                  <input
                    id={`pw-${name}`}
                    type={show[key] ? "text" : "password"}
                    name={name}
                    value={pw[name]}
                    onChange={handlePwChange}
                    autoComplete={autocomplete}
                    placeholder="••••••••"
                    required
                    aria-required="true"
                    aria-invalid={name === "confirmPassword" && pwMismatch ? "true" : undefined}
                    className={`w-full pl-3 pr-10 py-2 rounded-xl border text-sm bg-base-100 outline-none focus:ring-2 transition-all ${
                      name === "confirmPassword" && pwMismatch
                        ? "border-error focus:ring-error/20"
                        : "border-base-300 focus:border-primary focus:ring-primary/20"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => toggleShow(key)}
                    aria-label={show[key] ? `Hide ${label}` : `Show ${label}`}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/40 hover:text-base-content transition-colors"
                  >
                    {show[key]
                      ? <EyeOff className="w-4 h-4" aria-hidden="true" />
                      : <Eye    className="w-4 h-4" aria-hidden="true" />}
                  </button>
                </div>
              </FormField>
            ))}

            {pwMismatch && (
              <p className="text-xs text-error font-medium" role="alert">
                Passwords don't match
              </p>
            )}
            <p className="text-xs text-base-content/40 bg-base-200 rounded-lg px-3 py-2">
              Must include uppercase, lowercase, number &amp; symbol
            </p>

            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                disabled={changingPw || pwMismatch}
                aria-disabled={changingPw || pwMismatch}
                aria-busy={changingPw}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-warning text-warning-content text-sm font-semibold hover:bg-warning/90 disabled:opacity-60 transition-all hover:shadow-lg active:scale-95"
              >
                {changingPw
                  ? <span className="loading loading-spinner loading-xs" aria-label="Updating password…" />
                  : <><Lock className="w-3.5 h-3.5" aria-hidden="true" /> Update Password</>}
              </button>
              <button type="button" onClick={cancelSection}
                className="px-4 py-2.5 rounded-xl border border-base-300 text-sm font-medium hover:bg-base-200 transition-colors">
                Cancel
              </button>
            </div>
          </form>
        </Accordion>

      </div>
    </div>
  );
}
