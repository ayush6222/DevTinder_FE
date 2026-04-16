import { memo } from "react";
import { Loader2 } from "lucide-react";

/**
 * Full-page loading state.
 * Uses role="status" + aria-live so screen readers announce it.
 */
const LoadingScreen = memo(function LoadingScreen({
  message = "Loading…",
  minHeight = "calc(100vh - 56px)",
}) {
  return (
    <div
      className="flex items-center justify-center bg-base-100 animate-fadeIn"
      style={{ minHeight }}
      role="status"
      aria-live="polite"
      aria-label={message}
    >
      <div className="text-center space-y-3">
        <div className="relative mx-auto w-16 h-16">
          <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping" aria-hidden="true" />
          <div className="relative w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary" aria-hidden="true" />
          </div>
        </div>
        <p className="text-base-content/60 font-medium">{message}</p>
      </div>
    </div>
  );
});

export default LoadingScreen;
