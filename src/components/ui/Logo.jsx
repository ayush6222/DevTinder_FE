import { memo } from "react";
import { Code2, Heart } from "lucide-react";
import { APP_NAME } from "../../constants";

/**
 * StackMate brand logo.
 * Memoized — only re-renders when `size` prop changes.
 */
const SIZES = {
  sm: { icon: "w-5 h-5", heart: "w-3 h-3 -bottom-0.5 -right-0.5",   text: "text-lg" },
  md: { icon: "w-6 h-6", heart: "w-3.5 h-3.5 -bottom-1 -right-1",   text: "text-xl" },
  lg: { icon: "w-8 h-8", heart: "w-4 h-4 -bottom-1.5 -right-1.5",   text: "text-2xl" },
};

const Logo = memo(function Logo({ size = "md" }) {
  const s = SIZES[size] ?? SIZES.md;

  return (
    <span className="inline-flex items-center gap-2">
      <span className="relative shrink-0" aria-hidden="true">
        <Code2 className={`${s.icon} text-primary`} />
        <Heart className={`absolute ${s.heart} text-error fill-error`} />
      </span>
      <span
        className={`font-extrabold ${s.text} bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent tracking-tight`}
      >
        {APP_NAME}
      </span>
    </span>
  );
});

export default Logo;
