import { ReactNode } from "react";
import clsx from "clsx";

interface DashboardPageShellProps {
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
  width?: "default" | "wide" | "full";
  className?: string;
}

const widthClasses = {
  default: "max-w-3xl lg:max-w-4xl xl:max-w-5xl",
  wide: "max-w-4xl lg:max-w-5xl xl:max-w-6xl",
  full: "max-w-7xl",
};

export function DashboardPageShell({
  title,
  subtitle,
  actions,
  children,
  width = "default",
  className,
}: DashboardPageShellProps) {
  return (
    <div className={clsx("mx-auto w-full", widthClasses[width], className)}>
      {(title || subtitle || actions) && (
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            {title && <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{title}</h1>}
            {subtitle && <p className={clsx("text-sm sm:text-base text-slate-500", title && "mt-1")}>{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
        </div>
      )}
      {children}
    </div>
  );
}
