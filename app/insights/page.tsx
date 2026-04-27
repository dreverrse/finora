"use client";

import {
  useEffect,
  useState,
} from "react";

import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/bottom-nav";
import { formatRupiah } from "@/lib/currency";

import {
  ArrowLeft,
  Brain,
  Wallet,
  TrendingUp,
  Receipt,
} from "lucide-react";

export default function Page() {
  const router = useRouter();

  const [income, setIncome] =
    useState(0);

  const [expense, setExpense] =
    useState(0);

  const [balance, setBalance] =
    useState(0);

  const [category, setCategory] =
    useState("General");

  const [ai, setAi] =
    useState("Loading AI insight...");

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

    const { data } = await supabase
      .from("transactions")
      .select("*")
      .eq(
        "user_id",
        session.user.id
      );

    const list = data || [];

    let inc = 0;
    let exp = 0;

    const cat: any = {};

    list.forEach((item: any) => {
      const amount =
        Number(item.amount);

      if (
        item.type === "income"
      ) {
        inc += amount;
      } else {
        exp += amount;
        cat[item.category] =
          (cat[item.category] ||
            0) + amount;
      }
    });

    const top =
      Object.keys(cat).sort(
        (a, b) =>
          cat[b] - cat[a]
      )[0] || "General";

    setIncome(inc);
    setExpense(exp);
    setBalance(inc - exp);
    setCategory(top);

    getAI(
      inc,
      exp,
      inc - exp,
      top
    );
  };

  const getAI = async (
    inc: number,
    exp: number,
    bal: number,
    cat: string
  ) => {
    const res = await fetch(
      "/api/insights-ai",
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify({
          income: inc,
          expense: exp,
          balance: bal,
          category: cat,
        }),
      }
    );

    const data =
      await res.json();

    setAi(data.text);
  };

  const score =
    balance > 0
      ? Math.min(
          100,
          Math.round(
            (balance /
              income) *
              100 +
              70
          )
        )
      : 40;

  return (
    <main className="min-h-screen bg-[#020617] text-white pb-28">
      <div className="max-w-md mx-auto px-5 pt-5">

        <header className="flex items-center gap-3 mb-6">
          <button
            onClick={() =>
              router.back()
            }
            className="w-11 h-11 rounded-full bg-white/5 flex items-center justify-center"
          >
            <ArrowLeft size={18} />
          </button>

          <div>
            <h1 className="text-2xl font-bold">
              Informasi
            </h1>
          </div>
        </header>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <Card
            icon={<Wallet size={18} />}
            title="Pendapatan"
            value={formatRupiah(
              income
            )}
          />

          <Card
            icon={<Receipt size={18} />}
            title="Pengeluaran"
            value={formatRupiah(
              expense
            )}
          />
        </div>

        <div className="rounded-3xl bg-blue-600 p-5 mb-4">
          <p className="text-sm text-blue-100">
            Saldo Bersih
          </p>

          <h2 className="text-3xl font-bold mt-2">
            {formatRupiah(
              balance
            )}
          </h2>
        </div>

        <div className="rounded-3xl bg-white/5 border border-white/5 p-5 mb-4">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp
              size={18}
            />
            Skor Finansial
          </div>

          <div className="h-3 rounded-full bg-white/5 overflow-hidden">
            <div
              className="h-full bg-green-500"
              style={{
                width: `${score}%`,
              }}
            />
          </div>

          <p className="mt-3 text-sm text-slate-400">
            {score}/100
          </p>
        </div>

        <div className="rounded-3xl bg-white/5 border border-white/5 p-5">
          <div className="flex items-center gap-2 mb-3">
            <Brain
              size={18}
            />
            Analisis AI
          </div>

          <p className="text-sm text-slate-300 leading-7">
            {ai}
          </p>
        </div>

      </div>

      <BottomNav />
    </main>
  );
}

function Card({
  icon,
  title,
  value,
}: any) {
  return (
    <div className="rounded-3xl bg-white/5 border border-white/5 p-4">
      <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center mb-3">
        {icon}
      </div>

      <p className="text-xs text-slate-400">
        {title}
      </p>

      <h3 className="text-lg font-semibold mt-1">
        {value}
      </h3>
    </div>
  );
}