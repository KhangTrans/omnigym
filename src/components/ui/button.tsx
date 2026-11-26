import * as React from "react";
import { cn } from "@/lib/utils";
import { GymLoader } from "@/components/ui/gym-loader";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "hero" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
  asChild?: boolean;
  loading?: boolean;
  loadingText?: string;
}

const variantStyles: Record<NonNullable<ButtonProps["variant"]>, string> = {
  default: "bg-emerald-500 text-zinc-950 font-semibold shadow-xs hover:bg-emerald-400 active:scale-[0.98]",
  hero: "bg-emerald-500 text-zinc-950 font-semibold hover:bg-emerald-400 active:scale-[0.98]",
  destructive: "bg-rose-500 text-white shadow-xs hover:bg-rose-600 active:scale-[0.98]",
  outline: "border border-[#2a2f3a] bg-transparent text-zinc-200 shadow-xs hover:bg-[#1a1e26] hover:text-white active:scale-[0.98]",
  secondary: "bg-[#171b22] border border-[#232833] text-zinc-200 shadow-xs hover:bg-[#1f242e] active:scale-[0.98]",
  ghost: "text-zinc-300 hover:bg-[#171b22] hover:text-white",
  link: "text-emerald-400 underline-offset-4 hover:underline",
};

const sizeStyles: Record<NonNullable<ButtonProps["size"]>, string> = {
  default: "h-9 px-4 py-2 text-sm",
  sm: "h-8 rounded-md px-3 text-xs",
  lg: "h-11 rounded-md px-8 text-base",
  icon: "h-9 w-9 p-0 flex items-center justify-center",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "default",
      size = "default",
      asChild = false,
      loading = false,
      loadingText,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const combinedClassName = cn(
      "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-500 disabled:pointer-events-none disabled:opacity-60 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
      loading && "relative",
      variantStyles[variant],
      sizeStyles[size],
      className
    );

    if (asChild && React.isValidElement(children)) {
      const child = children as React.ReactElement<{ className?: string }>;
      return React.cloneElement(child, {
        className: cn(combinedClassName, child.props.className),
      });
    }

    return (
      <button
        ref={ref}
        className={combinedClassName}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        {...props}
      >
        {loading ? (
          <>
            <GymLoader size="sm" variant="plate" />
            {size !== "icon" && (loadingText ?? children)}
          </>
        ) : (
          children
        )}
      </button>
    );
  }
);
Button.displayName = "Button";
