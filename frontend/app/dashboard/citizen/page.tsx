"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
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
  Building2,
  Bell,
  X,
  Sparkles,
  ChevronRight,
  Shield,
  Info,
  Check,
} from "lucide-react";

import { useUserStore } from "@/services/user/store/user.store";
import { useGetAllGovernmentServices } from "@/services/government-service/hooks/useGovernmentServices";
import { useMyApplications } from "@/services/application/hooks/useApplications";

// ✅ Import types with 'type' keyword - THIS FIXES THE ERROR
import type {
  Application,
  ApplicationStatus,
} from "@/services/application/types/application.types";

export default function CitizenDashboard() {
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const user = useUserStore((state) => state.user);
  const clearUser = useUserStore((state) => state.clearUser);

  const {
    data: services,
    isLoading: servicesLoading,
    isError: servicesError,
    error: servicesErrorData,
  } = useGetAllGovernmentServices();

  const {
    data: applications = [],
    isLoading: appsLoading,
    isError: appsError,
    error: appsErrorData,
    refetch: refetchApplications,
  } = useMyApplications();

  const handleLogout = () => {
    clearUser();
    router.push("/login");
  };

  const handleApply = (serviceId: number) => {
    router.push(`/service/${serviceId}/apply`);
  };

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FAF9F6]">
        <Loader2 size={30} className="animate-spin text-[#0F6B4C]" />
      </main>
    );
  }

  const activeServices = services?.filter((s) => s.status === "ACTIVE") || [];

  const totalApps = applications.length;
  const pendingApps = applications.filter(
    (a: Application) => a.status === "PENDING",
  ).length;
  const underReviewApps = applications.filter(
    (a: Application) => a.status === "UNDER_REVIEW",
  ).length;
  const approvedApps = applications.filter(
    (a: Application) => a.status === "APPROVED",
  ).length;
  const completedApps = applications.filter(
    (a: Application) => a.status === "COMPLETED",
  ).length;
  const rejectedApps = applications.filter(
    (a: Application) => a.status === "REJECTED",
  ).length;

  const processingApps = pendingApps + underReviewApps;
  const successfulApps = approvedApps + completedApps;

  const recentApps = [...applications]
    .sort(
      (a: Application, b: Application) =>
        new Date(b.createdAt || "").getTime() -
        new Date(a.createdAt || "").getTime(),
    )
    .slice(0, 4);

  const initials = user.fullName
    .split(" ")
    .filter(Boolean)
    .map((p: string) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const navItems = [
    {
      href: "/citizen/dashboard",
      icon: LayoutDashboard,
      label: "Dashboard",
      active: true,
    },
    { href: "/services", icon: Search, label: "Services", active: false },
    {
      href: "/citizen/applications",
      icon: FileText,
      label: "My Applications",
      active: false,
    },
    { href: "/citizen/profile", icon: User, label: "Profile", active: false },
  ];

  // ==========================================
  // Status Helpers
  // ==========================================

  const getStatusColor = (status: ApplicationStatus) => {
    const colors: Record<ApplicationStatus, string> = {
      PENDING: "yellow",
      UNDER_REVIEW: "blue",
      APPROVED: "green",
      REJECTED: "red",
      COMPLETED: "purple",
    };
    return colors[status] || "gray";
  };

  const getStatusLabel = (status: ApplicationStatus) => {
    const labels: Record<ApplicationStatus, string> = {
      PENDING: "Pending",
      UNDER_REVIEW: "Under Review",
      APPROVED: "Approved",
      REJECTED: "Rejected",
      COMPLETED: "Completed",
    };
    return labels[status] || status;
  };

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
    switch (status) {
      case "COMPLETED":
        return <CheckCircle size={18} />;
      case "APPROVED":
        return <Check size={18} />;
      case "REJECTED":
        return <AlertCircle size={18} />;
      case "UNDER_REVIEW":
        return <Eye size={18} />;
      default:
        return <Clock size={18} />;
    }
  };

  const isLoading = servicesLoading || appsLoading;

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

          <div className="flex items-center gap-3 sm:gap-4">
            <button className="relative rounded-lg p-2 text-[#6B7A72] transition-colors hover:bg-[#0F6B4C]/10 hover:text-[#0F6B4C]">
              <Bell size={20} />
              {processingApps > 0 && (
                <span className="absolute right-1 top-1 flex h-2 w-2 rounded-full bg-red-500">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                </span>
              )}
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
              className="hidden rounded-lg border border-[#E7E4DC] p-2.5 text-[#6B7A72] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 sm:block"
            >
              <LogOut size={16} />
            </button>

            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="rounded-lg border border-[#E7E4DC] p-2.5 text-[#6B7A72] transition-colors hover:bg-[#0F6B4C]/10 hover:text-[#0F6B4C] md:hidden"
            >
              {isMobileMenuOpen ? <X size={20} /> : <MenuIcon size={20} />}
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
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors ${
                    item.active
                      ? "bg-[#0F6B4C] text-white"
                      : "text-[#4B5A52] hover:bg-[#0F6B4C]/[0.06]"
                  }`}
                >
                  <item.icon size={18} />
                  {item.label}
                </Link>
              ))}
              <button
                onClick={handleLogout}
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
                  <span className="absolute right-3 h-1.5 w-1.5 rounded-full bg-white/60" />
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
              <Plus size={16} /> New Application
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <section className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
          {/* Welcome Banner */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0F6B4C] to-[#0C5A3F] p-6 sm:p-8">
            <div className="absolute right-0 top-0 -mr-10 -mt-10 h-32 w-32 rounded-full bg-white/10" />
            <div className="absolute bottom-0 left-1/2 -mb-10 -ml-10 h-24 w-24 rounded-full bg-white/5" />

            <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-medium text-white/80">
                  Welcome back, {user.fullName.split(" ")[0]}! 👋
                </p>
                <h1 className="mt-1 font-serif text-2xl font-semibold text-white sm:text-3xl">
                  Citizen Dashboard
                </h1>
                <p className="mt-1 text-sm text-white/70">
                  Manage your government services and applications in one place.
                </p>
              </div>
              <Link
                href="/services"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-[#0F6B4C] shadow-lg transition-all hover:shadow-xl"
              >
                <Sparkles size={18} /> New Application
              </Link>
            </div>

            <div className="relative mt-6 grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-white">{totalApps}</p>
                <p className="text-xs text-white/70">Total</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-white">
                  {processingApps}
                </p>
                <p className="text-xs text-white/70">Processing</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-white">
                  {successfulApps}
                </p>
                <p className="text-xs text-white/70">Successful</p>
              </div>
            </div>
          </div>

          {/* Statistics */}
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatCard
              title="Total"
              value={String(totalApps)}
              icon={<FileText size={18} />}
              tint="neutral"
            />
            <StatCard
              title="Processing"
              value={String(processingApps)}
              icon={<Clock size={18} />}
              tint="amber"
            />
            <StatCard
              title="Approved"
              value={String(approvedApps)}
              icon={<CheckCircle size={18} />}
              tint="emerald"
            />
            <StatCard
              title="Rejected"
              value={String(rejectedApps)}
              icon={<AlertCircle size={18} />}
              tint="red"
            />
          </div>

          {/* Services */}
          <div className="mt-8 overflow-hidden rounded-2xl border border-[#E7E4DC] bg-white shadow-sm">
            <div className="flex flex-col items-start justify-between gap-4 border-b border-[#E7E4DC] px-6 py-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-[16px] font-semibold text-[#14231C]">
                  Available Services
                </h2>
                <p className="mt-1 text-[13px] text-[#6B7A72]">
                  Choose a service to start your application
                </p>
              </div>
              <Link
                href="/services"
                className="flex items-center gap-1 text-[13px] font-medium text-[#0F6B4C] hover:text-[#0C5A3F]"
              >
                View all <ArrowRight size={16} />
              </Link>
            </div>

            {servicesLoading && (
              <div className="flex min-h-[260px] flex-col items-center justify-center">
                <Loader2 size={26} className="animate-spin text-[#0F6B4C]" />
                <p className="mt-3 text-sm text-[#6B7A72]">
                  Loading available services...
                </p>
              </div>
            )}

            {servicesError && (
              <div className="flex min-h-[260px] flex-col items-center justify-center px-6 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                  <AlertCircle size={22} />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-[#14231C]">
                  Unable to load services
                </h3>
                <p className="mt-1 max-w-md text-[13px] text-[#6B7A72]">
                  {servicesErrorData?.message || "Something went wrong."}
                </p>
              </div>
            )}

            {!servicesLoading &&
              !servicesError &&
              activeServices.length === 0 && (
                <div className="flex min-h-[260px] flex-col items-center justify-center px-6 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#0F6B4C]/[0.08] text-[#0F6B4C]">
                    <FileText size={22} />
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-[#14231C]">
                    No services available
                  </h3>
                  <p className="mt-1.5 text-[13px] text-[#6B7A72]">
                    There are currently no active government services.
                  </p>
                </div>
              )}

            {!servicesLoading &&
              !servicesError &&
              activeServices.length > 0 && (
                <div className="grid grid-cols-1 gap-4 p-6 md:grid-cols-2">
                  {activeServices.slice(0, 4).map((service) => (
                    <ServiceCard
                      key={service.id}
                      service={service}
                      onApply={handleApply}
                    />
                  ))}
                </div>
              )}
          </div>

          {/* My Applications */}
          <div className="mt-8 overflow-hidden rounded-2xl border border-[#E7E4DC] bg-white shadow-sm">
            <div className="flex flex-col items-start justify-between gap-4 border-b border-[#E7E4DC] px-6 py-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-[16px] font-semibold text-[#14231C]">
                  My Applications
                </h2>
                <p className="mt-1 text-[13px] text-[#6B7A72]">
                  Track your recent applications
                </p>
              </div>
              <Link
                href="/citizen/applications"
                className="flex items-center gap-1 text-[13px] font-medium text-[#0F6B4C] hover:text-[#0C5A3F]"
              >
                View all <ArrowRight size={16} />
              </Link>
            </div>

            {appsLoading && (
              <div className="flex min-h-[220px] flex-col items-center justify-center">
                <Loader2 size={26} className="animate-spin text-[#0F6B4C]" />
                <p className="mt-3 text-sm text-[#6B7A72]">
                  Loading your applications...
                </p>
              </div>
            )}

            {appsError && (
              <div className="flex min-h-[220px] flex-col items-center justify-center px-6 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                  <AlertCircle size={22} />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-[#14231C]">
                  Unable to load applications
                </h3>
                <p className="mt-1 text-[13px] text-[#6B7A72]">
                  {appsErrorData?.message ||
                    "Something went wrong while loading your applications."}
                </p>
                <button
                  onClick={() => refetchApplications()}
                  className="mt-4 rounded-lg bg-[#0F6B4C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0C5A3F]"
                >
                  Retry
                </button>
              </div>
            )}

            {!appsLoading && !appsError && recentApps.length === 0 && (
              <div className="flex min-h-[220px] flex-col items-center justify-center px-6 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#0F6B4C]/[0.08] text-[#0F6B4C]">
                  <FileText size={22} />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-[#14231C]">
                  No applications yet
                </h3>
                <p className="mt-1.5 text-[13px] text-[#6B7A72]">
                  Start your first application by selecting a service.
                </p>
                <Link
                  href="/services"
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#0F6B4C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0C5A3F]"
                >
                  <Plus size={16} /> Apply Now
                </Link>
              </div>
            )}

            {!appsLoading && !appsError && recentApps.length > 0 && (
              <div className="divide-y divide-[#EFEDE6]">
                {recentApps.map((app: Application) => (
                  <ApplicationItem
                    key={app.id}
                    app={app}
                    getStatusStyle={getStatusStyle}
                    getDotColor={getDotColor}
                    getIconColor={getIconColor}
                    getStatusLabel={getStatusLabel}
                    getStatusIcon={getStatusIcon}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Quick Tips */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TipCard
              icon={<Info size={20} />}
              title="Need Help?"
              desc="Visit our help center for guides and support."
              link="/help"
              linkText="Learn more"
              color="blue"
            />
            <TipCard
              icon={<Shield size={20} />}
              title="Secure Portal"
              desc="Your application data is protected."
              link="/security"
              linkText="Learn more"
              color="emerald"
            />
          </div>
        </section>
      </div>
    </main>
  );
}

// ==========================================
// Components
// ==========================================

function MenuIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      width={size}
      height={size}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4 6h16M4 12h16M4 18h16"
      />
    </svg>
  );
}

// ==========================================
// Service Card
// ==========================================

function ServiceCard({
  service,
  onApply,
}: {
  service: {
    id: number;
    name: string;
    description: string;
    requiredDocuments: string;
    processingTime: string;
    status: string;
  };
  onApply: (id: number) => void;
}) {
  const docCount =
    service.requiredDocuments?.split(",").filter(Boolean).length || 0;

  return (
    <div className="group rounded-xl border border-[#E7E4DC] bg-white p-5 transition-all hover:border-[#0F6B4C]/30 hover:shadow-lg">
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F6B4C]/10 text-[#0F6B4C] transition-colors group-hover:bg-[#0F6B4C] group-hover:text-white">
          <Building2 size={20} />
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F6B4C]/10 px-3 py-1 text-[11px] font-semibold text-[#0F6B4C]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#0F6B4C]" /> Available
        </span>
      </div>

      <h3 className="mt-4 text-base font-semibold text-[#14231C] group-hover:text-[#0F6B4C]">
        {service.name}
      </h3>
      <p className="mt-2 line-clamp-2 text-[13px] leading-6 text-[#6B7A72]">
        {service.description}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[#6B7A72]">
        <div className="flex items-center gap-1.5">
          <Clock size={13} className="text-[#B08D57]" />{" "}
          <span>{service.processingTime}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <FileText size={13} className="text-[#B08D57]" />{" "}
          <span>{docCount} documents</span>
        </div>
      </div>

      <div className="mt-5 flex gap-3">
        <Link
          href={`/services/${service.id}`}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#E7E4DC] px-3 py-2.5 text-sm font-medium text-[#6B7A72] transition-colors hover:border-[#0F6B4C] hover:bg-[#0F6B4C]/5 hover:text-[#0F6B4C]"
        >
          <Eye size={16} /> Details
        </Link>
        <button
          onClick={() => onApply(service.id)}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#0F6B4C] px-3 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#0F6B4C]/20 transition-all hover:bg-[#0C5A3F]"
        >
          <Plus size={16} /> Apply Now
        </button>
      </div>
    </div>
  );
}

// ==========================================
// Stat Card
// ==========================================

function StatCard({
  title,
  value,
  icon,
  tint,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  tint: "neutral" | "emerald" | "amber" | "red";
}) {
  const tints = {
    neutral: "bg-[#14231C]/[0.06] text-[#14231C]",
    emerald: "bg-[#0F6B4C]/10 text-[#0F6B4C]",
    amber: "bg-[#A16207]/10 text-[#A16207]",
    red: "bg-red-50 text-red-600",
  };
  const borders = {
    neutral: "border-[#14231C]/10",
    emerald: "border-[#0F6B4C]/10",
    amber: "border-[#A16207]/10",
    red: "border-red-100",
  };

  return (
    <div
      className={`rounded-2xl border ${borders[tint]} bg-white p-5 transition-all hover:shadow-md`}
    >
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-xl ${tints[tint]}`}
      >
        {icon}
      </div>
      <p className="mt-3 font-serif text-2xl font-semibold text-[#14231C]">
        {value}
      </p>
      <p className="mt-0.5 text-[12px] text-[#6B7A72]">{title}</p>
    </div>
  );
}

