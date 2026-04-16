import { memo, useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Users, Search, X, MapPin, Code2 } from "lucide-react";
import toast from "react-hot-toast";
import axiosInstance from "../utils/axios";
import { getPhotoUrl, getInitials } from "../utils/helpers";
import LoadingScreen from "../components/ui/LoadingScreen";
import EmptyState from "../components/ui/EmptyState";

const PAGE_SIZE = 12;

// ── Skeleton card ──────────────────────────────────────────
const SkeletonCard = memo(function SkeletonCard() {
  return (
    <div className="rounded-3xl overflow-hidden border border-base-300 bg-base-200 animate-pulse">
      <div className="h-24 bg-base-300" />
      <div className="pt-10 px-5 pb-5 space-y-3">
        <div className="h-4 bg-base-300 rounded-full w-2/3" />
        <div className="h-3 bg-base-300 rounded-full w-1/2" />
        <div className="h-3 bg-base-300 rounded-full w-full" />
        <div className="flex gap-2">
          <div className="h-5 bg-base-300 rounded-full w-16" />
          <div className="h-5 bg-base-300 rounded-full w-14" />
        </div>
      </div>
    </div>
  );
});

// ── Friend card ────────────────────────────────────────────
// Colors cycle through for avatar gradient backgrounds
const GRAD_PAIRS = [
  ["#7c3aed", "#4f46e5"],
  ["#0ea5e9", "#0284c7"],
  ["#ec4899", "#db2777"],
  ["#10b981", "#059669"],
  ["#f59e0b", "#d97706"],
  ["#8b5cf6", "#7c3aed"],
];

