"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Fraunces, Inter } from "next/font/google";
import {
  LayoutDashboard,
  FileText,
  Search,
  User,
  LogOut,
  Bell,
  Menu,
  X,
  IdCard,
  ShieldCheck,
  FilePlus2,
  ArrowUpRight,
} from "lucide-react";
import { useUserStore } from "@/services/user/store/user.store";
import { getDashboardHref } from "@/lib/navigation";
import LogoutConfirmDialog from "@/components/shared/LogoutConfirmDialog";

const display = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-display",
});

const body = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
});

const C = {
  bg: "#F9FAFB",
  ink: "#111827",
  muted: "#6B7280",
  faint: "#9CA3AF",
  line: "#F3F4F6",
  emerald: "#16A34A",
  emeraldDark: "#15803D",
  emeraldLight: "#F0FDF4",
  gold: "#D97706",
  red: "#DC2626",
  white: "#FFFFFF",
};

export default function CitizenLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const user = useUserStore((state) => state.user);
  const clearUser = useUserStore((state) => state.clearUser);

  useEffect(() => {
    if (!user) {
      const redirect = encodeURIComponent(pathname || "/dashboard/citizen");
      router.replace(`/login?redirect=${redirect}`);
    }
  }, [user, pathname, router]);

  const handleLogout = () => {
    clearUser();
    router.push("/login");
    setShowLogoutConfirm(false);
  };

  const navItems = [
    {
      href: "/dashboard/citizen",
      icon: LayoutDashboard,
      label: "Dashboard",
    },
    {
      href: "/dashboard/citizen/services",
      icon: Search,
      label: "Services",
    },
    {
      href: "/dashboard/citizen/applications",
      icon: FileText,
      label: "My Applications",
    },
    { href: "/dashboard/citizen/profile", icon: User, label: "Profile" },
  ];

  const initials = user?.fullName
    ? user.fullName
        .split(" ")
        .filter(Boolean)
        .map((p: string) => p[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "U";

  const firstName = user?.fullName?.split(" ")[0] || "User";

  if (!user) {
    return (
      <main
        className="flex min-h-screen items-center justify-center"
        style={{ backgroundColor: C.bg }}
      >
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-t-transparent" style={{ borderColor: C.emerald, borderTopColor: "transparent" }} />
      </main>
    );
  }

  return (
    <main
      className={`${display.variable} ${body.variable} min-h-screen font-[var(--font-body)]`}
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
              <IdCard size={14} className="text-white" />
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
              Citizen
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              aria-label="Notifications"
              className="relative rounded-full p-2 transition-colors hover:bg-[#16A34A]/10"
              style={{ color: C.muted }}
            >
              <Bell size={14} strokeWidth={1.75} />
              <span className="absolute right-1.5 top-1.5 flex h-1.5 w-1.5 rounded-full bg-red-500">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
              </span>
            </button>

            <span
              className="mx-1 hidden h-5 w-px sm:block"
              style={{ backgroundColor: C.line }}
            />

            <div className="hidden text-right leading-tight sm:block">
              <p className="text-[12px] font-medium" style={{ color: C.ink }}>
                {user.fullName}
              </p>
              <p
                className="text-[9px] font-semibold uppercase tracking-wider"
                style={{ color: C.gold }}
              >
                {user.role}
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
              aria-label="Log out"
              className="hidden rounded-full p-2 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 sm:block"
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
              href="/dashboard/citizen/services"
              className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-[12px] font-medium text-white transition-transform hover:-translate-y-0.5"
              style={{
                background: `linear-gradient(135deg, ${C.emerald}, ${C.emeraldDark})`,
              }}
            >
              <span className="flex items-center gap-2">
                <FilePlus2 size={14} /> New Application
              </span>
              <ArrowUpRight size={13} className="opacity-80" />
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
              Welcome
            </p>
            <p className="mt-1.5 text-sm font-medium" style={{ color: C.ink }}>
              {firstName}
            </p>
            <p className="mt-0.5 text-[11px]" style={{ color: C.muted }}>
              {user.email}
            </p>
          </div>
        </aside>

        {/* Page Content */}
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