import clsx from "clsx";
import { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "outline" | "outline-light" | "light";
  size?: "sm" | "md" | "lg";
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={clsx(
        "inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed",
        {
          "bg-brand-primary text-white hover:bg-brand-secondary focus:ring-brand-primary shadow-lg shadow-brand-primary/25 transition-colors":
            variant === "primary",
          "bg-brand-secondary text-white hover:opacity-90 focus:ring-brand-secondary":
            variant === "secondary",
          "bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-foreground":
            variant === "ghost",
          "border-2 border-brand-primary text-brand-primary hover:bg-brand-primary hover:text-white":
            variant === "outline",
          "border-2 border-white text-white hover:bg-white/90 hover:text-brand-primary focus:ring-white backdrop-blur-sm bg-white/5":
            variant === "outline-light",
          "bg-white text-brand-primary hover:bg-white/90 focus:ring-brand-primary shadow-lg shadow-brand-primary/25":
            variant === "light",
        },
        {
          "px-4 py-2 text-sm": size === "sm" && !variant.includes("outline"),
          "px-6 py-2.5 text-base": size === "md" && !variant.includes("outline"),
          "px-8 py-3.5 text-lg": size === "lg" && !variant.includes("outline"),
          // Add extra padding for outline variants to compensate for border
          "px-[14px] py-[6px] text-sm": size === "sm" && variant.includes("outline"),
          "px-[22px] py-[8px] text-base": size === "md" && variant.includes("outline"),
          "px-[30px] py-[12px] text-lg": size === "lg" && variant.includes("outline"),
        },
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
