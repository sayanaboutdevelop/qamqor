"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { readState } from "../lib/qamqor";

export default function DashboardRootPage() {
  const router = useRouter();

  React.useEffect(() => {
    const state = readState();
    const user = state.users.find((item) => item.id === state.sessionUserId);
    router.replace(user?.role === "elder" ? "/dashboard/elder" : "/dashboard/guardian");
  }, [router]);

  return (
    <main className="grid min-h-screen place-items-center bg-[#f5fbf8] text-[#13231d]">
      <p className="text-lg font-bold">Qamqor...</p>
    </main>
  );
}
