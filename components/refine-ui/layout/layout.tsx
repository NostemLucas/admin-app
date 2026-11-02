"use client";

import type { PropsWithChildren } from "react";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { Sidebar } from "@/components/refine-ui/layout/sidebar";
import { Header } from "@/components/refine-ui/layout/header";

export function Layout({ children }: PropsWithChildren) {
  return (
    <SidebarProvider>
      <Sidebar />
      <SidebarInset className="min-w-0">
        <Header />
        <div className="@container/main relative flex w-full flex-1 flex-col">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

Layout.displayName = "Layout";
