"use client";

import Link from "next/link";
import DashboardSidebar from "@/components/DashboardSidebar";

export default function AdminSettingsPage() {
  return (
    <main className="min-h-screen bg-[#FAF9F6] px-4 py-10 sm:px-8">
      <section className="mx-auto flex max-w-7xl gap-0">
        <DashboardSidebar role="ADMIN" active="/dashboard/admin/settings" />
        <div className="mx-auto max-w-3xl flex-1 rounded-2xl border border-[#E7E4DC] bg-white p-8 shadow-sm">
          <Link href="/dashboard/admin" className="text-sm text-[#0F6B4C]">
            Back to dashboard
          </Link>
          <p className="mt-8 text-xs font-semibold uppercase tracking-widest text-[#B08D57]">
            Administration
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#14231C]">
            Settings
          </h1>
          <p className="mt-3 text-sm text-[#6B7A72]">
            Portal settings are managed through the deployment environment and
            database configuration.
          </p>
        </div>
      </section>
    </main>
  );
}
