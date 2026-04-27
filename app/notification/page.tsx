"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/bottom-nav";

import {
  ArrowLeft,
  Bell,
  Wallet,
  CreditCard,
  TrendingUp,
  Briefcase,
  Trash2,
  CheckCheck,
} from "lucide-react";

export default function NotificationPage() {
  const router = useRouter();

  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);

    const {
      data: { session },
    } =
      await supabase.auth.getSession();

    if (!session) {
      router.push("/login");
      return;
    }

    const { data } = await supabase
      .from("notifications")
      .select("*")
      .eq(
        "user_id",
        session.user.id
      )
      .order("created_at", {
        ascending: false,
      });

    setItems(data || []);
    setLoading(false);
  };

  const markAllRead =
    async () => {
      const {
        data: { session },
      } =
        await supabase.auth.getSession();

      if (!session) return;

      await supabase
        .from("notifications")
        .update({
          is_read: true,
        })
        .eq(
          "user_id",
          session.user.id
        );

      loadData();
    };

  const deleteAll =
    async () => {
      const {
        data: { session },
      } =
        await supabase.auth.getSession();

      if (!session) return;

      await supabase
        .from("notifications")
        .delete()
        .eq(
          "user_id",
          session.user.id
        );

      loadData();
    };

  const markOneRead =
    async (id: string) => {
      await supabase
        .from("notifications")
        .update({
          is_read: true,
        })
        .eq("id", id);

      setItems((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                is_read: true,
              }
            : item
        )
      );
    };

  const iconMap = {
    income: Briefcase,
    warning: TrendingUp,
    bill: CreditCard,
    expense: Wallet,
    default: Bell,
  };

  const colorMap = {
    income:
      "bg-emerald-500/15 text-emerald-400",
    warning:
      "bg-orange-500/15 text-orange-400",
    bill:
      "bg-violet-500/15 text-violet-400",
    expense:
      "bg-blue-500/15 text-blue-400",
    default:
      "bg-white/10 text-white",
  };

  return (
    <main className="min-h-screen bg-[#020617] text-white pb-28">
      <div className="max-w-md mx-auto px-5 pt-5">

        <header className="flex items-center gap-3 mb-6">
          <button
            onClick={() =>
              router.back()
            }
            className="w-11 h-11 rounded-full bg-white/5 border border-white/10 flex items-center justify-center shrink-0"
          >
            <ArrowLeft size={18} />
          </button>

          <div>

            <h1 className="text-2xl font-bold">
              Notifikasi
            </h1>
          </div>
        </header>

        <div className="grid grid-cols-2 gap-3 mb-5">
          <button
            onClick={markAllRead}
            className="h-12 rounded-2xl bg-blue-600 flex items-center justify-center gap-2 text-sm font-medium"
          >
            <CheckCheck size={16} />
            Read All
          </button>

          <button
            onClick={deleteAll}
            className="h-12 rounded-2xl bg-red-500/15 text-red-400 flex items-center justify-center gap-2 text-sm font-medium"
          >
            <Trash2 size={16} />
            Clear
          </button>
        </div>

        {loading ? (
          <div className="rounded-3xl bg-white/5 border border-white/5 p-6 text-center text-slate-400">
            Loading...
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-3xl bg-white/5 border border-white/5 p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-white/5 mx-auto flex items-center justify-center mb-4">
              <Bell size={24} />
            </div>

            <h2 className="text-lg font-semibold">
              Tidak ada Notifikasi
            </h2>

          </div>
        ) : (
          <div className="space-y-3">
            {items.map(
              (item: any) => {
                const Icon =
                  iconMap[
                    item.type as keyof typeof iconMap
                  ] || Bell;

                const color =
                  colorMap[
                    item.type as keyof typeof colorMap
                  ] ||
                  colorMap.default;

                return (
                  <button
                    key={item.id}
                    onClick={() =>
                      markOneRead(
                        item.id
                      )
                    }
                    className={`w-full text-left rounded-3xl border p-4 flex gap-3 transition ${
                      item.is_read
                        ? "bg-white/5 border-white/5"
                        : "bg-blue-500/5 border-blue-500/20"
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${color}`}
                    >
                      <Icon size={18} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold truncate">
                          {item.title}
                        </h3>

                        {!item.is_read && (
                          <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shrink-0" />
                        )}
                      </div>

                      <p className="text-sm text-slate-400 mt-1 leading-5">
                        {item.message}
                      </p>

                      <p className="text-xs text-slate-500 mt-2">
                        {new Date(
                          item.created_at
                        ).toLocaleString(
                          "id-ID"
                        )}
                      </p>
                    </div>
                  </button>
                );
              }
            )}
          </div>
        )}
      </div>

      <BottomNav />
    </main>
  );
}