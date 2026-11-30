"use client";

import Image from "next/image";
import { ShieldAlert, Newspaper, Users, Inbox } from "lucide-react";
import { Refine } from "@refinedev/core";
import routerProvider from "@refinedev/nextjs-router/app";
import { ThemeProvider } from "@/components/refine-ui/theme/theme-provider";
import { Toaster } from "@/components/refine-ui/notification/toaster";
import { useNotificationProvider } from "@/components/refine-ui/notification/use-notification-provider";
import { dataProvider } from "./data-provider";
import { authProvider } from "./auth-provider";
import { i18nProvider } from "./i18n-provider";
import { accessControlProvider } from "./access-control-provider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="admin-app-theme-dark">
      <RefineWithNotifications>{children}</RefineWithNotifications>
      <Toaster />
    </ThemeProvider>
  );
}

function RefineWithNotifications({ children }: { children: React.ReactNode }) {
  const notificationProvider = useNotificationProvider();

  return (
    <Refine
      routerProvider={routerProvider}
      dataProvider={dataProvider}
      authProvider={authProvider}
      i18nProvider={i18nProvider}
      accessControlProvider={accessControlProvider}
      notificationProvider={notificationProvider}
      resources={[
        {
          name: "alerts",
          list: "/alerts",
          create: "/alerts/create",
          edit: "/alerts/edit/:id",
          show: "/alerts/show/:id",
          meta: { label: "Alertas y avisos", icon: <ShieldAlert className="h-4 w-4" /> },
        },
        {
          name: "publications",
          list: "/publications",
          create: "/publications/create",
          edit: "/publications/edit/:id",
          show: "/publications/show/:id",
          meta: { label: "Publicaciones", icon: <Newspaper className="h-4 w-4" /> },
        },
        {
          name: "incident-reports",
          list: "/incident-reports",
          meta: { label: "Reportes de incidentes", icon: <Inbox className="h-4 w-4" /> },
        },
        {
          // Solo admin la ve: el menú se filtra con los permisos de Casbin (User:read).
          name: "users",
          list: "/users",
          meta: { label: "Usuarios", icon: <Users className="h-4 w-4" /> },
        },
      ]}
      options={{
        syncWithLocation: true,
        warnWhenUnsavedChanges: true,
        title: {
          icon: (
            <Image src="/logo.png" alt="AGETIC CSIRT" width={28} height={28} className="object-contain" />
          ),
          text: "AGETIC CSIRT",
        },
      }}
    >
      {children}
    </Refine>
  );
}
