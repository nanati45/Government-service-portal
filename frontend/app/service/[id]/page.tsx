"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import {
  FileText,
  Search,
  User,
  LogOut,
  Clock,
  CheckCircle,
  Plus,
  Loader2,
  AlertCircle,
  ArrowRight,
  Eye,
  LayoutDashboard,
  X,
  Menu,
  Bell,
  ChevronRight,
  Filter,
  Calendar,
} from "lucide-react";

import { useUserStore } from "@/services/user/store/user.store";
import { useApplications } from "@/services/application/hooks/useApplications";
import {
  getStatusColor,
  getStatusLabel,
  ApplicationStatus,
} from "@/services/application/types/application.types";

export default function MyApplicationsPage() {
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<ApplicationStatus | "ALL">(
    "ALL",
  );

  const user = useUserStore((state) => state.user);
  const clearUser = useUserStore((state) => state.clearUser);

  const { applications, isLoading, error, totalApplications, refetch } =
    useApplications();

  const handleLogout = () => {
    clearUser();
    router.push("/login");
  };

  useEffect(() => {
    refetch();
  }, []);

  if (!user) {
    return null;
  }

  const filteredApps =
    filterStatus === "ALL"
      ? applications
      : applications?.filter((app) => app.status === filterStatus) || [];

  const initials = user.fullName
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const navItems = [
    {
      href: "/citizen/dashboard",
      icon: LayoutDashboard,
      label: "Dashboard",
      active: false,
    },
    { href: "/services", icon: Search, label: "Services", active: false },
    {
      href: "/citizen/applications",
      icon: FileText,
      label: "My Applications",
      active: true,
    },
    { href: "/citizen/profile", icon: User, label: "Profile", active: false },
  ];

  // Helper to get status style
  const getStatusStyle = (status: ApplicationStatus) => {
    const color = getStatusColor(status);
    const styles: Record<string, string> = {
      yellow: "bg-[#A16207]/10 text-[#A16207] border-[#A16207]/20",
      blue: "bg-blue-50 text-blue-700 border-blue-200",
      green: "bg-[#0F6B4C]/10 text-[#0F6B4C] border-[#0F6B4C]/20",
      red: "bg-red-50 text-red-600 border-red-200",
      purple: "bg-purple-50 text-purple-700 border-purple-200",
      gray: "bg-gray-100 text-gray-600 border-gray-200",
    };
    return styles[color] || styles.gray;
  };

  const getDotColor = (status: ApplicationStatus) => {
    const color = getStatusColor(status);
    const dots: Record<string, string> = {
      yellow: "bg-[#A16207]",
      blue: "bg-blue-600",
      green: "bg-[#0F6B4C]",
      red: "bg-red-500",
      purple: "bg-purple-600",
      gray: "bg-gray-400",
    };
    return dots[color] || dots.gray;
  };

  const getIconColor = (status: ApplicationStatus) => {
    const color = getStatusColor(status);
    const colors: Record<string, string> = {
      yellow: "text-[#A16207]",
      blue: "text-blue-600",
      green: "text-[#0F6B4C]",
      red: "text-red-600",
      purple: "text-purple-600",
      gray: "text-gray-500",
    };
    return colors[color] || colors.gray;
  };

  const getStatusIcon = (status: ApplicationStatus) => {
    if (status === "COMPLETED") return <CheckCircle size={18} />;
    if (status === "APPROVED") return <CheckCircle size={18} />;
    if (status === "REJECTED") return <AlertCircle size={18} />;
    if (status === "UNDER_REVIEW") return <Eye size={18} />;
    return <Clock size={18} />;
  };

  return (
    <main className="min-h-screen bg-[#FAF9F6]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#E7E4DC] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F6B4C] font-serif text-sm font-semibold text-white">
              G
            </span>
            <span className="font-serif text-lg font-semibold tracking-tight text-[#14231C]">
              Gov<span className="text-[#0F6B4C]">Portal</span>
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <button className="relative rounded-lg p-2 text-[#6B7A72] transition-colors hover:bg-[#0F6B4C]/10 hover:text-[#0F6B4C]">
              <Bell size={20} />
            </button>

            <div className="hidden text-right leading-tight sm:block">
              <p className="text-sm font-medium text-[#14231C]">
                {user.fullName}
              </p>
              <p className="text-[11px] uppercase tracking-wider text-[#B08D57]">
                {user.role}
              </p>
            </div>

            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#0F6B4C] to-[#0C5A3F] text-xs font-semibold text-white shadow-sm shadow-[#0F6B4C]/20">
              {initials}
            </span>

            <button
              onClick={handleLogout}
              title="Logout"
              className="rounded-lg border border-[#E7E4DC] p-2.5 text-[#6B7A72] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut size={16} />
            </button>

            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="rounded-lg border border-[#E7E4DC] p-2.5 text-[#6B7A72] transition-colors hover:bg-[#0F6B4C]/10 hover:text-[#0F6B4C] md:hidden"
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="border-t border-[#E7E4DC] bg-white p-4 md:hidden">
            <nav className="space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors ${
                    item.active
                      ? "bg-[#0F6B4C] text-white"
                      : "text-[#4B5A52] hover:bg-[#0F6B4C]/[0.06] hover:text-[#14231C]"
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <item.icon size={18} />
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </header>

      <div className="mx-auto flex max-w-7xl">
        {/* Sidebar */}
        <aside className="sticky top-16 hidden h-[calc(100vh-64px)] w-56 shrink-0 border-r border-[#E7E4DC] bg-white/40 px-4 py-8 md:block">
          <p className="px-3 pb-3 text-[10px] font-semibold uppercase tracking-widest text-[#6B7A72]">
            Menu
          </p>
          <nav className="space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors ${
                  item.active
                    ? "bg-[#0F6B4C] text-white shadow-sm shadow-[#0F6B4C]/20"
                    : "text-[#4B5A52] hover:bg-[#0F6B4C]/[0.06] hover:text-[#14231C]"
                }`}
              >
                <item.icon size={16} strokeWidth={item.active ? 2.25 : 1.75} />
                {item.label}
                {item.active && (
                  <span className="absolute right-3 h-1.5 w-1.5 rounded-full bg-white/60"></span>
                )}
              </Link>
            ))}
          </nav>

          <div className="mt-8 border-t border-[#E7E4DC] pt-6">
            <p className="px-3 pb-3 text-[10px] font-semibold uppercase tracking-widest text-[#6B7A72]">
              Quick Actions
            </p>
            <button
              onClick={() => router.push("/services")}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium text-[#0F6B4C] transition-colors hover:bg-[#0F6B4C]/10"
            >
              <Plus size={16} />
              New Application
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <section className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
          {/* Page Header */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-serif text-2xl font-semibold text-[#14231C]">
                My Applications
              </h1>
              <p className="mt-1 text-sm text-[#6B7A72]">
                Track all your submitted applications
              </p>
            </div>

            <Link
              href="/services"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F6B4C] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#0F6B4C]/20 transition-all hover:bg-[#0C5A3F]"
            >
              <Plus size={16} />
              New Application
            </Link>
          </div>

          {/* Stats Summary */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatCardSmall
              title="Total"
              value={totalApplications || 0}
              tint="neutral"
            />
            <StatCardSmall
              title="Pending"
              value={
                applications?.filter((a) => a.status === "PENDING").length || 0
              }
              tint="amber"
            />
            <StatCardSmall
              title="Approved"
              value={
                applications?.filter(
                  (a) => a.status === "APPROVED" || a.status === "COMPLETED",
                ).length || 0
              }
              tint="emerald"
            />
            <StatCardSmall
              title="Rejected"
              value={
                applications?.filter((a) => a.status === "REJECTED").length || 0
              }
              tint="red"
            />
          </div>

          {/* Filter */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 text-sm text-[#6B7A72]">
              <Filter size={16} />
              <span>Filter:</span>
            </div>
            <button
              onClick={() => setFilterStatus("ALL")}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                filterStatus === "ALL"
                  ? "bg-[#0F6B4C] text-white"
                  : "bg-[#E7E4DC] text-[#6B7A72] hover:bg-[#D5D0C8]"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilterStatus("PENDING")}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                filterStatus === "PENDING"
                  ? "bg-[#A16207] text-white"
                  : "bg-[#E7E4DC] text-[#6B7A72] hover:bg-[#D5D0C8]"
              }`}
            >
              Pending
            </button>
            <button
              onClick={() => setFilterStatus("UNDER_REVIEW")}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                filterStatus === "UNDER_REVIEW"
                  ? "bg-blue-600 text-white"
                  : "bg-[#E7E4DC] text-[#6B7A72] hover:bg-[#D5D0C8]"
              }`}
            >
              Under Review
            </button>
            <button
              onClick={() => setFilterStatus("APPROVED")}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                filterStatus === "APPROVED"
                  ? "bg-[#0F6B4C] text-white"
                  : "bg-[#E7E4DC] text-[#6B7A72] hover:bg-[#D5D0C8]"
              }`}
            >
              Approved
            </button>
            <button
              onClick={() => setFilterStatus("REJECTED")}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                filterStatus === "REJECTED"
                  ? "bg-red-600 text-white"
                  : "bg-[#E7E4DC] text-[#6B7A72] hover:bg-[#D5D0C8]"
              }`}
            >
              Rejected
            </button>
            <button
              onClick={() => setFilterStatus("COMPLETED")}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                filterStatus === "COMPLETED"
                  ? "bg-purple-600 text-white"
                  : "bg-[#E7E4DC] text-[#6B7A72] hover:bg-[#D5D0C8]"
              }`}
            >
              Completed
            </button>
          </div>

          {/* Applications List */}
          <div className="mt-6 overflow-hidden rounded-2xl border border-[#E7E4DC] bg-white shadow-sm shadow-black/[0.02]">
            {isLoading && (
              <div className="flex min-h-[300px] items-center justify-center">
                <Loader2 size={32} className="animate-spin text-[#0F6B4C]" />
              </div>
            )}

            {error && (
              <div className="flex min-h-[300px] flex-col items-center justify-center px-6 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                  <AlertCircle size={22} />
                </div>
                <p className="mt-2 text-sm text-red-600">{error.message}</p>
                <button
                  onClick={() => refetch()}
                  className="mt-4 rounded-lg bg-[#0F6B4C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0C5A3F]"
                >
                  Retry
                </button>
              </div>
            )}

            {!isLoading && !error && filteredApps.length === 0 && (
              <div className="flex min-h-[300px] flex-col items-center justify-center px-6 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#0F6B4C]/[0.08] text-[#0F6B4C]">
                  <FileText size={22} />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-[#14231C]">
                  {filterStatus === "ALL"
                    ? "No applications yet"
                    : `No ${filterStatus} applications`}
                </h3>
                <p className="mt-1.5 text-[13px] text-[#6B7A72]">
                  {filterStatus === "ALL"
                    ? "Start your first application by selecting a service."
                    : `You don't have any applications with status "${filterStatus}".`}
                </p>
                <Link
                  href="/services"
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#0F6B4C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0C5A3F]"
                >
                  <Plus size={16} />
                  Apply Now
                </Link>
              </div>
            )}

            {!isLoading && !error && filteredApps.length > 0 && (
              <div className="divide-y divide-[#EFEDE6]">
                {filteredApps.map((app) => (
                  <ApplicationItem
                    key={app.id}
                    application={app}
                    getStatusStyle={getStatusStyle}
                    getDotColor={getDotColor}
                    getIconColor={getIconColor}
                    getStatusIcon={getStatusIcon}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

// ==========================================
// Stat Card Small Component
// ==========================================

function StatCardSmall({
  title,
  value,
  tint,
}: {
  title: string;
  value: number;
  tint: "neutral" | "emerald" | "amber" | "red";
}) {
  const tints = {
    neutral: "bg-[#14231C]/[0.06] text-[#14231C]",
    emerald: "bg-[#0F6B4C]/10 text-[#0F6B4C]",
    amber: "bg-[#A16207]/10 text-[#A16207]",
    red: "bg-red-50 text-red-600",
  } as const;

  return (
    <div className="rounded-xl border border-[#E7E4DC] bg-white p-4">
      <p className="text-[11px] text-[#6B7A72]">{title}</p>
      <p className={`mt-1 text-xl font-semibold ${tints[tint].split(" ")[0]}`}>
        {value}
      </p>
    </div>
  );
}

// ==========================================
// Application Item Component
// ==========================================

function ApplicationItem({
  application,
  getStatusStyle,
  getDotColor,
  getIconColor,
  getStatusIcon,
}: {
  application: any;
  getStatusStyle: (status: ApplicationStatus) => string;
  getDotColor: (status: ApplicationStatus) => string;
  getIconColor: (status: ApplicationStatus) => string;
  getStatusIcon: (status: ApplicationStatus) => React.ReactNode;
}) {
  const router = useRouter();
  const statusLabel = getStatusLabel(application.status);
  const statusStyle = getStatusStyle(application.status);
  const dotColor = getDotColor(application.status);
  const iconColor = getIconColor(application.status);
  const statusIcon = getStatusIcon(application.status);

  return (
    <div className="flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-[#0F6B4C]/[0.03] sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div className="flex items-center gap-4">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${statusStyle} border`}
        >
          <span className={iconColor}>{statusIcon}</span>
        </div>
        <div>
          <p className="text-sm font-medium text-[#14231C]">
            {application.serviceName || `Service #${application.serviceId}`}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <p className="text-xs text-[#6B7A72]">
              Ref:{" "}
              <span className="font-mono">{application.referenceNumber}</span>
            </p>
            <p className="text-xs text-[#6B7A72]">
              {application.submittedAt
                ? new Date(application.submittedAt).toLocaleDateString(
                    "en-US",
                    {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    },
                  )
                : "Not submitted"}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${statusStyle}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
          {statusLabel}
        </span>

        <button
          onClick={() => router.push(`/citizen/applications/${application.id}`)}
          className="rounded-lg p-2 text-[#6B7A72] transition-colors hover:bg-[#0F6B4C]/10 hover:text-[#0F6B4C]"
        >
          <Eye size={16} />
        </button>
      </div>
    </div>
  );
}
