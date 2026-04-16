import { memo } from "react";

/**
 * Generic empty / zero-data state.
 * Props:
 *   icon        — ReactNode (icon element)
 *   title       — string
 *   description — string (optional)
 *   action      — ReactNode (optional CTA button)
 */
const EmptyState = memo(function EmptyState({
  icon,
  title,
  description,
  action,
  className = "",
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center py-20 gap-4 text-center animate-scaleIn ${className}`}
      role="status"
      aria-live="polite"
    >
      {icon && (
        <div
          className="w-24 h-24 rounded-3xl bg-base-200 border border-base-300 flex items-center justify-center"
          aria-hidden="true"
        >
          {icon}
        </div>
      )}

      <div>
        <h3 className="font-bold text-lg">{title}</h3>
        {description && (
          <p className="text-base-content/40 text-sm mt-1 max-w-xs">{description}</p>
        )}
      </div>

      {action}
    </div>
  );
});

export default EmptyState;
