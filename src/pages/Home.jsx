import { useEffect, useRef, memo } from "react";
import { Link } from "react-router-dom";
import {
  Code2, Heart, Zap, Users, Shield,
  ArrowRight, GitBranch, Star, Cpu,
  Search, MessageSquare, Rocket,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { APP_DESCRIPTION } from "../constants";
import Logo from "../components/ui/Logo";

/* ── Static data (outside component — never recreated) ─── */
const SAMPLE_DEVS = [
  {
    name: "Priya Sharma", age: 24, role: "Full Stack Developer",
    skills: ["React", "Node.js", "MongoDB"],
    bio: "Building scalable web apps. Open to collaborations!",
    initials: "PS", from: "#7c3aed", to: "#4f46e5",
  },
  {
    name: "Rahul Mehta", age: 27, role: "Backend Engineer",
    skills: ["Go", "Docker", "K8s"],
    bio: "Microservices enthusiast. Let's ship something great.",
    initials: "RM", from: "#0ea5e9", to: "#0284c7",
  },
  {
    name: "Sneha Patel", age: 22, role: "Frontend Engineer",
    skills: ["TypeScript", "Next.js", "Tailwind"],
    bio: "Pixel-perfect UI obsessed. Coffee + Code.",
    initials: "SP", from: "#ec4899", to: "#db2777",
  },
];

const FEATURES = [
  {
    icon: Zap, label: "Instant Matching",
    desc: "Swipe right to connect with devs who share your stack and passion.",
    border: "hover:border-yellow-400/40", ring: "bg-yellow-400/10 text-yellow-400",
    glow: "hover:shadow-yellow-400/10",
  },
  {
    icon: Users, label: "Grow Your Network",
    desc: "Meaningful connections with engineers, open-source heroes, and indie builders.",
    border: "hover:border-violet-400/40", ring: "bg-violet-400/10 text-violet-400",
    glow: "hover:shadow-violet-400/10",
  },
  {
    icon: Shield, label: "Skills-Based",
    desc: "Discover developers filtered by the languages and frameworks you actually care about.",
    border: "hover:border-emerald-400/40", ring: "bg-emerald-400/10 text-emerald-400",
    glow: "hover:shadow-emerald-400/10",
  },
];

const STATS = [
  { icon: Users,     value: "10k+", label: "Developers" },
  { icon: Heart,     value: "2k+",  label: "Daily Matches" },
  { icon: GitBranch, value: "50+",  label: "Tech Stacks" },
  { icon: Star,      value: "4.9",  label: "Rating" },
];

const HOW_IT_WORKS = [
  { icon: Search,        step: "01", title: "Create Profile",  desc: "Sign up and list your skills, tech stack, and what you're looking to build." },
  { icon: Zap,           step: "02", title: "Swipe & Discover",desc: "Browse developer profiles and swipe right on the ones that excite you." },
  { icon: MessageSquare, step: "03", title: "Match & Connect", desc: "When both devs swipe right, you're matched. Start collaborating." },
  { icon: Rocket,        step: "04", title: "Build Together",  desc: "Ship side projects, open-source tools, or your next startup together." },
];

/* ── Floating chip ───────────────────────────────────── */
const Chip = memo(function Chip({ icon: Icon, label, className = "" }) {
  return (
    <div
      className={`flex items-center gap-2 px-3 py-1.5 rounded-full bg-base-100/90 backdrop-blur-sm border border-base-300 text-xs font-semibold shadow-lg ${className}`}
      aria-hidden="true"
    >
      <Icon className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
      {label}
    </div>
  );
});

/* ── Primary CTA ─────────────────────────────────────── */
const PrimaryBtn = memo(function PrimaryBtn({ to, children }) {
  return (
    <Link
      to={to}
      className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl font-bold text-sm text-white
        bg-gradient-to-r from-violet-600 to-indigo-600
        hover:from-violet-500 hover:to-indigo-500
        hover:shadow-2xl hover:shadow-violet-500/30 hover:-translate-y-0.5
        active:scale-95 active:shadow-none transition-all duration-200"
    >
      {children}
      <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
    </Link>
  );
});

/* ── Ghost CTA ───────────────────────────────────────── */
const GhostBtn = memo(function GhostBtn({ to, children }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl font-bold text-sm
        border-2 border-base-300 hover:border-primary/50 hover:text-primary hover:bg-primary/5
        transition-all duration-200 active:scale-95"
    >
      {children}
    </Link>
  );
});

