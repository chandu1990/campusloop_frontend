import clsx from "clsx";

interface AvatarProps {
  name: string;
  src?: string | null;
  size?: "sm" | "md" | "lg";
  online?: boolean;
}

export function Avatar({ name, src, size = "md", online }: AvatarProps) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="relative inline-flex">
      {src ? (
        <img
          src={src}
          alt={name}
          className={clsx("rounded-full object-cover ring-2 ring-white dark:ring-slate-800", {
            "w-8 h-8": size === "sm",
            "w-10 h-10": size === "md",
            "w-14 h-14": size === "lg",
          })}
        />
      ) : (
        <div
          className={clsx(
            "rounded-full bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center text-white font-semibold ring-2 ring-white dark:ring-slate-800",
            {
              "w-8 h-8 text-xs": size === "sm",
              "w-10 h-10 text-sm": size === "md",
              "w-14 h-14 text-lg": size === "lg",
            }
          )}
        >
          {initials}
        </div>
      )}
      {online && (
        <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full ring-2 ring-white dark:ring-slate-900" />
      )}
    </div>
  );
}
