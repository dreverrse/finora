"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  Wallet,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";
import Image from "next/image";

export default function RegisterPage() {
  const router = useRouter();

  const [fullName, setFullName] =
    useState("");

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

  const [success, setSuccess] =
    useState("");

  const register = async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    if (!fullName.trim()) {
      setLoading(false);
      setError("Nama panggilan wajib diisi");
      return;
    }

    if (!email.trim()) {
      setLoading(false);
      setError("Email wajib diisi");
      return;
    }

    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      setLoading(false);
      setError("Format email tidak valid");
      return;
    }

    if (!password.trim()) {
      setLoading(false);
      setError("Password wajib diisi");
      return;
    }

    if (password.length < 6) {
      setLoading(false);
      setError("Password minimal 6 karakter");
      return;
    }

    const { data, error } =
      await supabase.auth.signUp({
        email,
        password,
      });

    if (error) {
      setLoading(false);

      if (
        error.message.includes(
          "User already registered"
        )
      ) {
        setError("Email sudah terdaftar");
      } else {
        setError("Gagal membuat akun");
      }

      return;
    }

    if (data.user) {
      const {
        error: profileError,
      } = await supabase
        .from("profiles")
        .upsert({
          id: data.user.id,
          full_name:
            fullName.trim(),
        });

      if (profileError) {
        setError(
          profileError.message
        );
        setLoading(false);
        return;
      }
    }

    setSuccess(
      "Akun berhasil dibuat, silakan login"
    );

    setLoading(false);

    setTimeout(() => {
      router.push("/login");
    }, 1500);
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
            Buat Akun
          </h2>

          <p className="text-sm text-slate-400 mt-2 mb-6">
            Gunakan Email untuk membuat akun baru
          </p>

          <div className="space-y-4">

            <InputField
              icon={<User size={18} />}
              placeholder="Nama Panggilan"
              value={fullName}
              onChange={
                setFullName
              }
            />

            <InputField
              icon={<Mail size={18} />}
              placeholder="Email"
              value={email}
              onChange={setEmail}
            />

            <PasswordField
              value={password}
              onChange={
                setPassword
              }
              show={showPass}
              setShow={
                setShowPass
              }
            />

          </div>

          {error && (
            <p className="text-red-400 text-sm mt-4">
              {error}
            </p>
          )}

          {success && (
            <p className="text-green-400 text-sm mt-4">
              {success}
            </p>
          )}

          <button
            onClick={register}
            disabled={loading}
            className="w-full h-14 rounded-2xl bg-blue-600 mt-6 font-semibold flex items-center justify-center gap-2 shadow-[0_10px_30px_rgba(37,99,235,.35)] active:scale-95 transition-all"
          >
            {loading
              ? "Tunggu sebentar..."
              : "Daftar"}

            {!loading && (
              <ArrowRight
                size={18}
              />
            )}
          </button>

          <button
            onClick={() =>
              router.push(
                "/login"
              )
            }
            className="w-full h-14 rounded-2xl bg-white/5 border border-white/10 mt-3 font-medium"
          >
            Sudah punya Akun?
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