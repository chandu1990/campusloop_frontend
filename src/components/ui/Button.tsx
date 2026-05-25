import clsx from "clsx";
import { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "outline" | "light";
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
          "bg-brand-primary text-white hover:opacity-90 focus:ring-brand-primary shadow-lg shadow-brand-primary/25":
            variant === "primary",
          "bg-brand-secondary text-white hover:opacity-90 focus:ring-brand-secondary":
            variant === "secondary",
          "bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-foreground":
            variant === "ghost",
          "border-2 border-brand-primary text-brand-primary hover:bg-brand-primary hover:text-white":
            variant === "outline",
          "bg-white text-brand-primary hover:bg-white/90 focus:ring-brand-primary shadow-lg shadow-brand-primary/25":
            variant === "light",
          "px-4 py-2 text-sm": size === "sm",
          "px-6 py-2.5 text-base": size === "md",
          "px-8 py-3.5 text-lg": size === "lg",
        },
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
