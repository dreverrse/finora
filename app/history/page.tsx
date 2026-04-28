"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { formatRupiah } from "@/lib/currency";
import {
  motion,
  useMotionValue,
  animate,
} from "framer-motion";

import BottomNav from "@/components/bottom-nav";

import {
  Search,
  X,
  Receipt,
  CalendarDays,
  Wallet,
  ShoppingBag,
  UtensilsCrossed,
  Car,
  Briefcase,
  CreditCard,
  Pencil,
  Trash2,
} from "lucide-react";

const categoryList = [
  {
    name: "Lainya",
    icon: Wallet,
    color: "from-blue-500 to-blue-600",
    type: "expense",
  },
  {
    name: " Makanan",
    icon: UtensilsCrossed,
    color: "from-orange-500 to-orange-600",
    type: "expense",
  },
  {
    name: "Belanja",
    icon: ShoppingBag,
    color: "from-pink-500 to-pink-600",
    type: "expense",
  },
  {
    name: "Transportasi",
    icon: Car,
    color: "from-cyan-500 to-cyan-600",
    type: "expense",
  },
  {
    name: "Tagihan",
    icon: CreditCard,
    color: "from-violet-500 to-violet-600",
    type: "expense",
  },
  {
    name: "Gaji",
    icon: Briefcase,
    color: "from-emerald-500 to-emerald-600",
    type: "income",
  },
];

