import type { User } from "./types";

function capitalizeRole(role: string) {
  return role.charAt(0).toUpperCase() + role.slice(1);
}

/** Human-readable role line, including alumnus status for faculty/staff who studied here. */
export function formatUserRole(user: Pick<User, "role" | "batch_year" | "alumni_of_institution">) {
  const roleLabel = capitalizeRole(user.role);
  const classOf = user.batch_year ? `Class of ${user.batch_year}` : null;

  if (user.role === "alumni") {
    return classOf ? `${roleLabel} · ${classOf}` : roleLabel;
  }

  if (user.alumni_of_institution) {
    const alumnusPart = classOf ? `Alumnus · ${classOf}` : "Alumnus";
    return `${roleLabel} · ${alumnusPart}`;
  }

  if (user.role === "student" && classOf) {
    return `${roleLabel} · ${classOf}`;
  }

  return roleLabel;
}
