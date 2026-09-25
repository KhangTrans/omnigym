import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CheckboxProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  className?: string;
  disabled?: boolean;
  id?: string;
}

export const Checkbox = React.forwardRef<HTMLButtonElement, CheckboxProps>(
  ({ checked: controlledChecked, defaultChecked = false, onCheckedChange, className, disabled, ...props }, ref) => {
    const [internalChecked, setInternalChecked] = React.useState(defaultChecked);
    const isChecked = controlledChecked !== undefined ? controlledChecked : internalChecked;

    const toggle = () => {
      if (disabled) return;
      const next = !isChecked;
      if (controlledChecked === undefined) {
        setInternalChecked(next);
      }
      onCheckedChange?.(next);
    };

    return (
      <button
        type="button"
        role="checkbox"
        aria-checked={isChecked}
        disabled={disabled}
        ref={ref}
        onClick={toggle}
        className={cn(
          "grid place-content-center peer h-4 w-4 shrink-0 rounded-sm border border-emerald-500 shadow cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-500 disabled:cursor-not-allowed disabled:opacity-50 transition-colors",
          isChecked ? "bg-emerald-500 text-zinc-950" : "bg-transparent text-transparent",
          className
        )}
        {...props}
      >
        <Check className={cn("h-3.5 w-3.5 stroke-[3]", isChecked ? "opacity-100" : "opacity-0")} />
      </button>
    );
  }
);
Checkbox.displayName = "Checkbox";
