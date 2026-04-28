"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import BottomNav from "@/components/bottom-nav";
import {
  RiArrowLeftLine,
  RiInstagramLine,
  RiGithubLine,
  RiWhatsappLine,
  RiMailLine,
  RiCustomerService2Line,
  RiInformationLine,
  RiArrowRightSLine,
} from "react-icons/ri";

export default function SupportPage() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-[#020617] text-white pb-28">
      <div className="max-w-md mx-auto px-5 pt-5">

        <header className="flex items-center gap-3 mb-6">

          <button
            onClick={() => router.back()}
            className="w-11 h-11 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center"
          >
            <RiArrowLeftLine size={20} />
          </button>

          <div>
            <h1 className="text-2xl font-bold">
              Tentang
            </h1>
          </div>

        </header>

        <section className="rounded-[30px] bg-gradient-to-br from-blue-600 to-indigo-700 p-5 mb-5 shadow-[0_0_35px_rgba(37,99,235,.25)]">

          <div className="flex items-center gap-4">

            <div className="relative w-16 h-16 rounded-2xl overflow-hidden ring-2 ring-white/20 shadow-xl">
              <img
                src="https://github.com/dreverrse.png"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-semibold truncate">
                Andre Firmansah
              </h1>

              <p className="text-xs mt-2 inline-block px-3 py-1 rounded-full bg-white/15">
                Developer Finora
              </p>
            </div>

          </div>

        </section>

        <section className="space-y-3 mb-5">

          <ContactCard
            icon={<RiInstagramLine size={20} />}
            title="Instagram"
            value="@dreverrse"
            href="https://instagram.com/dreverrse"
            color="from-pink-500 via-purple-500 to-orange-400"
          />

          <ContactCard
            icon={<RiGithubLine size={20} />}
            title="GitHub"
            value="dreverrse"
            href="https://github.com/dreverrse"
            color="from-slate-700 to-slate-900"
          />

          <ContactCard
            icon={<RiWhatsappLine size={20} />}
            title="WhatsApp"
            value="+62 851-5859-9235"
            href="https://wa.me/6285158599235"
            color="from-green-500 to-emerald-600"
          />

          <ContactCard
            icon={<RiMailLine size={20} />}
            title="Email"
            value="work.andrefirmansah@gmail.com"
            href="mailto:work.andrefirmansah@gmail.com"
            color="from-blue-500 to-cyan-500"
          />

        </section>

      </div>

      <div className="max-w-md mx-auto px-5 pb-5 flex justify-center">
        <Image
          src="https://res.cloudinary.com/doatp6me1/image/upload/q_auto/f_auto/v1777313988/file_00000000ab587208966d6252f0f51646_gdjcwl.png"
          alt="Finora"
          width={180}
          height={80}
          className="object-contain"
        />
      </div>

      <BottomNav />
    </main>
  );
}

function ContactCard({
  icon,
  title,
  value,
  href,
  color,
}: any) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group block"
    >
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl transition-all duration-300 active:scale-[0.98] hover:scale-[1.02] hover:border-white/20">

        <div
          className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition duration-300 bg-gradient-to-br ${color}`}
        />

        <div className="absolute inset-0 bg-black/40 group-hover:bg-black/55 transition" />

        <div className="relative flex items-center gap-4">

          <div className="w-12 h-12 rounded-2xl bg-white/10 group-hover:bg-white/20 flex items-center justify-center shadow-lg">
            {icon}
          </div>

          <div className="flex-1 min-w-0">

            <p className="text-sm font-semibold text-white">
              {title}
            </p>

            <p className="text-xs text-slate-300 truncate mt-1">
              {value}
            </p>

          </div>

          <div className="text-white/60 group-hover:text-white transition text-lg">
            ↗
          </div>

        </div>

      </div>
    </a>
  );
}

function MenuCard({
  icon,
  title,
  sub,
}: any) {
  return (
    <div className="rounded-3xl bg-white/5 border border-white/5 p-4 flex items-center justify-between gap-3">

      <div className="flex items-center gap-3 min-w-0">

        <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
          {icon}
        </div>

        <div className="min-w-0">
          <p className="text-sm font-medium">
            {title}
          </p>

          <p className="text-xs text-slate-400 mt-1">
            {sub}
          </p>
        </div>

      </div>

      <RiArrowRightSLine
        size={20}
        className="text-slate-500 shrink-0"
      />

    </div>
  );
}