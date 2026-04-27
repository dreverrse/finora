"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  useRouter,
} from "next/navigation";

import { supabase } from "@/lib/supabase";

import {
  Wallet,
  ShieldCheck,
  ScanLine,
  ChevronRight,
} from "lucide-react";

export default function OnboardingPage() {
  const router = useRouter();

  const [step, setStep] =
    useState(0);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession =
    async () => {
      try {
        const {
          data: { session },
        } =
          await supabase.auth.getSession();

        if (session) {
          router.replace(
            "/home"
          );
          return;
        }

        const intro =
          localStorage.getItem(
            "finora_intro"
          );

        if (intro === "done") {
          router.replace(
            "/login"
          );
          return;
        }

        setLoading(false);
      } catch {
        setLoading(false);
      }
    };

  const slides = [
    {
      icon: (
        <Wallet
          size={64}
          strokeWidth={1.8}
        />
      ),
      title:
        "Kelola Keuangan Lebih Mudah",
      desc:
        "Catat pemasukan, pengeluaran, dan pantau saldo dalam satu aplikasi modern.",
      glow:
        "from-blue-500 to-cyan-500",
    },
    {
      icon: (
        <ScanLine
          size={64}
          strokeWidth={1.8}
        />
      ),
      title:
        "Scan Struk Otomatis",
      desc:
        "Foto struk belanja dan Finora bantu isi transaksi secara cepat.",
      glow:
        "from-violet-500 to-blue-500",
    },
    {
      icon: (
        <ShieldCheck
          size={64}
          strokeWidth={1.8}
        />
      ),
      title:
        "Aman dan Profesional",
      desc:
        "Data tersimpan aman dan siap diakses kapan saja.",
      glow:
        "from-emerald-500 to-blue-500",
    },
  ];

  const finishIntro =
    () => {
      localStorage.setItem(
        "finora_intro",
        "done"
      );

      router.push("/login");
    };

  const next = () => {
    if (
      step <
      slides.length - 1
    ) {
      setStep(
        (prev) => prev + 1
      );
      return;
    }

    finishIntro();
  };

  const skip = () => {
    finishIntro();
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#020617] flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
      </main>
    );
  }

  const current =
    slides[step];

  return (
    <main className="min-h-screen bg-[#020617] text-white px-6 py-6 flex flex-col relative overflow-hidden">

      <div className="absolute w-72 h-72 rounded-full bg-blue-600/15 blur-3xl -top-16 -left-16" />

      <div className="absolute w-72 h-72 rounded-full bg-cyan-500/10 blur-3xl bottom-0 right-0" />

      <header className="relative z-10 flex items-center justify-between">

        <div>
          <p className="text-sm text-slate-400">
            Welcome to
          </p>

          <h1 className="text-2xl font-bold">
            Finora
          </h1>
        </div>

        <button
          onClick={skip}
          className="h-10 px-4 rounded-full bg-white/5 border border-white/10 text-sm text-slate-300 active:scale-95 transition"
        >
          Skip
        </button>

      </header>

      <section className="flex-1 flex flex-col items-center justify-center text-center relative z-10">

        <div
          className={`w-44 h-44 rounded-[42px] bg-gradient-to-br ${current.glow} flex items-center justify-center shadow-[0_0_55px_rgba(37,99,235,.35)] mb-10 transition-all duration-500`}
        >
          {current.icon}
        </div>

        <h2 className="text-4xl font-bold leading-tight max-w-sm">
          {current.title}
        </h2>

        <p className="text-slate-400 text-sm leading-7 mt-4 max-w-sm">
          {current.desc}
        </p>

      </section>

      <footer className="relative z-10 pb-2">

        <div className="flex justify-center gap-2 mb-7">

          {slides.map(
            (_, i) => (
              <button
                key={i}
                onClick={() =>
                  setStep(i)
                }
                className={
                  i === step
                    ? "w-8 h-2 rounded-full bg-blue-500 transition-all"
                    : "w-2 h-2 rounded-full bg-white/20 transition-all"
                }
              />
            )
          )}

        </div>

        <button
          onClick={next}
          className="w-full h-14 rounded-2xl bg-blue-600 font-semibold flex items-center justify-center gap-2 shadow-[0_10px_30px_rgba(37,99,235,.35)] active:scale-[0.98] transition"
        >
          {step === 2
            ? "Mulai Sekarang"
            : "Lanjut"}

          <ChevronRight
            size={18}
          />
        </button>

        <button
          onClick={() =>
            router.push(
              "/register"
            )
          }
          className="w-full h-14 rounded-2xl bg-white/5 border border-white/10 mt-3 text-slate-300 active:scale-[0.98] transition"
        >
          Buat Akun Baru
        </button>

      </footer>

    </main>
  );
}