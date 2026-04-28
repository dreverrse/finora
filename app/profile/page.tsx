"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { formatShortRupiah } from "@/lib/currency";
import BottomNav from "@/components/bottom-nav";

import {
  User,
  Shield,
  Bell,
  CreditCard,
  Settings,
  Pencil,
  Headphones,
  LogOut,
  BadgeCheck,
  ChevronRight,
  X,
  Trash2,
  Wallet,
  TrendingUp,
  Target,
  History,
} from "lucide-react";

export default function ProfilePage() {
  const router = useRouter();

  const [name, setName] =
    useState("User");

  const [email, setEmail] =
    useState("");

  const [balance, setBalance] =
    useState(0);

  const [income, setIncome] =
    useState(0);

  const [expense, setExpense] =
    useState(0);

  const [avatar, setAvatar] =
    useState("");

  const [editOpen, setEditOpen] =
    useState(false);

  const [newName, setNewName] =
    useState("");

  const [uploading, setUploading] =
    useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile =
    async () => {
      const {
        data: { session },
      } =
        await supabase.auth.getSession();

      if (!session) {
        router.push("/login");
        return;
      }

      setEmail(
        session.user.email || ""
      );

      const { data } =
        await supabase
          .from("profiles")
          .select(
            "full_name, avatar_url"
          )
          .eq(
            "id",
            session.user.id
          )
          .single();

      if (data?.full_name) {
        setName(data.full_name);
        setNewName(
          data.full_name
        );
      }

      if (data?.avatar_url) {
        setAvatar(
          data.avatar_url +
            "?v=" +
            Date.now()
        );
      }

      const { data: tx } =
        await supabase
          .from("transactions")
          .select("*")
          .eq(
            "user_id",
            session.user.id
          );

      let total = 0;
      let inc = 0;
      let exp = 0;

      (tx || []).forEach(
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

  const uploadAvatar =
    async (e: any) => {
      const file =
        e.target.files?.[0];

      if (!file) return;

      const {
        data: { session },
      } =
        await supabase.auth.getSession();

      if (!session) return;

      setUploading(true);

      const ext =
        file.name
          .split(".")
          .pop();

      const fileName =
        `${session.user.id}.${ext}`;

      const { error } =
        await supabase.storage
          .from("avatars")
          .upload(
            fileName,
            file,
            { upsert: true }
          );

      if (error) {
        alert(error.message);
        setUploading(false);
        return;
      }

      const { data } =
        supabase.storage
          .from("avatars")
          .getPublicUrl(
            fileName
          );

      await supabase
        .from("profiles")
        .update({
          avatar_url:
            data.publicUrl,
        })
        .eq(
          "id",
          session.user.id
        );

      setAvatar(
        data.publicUrl +
          "?v=" +
          Date.now()
      );

      setUploading(false);
    };

  const removeAvatar =
    async () => {
      const {
        data: { session },
      } =
        await supabase.auth.getSession();

      if (!session) return;

      await supabase
        .from("profiles")
        .update({
          avatar_url: "",
        })
        .eq(
          "id",
          session.user.id
        );

      setAvatar("");
    };

  const saveProfile =
  async () => {
    const {
      data: { session },
    } =
      await supabase.auth.getSession();

    if (!session) return;

    if (!newName.trim()) {
      alert("Nama wajib diisi");
      return;
    }

    await supabase
      .from("profiles")
      .update({
        full_name:
          newName.trim(),
      })
      .eq(
        "id",
        session.user.id
      );

    setName(
      newName.trim()
    );

    setEditOpen(false);
  };

  const logout =
    async () => {
      await supabase.auth.signOut();
      router.push("/login");
    };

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

        <p className="text-xs text-slate-400">
          Pengaturan Akun
        </p>

        <h1 className="text-2xl font-semibold mt-1 mb-5">
          Profil
        </h1>

        <section className="rounded-[30px] p-5 bg-gradient-to-br from-blue-500 to-blue-700 mb-5">

          <div className="flex items-center gap-4">

            <div className="relative shrink-0">

              <div className="w-20 h-20 rounded-full bg-white/20 overflow-hidden flex items-center justify-center">

                {avatar ? (
                  <img
                    src={avatar}
                    alt="avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User size={34} />
                )}

              </div>

              <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-white flex items-center justify-center text-blue-600">
                <BadgeCheck size={16} />
              </div>

            </div>

            <div className="flex-1 min-w-0">

              <h2 className="text-xl font-semibold truncate">
                {name}
              </h2>

              <p className="text-xs mt-2 bg-white/15 px-3 py-1 rounded-full inline-block">
                {email}
              </p>

            </div>

          </div>

        </section>

        <section className="grid grid-cols-2 gap-3 mb-5">

          <Stat
            title="Saldo"
            value={formatShortRupiah(balance)}
          />

          <Stat
            title="Saving Rate"
            value={`${savingRate}%`}
          />

        </section>

        <section className="grid grid-cols-3 gap-3 mb-5">

          <Quick
            icon={<Pencil size={18} />}
            text="Edit"
            onClick={() =>
              setEditOpen(true)
            }
          />

          <Quick
            icon={<Wallet size={18} />}
            text="Dompet"
            onClick={() =>
              router.push("/wallet")
            }
          />

          <Quick
            icon={<History size={18} />}
            text="Riwayat"
            onClick={() =>
              router.push("/history")
            }
          />

        </section>

        <section className="space-y-3">

          <Menu
            icon={<TrendingUp size={18} />}
            title="Informasi Keuangan"
            onClick={() =>
              router.push("/insights")
            }
          />

          <Menu
            icon={<Target size={18} />}
            title="Target Tercapai"
            onClick={() =>
              router.push("/goals")
            }
          />
          
          <Menu
            icon={<Headphones size={18} />}
            title="Tentang"
            onClick={() =>
              router.push("/support")
            }
          />

        </section>

        <button
          onClick={logout}
          className="w-full h-14 mt-6 rounded-2xl bg-red-500/15 border border-red-500/20 text-red-400 flex items-center justify-center gap-2 font-medium"
        >
          <LogOut size={18} />
          Keluar
        </button>

      </div>

      <BottomNav />

      {editOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end">

          <div className="w-full max-w-md mx-auto bg-[#0f172a] rounded-t-[34px] p-5">

            <div className="w-14 h-1.5 bg-white/20 rounded-full mx-auto mb-5" />

            <div className="flex items-center justify-between mb-5">

              <h2 className="text-xl font-semibold">
                Edit Profile
              </h2>

              <button
                onClick={() =>
                  setEditOpen(false)
                }
                className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center"
              >
                <X size={18} />
              </button>

            </div>

            <div className="space-y-4">

              <div className="flex justify-center">

                <label className="cursor-pointer">

                  <div className="w-24 h-24 rounded-full bg-white/10 overflow-hidden flex items-center justify-center">

                    {avatar ? (
                      <img
                        src={avatar}
                        alt="avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User size={32} />
                    )}

                  </div>

                  <input
                    hidden
                    type="file"
                    accept="image/*"
                    onChange={
                      uploadAvatar
                    }
                  />

                </label>

              </div>

              {avatar && (
                <button
                  onClick={
                    removeAvatar
                  }
                  className="w-full h-12 rounded-2xl bg-red-500/15 border border-red-500/20 text-red-400 flex items-center justify-center gap-2"
                >
                  <Trash2 size={16} />
                  Remove Avatar
                </button>
              )}

              <input
                value={newName}
                onChange={(e) =>
                  setNewName(
                    e.target.value
                  )
                }
                placeholder="Nama Panggilan"
                className="w-full h-14 px-4 rounded-2xl bg-white/5 border border-white/5 outline-none"
              />

              <button
                onClick={
                  saveProfile
                }
                disabled={
                  uploading
                }
                className="w-full h-14 rounded-2xl bg-blue-600 font-semibold"
              >
                {uploading
                  ? "Uploading..."
                  : "Simpan Profil"}
              </button>

            </div>

          </div>

        </div>
      )}

    </main>
  );
}

function Stat({
  title,
  value,
}: any) {
  return (
    <div className="rounded-3xl bg-white/5 border border-white/5 p-4 text-center min-h-[110px] flex flex-col justify-center">
      <p className="text-xs text-slate-400">
        {title}
      </p>

      <h3 className="text-lg font-semibold mt-2">
        {value}
      </h3>
    </div>
  );
}

function Quick({
  icon,
  text,
  onClick,
}: any) {
  return (
    <button
      onClick={onClick}
      className="h-20 rounded-3xl bg-white/5 border border-white/5 flex flex-col items-center justify-center gap-2"
    >
      {icon}
      <span className="text-xs">
        {text}
      </span>
    </button>
  );
}

function Menu({
  icon,
  title,
  onClick,
}: any) {
  return (
    <button
      onClick={onClick}
      className="w-full rounded-3xl bg-white/5 border border-white/5 p-4 flex items-center justify-between"
    >
      <div className="flex items-center gap-3">

        <div className="w-11 h-11 rounded-full bg-white/10 flex items-center justify-center">
          {icon}
        </div>

        <p className="text-sm font-medium">
          {title}
        </p>

      </div>

      <ChevronRight
        size={18}
        className="text-slate-500"
      />
    </button>
  );
}