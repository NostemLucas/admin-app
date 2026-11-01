"use client";

import { Suspense } from "react";
import { Authenticated } from "@refinedev/core";
import { Layout } from "@/components/refine-ui/layout/layout";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense>
      <Authenticated key="dashboard" redirectOnFail="/login">
        <Layout>{children}</Layout>
      </Authenticated>
    </Suspense>
  );
}
