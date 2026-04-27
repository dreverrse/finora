"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="min-h-screen bg-[#020617] text-white flex items-center justify-center px-5">

      <div className="w-full max-w-md text-center">

        <div className="w-24 h-24 rounded-[30px] bg-gradient-to-br from-red-500 to-orange-500 mx-auto flex items-center justify-center shadow-[0_0_50px_rgba(239,68,68,.35)] mb-6">
          <AlertTriangle size={42} />
        </div>

        <p className="text-sm text-slate-400 mb-2">
          Error 500
        </p>

        <h1 className="text-3xl font-bold">
          Terjadi Kesalahan
        </h1>

        <p className="text-slate-400 mt-3 leading-relaxed">
          Sistem sedang mengalami gangguan. Silakan coba beberapa saat lagi.
        </p>

        <button
          onClick={reset}
          className="mt-8 w-full h-14 rounded-2xl bg-blue-600 font-semibold flex items-center justify-center gap-2 shadow-[0_10px_30px_rgba(37,99,235,.35)]"
        >
          <RotateCcw size={18} />
          Coba Lagi
        </button>

      </div>

    </main>
  );
}