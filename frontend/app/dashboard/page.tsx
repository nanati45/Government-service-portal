"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/services/user/store/user.store";
import { getDashboardHref } from "@/lib/navigation";

export default function DashboardIndexPage() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);

  useEffect(() => {
    router.replace(getDashboardHref(user));
  }, [router, user]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6]">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#0F6B4C] border-t-transparent" />
    </div>
  );
}
