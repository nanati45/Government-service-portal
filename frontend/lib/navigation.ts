type AuthUser = {
  role: string;
} | null;

export function getDashboardHref(user: AuthUser): string {
  if (!user) return "/";
  return user.role === "ADMIN" ? "/dashboard/admin" : "/dashboard/citizen";
}

export function getApplicationsHref(user: AuthUser): string {
  if (!user) return "/login?redirect=/dashboard/citizen/applications";
  return user.role === "ADMIN"
    ? "/dashboard/admin/applications"
    : "/dashboard/citizen/applications";
}

export function scrollToHomeSection(sectionId: string) {
  if (typeof window === "undefined") return;
  const element = document.getElementById(sectionId);
  if (element) {
    element.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}
