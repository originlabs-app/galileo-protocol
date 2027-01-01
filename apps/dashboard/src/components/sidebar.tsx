"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ClipboardList,
  Home,
  LogOut,
  Package,
  Settings,
  Webhook,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: string[];
}

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: Home },
  { label: "Products", href: "/dashboard/products", icon: Package },
  {
    label: "Webhooks",
    href: "/dashboard/webhooks",
    icon: Webhook,
    roles: ["ADMIN", "BRAND_ADMIN"],
  },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
  {
    label: "Audit log",
    href: "/dashboard/audit",
    icon: ClipboardList,
    roles: ["ADMIN", "BRAND_ADMIN"],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout, user } = useAuth();

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  return (
    <aside className="flex shrink-0 flex-col border-b border-white/10 bg-[#000810]/82 backdrop-blur-xl lg:w-72 lg:border-r lg:border-b-0">
      <div className="flex h-14 shrink-0 items-center border-b border-white/10 px-5 lg:h-20 lg:px-6">
        <Link
          href="/dashboard"
          className="text-3xl font-extralight tracking-[-0.04em] text-white"
        >
          GALILEO
        </Link>
      </div>

      <nav className="flex gap-1 px-2 py-2 lg:flex-1 lg:flex-col lg:px-3 lg:py-4">
        {navItems
          .filter(
            (item) =>
              !item.roles || (user?.role && item.roles.includes(user.role)),
          )
          .map((item) => {
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  "group flex flex-1 flex-col items-center gap-1 rounded-md py-2 text-[11px] transition-colors lg:flex-none lg:flex-row lg:gap-3 lg:px-3 lg:py-2.5 lg:text-sm",
                  isActive
                    ? "border border-cyan-300/20 bg-cyan-300/10 text-cyan-100"
                    : "text-white/68 hover:bg-white/7 hover:text-white",
                )}
              >
                <item.icon
                  className={cn(
                    "size-4",
                    isActive ? "text-cyan-200" : "text-white/45 group-hover:text-cyan-100",
                  )}
                />
                {item.label}
              </Link>
            );
          })}

        <div className="hidden flex-1 lg:block" />

        <button
          onClick={handleLogout}
          className="flex flex-1 flex-col items-center gap-1 rounded-md py-2 text-[11px] text-white/62 transition-colors hover:bg-white/7 hover:text-white lg:flex-none lg:flex-row lg:gap-3 lg:px-3 lg:py-2.5 lg:text-sm"
        >
          <LogOut className="size-4" />
          Logout
        </button>
      </nav>
    </aside>
  );
}