const FriendCard = memo(function FriendCard({ friend, index }) {
  const photo    = getPhotoUrl(friend.photoUrl);
  const initials = getInitials(friend.firstName, friend.lastName);
  const [from, to] = GRAD_PAIRS[index % GRAD_PAIRS.length];

  return (
    <article className="group relative rounded-3xl overflow-hidden border border-base-300 bg-base-100 shadow-sm hover:-translate-y-1.5 hover:shadow-xl hover:border-primary/20 transition-all duration-300">
      {/* Cover gradient */}
      <div className="h-24 relative" style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-5xl font-black text-white/15 select-none" aria-hidden="true">{initials}</span>
        </div>
        {/* Floating avatar */}
        <div className="absolute -bottom-6 left-4">
          {photo ? (
            <div className="w-12 h-12 rounded-2xl overflow-hidden ring-3 ring-base-100 shadow-lg">
              <img
                src={photo}
                alt={`${friend.firstName} ${friend.lastName}`}
                className="w-full h-full object-cover"
                loading="lazy"
                decoding="async"
              />
            </div>
          ) : (
            <div
              className="w-12 h-12 rounded-2xl ring-3 ring-base-100 shadow-lg flex items-center justify-center text-sm font-black text-white"
              style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
              aria-hidden="true"
            >
              {initials}
            </div>
          )}
        </div>
        {/* Online badge */}
        <div className="absolute top-2 right-3">
          <span className="flex items-center gap-1 text-[10px] font-bold text-white bg-success/80 backdrop-blur-sm px-2 py-0.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-white" aria-hidden="true" />
            Connected
          </span>
        </div>
      </div>

      <div className="pt-9 px-4 pb-4">
        <h3 className="font-bold text-base leading-tight truncate">
          {friend.firstName} {friend.lastName}
        </h3>
        <p className="text-xs text-base-content/45 mt-0.5">
          {[friend.age && `${friend.age} yrs`, friend.gender].filter(Boolean).join(" · ")}
        </p>

        {friend.shortDesc && (
          <p className="text-xs text-base-content/55 mt-2 line-clamp-2 leading-relaxed">
            {friend.shortDesc}
          </p>
        )}

        {friend.skills?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3" role="list" aria-label="Skills">
            {friend.skills.slice(0, 3).map((s) => (
              <span
                key={s}
                role="listitem"
                className="text-[10px] px-2 py-0.5 rounded-full font-medium border"
                style={{ background: `${from}15`, borderColor: `${from}40`, color: from }}
              >
                {s}
              </span>
            ))}
            {friend.skills.length > 3 && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-base-200 text-base-content/40 border border-base-300">
                +{friend.skills.length - 3}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Hover glow */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none rounded-3xl"
        style={{ background: `linear-gradient(135deg, ${from}08, transparent)` }}
        aria-hidden="true"
      />
    </article>
  );
});

// ── Main page ──────────────────────────────────────────────
export default function Friends() {
  const [allFriends, setAllFriends]   = useState([]);    // full list from API
  const [page,       setPage]         = useState(1);      // client-side page
  const [hasMore,    setHasMore]      = useState(true);
  const [loading,    setLoading]      = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [query,      setQuery]        = useState("");

  const sentinelRef  = useRef(null);
  const loadingRef   = useRef(false);        // prevent concurrent fetches

  // Fetch all friends once (API likely doesn't paginate)
  useEffect(() => {
    axiosInstance
      .get("/user/connections")
      .then((r) => setAllFriends(r.data.data || []))
      .catch(() => toast.error("Failed to load connections."))
      .finally(() => setLoading(false));
  }, []);

  // Filtered list based on search query
  const filtered = useMemo(() => {
    if (!query.trim()) return allFriends;
    const q = query.toLowerCase();
    return allFriends.filter(
      (f) =>
        `${f.firstName} ${f.lastName}`.toLowerCase().includes(q) ||
        f.skills?.some((s) => s.toLowerCase().includes(q)) ||
        f.shortDesc?.toLowerCase().includes(q)
    );
  }, [allFriends, query]);

  // Paginated slice for display (infinite scroll)
  const displayed = useMemo(
    () => filtered.slice(0, page * PAGE_SIZE),
    [filtered, page]
  );

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

  // Reset pagination when search changes
  useEffect(() => { setPage(1); setHasMore(true); }, [query]);

  // Update hasMore when page or filtered changes
  useEffect(() => {
    setHasMore(page < totalPages);
  }, [page, totalPages]);

  // Infinite scroll — load next page when sentinel enters viewport
  const loadMore = useCallback(() => {
    if (loadingRef.current || !hasMore) return;
    loadingRef.current = true;
    setLoadingMore(true);
    // Simulate async slice (data is already in memory)
    setTimeout(() => {
      setPage((p) => p + 1);
      setLoadingMore(false);
      loadingRef.current = false;
    }, 300);
  }, [hasMore]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) loadMore(); },
      { rootMargin: "120px" }
    );
    obs.observe(sentinel);
    return () => obs.disconnect();
  }, [loadMore]);

  const clearSearch = useCallback(() => setQuery(""), []);

  /* ── Loading ─────────────────────────────────────────── */
  if (loading) return <LoadingScreen message="Loading your connections…" />;

  return (
    <div className="min-h-[calc(100vh-56px)] bg-base-100 py-6 px-4 pb-24 sm:pb-8">
      <div className="max-w-4xl mx-auto">

        {/* ── Header ─────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 animate-slideDown">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-success/10 flex items-center justify-center shadow-sm" aria-hidden="true">
              <Users className="w-5 h-5 text-success" />
            </div>
            <div>
              <h1 className="text-xl font-bold">My Connections</h1>
              <p className="text-sm text-base-content/50" aria-live="polite" aria-atomic="true">
                {allFriends.length === 0
                  ? "No connections yet"
                  : `${allFriends.length} developer${allFriends.length !== 1 ? "s" : ""} connected`}
              </p>
            </div>
          </div>

          {/* Search */}
          {allFriends.length > 0 && (
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-base-content/40 pointer-events-none" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name or skill…"
                aria-label="Search connections"
                className="w-full pl-9 pr-9 py-2.5 rounded-xl border border-base-300 bg-base-200 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-base-content/30"
              />
              {query && (
                <button
                  onClick={clearSearch}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/40 hover:text-base-content transition-colors"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* ── Empty states ───────────────────────────── */}
        {allFriends.length === 0 && (
          <EmptyState
            icon={<Users className="w-10 h-10 text-base-content/15" aria-hidden="true" />}
            title="No connections yet"
            description="Start swiping on the Discover page to connect with developers!"
          />
        )}

        {allFriends.length > 0 && filtered.length === 0 && (
          <EmptyState
            icon={<Search className="w-10 h-10 text-base-content/15" aria-hidden="true" />}
            title={`No results for "${query}"`}
            description="Try a different name or skill."
            action={
              <button onClick={clearSearch} className="btn btn-sm btn-ghost">
                Clear search
              </button>
            }
          />
        )}

        {/* ── Grid ───────────────────────────────────── */}
        {displayed.length > 0 && (
          <>
            {/* Result count when searching */}
            {query && (
              <p className="text-xs text-base-content/40 mb-4" aria-live="polite">
                {filtered.length} result{filtered.length !== 1 ? "s" : ""} for "{query}"
              </p>
            )}

            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children"
              role="list"
              aria-label="Connections grid"
            >
              {displayed.map((friend, i) => (
                <div key={friend._id} role="listitem">
                  <FriendCard friend={friend} index={i} />
                </div>
              ))}
            </div>

            {/* Skeleton cards while loading more */}
            {loadingMore && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4" aria-hidden="true">
                {Array.from({ length: 3 }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            )}

            {/* Infinite scroll sentinel */}
            <div
              ref={sentinelRef}
              className="h-10 flex items-center justify-center mt-4"
              aria-hidden="true"
            >
              {!hasMore && displayed.length > PAGE_SIZE && (
                <p className="text-xs text-base-content/30">
                  All {filtered.length} connections loaded
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