export default function HistoryPage() {
  const router = useRouter();

  const [items, setItems] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [date, setDate] = useState("");

  const [open, setOpen] = useState(false);

  const [deleteOpen, setDeleteOpen] =
    useState(false);
  const [deleteId, setDeleteId] =
    useState("");
  const [deleteTitle, setDeleteTitle] =
    useState("");

  const [editId, setEditId] = useState("");
  const [title, setTitle] = useState("");
  const [amount, setAmount] =
    useState("");
  const [type, setType] =
    useState("income");
  const [category, setCategory] =
    useState("General");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    document.body.style.overflow =
      open || deleteOpen
        ? "hidden"
        : "auto";

    return () => {
      document.body.style.overflow =
        "auto";
    };
  }, [open, deleteOpen]);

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
      )
      .order("created_at", {
        ascending: false,
      });

    setItems(data || []);
  };

  const askDelete = (item: any) => {
    setDeleteId(item.id);
    setDeleteTitle(item.title);
    setDeleteOpen(true);
  };

  const removeItem = async () => {
    if (!deleteId) return;

    await supabase
      .from("transactions")
      .delete()
      .eq("id", deleteId);

    setDeleteOpen(false);
    setDeleteId("");
    setDeleteTitle("");

    loadData();
  };

  const openEdit = (item: any) => {
    setEditId(item.id);
    setTitle(item.title);
    setAmount(String(item.amount));
    setType(item.type);
    setCategory(
      item.category || "General"
    );
    setNotes(item.notes || "");
    setOpen(true);
  };

  const saveEdit = async () => {
    await supabase
      .from("transactions")
      .update({
        title,
        amount: Number(amount),
        type,
        category,
        notes,
      })
      .eq("id", editId);

    setOpen(false);
    loadData();
  };

  const filtered = items.filter(
    (item: any) => {
      const matchSearch =
        item.title
          ?.toLowerCase()
          .includes(
            search.toLowerCase()
          );

      const matchType =
        filter === "all" ||
        item.type === filter;

      const itemDate = new Date(
        item.created_at
      )
        .toISOString()
        .split("T")[0];

      const matchDate =
        !date || itemDate === date;

      return (
        matchSearch &&
        matchType &&
        matchDate
      );
    }
  );

  return (
    <main className="min-h-screen bg-[#020617] text-white pb-28">
      <div className="max-w-md mx-auto px-5 pt-5">
        <p className="text-xs text-slate-400">
          Rekap Keuangan
        </p>

        <h1 className="text-2xl font-bold mt-1 mb-5">
          Riwayat Transaksi
        </h1>

        <div className="relative mb-4">
          <Search
            size={16}
            className="absolute left-4 top-4 text-slate-400"
          />

          <input
            placeholder="Search.."
            value={search}
            onChange={(e) =>
              setSearch(
                e.target.value
              )
            }
            className="w-full h-12 pl-11 pr-4 rounded-2xl bg-white/5 border border-white/5 outline-none"
          />
        </div>

        <div className="mb-4 relative">
          <CalendarDays
            size={16}
            className="absolute left-4 top-4 text-blue-400"
          />

          <input
            type="date"
            value={date}
            onChange={(e) =>
              setDate(
                e.target.value
              )
            }
            className="w-full h-12 pl-11 pr-4 rounded-2xl bg-white/5 border border-white/5 outline-none text-sm text-white appearance-none [color-scheme:dark]"
          />
        </div>

        <div className="grid grid-cols-3 gap-2 mb-5">
          <FilterBtn
            text="Semua"
            active={
              filter === "all"
            }
            onClick={() =>
              setFilter("all")
            }
          />

          <FilterBtn
            text="Pendapatan"
            active={
              filter ===
              "income"
            }
            onClick={() =>
              setFilter(
                "income"
              )
            }
          />

          <FilterBtn
            text="Pengeluaran"
            active={
              filter ===
              "expense"
            }
            onClick={() =>
              setFilter(
                "expense"
              )
            }
          />
        </div>

        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="rounded-3xl bg-white/5 border border-white/5 p-6 text-center text-slate-400">
              No transaction found
            </div>
          ) : (
            filtered.map(
              (item: any) => (
                <SwipeCard
                  key={item.id}
                  item={item}
                  openEdit={
                    openEdit
                  }
                  askDelete={
                    askDelete
                  }
                />
              )
            )
          )}
        </div>
      </div>

      <BottomNav />

      {deleteOpen && (
        <div className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm flex items-center justify-center px-5">
          <div className="w-full max-w-sm rounded-[32px] bg-[#0f172a] border border-white/10 p-5">
            <div className="w-14 h-14 rounded-full bg-red-500/15 text-red-400 flex items-center justify-center mx-auto mb-4">
              <Trash2 size={24} />
            </div>

            <h2 className="text-xl font-semibold text-center">
              Hapus Transaksi
            </h2>

            <p className="text-sm text-slate-400 text-center mt-2">
              Anda yakin ingin menghapus transaksi <br />
              <span className="text-white font-medium">
                {deleteTitle} ?
              </span>
               
            </p>

            <div className="grid grid-cols-2 gap-3 mt-6">
              <button
                onClick={() =>
                  setDeleteOpen(
                    false
                  )
                }
                className="h-12 rounded-2xl bg-white/5"
              >
                Cancel
              </button>

              <button
                onClick={
                  removeItem
                }
                className="h-12 rounded-2xl bg-red-500 font-semibold"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end">
          <div className="w-full max-w-md mx-auto bg-[#0f172a] rounded-t-[34px] border-t border-white/5 shadow-[0_-20px_60px_rgba(0,0,0,.45)] p-5 max-h-[80vh] overflow-y-auto">

            <div className="w-14 h-1.5 bg-white/20 rounded-full mx-auto mb-5" />

            <div className="flex justify-between mb-5">
              <h2 className="text-xl font-semibold">
                Edit Transaksi
              </h2>

              <button
                onClick={() =>
                  setOpen(
                    false
                  )
                }
                className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <input
                placeholder="Contoh: Makan"
                value={title}
                onChange={(e) =>
                  setTitle(
                    e.target
                      .value
                  )
                }
                className="w-full h-14 px-4 rounded-2xl bg-white/5 border border-white/5 outline-none"
              />

              <input
              type="tel"
inputMode="numeric"
pattern="[0-9]*"
enterKeyHint="done"
                placeholder="Jumlah"
                value={
                  amount
                    ? formatRupiah(
                        Number(
                          amount
                        )
                      )
                    : ""
                }
                onChange={(e) =>
                  setAmount(
                    e.target.value.replace(
                      /\D/g,
                      ""
                    )
                  )
                }
                className="w-full h-14 px-4 rounded-2xl bg-white/5 border border-white/5 outline-none"
              />

              <select
                value={type}
                onChange={(e) =>
                  setType(
                    e.target.value
                  )
                }
                className="w-full h-14 px-4 rounded-2xl bg-white/5 border border-white/5 outline-none"
              >
                <option value="income">
                  Pendapatan
                </option>

                <option value="expense">
                  Pengeluaran
                </option>
              </select>

              <div className="space-y-3">
                <p className="text-sm text-slate-400">
                  Kategori
                </p>

                <div className="grid grid-cols-3 gap-3">
                  {categoryList.map(
                    (item) => {
                      const Icon =
                        item.icon;

                      const active =
                        category ===
                        item.name;

                      return (
                        <button
                          key={item.name}
                          type="button"
                          onClick={() => {
                            setCategory(
                              item.name
                            );
                            setType(
                              item.type
                            );
                          }}
                          className={
                            active
                              ? `w-full h-20 rounded-3xl bg-gradient-to-br ${item.color} shadow-[0_0_20px_rgba(59,130,246,.35)] scale-105 transition-all duration-200`
                              : "w-full h-20 rounded-3xl bg-white/5 border border-white/5 transition-all duration-200"
                          }
                        >
                          <div className="flex flex-col items-center justify-center gap-2 h-full">
                            <div
                              className={
                                active
                                  ? "w-10 h-10 rounded-full bg-white/20 flex items-center justify-center"
                                  : "w-10 h-10 rounded-full bg-white/10 flex items-center justify-center"
                              }
                            >
                              <Icon size={18} />
                            </div>

                            <span className="text-xs font-medium">
                              {item.name}
                            </span>
                          </div>
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              <textarea
                rows={3}
                value={notes}
                onChange={(e) =>
                  setNotes(
                    e.target.value
                  )
                }
                placeholder="Notes (optional)"
                className="w-full p-4 rounded-2xl bg-white/5 border border-white/5 outline-none resize-none"
              />

              <button
                onClick={
                  saveEdit
                }
                className="w-full h-14 rounded-2xl bg-blue-600 font-semibold text-lg"
              >
                Simpan Perubahan
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function SwipeCard({
  item,
  openEdit,
  askDelete,
}: any) {
  const x = useMotionValue(0);

  const handleEnd = async (
    _: any,
    info: any
  ) => {
    if (info.offset.x > 120) {
      await animate(
        x,
        180,
        {
          duration:
            0.12,
        }
      );
      openEdit(item);
    } else if (
      info.offset.x < -120
    ) {
      await animate(
        x,
        -180,
        {
          duration:
            0.12,
        }
      );
      askDelete(item);
    }

    animate(x, 0, {
      type: "spring",
      stiffness: 700,
      damping: 40,
    });
  };

  return (
    <div className="relative overflow-hidden rounded-3xl">
      <div className="absolute inset-0 flex">
        <div className="w-1/2 bg-blue-600 flex items-center justify-center gap-2 font-medium">
          <Pencil size={16} />
          Edit
        </div>

        <div className="w-1/2 bg-red-500 flex items-center justify-center gap-2 font-medium">
          <Trash2 size={16} />
          Delete
        </div>
      </div>

      <motion.div
        style={{ x }}
        drag="x"
        dragConstraints={{
          left: -140,
          right: 140,
        }}
        dragElastic={0}
        dragMomentum={
          false
        }
        onDragEnd={
          handleEnd
        }
        className="relative z-10 rounded-3xl bg-[#111827] border border-white/5 p-4"
      >
        <div className="flex justify-between gap-3">
          <div className="flex gap-3">
            <div className="w-11 h-11 rounded-full bg-white/10 flex items-center justify-center">
              <Receipt
                size={18}
              />
            </div>

            <div>
              <p className="text-sm font-medium">
                {item.title}
              </p>

              <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
                <CalendarDays
                  size={12}
                />
                {new Date(
                  item.created_at
                ).toLocaleDateString(
                  "id-ID"
                )}
              </div>

              <p className="text-[11px] text-blue-400 mt-1">
                {item.category}
              </p>
            </div>
          </div>

          <p
            className={
              item.type ===
              "income"
                ? "text-green-400 text-sm font-semibold"
                : "text-red-400 text-sm font-semibold"
            }
          >
            {item.type ===
            "income"
              ? "+"
              : "-"}{" "}
            {formatRupiah(
              Number(
                item.amount
              )
            )}
          </p>
        </div>
      </motion.div>
    </div>
  );
}

function FilterBtn({
  text,
  active,
  onClick,
}: any) {
  return (
    <button
      onClick={onClick}
      className={
        active
          ? "h-11 rounded-full bg-blue-600 text-sm"
          : "h-11 rounded-full bg-white/5 text-sm text-slate-400"
      }
    >
      {text}
    </button>
  );
}