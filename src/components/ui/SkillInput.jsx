import { memo, useState, useCallback, useMemo, useId } from "react";
import { X } from "lucide-react";
import { SKILLS_LIST } from "../../constants";

/**
 * Self-contained skill autocomplete input with tag display.
 * Props:
 *   skills    — string[]
 *   onChange  — (skills: string[]) => void   (wrap in useCallback in parent)
 *   maxSkills — number (default 10)
 */
const SkillInput = memo(function SkillInput({
  skills,
  onChange,
  maxSkills = 10,
  inputClassName = "",
}) {
  const [input, setInput] = useState("");
  const listboxId = useId();

  const filtered = useMemo(
    () =>
      SKILLS_LIST.filter(
        (s) =>
          input &&
          s.toLowerCase().includes(input.toLowerCase()) &&
          !skills.includes(s)
      ),
    [input, skills]
  );

  const addSkill = useCallback(
    (s) => {
      const t = s.trim();
      if (t && !skills.includes(t) && skills.length < maxSkills) {
        onChange([...skills, t]);
      }
      setInput("");
    },
    [skills, onChange, maxSkills]
  );

  const removeSkill = useCallback(
    (s) => onChange(skills.filter((x) => x !== s)),
    [skills, onChange]
  );

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "Enter" || e.key === ",") {
        e.preventDefault();
        addSkill(input);
      }
    },
    [input, addSkill]
  );

  const atMax = skills.length >= maxSkills;

  return (
    <div>
      <div className="relative">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={atMax ? `Max ${maxSkills} skills reached` : "Type skill + Enter to add…"}
          disabled={atMax}
          autoComplete="off"
          aria-label="Add a skill"
          aria-autocomplete="list"
          aria-expanded={filtered.length > 0}
          aria-controls={filtered.length > 0 ? listboxId : undefined}
          className={`input input-bordered input-sm w-full bg-base-100 ${inputClassName}`}
        />

        {filtered.length > 0 && (
          <ul
            id={listboxId}
            role="listbox"
            aria-label="Skill suggestions"
            className="absolute z-20 w-full bg-base-100 border border-base-300 rounded-xl mt-1 shadow-xl max-h-36 overflow-y-auto"
          >
            {filtered.map((s) => (
              <li key={s} role="option" aria-selected="false">
                <button
                  type="button"
                  className="w-full text-left px-4 py-2 text-sm hover:bg-primary/10 hover:text-primary transition-colors"
                  onClick={() => addSkill(s)}
                >
                  {s}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {skills.length > 0 && (
        <div
          className="flex flex-wrap gap-2 mt-2"
          role="group"
          aria-label="Selected skills"
        >
          {skills.map((s) => (
            <span
              key={s}
              className="flex items-center gap-1 pl-3 pr-2 py-1 rounded-full bg-primary text-primary-content text-xs font-medium shadow-sm"
            >
              {s}
              <button
                type="button"
                onClick={() => removeSkill(s)}
                aria-label={`Remove ${s}`}
                className="hover:opacity-60 transition-opacity focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-content rounded-full"
              >
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
});

export default SkillInput;
