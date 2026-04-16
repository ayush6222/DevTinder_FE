import { memo, useState, useEffect, useCallback } from "react";
import { Check, X, UserCheck, Inbox } from "lucide-react";
import toast from "react-hot-toast";
import axiosInstance from "../utils/axios";
import { getPhotoUrl, getInitials } from "../utils/helpers";
import LoadingScreen from "../components/ui/LoadingScreen";
import EmptyState from "../components/ui/EmptyState";
import Avatar from "../components/ui/Avatar";

// ── Request card ───────────────────────────────────────────
const RequestCard = memo(function RequestCard({ req, onReview }) {
  const sender = req.senderId;
  const photo  = getPhotoUrl(sender?.photoUrl);
  const [busy, setBusy] = useState(false);

  const handleAction = useCallback(
    async (status) => {
      setBusy(true);
      await onReview(req._id, status);
      // parent removes card from list; no need to reset busy
    },
    [req._id, onReview]
  );

  return (
    <article
      className="group bg-base-200 border border-base-300 rounded-2xl overflow-hidden hover:border-primary/30 hover:shadow-lg transition-all duration-200 animate-slideUp"
      aria-label={`Connection request from ${sender?.firstName} ${sender?.lastName}`}
    >
      <div className="flex items-center gap-4 p-4">
        {/* Avatar */}
        <div className="shrink-0">
          {photo ? (
            <div className="w-14 h-14 rounded-2xl overflow-hidden ring-2 ring-base-300 group-hover:ring-primary/30 transition-all">
              <img
                src={photo}
                alt={`${sender?.firstName} ${sender?.lastName}`}
                className="w-full h-full object-cover"
                loading="lazy"
                decoding="async"
              />
            </div>
          ) : (
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/40 to-secondary/40 flex items-center justify-center">
              <span className="text-lg font-black text-white" aria-hidden="true">
                {getInitials(sender?.firstName, sender?.lastName)}
              </span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="font-bold truncate">
            {sender?.firstName} {sender?.lastName}
          </p>
          <p className="text-xs text-base-content/50 mt-0.5">
            {[sender?.age && `${sender.age} yrs`, sender?.gender]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {sender?.shortDesc && (
            <p className="text-xs text-base-content/55 mt-1 line-clamp-1 italic">
              "{sender.shortDesc}"
            </p>
          )}
          {sender?.skills?.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2" role="list" aria-label="Skills">
              {sender.skills.slice(0, 3).map((s) => (
                <span
                  key={s}
                  role="listitem"
                  className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium"
                >
                  {s}
                </span>
              ))}
              {sender.skills.length > 3 && (
                <span className="text-[10px] text-base-content/35">
                  +{sender.skills.length - 3} more
                </span>
              )}
            </div>
          )}
        </div>

        {/* Accept / Reject */}
        <div className="flex flex-col gap-2 shrink-0" role="group" aria-label="Request actions">
          <button
            onClick={() => handleAction("accepted")}
            disabled={busy}
            aria-label={`Accept request from ${sender?.firstName}`}
            aria-disabled={busy}
            className="w-10 h-10 rounded-xl bg-success/10 hover:bg-success text-success hover:text-success-content flex items-center justify-center transition-all hover:shadow-md active:scale-90 disabled:opacity-50"
          >
            {busy
              ? <span className="loading loading-spinner loading-xs" />
              : <Check className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />}
          </button>
          <button
            onClick={() => handleAction("rejected")}
            disabled={busy}
            aria-label={`Reject request from ${sender?.firstName}`}
            aria-disabled={busy}
            className="w-10 h-10 rounded-xl bg-error/10 hover:bg-error text-error hover:text-error-content flex items-center justify-center transition-all hover:shadow-md active:scale-90 disabled:opacity-50"
          >
            {busy
              ? <span className="loading loading-spinner loading-xs" />
              : <X className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </article>
  );
});

// ── Main ───────────────────────────────────────────────────
export default function Connections() {
  const [requests, setRequests] = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    axiosInstance
      .get("/recievedConnectionRequests")
      .then((res) => setRequests(res.data.data || []))
      .catch(() => toast.error("Failed to load requests."))
      .finally(() => setLoading(false));
  }, []);

  // Stable callback passed to each RequestCard via memo
  const handleReview = useCallback(async (requestId, status) => {
    try {
      await axiosInstance.post(`/request/review/${status}/${requestId}`);
      setRequests((p) => p.filter((r) => r._id !== requestId));
      toast.success(
        status === "accepted" ? "Connection accepted! 🎉" : "Request rejected.",
        { icon: status === "accepted" ? "✅" : "❌" }
      );
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed.");
    }
  }, []);

  if (loading) {
    return <LoadingScreen message="Loading requests…" />;
  }

  return (
    <div className="min-h-[calc(100vh-56px)] bg-base-100 py-8 px-4 pb-24 sm:pb-8">
      <div className="max-w-xl mx-auto">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6 animate-slideDown">
          <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center shadow-sm" aria-hidden="true">
            <Inbox className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Connection Requests</h1>
            <p className="text-sm text-base-content/50" aria-live="polite" aria-atomic="true">
              {requests.length === 0 ? "No pending requests" : `${requests.length} pending`}
            </p>
          </div>
        </div>

        {/* Empty state */}
        {requests.length === 0 && (
          <EmptyState
            icon={<UserCheck className="w-10 h-10 text-base-content/15" aria-hidden="true" />}
            title="All clear!"
            description="When someone swipes right on your profile, their request will appear here."
          />
        )}

        {/* Cards */}
        <div className="space-y-3" role="feed" aria-label="Incoming connection requests" aria-busy={loading}>
          {requests.map((req) => (
            <RequestCard key={req._id} req={req} onReview={handleReview} />
          ))}
        </div>
      </div>
    </div>
  );
}
