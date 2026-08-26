"use client";

import Link from "next/link";
import { ArrowLeft, Mail, Phone, UserRound, ShieldCheck } from "lucide-react";

import { useUserStore } from "@/services/user/store/user.store";
import DashboardSidebar from "@/components/DashboardSidebar";

export default function CitizenProfilePage() {
  const user = useUserStore((state) => state.user);

  return (
    <main className="min-h-screen bg-[#FAF9F6] px-4 py-8 sm:px-8">
      <section className="mx-auto flex max-w-7xl gap-0">
        <DashboardSidebar role="CITIZEN" active="/citizen/profile" />

        <div className="min-w-0 flex-1 px-4 lg:px-8">
          <div className="mx-auto max-w-4xl">
            <Link
              href="/dashboard/citizen"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#0F6B4C] transition hover:text-[#0D5A3F]"
            >
              <ArrowLeft size={16} />
              Back to dashboard
            </Link>

            <div className="mt-6 overflow-hidden rounded-3xl border border-[#E7E4DC] bg-white shadow-sm">
              <div className="relative overflow-hidden bg-[#0F6B4C] px-6 py-10 sm:px-10">
                <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/10" />
                <div className="absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-white/5" />

                <div className="relative flex flex-col items-center gap-5 sm:flex-row">
                  <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-4 border-white/20 bg-white text-[#0F6B4C] shadow-lg">
                    <UserRound size={42} strokeWidth={1.8} />
                  </div>

                  <div className="text-center sm:text-left">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D8EFE6]">
                      Citizen account
                    </p>

                    <h1 className="mt-2 font-serif text-3xl font-semibold text-white sm:text-4xl">
                      {user?.fullName || "Citizen"}
                    </h1>

                    <p className="mt-2 text-sm text-[#D8EFE6]">
                      Manage and view your personal account information.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-10">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B08D57]">
                      Personal information
                    </p>

                    <h2 className="mt-2 font-serif text-2xl font-semibold text-[#14231C]">
                      Account details
                    </h2>
                  </div>

                  <div className="inline-flex w-fit items-center gap-2 rounded-full bg-[#E8F5F0] px-3 py-1.5 text-xs font-semibold text-[#0F6B4C]">
                    <ShieldCheck size={14} />
                    Verified account
                  </div>
                </div>

                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                  <div className="group rounded-2xl border border-[#E7E4DC] bg-[#FAF9F6] p-5 transition hover:border-[#C9DDD4] hover:bg-[#F7FBF9]">
                    <div className="flex items-start gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F5F0] text-[#0F6B4C]">
                        <UserRound size={20} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-medium uppercase tracking-wider text-[#6B7A72]">
                          Full name
                        </p>

                        <p className="mt-2 break-words text-base font-semibold text-[#14231C]">
                          {user?.fullName || "Not available"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="group rounded-2xl border border-[#E7E4DC] bg-[#FAF9F6] p-5 transition hover:border-[#C9DDD4] hover:bg-[#F7FBF9]">
                    <div className="flex items-start gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F5F0] text-[#0F6B4C]">
                        <Mail size={20} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-medium uppercase tracking-wider text-[#6B7A72]">
                          Email address
                        </p>

                        <p className="mt-2 break-all text-base font-semibold text-[#14231C]">
                          {user?.email || "Not available"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="group rounded-2xl border border-[#E7E4DC] bg-[#FAF9F6] p-5 transition hover:border-[#C9DDD4] hover:bg-[#F7FBF9]">
                    <div className="flex items-start gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F5F0] text-[#0F6B4C]">
                        <Phone size={20} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-medium uppercase tracking-wider text-[#6B7A72]">
                          Phone number
                        </p>

                        <p className="mt-2 text-base font-semibold text-[#14231C]">
                          {user?.phone || "Not available"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="group rounded-2xl border border-[#E7E4DC] bg-[#FAF9F6] p-5 transition hover:border-[#C9DDD4] hover:bg-[#F7FBF9]">
                    <div className="flex items-start gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F5F0] text-[#0F6B4C]">
                        <ShieldCheck size={20} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-medium uppercase tracking-wider text-[#6B7A72]">
                          Account type
                        </p>

                        <p className="mt-2 text-base font-semibold text-[#14231C]">
                          Citizen
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 rounded-2xl border border-[#E7E4DC] bg-[#FAF9F6] p-5">
                  <div className="flex gap-4">
                    <div className="mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#0F6B4C]" />

                    <div>
                      <p className="text-sm font-semibold text-[#14231C]">
                        Your information is protected
                      </p>

                      <p className="mt-1 text-sm leading-6 text-[#6B7A72]">
                        Your personal information is securely associated with
                        your citizen account and is used to provide government
                        services through this portal.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex justify-end">
                  <Link
                    href="/dashboard/citizen"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0F6B4C] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0D5A3F]"
                  >
                    <ArrowLeft size={16} />
                    Return to dashboard
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}