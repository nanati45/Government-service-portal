"use client";

import Link from "next/link";
import { useUserStore } from "@/services/user/store/user.store";
import DashboardSidebar from "@/components/DashboardSidebar";

export default function CitizenProfilePage() {
  const user = useUserStore((state) => state.user);
  return (
    <main className="min-h-screen bg-[#FAF9F6] px-4 py-10 sm:px-8">
      <section className="mx-auto flex max-w-7xl gap-0">
        <DashboardSidebar role="CITIZEN" active="/citizen/profile" />
        <div className="mx-auto max-w-xl flex-1 rounded-2xl border border-[#E7E4DC] bg-white p-8 shadow-sm">
          <Link href="/dashboard/citizen" className="text-sm text-[#0F6B4C]">
            Back to dashboard
          </Link>
          <h1 className="mt-8 font-serif text-3xl font-semibold text-[#14231C]">
            My profile
          </h1>
          <dl className="mt-6 space-y-4 text-sm">
            <div>
              <dt className="text-[#6B7A72]">Full name</dt>
              <dd className="font-semibold text-[#14231C]">
                {user?.fullName || "Not available"}
              </dd>
            </div>
            <div>
              <dt className="text-[#6B7A72]">Email</dt>
              <dd className="font-semibold text-[#14231C]">
                {user?.email || "Not available"}
              </dd>
            </div>
            <div>
              <dt className="text-[#6B7A72]">Phone</dt>
              <dd className="font-semibold text-[#14231C]">
                {user?.phone || "Not available"}
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </main>
  );
}
