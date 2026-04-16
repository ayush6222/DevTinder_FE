import { memo } from "react";

/**
 * Reusable form field wrapper.
 * Renders a label (linked to `htmlFor`) + optional right-side hint + children.
 */
const FormField = memo(function FormField({
  label,
  htmlFor,
  hint,
  required = false,
  children,
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <label
          htmlFor={htmlFor}
          className="text-xs font-semibold uppercase tracking-wider text-base-content/50"
        >
          {label}
          {required && (
            <span className="text-error ml-0.5" aria-hidden="true">*</span>
          )}
        </label>
        {hint && (
          <span className="text-xs text-base-content/40" aria-live="polite">
            {hint}
          </span>
        )}
      </div>
      {children}
    </div>
  );
});

export default FormField;
