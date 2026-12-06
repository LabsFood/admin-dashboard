"use client";

import { cn } from "@/lib/utils";

/* ── Petits blocs ──────────────────────────────────────────────────────────── */

export function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="field-label">
        {label}
        {required && <span className="text-terra-ink"> *</span>}
      </span>
      {children}
      {hint && (
        <span className="mt-1 block text-xs leading-relaxed text-ink-soft">
          {hint}
        </span>
      )}
    </label>
  );
}

export function ChipGroup({
  options,
  selected,
  onToggle,
  tone,
}: {
  options: { code: string; label: string }[];
  selected: string[];
  onToggle: (value: string) => void;
  tone: "teal" | "danger";
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const active = selected.includes(opt.code);
        return (
          <button
            key={opt.code}
            type="button"
            aria-pressed={active}
            onClick={() => onToggle(opt.code)}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              active
                ? tone === "teal"
                  ? "bg-teal-pale text-teal"
                  : "bg-danger-soft text-danger"
                : "bg-cream-soft text-ink-mid hover:bg-cream-deep",
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
