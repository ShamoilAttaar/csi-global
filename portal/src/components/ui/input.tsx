import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type = "text", ...props }, ref) => {
  return (
    <input
      ref={ref}
      type={type}
      className={cn(
        "h-10 w-full rounded-lg border border-border bg-input px-3 text-sm",
        "placeholder:text-muted/70 transition-colors",
        "focus:border-primary focus:bg-surface",
        "aria-[invalid=true]:border-danger",
        className,
      )}
      {...props}
    />
  );
});
Input.displayName = "Input";
