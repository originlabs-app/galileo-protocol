"use client";

import { WalletConnection } from "@/components/wallet-connection";
import { useAuth } from "@/hooks/use-auth";

export function Header() {
  const { user } = useAuth();
  const activeBrandName = user?.brand?.name ?? "Unassigned workspace";
  const roleLabel = user?.role?.replaceAll("_", " ").toLowerCase() ?? "viewer";

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-white/10 bg-[#000810]/72 px-5 backdrop-blur-xl lg:h-20 sm:px-7 lg:px-9">
      <div className="min-w-0">
        <p className="truncate text-lg text-foreground">{activeBrandName}</p>
        <p className="text-sm text-white/60">{roleLabel}</p>
      </div>
      <WalletConnection />
    </header>
  );
}
