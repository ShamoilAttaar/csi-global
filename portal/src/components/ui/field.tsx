import * as React from "react";
import { cn } from "@/lib/utils";

interface FieldProps {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  unit?: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Accessible labelled form field. Wires label/error/hint to the control via
 * ids so screen readers announce them (WCAG 3.3.1 / 1.3.1).
 */
export function Field({ label, htmlFor, error, hint, unit, children, className }: FieldProps) {
  const errorId = `${htmlFor}-error`;
  const hintId = `${htmlFor}-hint`;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="flex items-center justify-between text-sm font-medium">
        <span>{label}</span>
        {unit && <span className="text-xs font-normal text-muted">{unit}</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={hintId} className="text-xs text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
