"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { FloatingActions } from "@/components/shared/FloatingActions";
import { AdminProvider } from "@/context/AdminContext";
import { ConfirmProvider } from "@/context/ConfirmContext";

import { WinterOfferModal } from "@/components/shared/WinterOfferModal";
import { SnowfallEffect } from "@/components/shared/SnowfallEffect";

export function AppLayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  return (
    <ConfirmProvider>
      <AdminProvider>
        {isAdmin ? (
          <div className="min-h-screen bg-slate-100 text-slate-900 font-sans">
            {children}
          </div>
        ) : (
          <>
            <SnowfallEffect />
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
            <FloatingActions />
            <WinterOfferModal />
          </>
        )}
      </AdminProvider>
    </ConfirmProvider>
  );
}
