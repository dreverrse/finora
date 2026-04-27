"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  House,
  History,
  ScanLine,
  WalletCards,
  User,
} from "lucide-react";

export default function BottomNav() {
  const pathname = usePathname();

  const menus = [
    { href: "/home", icon: House },
    { href: "/history", icon: History },
    { href: "/scan", icon: ScanLine },
    { href: "/wallet", icon: WalletCards },
    { href: "/profile", icon: User },
  ];

  return (
    <div className="fixed bottom-5 left-0 right-0 z-50">
      <div className="max-w-md mx-auto px-5">

        <div className="h-16 rounded-full border border-white/10 bg-[#111827]/90 backdrop-blur-xl shadow-2xl flex items-center justify-between px-6">

          {menus.map((item, index) => {
            const Icon = item.icon;
            const active =
              pathname === item.href;

            return (
              <Link
                key={index}
                href={item.href}
                className="flex items-center justify-center"
              >
                {active ? (
                  <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-700/40">
                    <Icon size={18} />
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-slate-400">
                    <Icon size={20} />
                  </div>
                )}
              </Link>
            );
          })}

        </div>
      </div>
    </div>
  );
}