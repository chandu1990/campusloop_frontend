import clsx from "clsx";
import { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  id?: string;
}

export function Card({ children, className, hover, id }: CardProps) {
  return (
    <div
      id={id}
      className={clsx(
        "bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm",
        hover && "hover:shadow-md hover:border-brand-primary/20 transition-all duration-300",
        className
      )}
    >
      {children}
    </div>
  );
}