/* ── Mock card (hero decoration) ─────────────────────── */
const MockCard = memo(function MockCard({ dev, rotate, zIndex, translateX, translateY }) {
  return (
    <div
      className="absolute w-52 rounded-3xl overflow-hidden border border-base-300 bg-base-100 shadow-2xl"
      style={{ transform: `rotate(${rotate}deg) translate(${translateX}px, ${translateY}px)`, zIndex }}
      aria-hidden="true"
    >
      <div className="h-24 relative" style={{ background: `linear-gradient(135deg, ${dev.from}, ${dev.to})` }}>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-5xl font-black text-white/20 select-none">{dev.initials}</span>
        </div>
        <div className="absolute -bottom-5 left-4">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-base font-black text-white shadow-lg ring-2 ring-base-100"
            style={{ background: `linear-gradient(135deg, ${dev.from}, ${dev.to})` }}
          >
            {dev.initials}
          </div>
        </div>
      </div>
      <div className="pt-7 px-4 pb-4">
        <p className="font-bold text-sm leading-tight">{dev.name}</p>
        <p className="text-xs text-base-content/45 mt-0.5">{dev.role}</p>
        <div className="flex flex-wrap gap-1 mt-2">
          {dev.skills.slice(0, 2).map((s) => (
            <span
              key={s}
              className="text-[10px] px-2 py-0.5 rounded-full font-medium border"
              style={{ background: `${dev.from}15`, borderColor: `${dev.from}40`, color: dev.from }}
            >
              {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
});

/* ── Developer card ───────────────────────────────────── */
const DevCard = memo(function DevCard({ dev, delay }) {
  return (
    <div
      className="reveal-child group relative rounded-3xl overflow-hidden border border-base-300 bg-base-100 shadow-md
        hover:-translate-y-2 hover:shadow-2xl transition-all duration-300"
      style={{ "--delay": delay }}
    >
      <div className="h-32 relative" style={{ background: `linear-gradient(135deg, ${dev.from}, ${dev.to})` }}>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-6xl font-black text-white/20 select-none" aria-hidden="true">{dev.initials}</span>
        </div>
        <div className="absolute -bottom-7 left-5">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black text-white shadow-xl ring-4 ring-base-100"
            style={{ background: `linear-gradient(135deg, ${dev.from}, ${dev.to})` }}
            aria-hidden="true"
          >
            {dev.initials}
          </div>
        </div>
        <div className="absolute top-3 right-3">
          <span className="flex items-center gap-1 text-[10px] font-bold text-white bg-success/80 backdrop-blur-sm px-2 py-0.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-white" aria-hidden="true" />
            Online
          </span>
        </div>
      </div>
      <div className="pt-10 px-5 pb-5">
        <h3 className="font-bold text-base leading-tight">{dev.name}</h3>
        <p className="text-xs text-base-content/45 mt-0.5">{dev.age} · {dev.role}</p>
        <p className="text-sm text-base-content/60 mt-2 line-clamp-2 leading-relaxed">{dev.bio}</p>
        <div className="flex flex-wrap gap-1.5 mt-3" role="list" aria-label="Skills">
          {dev.skills.map((s) => (
            <span
              key={s}
              role="listitem"
              className="text-xs px-2.5 py-1 rounded-full font-medium border"
              style={{ background: `${dev.from}15`, borderColor: `${dev.from}40`, color: dev.from }}
            >
              {s}
            </span>
          ))}
        </div>
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none rounded-3xl" aria-hidden="true" />
    </div>
  );
});

/* ── Scroll-reveal hook ──────────────────────────────── */
function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { el.classList.add("is-visible"); obs.disconnect(); } },
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return ref;
}

/* ── Main component ───────────────────────────────────── */
export default function Home() {
  const { user } = useAuth();
  const statsRef    = useReveal();
  const howRef      = useReveal();
  const cardsRef    = useReveal();
  const featuresRef = useReveal();
  const ctaRef      = useReveal();

  return (
    <div className="min-h-[calc(100vh-56px)] bg-base-100">

      {/* ─── HERO ─────────────────────────────────────── */}
      <section
        className="relative flex flex-col lg:flex-row items-center justify-center text-center lg:text-left px-4 pt-16 pb-20 gap-12 overflow-hidden"
        aria-labelledby="hero-heading"
      >
        {/* Dot grid */}
        <div className="dot-grid absolute inset-0 pointer-events-none" aria-hidden="true" />

        {/* Background blobs — GPU composited */}
        <div className="blob absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full bg-gradient-to-br from-violet-600/12 to-indigo-600/8 blur-3xl pointer-events-none" aria-hidden="true" />
        <div className="blob absolute top-32 -left-24  w-72 h-72 rounded-full bg-pink-500/8  blur-3xl pointer-events-none" aria-hidden="true" />
        <div className="blob absolute top-32 -right-24 w-72 h-72 rounded-full bg-cyan-500/8  blur-3xl pointer-events-none" aria-hidden="true" />

        {/* Floating chips */}
        <div className="absolute left-4 sm:left-10 top-24 hidden lg:flex flex-col gap-2.5 animate-float">
          <Chip icon={Code2}     label="TypeScript" />
          <Chip icon={GitBranch} label="Open Source" />
        </div>
        <div className="absolute right-4 sm:right-10 top-24 hidden lg:flex flex-col gap-2.5 animate-float" style={{ animationDelay: "1.2s" }}>
          <Chip icon={Cpu}  label="Full Stack" />
          <Chip icon={Star} label="4.9 ★ Rating" />
        </div>

        {/* Text */}
        <div className="relative z-10 max-w-xl">
          <div className="animate-slideDown mb-6 flex justify-center lg:justify-start">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
              </span>
              Developer Matching Platform
            </span>
          </div>

          <h1
            id="hero-heading"
            className="animate-slideUp text-5xl sm:text-6xl lg:text-7xl font-black leading-[1.05] tracking-tight mb-5"
          >
            <span className="block text-base-content">Find your</span>
            <span className="block text-shimmer">Dev Partner</span>
          </h1>

          <p
            className="animate-slideUp text-base sm:text-lg text-base-content/55 max-w-md mb-10 leading-relaxed mx-auto lg:mx-0"
            style={{ "--delay": "80ms" }}
          >
            {APP_DESCRIPTION}
          </p>

          <div
            className="animate-slideUp flex flex-wrap items-center justify-center lg:justify-start gap-3"
            style={{ "--delay": "160ms" }}
          >
            {user ? (
              <PrimaryBtn to="/feed">Continue Swiping</PrimaryBtn>
            ) : (
              <>
                <PrimaryBtn to="/signup">Get Started Free</PrimaryBtn>
                <GhostBtn   to="/login">Sign In</GhostBtn>
              </>
            )}
          </div>

          {!user && (
            <p
              className="animate-fadeIn mt-5 text-xs text-base-content/35 font-medium text-center lg:text-left"
              style={{ animationDelay: "320ms" }}
            >
              No credit card required · Join 10,000+ developers
            </p>
          )}
        </div>

        {/* Card stack decoration */}
        <div className="relative hidden lg:flex items-center justify-center w-72 h-72 shrink-0" aria-hidden="true">
          <MockCard dev={SAMPLE_DEVS[2]} rotate={-6} zIndex={1} translateX={-20} translateY={10} />
          <MockCard dev={SAMPLE_DEVS[1]} rotate={3}  zIndex={2} translateX={20}  translateY={0} />
          <MockCard dev={SAMPLE_DEVS[0]} rotate={-1} zIndex={3} translateX={0}   translateY={-10} />
          <div className="absolute top-4 right-0 z-20 rotate-12">
            <span className="px-3 py-1 rounded-lg text-xs font-black border-2 border-success text-success bg-success/10">LIKE</span>
          </div>
          <div className="absolute bottom-8 left-0 z-20 -rotate-12">
            <span className="px-3 py-1 rounded-lg text-xs font-black border-2 border-error text-error bg-error/10">NOPE</span>
          </div>
        </div>
      </section>

      {/* ─── STATS ────────────────────────────────────── */}
      <section
        ref={statsRef}
        className="reveal-section border-y border-base-300 bg-base-200/50 px-4 py-10"
        aria-label="Platform statistics"
      >
        <dl className="max-w-3xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
          {STATS.map(({ icon: Icon, value, label }, i) => (
            <div key={label} className="reveal-child flex flex-col items-center gap-2" style={{ "--delay": `${i * 80}ms` }}>
              <div className="w-11 h-11 rounded-2xl bg-primary/10 ring-1 ring-primary/20 flex items-center justify-center mb-1">
                <Icon className="w-5 h-5 text-primary" aria-hidden="true" />
              </div>
              <dt className="text-2xl font-black text-base-content">{value}</dt>
              <dd className="text-xs text-base-content/50 font-medium">{label}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ─── HOW IT WORKS ─────────────────────────────── */}
      <section ref={howRef} className="reveal-section px-4 py-20" aria-labelledby="how-heading">
        <div className="text-center mb-12">
          <p className="text-primary text-xs font-bold uppercase tracking-widest mb-2">Simple Process</p>
          <h2 id="how-heading" className="text-3xl sm:text-4xl font-black mb-3">How it works</h2>
          <p className="text-base-content/50 text-sm max-w-md mx-auto">From signup to collaboration in four steps</p>
        </div>

        <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          <div className="hidden lg:block absolute top-8 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" aria-hidden="true" />
          {HOW_IT_WORKS.map(({ icon: Icon, title, desc }, i) => (
            <div
              key={title}
              className="reveal-child flex flex-col items-center text-center gap-3 p-6 rounded-3xl bg-base-200/60 border border-base-300 hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
              style={{ "--delay": `${i * 100}ms` }}
            >
              <div className="relative">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <Icon className="w-6 h-6 text-primary" aria-hidden="true" />
                </div>
                <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-primary text-primary-content text-[10px] font-black flex items-center justify-center" aria-hidden="true">
                  {i + 1}
                </span>
              </div>
              <h3 className="font-bold text-base">{title}</h3>
              <p className="text-sm text-base-content/55 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── COMMUNITY CARDS ──────────────────────────── */}
      <section ref={cardsRef} className="reveal-section bg-base-200/40 border-y border-base-300 px-4 py-20" aria-labelledby="community-heading">
        <div className="text-center mb-12">
          <p className="text-primary text-xs font-bold uppercase tracking-widest mb-2">Community</p>
          <h2 id="community-heading" className="text-3xl sm:text-4xl font-black mb-3">Meet the community</h2>
          <p className="text-base-content/50 text-sm max-w-md mx-auto">Thousands of developers are waiting to connect right now</p>
        </div>
        <div className="max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-5">
          {SAMPLE_DEVS.map((dev, i) => (
            <DevCard key={dev.name} dev={dev} delay={`${i * 100}ms`} />
          ))}
        </div>
      </section>

      {/* ─── FEATURES ─────────────────────────────────── */}
      <section ref={featuresRef} className="reveal-section px-4 py-20" aria-labelledby="features-heading">
        <div className="text-center mb-12">
          <p className="text-primary text-xs font-bold uppercase tracking-widest mb-2">Why us</p>
          <h2 id="features-heading" className="text-3xl sm:text-4xl font-black mb-3">Why StackMate?</h2>
          <p className="text-base-content/50 text-sm max-w-md mx-auto">The most developer-friendly way to grow your professional network</p>
        </div>
        <div className="max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-5">
          {FEATURES.map(({ icon: Icon, label, desc, border, ring, glow }, i) => (
            <div
              key={label}
              className={`reveal-child group relative p-6 rounded-3xl bg-base-200/60 border-2 border-base-300 ${border} ${glow} shadow-sm hover:shadow-2xl transition-all duration-300 hover:-translate-y-1`}
              style={{ "--delay": `${i * 100}ms` }}
            >
              <div className={`w-12 h-12 rounded-2xl ${ring} flex items-center justify-center mb-4 transition-transform group-hover:scale-110 duration-300`}>
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-bold text-base mb-2">{label}</h3>
              <p className="text-sm text-base-content/55 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── CTA BANNER ───────────────────────────────── */}
      {!user && (
        <section ref={ctaRef} className="reveal-section px-4 pb-20" aria-labelledby="cta-heading">
          <div className="max-w-2xl mx-auto">
            <div className="relative rounded-3xl overflow-hidden p-10 sm:p-14 text-center">
              <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, #7c3aed18 0%, #6366f118 50%, #ec489918 100%)" }} aria-hidden="true" />
              <div className="absolute inset-0 border-2 border-primary/20 rounded-3xl" aria-hidden="true" />
              <div className="dot-grid absolute inset-0 opacity-40" aria-hidden="true" />
              <div className="blob absolute top-0 right-0 w-48 h-48 rounded-full bg-violet-500/10 blur-2xl pointer-events-none" aria-hidden="true" />
              <div className="blob absolute bottom-0 left-0 w-48 h-48 rounded-full bg-pink-500/10  blur-2xl pointer-events-none" aria-hidden="true" />

              <div className="relative z-10">
                <div className="flex items-center justify-center gap-2 mb-5" aria-hidden="true">
                  <div className="relative">
                    <Code2 className="w-9 h-9 text-primary" />
                    <Heart className="w-5 h-5 text-error fill-error absolute -bottom-1.5 -right-1.5" />
                  </div>
                </div>
                <h2 id="cta-heading" className="text-3xl sm:text-4xl font-black mb-3">
                  Ready to find your
                  <span className="block bg-clip-text text-transparent" style={{ backgroundImage: "linear-gradient(135deg, #7c3aed, #ec4899)" }}>
                    dev partner?
                  </span>
                </h2>
                <p className="text-base-content/55 mb-8 max-w-sm mx-auto text-sm leading-relaxed">
                  Join 10,000+ developers already swiping, matching, and building together on StackMate.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <PrimaryBtn to="/signup">Create Free Account</PrimaryBtn>
                  <GhostBtn   to="/login">Sign In Instead</GhostBtn>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
