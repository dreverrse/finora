import { Wallet } from "lucide-react";
import Image from "next/image";
export default function Loading() {
  return (
    <main className="min-h-screen bg-[#020617] text-white flex items-center justify-center px-5">

      <div className="text-center">

        <div className="relative w-24 h-24 mx-auto mb-6">

          <div className="absolute inset-0 rounded-full border-4 border-white/10" />

          <div className="absolute inset-0 rounded-full border-4 border-blue-500 border-t-transparent animate-spin" />

          <div className="absolute inset-3 rounded-[24px] bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-[0_0_40px_rgba(37,99,235,.35)]">
            <Image src="https://res.cloudinary.com/doatp6me1/image/upload/e_background_removal/f_png/v1777313988/file_00000000ef9472088f83494afcca28c2_ye6rbz.png"
  alt="Finora"
  width={120}
  height={120}
/>
          </div>

        </div>

        <h1 className="text-3xl font-bold">
          Finora
        </h1>

        <p className="text-slate-400 mt-3">
          Menyiapkan pengalaman terbaik...
        </p>

        <div className="w-56 h-1.5 bg-white/10 rounded-full mx-auto mt-6 overflow-hidden">

          <div className="h-full w-1/2 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full animate-pulse" />

        </div>

      </div>

    </main>
  );
}