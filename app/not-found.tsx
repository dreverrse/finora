"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Lottie from "lottie-react";
import animationData from "@/public/lottie/404.json";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#020617] text-white flex items-center justify-center px-5">

      <div className="w-full max-w-md text-center">

        <div className="w-72 mx-auto mb-6">
          <Lottie
            animationData={animationData}
            loop={true}
          />
        </div>

        <p className="text-cyan-400 text-sm mb-2">
          Error 404
        </p>

        <h1 className="text-4xl font-bold">
          Halaman Tidak Ditemukan
        </h1>

        <p className="text-slate-400 mt-4">
          Halaman yang Anda cari tidak tersedia.
        </p>

        <Link
          href="/home"
          className="mt-8 h-14 rounded-2xl bg-blue-600 font-semibold flex items-center justify-center gap-2"
        >
          <ArrowLeft size={18} />
          Kembali
        </Link>

      </div>

    </main>
  );
}