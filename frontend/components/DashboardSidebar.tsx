"use client";

import Link from "next/link";
import { FileText, LayoutDashboard, Settings, Users } from "lucide-react";

type DashboardSidebarProps = {
  role: "ADMIN" | "CITIZEN";
  active: string;
};

const adminLinks = [
  { href: "/dashboard/admin", label: "Dashboard", icon: LayoutDashboard },
  {
    href: "/dashboard/admin/applications",
    label: "Applications",
    icon: FileText,
  },
  { href: "/dashboard/admin/users", label: "Users", icon: Users },
  { href: "/dashboard/admin/settings", label: "Settings", icon: Settings },
];

const citizenLinks = [
  { href: "/dashboard/citizen", label: "Dashboard", icon: LayoutDashboard },
  {
    href: "/dashboard/citizen/services",
    label: "Services",
    icon: FileText,
  },
  {
    href: "/dashboard/citizen/applications",
    label: "My applications",
    icon: FileText,
  },
  { href: "/dashboard/citizen/profile", label: "Profile", icon: Users },
];

export default function DashboardSidebar({
  role,
  active,
}: DashboardSidebarProps) {
  const links = role === "ADMIN" ? adminLinks : citizenLinks;

  return (
    <aside className="sticky top-16 hidden h-[calc(100vh-64px)] w-60 shrink-0 border-r border-[#E7E4DC] bg-white/60 px-4 py-8 md:block">
      <p className="px-3 pb-3 text-[10px] font-semibold uppercase tracking-widest text-[#6B7A72]">
        {role === "ADMIN" ? "Administration" : "Citizen portal"}
      </p>
      <nav className="space-y-1">
        {links.map(({ href, label, icon: Icon }) => {
          const isActive = active === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors ${
                isActive
                  ? "bg-[#0F6B4C] text-white shadow-sm shadow-[#0F6B4C]/20"
                  : "text-[#4B5A52] hover:bg-[#0F6B4C]/[0.06] hover:text-[#14231C]"
              }`}
            >
              <Icon size={16} strokeWidth={isActive ? 2.25 : 1.75} />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
