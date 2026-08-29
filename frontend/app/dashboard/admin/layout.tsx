"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Inter } from "next/font/google";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  LayoutDashboard,
  Users,
  FileText,
  Settings,
  LogOut,
  BellRing,
  ShieldCheck,
  Plus,
  TrendingUp,
  Menu,
  X,
} from "lucide-react";
import { useUserStore } from "@/services/user/store/user.store";
import { getAllApplications } from "@/services/application/api/admin-application.apis";
import { getDashboardHref } from "@/lib/navigation";
import LogoutConfirmDialog from "@/components/shared/LogoutConfirmDialog";

const body = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
});

const C = {
  bg: "#F9FAFB",
  panel: "#FFFFFF",
  ink: "#111827",
  muted: "#6B7280",
  faint: "#9CA3AF",
  line: "#F3F4F6",
  emerald: "#16A34A",
  emeraldDark: "#15803D",
  emeraldLight: "#F0FDF4",
  gold: "#D97706",
  amber: "#D97706",
  red: "#DC2626",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useUserStore((state) => state.user);
  const clearUser = useUserStore((state) => state.clearUser);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const { data: applications = [] } = useQuery({
    queryKey: ["applications", "admin", "all"],
    queryFn: getAllApplications,
    staleTime: 60_000,
  });

  const weeklyTotal = applications.length;

  const handleLogout = () => {
    clearUser();
    router.push("/login");
    setShowLogoutConfirm(false);
  };

  const navItems = [
    { href: "/dashboard/admin", icon: LayoutDashboard, label: "Dashboard" },
    {
      href: "/dashboard/admin/applications",
      icon: FileText,
      label: "Applications",
    },
    { href: "/dashboard/admin/users", icon: Users, label: "Users" },
    { href: "/dashboard/admin/settings", icon: Settings, label: "Settings" },
  ];

  const initials = (user?.fullName || "Administrator")
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <main
      className={`${body.variable} min-h-screen font-[var(--font-body)]`}
      style={{ backgroundColor: C.bg }}
    >
      {/* Header */}
      <header
        className="sticky top-0 z-40 backdrop-blur-md"
        style={{
          backgroundColor: "rgba(250,249,246,0.85)",
          borderBottom: `1px solid ${C.line}`,
        }}
      >
        <div className="mx-auto flex h-[60px] max-w-7xl items-center justify-between px-4 lg:px-8">
          <Link href={getDashboardHref(user)} className="flex items-center gap-2">
            <span
              className="flex h-7 w-7 items-center justify-center rounded-lg"
              style={{ backgroundColor: C.emerald }}
            >
              <ShieldCheck size={14} className="text-white" />
            </span>
            <span
              className="text-[16px] font-medium tracking-tight"
              style={{ color: C.ink }}
            >
              Gov<span style={{ color: C.emerald }}>Portal</span>
            </span>
            <span
              className="ml-1 hidden items-center gap-1.5 rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide sm:inline-flex"
              style={{ backgroundColor: C.emeraldLight, color: C.emerald }}
            >
              Admin
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              title="Notifications"
              aria-label="Notifications"
              className="relative hidden rounded-full p-2 transition-colors sm:flex"
              style={{ border: `1px solid ${C.line}`, color: C.muted }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = C.emerald;
                e.currentTarget.style.color = C.emerald;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = C.line;
                e.currentTarget.style.color = C.muted;
              }}
            >
              <BellRing size={14} strokeWidth={1.75} />
              <span
                className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: C.red }}
              />
            </button>

            <span
              className="mx-1 hidden h-5 w-px sm:block"
              style={{ backgroundColor: C.line }}
            />

            <div className="hidden text-right leading-tight sm:block">
              <p className="text-[12px] font-medium" style={{ color: C.ink }}>
                {user?.fullName || "Administrator"}
              </p>
              <p
                className="text-[9px] font-semibold uppercase tracking-wider"
                style={{ color: C.gold }}
              >
                {user?.role || "ADMIN"}
              </p>
            </div>

            <span
              className="flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-semibold text-white ring-2 ring-white shadow-sm"
              style={{
                background: `linear-gradient(135deg, ${C.emerald}, ${C.emeraldDark})`,
              }}
            >
              {initials}
            </span>

            <button
              onClick={() => setShowLogoutConfirm(true)}
              title="Logout"
              aria-label="Log out"
              className="rounded-full p-2 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              style={{ border: `1px solid ${C.line}`, color: C.muted }}
            >
              <LogOut size={14} strokeWidth={1.75} />
            </button>
            <button
              onClick={() => setIsMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="rounded-full p-2 transition-colors hover:bg-[#16A34A]/10 md:hidden"
              style={{ border: `1px solid ${C.line}`, color: C.muted }}
            >
              {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div
            className="bg-white p-4 md:hidden"
            style={{ borderTop: `1px solid ${C.line}` }}
          >
            <nav className="space-y-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors"
                    style={
                      isActive
                        ? { backgroundColor: C.emerald, color: "white" }
                        : { color: "#4B5A52" }
                    }
                  >
                    <item.icon size={18} strokeWidth={1.75} />
                    {item.label}
                  </Link>
                );
              })}
              <button
                onClick={() => {
                  setShowLogoutConfirm(true);
                  setIsMobileMenuOpen(false);
                }}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium text-red-600 hover:bg-red-50"
              >
                <LogOut size={18} /> Logout
              </button>
            </nav>
          </div>
        )}
      </header>

      <div className="mx-auto flex max-w-7xl">
        {/* Sidebar */}
        <aside
          className="sticky top-[60px] hidden h-[calc(100vh-60px)] w-52 shrink-0 px-3 py-6 md:block"
          style={{ borderRight: `1px solid ${C.line}` }}
        >
          <p
            className="px-3 pb-2 text-[9px] font-semibold uppercase tracking-widest"
            style={{ color: C.muted }}
          >
            Menu
          </p>
          <nav className="space-y-0.5">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group relative flex items-center gap-2.5 rounded-lg py-2 pl-3.5 pr-3 text-[12px] font-medium transition-colors"
                  style={
                    isActive
                      ? { backgroundColor: C.emeraldLight, color: C.emerald }
                      : { color: "#4B5A52" }
                  }
                >
                  {isActive && (
                    <span
                      className="absolute left-0 top-1/2 h-4 w-[2.5px] -translate-y-1/2 rounded-full"
                      style={{ backgroundColor: C.emerald }}
                    />
                  )}
                  <item.icon size={15} strokeWidth={isActive ? 2.1 : 1.75} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div
            className="mt-6 pt-5"
            style={{ borderTop: `1px solid ${C.line}` }}
          >
            <p
              className="px-3 pb-2 text-[9px] font-semibold uppercase tracking-widest"
              style={{ color: C.muted }}
            >
              Quick Actions
            </p>
            <Link
              href="/dashboard/admin?action=create"
              className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2.5 text-[12px] font-medium text-white shadow-sm transition-transform hover:-translate-y-0.5 hover:shadow-md"
              style={{
                background: `linear-gradient(135deg, ${C.emerald}, ${C.emeraldDark})`,
              }}
            >
              <Plus size={14} /> New Service
            </Link>
          </div>

          <div
            className="mt-5 rounded-xl p-3.5"
            style={{ backgroundColor: C.emeraldLight }}
          >
            <p
              className="text-[10px] font-semibold uppercase tracking-widest"
              style={{ color: C.emerald }}
            >
              This week
            </p>
            <p className="mt-1.5 text-xl font-medium" style={{ color: C.ink }}>
              {weeklyTotal}
            </p>
            <p className="mt-0.5 text-[11px]" style={{ color: C.muted }}>
              total applications
            </p>
            <p
              className="mt-2 flex items-center gap-1 text-[10px] font-semibold"
              style={{ color: C.emerald }}
            >
              <TrendingUp size={12} strokeWidth={2} />
              Live from database
            </p>
          </div>
        </aside>

        <section className="min-w-0 flex-1 px-4 py-6 lg:px-8">
          {children}
        </section>
      </div>

      <LogoutConfirmDialog
        open={showLogoutConfirm}
        onConfirm={handleLogout}
        onCancel={() => setShowLogoutConfirm(false)}
      />
    </main>
  );
}
