"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { formatRupiah } from "@/lib/currency";
import BottomNav from "@/components/bottom-nav";

import {
  ArrowLeft,
  Plus,
  Target,
  PiggyBank,
  Trash2,
  CalendarDays,
  X,
} from "lucide-react";

export default function GoalsPage() {
  const router = useRouter();

  const [items, setItems] = useState<any[]>([]);
  const [open, setOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("");
  const [saved, setSaved] = useState("");
  const [deadline, setDeadline] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    document.body.style.overflow = open
      ? "hidden"
      : "auto";

    return () => {
      document.body.style.overflow =
        "auto";
    };
  }, [open]);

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
      .from("goals")
      .select("*")
      .eq(
        "user_id",
        session.user.id
      )
      .order("created_at", {
        ascending: false,
      });

    setItems(data || []);
  };

  const addGoal = async () => {
    const {
      data: { session },
    } =
      await supabase.auth.getSession();

    if (!session) return;

    if (!title || !target) return;

    await supabase
      .from("goals")
      .insert({
        user_id:
          session.user.id,
        title,
        target_amount:
          Number(target),
        saved_amount:
          Number(saved || 0),
        deadline:
          deadline || null,
      });

    setTitle("");
    setTarget("");
    setSaved("");
    setDeadline("");
    setOpen(false);

    loadData();
  };

  const removeGoal = async (
    id: string
  ) => {
    await supabase
      .from("goals")
      .delete()
      .eq("id", id);

    loadData();
  };

  return (
    <main className="min-h-screen bg-[#020617] text-white pb-28">
      <div className="max-w-md mx-auto px-5 pt-5">

        <header className="flex items-center gap-3 mb-6">
          <button
            onClick={() =>
              router.back()
            }
            className="w-11 h-11 rounded-full bg-white/5 border border-white/10 flex items-center justify-center"
          >
            <ArrowLeft size={18} />
          </button>

          <div>

            <h1 className="text-2xl font-bold">
              Target
            </h1>
          </div>
        </header>

        <button
          onClick={() =>
            setOpen(true)
          }
          className="w-full h-14 rounded-3xl bg-blue-600 flex items-center justify-center gap-2 font-medium mb-5"
        >
          <Plus size={18} />
          Tambah Target
        </button>

        {items.length === 0 ? (
          <div className="rounded-3xl bg-white/5 border border-white/5 p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-white/5 mx-auto flex items-center justify-center mb-4">
              <Target size={24} />
            </div>

            <h2 className="text-lg font-semibold">
              Target Kosong
            </h2>

            <p className="text-sm text-slate-400 mt-2">
              Buat target keuangan pertamamu.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map(
              (item: any) => {
                const percent =
                  Math.min(
                    100,
                    Math.round(
                      (Number(
                        item.saved_amount
                      ) /
                        Number(
                          item.target_amount
                        )) *
                        100
                    )
                  );

                return (
                  <div
                    key={item.id}
                    className="rounded-3xl bg-white/5 border border-white/5 p-4"
                  >
                    <div className="flex justify-between gap-3">

                      <div className="flex gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-full bg-blue-500/15 text-blue-400 flex items-center justify-center shrink-0">
                          <PiggyBank size={20} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold truncate">
                            {item.title}
                          </h3>

                          <p className="text-xs text-slate-400 mt-1">
                            {formatRupiah(
                              Number(
                                item.saved_amount
                              )
                            )}{" "}
                            /{" "}
                            {formatRupiah(
                              Number(
                                item.target_amount
                              )
                            )}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() =>
                          removeGoal(
                            item.id
                          )
                        }
                        className="w-10 h-10 rounded-full bg-red-500/10 text-red-400 flex items-center justify-center shrink-0"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="mt-4 h-3 rounded-full bg-white/5 overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full transition-all duration-500"
                        style={{
                          width: `${percent}%`,
                        }}
                      />
                    </div>

                    <div className="flex justify-between mt-3 text-xs">
                      <span className="text-blue-400 font-medium">
                        {percent}%
                      </span>

                      <span className="text-slate-400 flex items-center gap-1">
                        <CalendarDays size={12} />
                        {item.deadline ||
                          "-"}
                      </span>
                    </div>
                  </div>
                );
              }
            )}
          </div>
        )}
      </div>

      <BottomNav />

      {open && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end">
          <div className="w-full max-w-md mx-auto bg-[#0f172a] rounded-t-[34px] p-5">

            <div className="w-14 h-1.5 bg-white/20 rounded-full mx-auto mb-5" />

            <div className="flex justify-between mb-5">
              <h2 className="text-xl font-semibold">
                Tambah Target
              </h2>

              <button
                onClick={() =>
                  setOpen(false)
                }
                className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">

              <input
                placeholder="Contoh: Laptop"
                value={title}
                onChange={(e) =>
                  setTitle(
                    e.target.value
                  )
                }
                className="w-full h-14 px-4 rounded-2xl bg-white/5 outline-none"
              />

              <input
              type="tel"
inputMode="numeric"
pattern="[0-9]*"
enterKeyHint="done"
                placeholder="Jumlah Target"
                value={
                  target
                    ? formatRupiah(
                        Number(
                          target
                        )
                      )
                    : ""
                }
                onChange={(e) =>
                  setTarget(
                    e.target.value.replace(
                      /\D/g,
                      ""
                    )
                  )
                }
                className="w-full h-14 px-4 rounded-2xl bg-white/5 outline-none"
              />

              <input
              type="tel"
inputMode="numeric"
pattern="[0-9]*"
enterKeyHint="done"
                placeholder="Uang yang Ditabung"
                value={
                  saved
                    ? formatRupiah(
                        Number(
                          saved
                        )
                      )
                    : ""
                }
                onChange={(e) =>
                  setSaved(
                    e.target.value.replace(
                      /\D/g,
                      ""
                    )
                  )
                }
                className="w-full h-14 px-4 rounded-2xl bg-white/5 outline-none"
              />

              <input
                type="date"
                value={deadline}
                onChange={(e) =>
                  setDeadline(
                    e.target.value
                  )
                }
                className="w-full h-14 px-4 rounded-2xl bg-white/5 outline-none [color-scheme:dark]"
              />

              <button
                onClick={addGoal}
                className="w-full h-14 rounded-2xl bg-blue-600 font-semibold"
              >
                Simpan Target
              </button>

            </div>
          </div>
        </div>
      )}
    </main>
  );
}