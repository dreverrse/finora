"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  formatRupiah,
  formatShortRupiah,
} from "@/lib/currency";
import Tesseract from "tesseract.js";

import BottomNav from "@/components/bottom-nav";

import {
  Camera,
  ImagePlus,
  Receipt,
  Sparkles,
  Store,
  FileText,
  Wallet,
  CalendarDays,
  Loader2,
  CheckCircle2,
  ScanLine,
  Package,
  BadgeDollarSign,
} from "lucide-react";

export default function ScanPage() {
  const router = useRouter();

  const cameraRef =
    useRef<HTMLInputElement>(null);

  const uploadRef =
    useRef<HTMLInputElement>(null);

  const [loading, setLoading] =
    useState(false);

  const [items, setItems] =
    useState<any[]>([]);

  const [result, setResult] =
    useState<any>(null);

  useEffect(() => {
    loadRecent();
  }, []);

  const loadRecent = async () => {
    const {
      data: { session },
    } =
      await supabase.auth.getSession();

    if (!session) return;

    const { data } =
      await supabase
        .from("transactions")
        .select("*")
        .eq(
          "user_id",
          session.user.id
        )
        .eq(
          "notes",
          "Scanned Receipt"
        )
        .order(
          "created_at",
          {
            ascending: false,
          }
        )
        .limit(8);

    setItems(data || []);
  };

  const pickFile = async (
    file: File
  ) => {
    if (!file) return;

    setLoading(true);
    setResult(null);

    try {
      const res =
        await Tesseract.recognize(
          file,
          "eng"
        );

      const text =
        res.data.text || "";

      const parsed =
        parseReceipt(text);

      setResult(parsed);

      await saveTransaction(
        parsed
      );

      loadRecent();
    } catch (error) {
      console.log(error);
    }

    setLoading(false);
  };

  const parseReceipt = (
    text: string
  ) => {
    const lines = text
      .split("\n")
      .map((x) => x.trim())
      .filter(Boolean);

    const lowerText =
      text.toLowerCase();

    const cleanMoney = (
      value: string
    ) =>
      Number(
        value.replace(/\D/g, "")
      ) || 0;

    let merchant =
      "Receipt";
    let amount = 0;
    let date = "";
    let category =
      "General";

    const productList: any[] =
      [];

    const merchantList = [
      "indomaret",
      "alfamart",
      "alfamidi",
      "superindo",
      "hypermart",
      "transmart",
      "starbucks",
      "mixue",
      "mcd",
      "kfc",
      "grab",
      "gojek",
      "shopee",
      "tokopedia",
    ];

    for (const line of lines) {
      const lower =
        line.toLowerCase();

      const found =
        merchantList.find(
          (x) =>
            lower.includes(x)
        );

      if (found) {
        merchant =
          found
            .charAt(0)
            .toUpperCase() +
          found.slice(1);
        break;
      }
    }

    for (const line of lines) {
      const lower =
        line.toLowerCase();

      if (
        lower.includes(
          "total"
        ) &&
        !lower.includes(
          "diskon"
        )
      ) {
        const nums =
          line.match(
            /\d[\d.,]*/g
          ) || [];

        nums.forEach(
          (n) => {
            const val =
              cleanMoney(
                n
              );

            if (
              val > amount
            )
              amount =
                val;
          }
        );
      }
    }

    if (amount === 0) {
      const nums =
        text.match(
          /\d[\d.,]*/g
        ) || [];

      nums.forEach(
        (n) => {
          const val =
            cleanMoney(
              n
            );

          if (
            val >
            amount
          )
            amount =
              val;
        }
      );
    }

    const dateRegex =
      /(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4})/;

    for (const line of lines) {
      const match =
        line.match(
          dateRegex
        );

      if (match) {
        date =
          match[1];
        break;
      }
    }

    if (
      lowerText.includes(
        "mart"
      ) ||
      lowerText.includes(
        "shop"
      )
    ) {
      category =
        "Shopping";
    } else if (
      lowerText.includes(
        "kopi"
      ) ||
      lowerText.includes(
        "coffee"
      ) ||
      lowerText.includes(
        "roti"
      ) ||
      lowerText.includes(
        "mcd"
      ) ||
      lowerText.includes(
        "kfc"
      )
    ) {
      category =
        "Food";
    }

    for (const line of lines) {
      const hasPrice =
        /\d{3,}/.test(
          line
        );

      const hasLetter =
        /[a-zA-Z]/.test(
          line
        );

      if (
        hasPrice &&
        hasLetter &&
        productList.length <
          5
      ) {
        productList.push(
          line
        );
      }
    }

    return {
      title: merchant,
      amount,
      category,
      date,
      products:
        productList,
      text,
    };
  };

  const saveTransaction =
    async (data: any) => {
      const {
        data: {
          session,
        },
      } =
        await supabase.auth.getSession();

      if (!session)
        return;

      await supabase
        .from(
          "transactions"
        )
        .insert({
          user_id:
            session.user
              .id,
          title:
            data.title,
          amount:
            data.amount,
          type:
            "expense",
          category:
            data.category,
          notes:
            "Scanned Receipt",
        });
    };

  const onFile =
    async (e: any) => {
      const file =
        e.target.files?.[0];

      if (file)
        pickFile(
          file
        );
    };

  return (
    <main className="min-h-screen bg-[#020617] text-white pb-28">
      <div className="max-w-md mx-auto px-5 pt-5">

        <header className="mb-6">
          <p className="text-xs text-slate-400">
            Scan Bukti Belanja
          </p>

          <h1 className="text-2xl font-semibold mt-1">
            Scan Struk
          </h1>
        </header>

        <section className="rounded-[30px] bg-[#0f172a] border border-white/5 p-5 mb-5">

          <div className="aspect-square rounded-[28px] bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">

            {loading ? (
              <Loader2
                size={
                  42
                }
                className="animate-spin text-blue-400"
              />
            ) : (
              <ScanLine
                size={
                  42
                }
                className="text-blue-400"
              />
            )}

          </div>

          <p className="text-center text-sm text-slate-400 mt-5">
            {loading
              ? "Scanning receipt..."
              : "Gunakan kamera atau upload gambar"}
          </p>

        </section>

        <input
          ref={
            cameraRef
          }
          hidden
          type="file"
          accept="image/*"
          capture="environment"
          onChange={
            onFile
          }
        />

        <input
          ref={
            uploadRef
          }
          hidden
          type="file"
          accept="image/*"
          onChange={
            onFile
          }
        />

        <section className="grid grid-cols-2 gap-3 mb-5">

          <button
            onClick={() =>
              cameraRef.current?.click()
            }
            className="h-14 rounded-2xl bg-blue-600 flex items-center justify-center gap-2 font-medium"
          >
            <Camera size={18} />
            Scan
          </button>

          <button
            onClick={() =>
              uploadRef.current?.click()
            }
            className="h-14 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center gap-2"
          >
            <ImagePlus size={18} />
            Upload
          </button>

        </section>

        {result && (
          <section className="rounded-3xl bg-white/5 border border-white/5 p-4 mb-5">

            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 rounded-full bg-green-500/15 text-green-400 flex items-center justify-center">
                <CheckCircle2 size={18} />
              </div>

              <div>
                <p className="text-sm font-semibold">
                  Scan Berhasil
                </p>

                <p className="text-xs text-slate-400">
                  Transaksi tersimpan
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">

              <InfoBox
                icon={
                  <Store size={14} />
                }
                label="Merchant"
                value={
                  result.title
                }
              />

              <InfoBox
                icon={
                  <BadgeDollarSign size={14} />
                }
                label="Total"
                value={formatRupiah(
                  result.amount
                )}
              />

              <InfoBox
                icon={
                  <Wallet size={14} />
                }
                label="Category"
                value={
                  result.category
                }
              />

              <InfoBox
                icon={
                  <CalendarDays size={14} />
                }
                label="Date"
                value={
                  result.date ||
                  "-"
                }
              />

            </div>

            {result.products
              ?.length >
              0 && (
              <div className="mt-4">
                <p className="text-xs text-slate-400 mb-2">
                  Items Detected
                </p>

                <div className="space-y-2">
                  {result.products.map(
                    (
                      item: string,
                      i: number
                    ) => (
                      <div
                        key={
                          i
                        }
                        className="rounded-2xl bg-white/5 px-3 py-2 text-xs text-slate-300 truncate"
                      >
                        {item}
                      </div>
                    )
                  )}
                </div>
              </div>
            )}

          </section>
        )}

        <section>

          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold">
              Terakhir Scan
            </h3>

            <button
              onClick={() =>
                router.push(
                  "/history"
                )
              }
              className="text-sm text-slate-400"
            >
              View All
            </button>
          </div>

          <div className="space-y-3">

            {items.map(
              (
                item: any
              ) => (
                <ScanRow
                  key={
                    item.id
                  }
                  title={
                    item.title
                  }
                  sub={
                    item.category
                  }
                  amount={`- ${formatRupiah(
                    Number(
                      item.amount
                    )
                  )}`}
                  icon={
                    item.category ===
                    "Food" ? (
                      <Store size={18} />
                    ) : item.category ===
                      "Shopping" ? (
                      <Wallet size={18} />
                    ) : (
                      <FileText size={18} />
                    )
                  }
                  date={new Date(
                    item.created_at
                  ).toLocaleDateString(
                    "id-ID"
                  )}
                />
              )
            )}

          </div>

        </section>

      </div>

      <BottomNav />
    </main>
  );
}

function InfoBox({
  label,
  value,
  icon,
}: any) {
  return (
    <div className="rounded-2xl bg-white/5 p-3">
      <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
        {icon}
        {label}
      </div>

      <p className="text-sm font-medium truncate">
        {value}
      </p>
    </div>
  );
}

function ScanRow({
  title,
  sub,
  amount,
  icon,
  date,
}: any) {
  return (
    <button className="w-full rounded-3xl bg-white/5 border border-white/5 p-4 flex items-center justify-between gap-3">

      <div className="flex items-center gap-3 min-w-0">

        <div className="w-11 h-11 rounded-full bg-white/10 flex items-center justify-center shrink-0">
          {icon}
        </div>

        <div className="text-left min-w-0">
          <p className="text-sm font-semibold truncate">
            {title}
          </p>

          <p className="text-xs text-slate-400 mt-1 truncate">
            {sub}
          </p>
        </div>

      </div>

      <div className="text-right shrink-0">
        <p className="text-sm font-semibold text-red-400">
          {amount}
        </p>

        <p className="text-xs text-slate-500 mt-1">
          {date}
        </p>
      </div>

    </button>
  );
}