"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  formatRupiah,
  formatShortRupiah,
} from "@/lib/currency";

import BottomNav from "@/components/bottom-nav";

import {
  Wallet,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownLeft,
  PieChart,
  Clock3,
  Target,
  Sparkles,
  Receipt,
  ChevronRight,
} from "lucide-react";

export default function WalletPage() {
  const router = useRouter();

  const [name, setName] =
    useState("User");

  const [balance, setBalance] =
    useState(0);

  const [income, setIncome] =
    useState(0);

  const [expense, setExpense] =
    useState(0);

  const [items, setItems] =
    useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const {
      data: { session },
    } =
      await supabase.auth.getSession();

    if (!session) {
      router.push("/login");
      return;
    }

    const { data: profile } =
      await supabase
        .from("profiles")
        .select("full_name")
        .eq(
          "id",
          session.user.id
        )
        .single();

    if (profile?.full_name) {
      setName(
        profile.full_name
      );
    }

    const { data } =
      await supabase
        .from("transactions")
        .select("*")
        .eq(
          "user_id",
          session.user.id
        )
        .order(
          "created_at",
          {
            ascending: false,
          }
        );

    const list = data || [];
    setItems(list);

    let total = 0;
    let inc = 0;
    let exp = 0;

    list.forEach(
      (item: any) => {
        const amt =
          Number(
            item.amount
          ) || 0;

        if (
          item.type ===
          "income"
        ) {
          total += amt;
          inc += amt;
        } else {
          total -= amt;
          exp += amt;
        }
      }
    );

    setBalance(total);
    setIncome(inc);
    setExpense(exp);
  };

  const latest =
    items.slice(0, 5);

  const savingRate =
    income > 0
      ? Math.max(
          0,
          Math.round(
            ((income -
              expense) /
              income) *
              100
          )
        )
      : 0;

  return (
    <main className="min-h-screen bg-[#020617] text-white pb-28">
      <div className="max-w-md mx-auto px-5 pt-5">

        <header className="mb-6">
          <p className="text-xs text-slate-400">
            Menejemen Keuangan
          </p>

          <h1 className="text-2xl font-bold mt-1">
            Dompet
          </h1>
        </header>

        <section className="rounded-[32px] bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-700 p-6 shadow-[0_0_40px_rgba(37,99,235,.35)] mb-5">

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-100">
                Jumlah Saldo
              </p>

              <h2 className="text-4xl font-light mt-4">  
        {formatShortRupiah(  
          balance  
        )}  
      </h2>  
              
              <p className="text-sm text-blue-100 mt-2">  
        {formatRupiah(  
          balance  
        )}  
      </p>
            </div>

            <div className="w-14 h-14 rounded-full bg-white/15 flex items-center justify-center">
              <Wallet size={24} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-6">

            <div className="rounded-2xl bg-white/10 p-4">
              <div className="flex items-center gap-2 text-green-200 text-xs">
                <TrendingUp size={14} />
                Pendapatan
              </div>

              <p className="text-lg font-semibold mt-2">
                {formatShortRupiah(
                  income
                )}
              </p>
            </div>

            <div className="rounded-2xl bg-white/10 p-4">
              <div className="flex items-center gap-2 text-red-200 text-xs">
                <TrendingDown size={14} />
                Pengeluaran
              </div>

              <p className="text-lg font-semibold mt-2">
                {formatShortRupiah(
                  expense
                )}
              </p>
            </div>

          </div>
        </section>

        <section className="mb-5">

          <h3 className="text-lg font-semibold mb-3">
            Kesehatan Finansial
          </h3>

          <div className="space-y-3">

            <Metric
              icon={
                <PieChart
                  size={18}
                />
              }
              title="Saving Rate"
              value={`${savingRate}%`}
              sub="Persentase sisa pemasukan"
            />

            <Metric
              icon={
                <Receipt
                  size={18}
                />
              }
              title="Transaksi"
              value={`${items.length}`}
              sub="Total riwayat tercatat"
            />

            <Metric
              icon={
                <Clock3
                  size={18}
                />
              }
              title="Bulan Ini"
              value={formatShortRupiah(
                balance
              )}
              sub="Posisi saldo saat ini"
            />

          </div>

        </section>

        <section>

          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold">
              Aktifitas Terakhir
            </h3>

            <button
              onClick={() =>
                router.push(
                  "/history"
                )
              }
              className="text-sm text-blue-400 flex items-center gap-1"
            >
              View All
              <ChevronRight
                size={14}
              />
            </button>
          </div>

          <div className="space-y-3">

            {latest.length ===
            0 ? (
              <div className="rounded-3xl bg-white/5 border border-white/5 p-6 text-center text-slate-400">
                No transaction yet
              </div>
            ) : (
              latest.map(
                (
                  item: any
                ) => (
                  <ActivityRow
                    key={
                      item.id
                    }
                    title={
                      item.title
                    }
                    date={new Date(
                      item.created_at
                    ).toLocaleDateString(
                      "id-ID"
                    )}
                    amount={formatRupiah(
                      Number(
                        item.amount
                      )
                    )}
                    positive={
                      item.type ===
                      "income"
                    }
                  />
                )
              )
            )}

          </div>

        </section>

      </div>

      <BottomNav />
    </main>
  );
}

function Quick({
  icon,
  label,
  onClick,
}: any) {
  return (
    <button
      onClick={onClick}
      className="h-20 rounded-3xl bg-white/5 border border-white/5 flex flex-col items-center justify-center gap-2"
    >
      {icon}

      <span className="text-[11px]">
        {label}
      </span>
    </button>
  );
}

function Metric({
  icon,
  title,
  value,
  sub,
}: any) {
  return (
    <div className="rounded-3xl bg-white/5 border border-white/5 p-4 flex items-center gap-3">

      <div className="w-11 h-11 rounded-full bg-white/10 flex items-center justify-center shrink-0">
        {icon}
      </div>

      <div className="flex-1">
        <p className="text-sm font-medium">
          {title}
        </p>

        <p className="text-lg font-semibold mt-1">
          {value}
        </p>

        <p className="text-xs text-slate-400 mt-1">
          {sub}
        </p>
      </div>

    </div>
  );
}

function ActivityRow({
  title,
  date,
  amount,
  positive,
}: any) {
  return (
    <div className="rounded-3xl bg-white/5 border border-white/5 p-4 flex justify-between items-center">

      <div>
        <p className="text-sm font-medium">
          {title}
        </p>

        <p className="text-xs text-slate-400 mt-1">
          {date}
        </p>
      </div>

      <p
        className={
          positive
            ? "text-green-400 text-sm font-semibold"
            : "text-red-400 text-sm font-semibold"
        }
      >
        {positive
          ? "+"
          : "-"}{" "}
        {amount}
      </p>

    </div>
  );
}