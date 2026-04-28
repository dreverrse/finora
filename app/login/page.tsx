"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";

import Image from "next/image";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [showPass, setShowPass] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const login = async () => {
    setLoading(true);
    setError("");

    if (!email.trim()) {
      setLoading(false);
      setError("Email wajib diisi");
      return;
    }

    if (!password.trim()) {
      setLoading(false);
      setError("Password wajib diisi");
      return;
    }

    const { error } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    setLoading(false);

    if (error) {
      if (
        error.message
          .toLowerCase()
          .includes(
            "invalid login credentials"
          )
      ) {
        setError(
          "Akun belum terdaftar atau password salah"
        );
      } else if (
        error.message
          .toLowerCase()
          .includes(
            "email not confirmed"
          )
      ) {
        setError(
          "Email belum diverifikasi"
        );
      } else {
        setError(
          "Gagal masuk ke akun"
        );
      }

      return;
    }

    router.push("/home");
  };

  return (
    <main className="min-h-screen bg-[#020617] text-white relative overflow-hidden flex items-center justify-center px-5">

      <div className="absolute w-80 h-80 rounded-full bg-blue-600/20 blur-3xl -top-20 -left-20" />
      <div className="absolute w-80 h-80 rounded-full bg-cyan-500/10 blur-3xl bottom-0 right-0" />

      <div className="w-full max-w-md relative z-10">

        <div className="text-center mb-8">

          <div className="w-24 h-24 rounded-[32px] bg-gradient-to-br from-blue-500 to-cyan-400 mx-auto flex items-center justify-center shadow-[0_0_50px_rgba(37,99,235,.35)] mb-5">

            <Image
              src="https://res.cloudinary.com/doatp6me1/image/upload/e_background_removal/f_png/v1777313988/file_00000000ef9472088f83494afcca28c2_ye6rbz.png"
              alt="Finora"
              width={120}
              height={120}
            />

          </div>

        </div>

        <div className="rounded-[34px] bg-white/5 border border-white/10 backdrop-blur-2xl p-6 shadow-[0_20px_60px_rgba(0,0,0,.35)]">

          <h2 className="text-3xl font-semibold">
            Selamat Datang
          </h2>

          <p className="text-sm text-slate-400 mt-2 mb-6">
            Masukkan Email dan Password
          </p>

          <div className="space-y-4">

            <InputField
              icon={<Mail size={18} />}
              placeholder="Email"
              value={email}
              onChange={setEmail}
            />

            <PasswordField
              value={password}
              onChange={setPassword}
              show={showPass}
              setShow={setShowPass}
            />

          </div>

          {error && (
            <p className="text-red-400 text-sm mt-4">
              {error}
            </p>
          )}

          <button
            onClick={login}
            disabled={loading}
            className="w-full h-14 rounded-2xl bg-blue-600 mt-6 font-semibold flex items-center justify-center gap-2 shadow-[0_10px_30px_rgba(37,99,235,.35)] active:scale-95 transition-all"
          >
            {loading
              ? "Memverifikasi.."
              : "Masuk"}

            {!loading && (
              <ArrowRight
                size={18}
              />
            )}
          </button>

          <button
            onClick={() =>
              router.push(
                "/register"
              )
            }
            className="w-full h-14 rounded-2xl bg-white/5 border border-white/10 mt-3 font-medium"
          >
            Buat Akun
          </button>

        </div>

      </div>

    </main>
  );
}

function InputField({
  icon,
  placeholder,
  value,
  onChange,
}: any) {
  return (
    <div className="h-14 rounded-2xl bg-[#0f172a] border border-white/10 px-4 flex items-center gap-3">

      <div className="text-slate-400">
        {icon}
      </div>

      <input
        value={value}
        onChange={(e) =>
          onChange(
            e.target.value
          )
        }
        placeholder={placeholder}
        className="bg-transparent outline-none w-full text-sm placeholder:text-slate-500"
      />

    </div>
  );
}

function PasswordField({
  value,
  onChange,
  show,
  setShow,
}: any) {
  return (
    <div className="h-14 rounded-2xl bg-[#0f172a] border border-white/10 px-4 flex items-center gap-3">

      <Lock
        size={18}
        className="text-slate-400"
      />

      <input
        type={
          show
            ? "text"
            : "password"
        }
        value={value}
        onChange={(e) =>
          onChange(
            e.target.value
          )
        }
        placeholder="Password"
        className="bg-transparent outline-none w-full text-sm placeholder:text-slate-500"
      />

      <button
        type="button"
        onClick={() =>
          setShow(!show)
        }
      >
        {show ? (
          <EyeOff
            size={18}
            className="text-slate-400"
          />
        ) : (
          <Eye
            size={18}
            className="text-slate-400"
          />
        )}
      </button>

    </div>
  );
}