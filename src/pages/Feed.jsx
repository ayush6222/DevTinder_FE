import { useState, useEffect, useRef, useCallback } from "react";
import { X, Heart, Sparkles, RefreshCw, Users } from "lucide-react";
import toast from "react-hot-toast";
import axiosInstance from "../utils/axios";
import { getPhotoUrl, getInitials } from "../utils/helpers";
import SwipeCard from "../components/SwipeCard";
import LoadingScreen from "../components/ui/LoadingScreen";

const AUTO_REFRESH_DELAY = 4; // seconds before auto-retry

export default function Feed() {
  const [users,    setUsers]    = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [noMore,   setNoMore]   = useState(false);
  const [trulyEmpty, setTrulyEmpty] = useState(false); // no users even after reset
  const [countdown, setCountdown]   = useState(0);

  const pageRef          = useRef(1);
  const topCardRef       = useRef(null);
  const countdownTimer   = useRef(null);
  // Did we ever receive users? Prevents auto-refresh on a genuinely empty feed.
  const everHadUsers     = useRef(false);
  // Have we already tried a reset once? Prevents infinite loop.
  const triedResetRef    = useRef(false);

  const fetchUsers = useCallback(async (pg) => {
    setLoading(true);
    try {
      const res  = await axiosInstance.get(`/feed?page=${pg}&limit=10`);
      const data = res.data.data || [];

      if (data.length === 0) {
        setNoMore(true);
      } else {
        everHadUsers.current = true;
        setTrulyEmpty(false);   // we got users, reset the "truly empty" flag
        setUsers((prev) => (pg === 1 ? data : [...prev, ...data]));
        if (data.length < 10) setNoMore(true);
      }
    } catch {
      toast.error("Failed to load profiles.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => { fetchUsers(1); }, [fetchUsers]);

  // Pre-fetch next page while 2 cards remain
  useEffect(() => {
    if (users.length <= 2 && !noMore && !loading) {
      pageRef.current += 1;
      fetchUsers(pageRef.current);
    }
  }, [users.length, noMore, loading, fetchUsers]);

  // When all cards are gone + no more pages:
  //   • If we never had users (page 1 was empty) → mark truly empty immediately.
  //   • If we had users but exhausted them → try ONE auto-reset, then mark truly empty.
  useEffect(() => {
    if (users.length !== 0 || !noMore || loading) return;

    // Case 1: page 1 itself returned nothing — don't loop, just show empty state.
    if (!everHadUsers.current) {
      setTrulyEmpty(true);
      return;
    }

    // Case 2: already tried a reset and still got nothing — give up.
    if (triedResetRef.current) {
      setTrulyEmpty(true);
      return;
    }

    // Case 3: first time running out — countdown then reset once.
    setCountdown(AUTO_REFRESH_DELAY);
    let remaining = AUTO_REFRESH_DELAY;

    countdownTimer.current = setInterval(() => {
      remaining -= 1;
      setCountdown(remaining);

      if (remaining <= 0) {
        clearInterval(countdownTimer.current);
        triedResetRef.current = true; // mark: we already tried a reset
        pageRef.current = 1;
        setNoMore(false);
        setCountdown(0);
        fetchUsers(1);
      }
    }, 1000);

    return () => clearInterval(countdownTimer.current);
  }, [users.length, noMore, loading, fetchUsers]);

  const handleAction = useCallback(async (direction, userId) => {
    const status = direction === "right" ? "interested" : "ignored";
    try {
      await axiosInstance.post(`/request/sendConnectionRequest/${status}/${userId}`);
      if (direction === "right") {
        toast.success("Liked! 💚", { style: { background: "#166534", color: "#fff" } });
      }
    } catch { /* card already removed from stack */ }
    setUsers((prev) => prev.filter((u) => u._id !== userId));
  }, []);

  const triggerSwipe = useCallback((dir) => {
    topCardRef.current?.swipe(dir);
  }, []);

  // Manual refresh — resets everything and starts fresh
  const handleManualRefresh = useCallback(() => {
    clearInterval(countdownTimer.current);
    triedResetRef.current = false;
    everHadUsers.current  = false;
    pageRef.current = 1;
    setCountdown(0);
    setNoMore(false);
    setTrulyEmpty(false);
    fetchUsers(1);
  }, [fetchUsers]);

  /* ── Loading (initial) ─────────────────────────────────── */
  if (loading && users.length === 0) {
    return <LoadingScreen message="Finding developers near you…" />;
  }

  /* ── Truly empty — no users to show, stop calling API ──── */
  if (trulyEmpty && users.length === 0) {
    return (
      <div className="min-h-[calc(100vh-56px)] flex items-center justify-center bg-base-100 px-4">
        <div className="text-center space-y-5 max-w-sm animate-scaleIn">
          <div className="w-24 h-24 rounded-3xl bg-base-200 border border-base-300 flex items-center justify-center mx-auto">
            <Users className="w-10 h-10 text-base-content/20" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">No developers found</h2>
            <p className="text-base-content/50 text-sm mt-2 leading-relaxed">
              Looks like you've connected with everyone available right now.
              New developers join every day — check back soon!
            </p>
          </div>
          <button
            onClick={handleManualRefresh}
            className="btn btn-primary gap-2 px-6 rounded-xl hover:shadow-lg hover:shadow-primary/30 active:scale-95 transition-all"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            Check Again
          </button>
        </div>
      </div>
    );
  }

  /* ── Exhausted current batch — auto-refreshing once ────── */
  if (!loading && users.length === 0 && noMore && !trulyEmpty) {
    return (
      <div className="min-h-[calc(100vh-56px)] flex items-center justify-center bg-base-100 px-4">
        <div className="text-center space-y-5 max-w-sm animate-scaleIn">
          {/* Pulsing ring */}
          <div className="relative mx-auto w-20 h-20">
            <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping" aria-hidden="true" />
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center relative">
              <RefreshCw
                className="w-8 h-8 text-primary"
                style={{ animation: "spin 2s linear infinite" }}
                aria-hidden="true"
              />
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold">You're all caught up!</h2>
            <p className="text-base-content/50 text-sm mt-2">
              Refreshing your feed in{" "}
              <span className="text-primary font-bold tabular-nums" aria-live="polite">
                {countdown}s
              </span>
            </p>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-base-300 rounded-full h-1.5 overflow-hidden" aria-hidden="true">
            <div
              className="h-full bg-primary rounded-full"
              style={{
                width: `${((AUTO_REFRESH_DELAY - countdown) / AUTO_REFRESH_DELAY) * 100}%`,
                transition: "width 1s linear",
              }}
            />
          </div>

          <button
            onClick={handleManualRefresh}
            className="btn btn-primary gap-2 px-6 rounded-xl hover:shadow-lg hover:shadow-primary/30 active:scale-95 transition-all"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            Refresh Now
          </button>
        </div>
      </div>
    );
  }

  const topUser = users[users.length - 1];

  return (
    <div className="min-h-[calc(100vh-56px)] bg-base-100 flex flex-col items-center justify-center py-4 px-4 pb-24 sm:pb-6">

      {/* Stack size + background-loading indicator */}
      <div className="flex items-center gap-2 mb-4 animate-fadeIn" aria-live="polite" aria-atomic="true">
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-base-200 border border-base-300 text-xs font-semibold text-base-content/60">
          <Sparkles className="w-3 h-3 text-warning" aria-hidden="true" />
          <span>{users.length} developer{users.length !== 1 ? "s" : ""} to explore</span>
        </div>
        {loading && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-base-200 border border-base-300 text-xs font-semibold text-base-content/40">
            <span className="loading loading-spinner loading-xs text-primary" aria-hidden="true" />
            Loading more…
          </div>
        )}
      </div>

      {/* Card stack */}
      <div
        className="relative animate-scaleIn"
        style={{ width: "min(360px, 92vw)", height: "clamp(420px, 60vh, 520px)" }}
        role="region"
        aria-label="Developer profiles"
      >
        {users.map((user, i) => {
          const isTop = user._id === topUser._id;
          const depth = users.length - 1 - i;
          const photo = getPhotoUrl(user.photoUrl);

          return (
            <SwipeCard
              key={user._id}
              ref={isTop ? topCardRef : null}
              onSwipeLeft={() => handleAction("left",  user._id)}
              onSwipeRight={() => handleAction("right", user._id)}
              style={{
                zIndex: i,
                transform: isTop
                  ? undefined
                  : `scale(${1 - depth * 0.04}) translateY(${depth * 10}px)`,
                transition: "transform 0.25s ease",
                pointerEvents: isTop ? "auto" : "none",
              }}
            >
              <div className="w-full h-full rounded-3xl overflow-hidden shadow-2xl">
                {photo ? (
                  <img
                    src={photo}
                    alt={`${user.firstName} ${user.lastName}`}
                    className="w-full h-full object-cover"
                    draggable={false}
                    loading={isTop ? "eager" : "lazy"}
                    decoding="async"
                    fetchpriority={isTop ? "high" : "auto"}
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-primary/40 via-secondary/30 to-accent/40 flex items-center justify-center">
                    <span className="text-[7rem] font-black text-white/15 select-none" aria-hidden="true">
                      {getInitials(user.firstName, user.lastName)}
                    </span>
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent rounded-3xl" aria-hidden="true" />

                <div className="absolute bottom-0 left-0 right-0 p-5 rounded-b-3xl">
                  <h2 className="text-white text-2xl font-bold leading-tight drop-shadow-lg">
                    {user.firstName} {user.lastName}
                    {user.age && <span className="font-normal text-white/75 text-xl"> {user.age}</span>}
                  </h2>
                  {user.gender && <p className="text-white/50 text-xs capitalize mb-2">{user.gender}</p>}
                  {user.shortDesc && (
                    <p className="text-white/80 text-sm mb-3 line-clamp-2 leading-relaxed">{user.shortDesc}</p>
                  )}
                  {user.skills?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5" role="list" aria-label="Skills">
                      {user.skills.slice(0, 5).map((s) => (
                        <span key={s} role="listitem" className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/15 text-white backdrop-blur-sm border border-white/10">
                          {s}
                        </span>
                      ))}
                      {user.skills.length > 5 && (
                        <span className="px-2.5 py-0.5 rounded-full text-xs bg-white/15 text-white">
                          +{user.skills.length - 5}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </SwipeCard>
          );
        })}
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-8 mt-7 animate-slideUp" role="group" aria-label="Swipe actions">
        <button
          onClick={() => triggerSwipe("left")}
          disabled={users.length === 0}
          aria-label="Pass on this developer"
          className="group w-16 h-16 rounded-full bg-base-100 border-2 border-error flex items-center justify-center shadow-lg hover:bg-error/10 hover:shadow-error/20 hover:shadow-xl hover:-translate-y-1 active:scale-90 transition-all disabled:opacity-40"
        >
          <X className="w-7 h-7 text-error group-hover:scale-110 transition-transform" strokeWidth={2.5} aria-hidden="true" />
        </button>
        <button
          onClick={() => triggerSwipe("right")}
          disabled={users.length === 0}
          aria-label="Like this developer"
          className="group w-16 h-16 rounded-full bg-base-100 border-2 border-success flex items-center justify-center shadow-lg hover:bg-success/10 hover:shadow-success/20 hover:shadow-xl hover:-translate-y-1 active:scale-90 transition-all disabled:opacity-40"
        >
          <Heart className="w-7 h-7 text-success fill-success group-hover:scale-110 transition-transform" aria-hidden="true" />
        </button>
      </div>

      <p className="text-xs text-base-content/30 mt-4 animate-fadeIn" aria-hidden="true">
        Drag or tap → to like · ← to pass
      </p>
    </div>
  );
}
