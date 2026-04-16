import { memo } from "react";
import { getPhotoUrl, getInitials } from "../../utils/helpers";

/**
 * Reusable avatar.
 * Shows photo if available, falls back to gradient initials.
 * `priority` sets fetchpriority="high" for LCP images (e.g. top swipe card).
 */
const SIZES = {
  sm: "w-8  h-8  text-xs  rounded-xl",
  md: "w-10 h-10 text-sm  rounded-xl",
  lg: "w-14 h-14 text-base rounded-2xl",
  xl: "w-20 h-20 text-xl  rounded-2xl",
};

const Avatar = memo(function Avatar({
  photoUrl,
  firstName,
  lastName,
  size = "md",
  className = "",
  priority = false,
  ring = "",
}) {
  const photo    = getPhotoUrl(photoUrl);
  const initials = getInitials(firstName, lastName);
  const sizeClass = SIZES[size] ?? SIZES.md;
  const name      = [firstName, lastName].filter(Boolean).join(" ");

  if (photo) {
    return (
      <img
        src={photo}
        alt={name || "User avatar"}
        className={`${sizeClass} object-cover ${ring} ${className}`}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        // eslint-disable-next-line react/no-unknown-property
        fetchpriority={priority ? "high" : "auto"}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} bg-gradient-to-br from-primary to-secondary flex items-center justify-center font-bold text-primary-content ${ring} ${className}`}
      aria-label={name ? `${name}'s avatar` : "User avatar"}
      role="img"
    >
      {initials}
    </div>
  );
});

export default Avatar;