// ==========================================
// Application Item
// ==========================================

function ApplicationItem({
  app,
  getStatusStyle,
  getDotColor,
  getIconColor,
  getStatusLabel,
  getStatusIcon,
}: {
  app: Application;
  getStatusStyle: (status: ApplicationStatus) => string;
  getDotColor: (status: ApplicationStatus) => string;
  getIconColor: (status: ApplicationStatus) => string;
  getStatusLabel: (status: ApplicationStatus) => string;
  getStatusIcon: (status: ApplicationStatus) => React.ReactNode;
}) {
  const router = useRouter();
  const status = app.status as ApplicationStatus;
  const statusLabel = getStatusLabel(status);
  const statusStyle = getStatusStyle(status);
  const dotColor = getDotColor(status);
  const iconColor = getIconColor(status);

  return (
    <div className="flex flex-col gap-3 px-6 py-4 transition-colors hover:bg-[#0F6B4C]/[0.03] sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${statusStyle} border`}
        >
          <span className={iconColor}>{getStatusIcon(status)}</span>
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-[#14231C]">
            {app.serviceName || `Service #${app.serviceId}`}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <p className="text-xs text-[#6B7A72]">
              Ref:{" "}
              <span className="font-mono">
                {app.referenceNumber || `APP-${app.id}`}
              </span>
            </p>
            <p className="text-xs text-[#6B7A72]">
              {app.submittedAt
                ? new Date(app.submittedAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })
                : "Not submitted"}
            </p>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${statusStyle}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />{" "}
          {statusLabel}
        </span>
        <button
          onClick={() => router.push(`/citizen/applications/${app.id}`)}
          className="rounded-lg p-2 text-[#6B7A72] transition-colors hover:bg-[#0F6B4C]/10 hover:text-[#0F6B4C]"
        >
          <Eye size={16} />
        </button>
      </div>
    </div>
  );
}

// ==========================================
// Tip Card
// ==========================================

function TipCard({
  icon,
  title,
  desc,
  link,
  linkText,
  color,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  link: string;
  linkText: string;
  color: "blue" | "emerald";
}) {
  const colors = {
    blue: "from-blue-50 to-blue-100/30 border-blue-100 text-blue-600",
    emerald:
      "from-emerald-50 to-emerald-100/30 border-emerald-100 text-emerald-600",
  };

  return (
    <div
      className={`rounded-2xl border bg-gradient-to-br ${colors[color]} p-6`}
    >
      <div className="flex items-start gap-4">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-${color}-500/10`}
        >
          {icon}
        </div>
        <div>
          <h4 className="text-sm font-semibold text-[#14231C]">{title}</h4>
          <p className="mt-1 text-xs text-[#6B7A72]">{desc}</p>
          <Link
            href={link}
            className="mt-2 inline-flex items-center gap-1 text-xs font-medium hover:underline"
          >
            {linkText} <ChevronRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
