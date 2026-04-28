"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import {
formatRupiah,
formatShortRupiah,
} from "@/lib/currency";

import {
  notifyTransaction,
  unreadCount,
  notifyBudgetWarning,
  notifyMonthlyBill
} from "@/lib/notification";

import BottomNav from "@/components/bottom-nav";

import {
User,
Bell,
Plus,
ScanLine,
PiggyBank,
BarChart3,
X,
TrendingUp,
Wallet,
Receipt,
ShoppingBag,
UtensilsCrossed,
Car,
Briefcase,
CreditCard
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const categoryList = [
  {
    name: "Lainnya",
    icon: Wallet,
    color: "from-blue-500 to-blue-600",
    type: "expense",
  },
  {
    name: "Makanan",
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

export default function HomePage() {
const router = useRouter();

const [fullName, setFullName] =
useState("User");

const [avatar, setAvatar] =
useState("");

const [greeting, setGreeting] =
useState("Selamat Datang");

const [balance, setBalance] =
useState(0);

const [items, setItems] =
useState<any[]>([]);

const [tab, setTab] =
useState("daily");

const [open, setOpen] =
useState(false);

const [title, setTitle] =
useState("");

const [amount, setAmount] =
useState("");

const [type, setType] =
useState("income");

const [category, setCategory] =
useState("General");

const [chartReady, setChartReady] =
  useState(false);
  
const [notes, setNotes] =
useState("");

const [hasNotif, setHasNotif] =
  useState(false);
  
useEffect(() => {
init();
setGreetingText();
const timer =
    setTimeout(() => {
      setChartReady(true);
    }, 300);

  return () =>
    clearTimeout(timer);
}, []);

const setGreetingText =
() => {
const hour =
new Date().getHours();

if (hour >= 4 && hour < 11) {  
  setGreeting(  
    "Selamat Pagi"  
  );  
  return;  
}  

if (hour >= 11 && hour < 15) {  
  setGreeting(  
    "Selamat Siang"  
  );  
  return;  
}  

if (hour >= 15 && hour < 18) {  
  setGreeting(  
    "Selamat Sore"  
  );  
  return;  
}  

setGreeting(  
  "Selamat Malam"  
);

};

const init = async () => {
const {
data: { session },
} = await supabase.auth.getSession();

if (!session) {  
  router.push("/login");  
  return;  
}  

const { data: profile } =  
  await supabase  
    .from("profiles")  
    .select("full_name, avatar_url")  
    .eq("id", session.user.id)  
    .single();  

setFullName(  
  profile?.full_name ||  
    "User"  
);  
  
setAvatar(
  profile?.avatar_url
    ? `${profile.avatar_url}?v=${Date.now()}`
    : ""
);

loadTransactions(session.user.id);
loadNotifications(session.user.id);

};

const loadTransactions =
async (userId: string) => {
const { data } =
await supabase
.from("transactions")
.select("*")
.eq("user_id", userId)
.order("created_at", {
ascending: false,
});

const list =  
    data || [];  

  setItems(list);  

  let total = 0;  

  list.forEach(  
    (item: any) => {  
      if (  
        item.type ===  
        "income"  
      ) {  
        total += Number(  
          item.amount  
        );  
      } else {  
        total -= Number(  
          item.amount  
        );  
      }  
    }  
  );  

  setBalance(total);  
};

const loadNotifications =
  async (userId: string) => {
    const { data } =
      await supabase
        .from("notifications")
        .select("id,is_read")
        .eq("user_id", userId)
        .eq("is_read", false);

    setHasNotif(
      (data || []).length > 0
    );
  };

const addTransaction =
async () => {
const {
data: { session },
} =
await supabase.auth.getSession();

if (!session) return;  

  if (  
    !title ||  
    !amount  
  )  
    return;  

  await supabase  
    .from(  
      "transactions"  
    )  
    .insert({  
      user_id:  
        session.user.id,  
      title,  
      amount:  
        Number(amount),  
      type,  
      category,  
      notes,  
    });  

  setTitle("");  
  setAmount("");  
  setType("income");  
  setCategory("General");  
  setNotes("");  
  setOpen(false);  

  loadTransactions(  
    session.user.id  
  );  
};

const now =
new Date();

const filtered =
items.filter(
(item: any) => {
const d =
new Date(
item.created_at
);

if (  
      tab ===  
      "daily"  
    ) {  
      return (  
        d.toDateString() ===  
        now.toDateString()  
      );  
    }  

    if (  
      tab ===  
      "weekly"  
    ) {  
      const diff =  
        (now.getTime() -  
          d.getTime()) /  
        86400000;  

      return diff <= 7;  
    }  

    return (  
      d.getMonth() ===  
        now.getMonth() &&  
      d.getFullYear() ===  
        now.getFullYear()  
    );  
  }  
);

const income =
filtered
.filter(
(x: any) =>
x.type ===
"income"
)
.reduce(
(
a: number,
b: any
) =>
a +
Number(
b.amount
),
0
);

const expense =
filtered
.filter(
(x: any) =>
x.type ===
"expense"
)
.reduce(
(
a: number,
b: any
) =>
a +
Number(
b.amount
),
0
);

const shopping =
filtered
.filter(
(x: any) =>
x.category
?.toLowerCase() ===
"Belanja"
)
.reduce(
(
a: number,
b: any
) =>
a +
Number(
b.amount
),
0
);

const food =
filtered
.filter(
(x: any) =>
x.category
?.toLowerCase() ===
"Makanan"
)
.reduce(
(
a: number,
b: any
) =>
a +
Number(
b.amount
),
0
);

const transport =
filtered
.filter(
(x: any) =>
x.category
?.toLowerCase() ===
"Transportasi"
)
.reduce(
(
a: number,
b: any
) =>
a +
Number(
b.amount
),
0
);

const salary =

filtered
.filter(
(x: any) =>
x.category
?.toLowerCase() ===
"Gaji"
)
.reduce(
(
a: number,
b: any
) =>
a +
Number(
b.amount
),
0
);

const bills =
filtered
.filter(
(x: any) =>
x.category
?.toLowerCase() ===
"Tagihan"
)
.reduce(
(
a: number,
b: any
) =>
a +
Number(
b.amount
),
0
);

const chartData =
filtered.map(
(
item: any,
index: number
) => ({
name: `${index + 1}`,
value:
Number(
item.amount
),
})
);

return (
<main className="min-h-screen bg-[#020617] text-white pb-28">
<div className="max-w-md mx-auto px-5 pt-5">

<header className="flex items-center justify-between mb-5">  

      <div className="flex items-center gap-3">  

        <button

onClick={() =>
router.push("/profile")
}
className="w-12 h-12 rounded-full overflow-hidden bg-white/10 flex items-center justify-center shrink-0"

> 

{avatar ? (
<img
src={avatar}
alt="avatar"
className="w-full h-full object-cover"
onError={() =>
setAvatar("")
}
/>
) : (
<User size={34} />
)}
</button>

<div>  
          <p className="text-xs text-slate-400">  
            {greeting}  
          </p>  

          <h1 className="text-2xl font-bold">  
            {fullName}  
          </h1>  
        </div>  

      </div>  

      <div className="flex gap-2">  

        <button
  onClick={() =>
    router.push("/notification")
  }
  className="relative w-14 h-14 rounded-full bg-white/5 border border-white/10 backdrop-blur-xl flex items-center justify-center shadow-[0_10px_30px_rgba(0,0,0,.25)] active:scale-95 transition-all"
>
  <Bell
    size={20}
    className="text-white"
  />
  
  {hasNotif && (
    <span className="absolute top-3 right-3 w-3 h-3 rounded-full bg-red-500 ring-2 ring-[#020617]" />
  )}
</button>

      </div>  

    </header>  

    <section className="rounded-[30px] bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 p-5 mb-6">  

      <p className="text-sm text-blue-100">  
        Jumlah Saldo
      </p>  

      <h2 className="text-4xl font-bold mt-4">  
        {formatRupiah(  
          balance  
        )}  
      </h2>  

      <div className="grid grid-cols-4 gap-3 mt-6">

<Quick
icon={<Plus size={18} />}
text="Add"
onClick={() => setOpen(true)}
/>

<Quick
icon={<ScanLine size={18} />}
text="Scan" onClick={() =>
router.push("/scan")
}
/>

<Quick
icon={<PiggyBank size={18} />}
text="Goals" onClick={() =>
router.push("/goals")
}
/>

<Quick
icon={<BarChart3 size={18} />}
text="Insight" onClick={() =>
router.push("/insights")
}
/>

</div>  </section>  

    <section className="mb-6">  

      <h3 className="text-2xl font-bold mb-4">  
        Statistik Keuangan
      </h3>  

      <div className="grid grid-cols-3 gap-2 mb-4">  

        <TabBtn  
          text="Harian"  
          active={  
            tab ===  
            "daily"  
          }  
          onClick={() =>  
            setTab(  
              "daily"  
            )  
          }  
        />  

        <TabBtn  
          text="Mingguan"  
          active={  
            tab ===  
            "weekly"  
          }  
          onClick={() =>  
            setTab(  
              "weekly"  
            )  
          }  
        />  

        <TabBtn  
          text="Bulanan"  
          active={  
            tab ===  
            "monthly"  
          }  
          onClick={() =>  
            setTab(  
              "monthly"  
            )  
          }  
        />  

      </div>  

      <div className="rounded-3xl bg-white/5 border border-white/5 p-5 mb-4">  

        <div className="flex justify-between items-start">  

          <div>  
            <p className="text-sm text-slate-400">  
              Total Pengeluaran
            </p>  

            <h2 className="text-3xl font-semibold mt-2">  
              {formatRupiah(  
                expense  
              )}  
            </h2>  
          </div>  

          <div className="text-green-400 flex items-center gap-1 text-sm">  
            <TrendingUp size={15} />  
            Live  
          </div>  

        </div>  
        
<div className="h-52 w-full min-w-0 mt-5">

  {chartReady ? (

    chartData.length > 0 ? (

      <ResponsiveContainer
        width="100%"
        height="100%"
      >

        <AreaChart
          data={chartData}
          margin={{
            top: 10,
            right: 0,
            left: -25,
            bottom: 0,
          }}
        >

          <defs>

            <linearGradient
              id="lineBlue"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor="#3b82f6"
                stopOpacity={0.9}
              />
              <stop
                offset="100%"
                stopColor="#3b82f6"
                stopOpacity={0}
              />
            </linearGradient>

          </defs>

          <CartesianGrid
            stroke="#1e293b"
            strokeDasharray="3 3"
            vertical={false}
          />

          <XAxis
            dataKey="name"
            tickLine={false}
            axisLine={false}
            stroke="#64748b"
            fontSize={11}
          />

          <YAxis hide />

          <Tooltip
            cursor={{
              stroke: "#3b82f6",
              strokeWidth: 1,
            }}
            contentStyle={{
              background: "#0f172a",
              border:
                "1px solid rgba(255,255,255,.08)",
              borderRadius: "18px",
              color: "#fff",
              boxShadow:
                "0 20px 40px rgba(0,0,0,.35)",
            }}
            labelStyle={{
              color: "#94a3b8",
            }}
            formatter={(value: any) =>
              formatRupiah(
                Number(value)
              )
            }
          />

          <Area
            type="monotone"
            dataKey="value"
            stroke="#3b82f6"
            strokeWidth={4}
            fill="url(#lineBlue)"
            dot={{
              r: 0,
            }}
            activeDot={{
              r: 6,
              fill: "#3b82f6",
              stroke:
                "#ffffff",
              strokeWidth: 2,
            }}
            animationDuration={1200}
          />

        </AreaChart>

      </ResponsiveContainer>

    ) : (

      <div className="h-full rounded-3xl bg-white/5 flex items-center justify-center text-sm text-slate-500">
        Belum ada data transaksi
      </div>

    )

  ) : (

    <div className="h-full rounded-3xl bg-white/5 animate-pulse" />

  )}

</div>

</div>


      <div className="grid grid-cols-2 gap-3 mb-4">  

        <MiniCard  
          icon={  
            <Wallet size={16} />  
          }  
          title="Pendapatan"  
          value={formatShortRupiah(  
            income  
          )}  
        />  

        <MiniCard  
          icon={  
            <Receipt size={16} />  
          }  
          title="Pengeluaran"  
          value={formatShortRupiah(  
            expense  
          )}  
        />  

      </div>  

      <div className="space-y-3">  

        <CategoryRow  
          icon={  
            <ShoppingBag size={16} />  
          }  
          title="Belanja"  
          amount={formatShortRupiah(  
            shopping  
          )}  
        />  

        <CategoryRow  
          icon={  
            <UtensilsCrossed size={16} />  
          }  
          title="Makanan"  
          amount={formatShortRupiah(  
            food  
          )}  
        />  

        <CategoryRow  
          icon={  
            <Car size={16} />  
          }  
          title="Transportasi"  
          amount={formatShortRupiah(  
            transport  
          )}  
        />  
          
        <CategoryRow  
          icon={  
            <Briefcase size={16} />  
          }  
          title="Gaji"  
          amount={formatShortRupiah(  
            salary  
          )}  
        />  
          
        <CategoryRow  
          icon={  
            <CreditCard size={16} />  
          }  
          title="Tagihan"  
          amount={formatShortRupiah(  
            bills
          )}  
        />  

      </div>  

    </section>  

    <section>  

      <div className="flex items-center justify-between mb-4">

  <h3 className="text-2xl font-bold">  
    Transaksi Terakhir
  </h3>  </div>  <div className="space-y-3">  

        {items  
          .slice(0, 3)  
          .map(  
            (  
              item  
            ) => (  
              <Tx  
                key={  
                  item.id  
                }  
                title={  
                  item.title  
                }  
                date={new Date(  
                  item.created_at  
                ).toLocaleDateString(  
                  "id-ID"  
                )}  
                amount={`${  
                  item.type ===  
                  "income"  
                    ? "+"  
                    : "-"  
                } ${formatRupiah(  
                  Number(  
                    item.amount  
                  )  
                )}`}  
                positive={  
                  item.type ===  
                  "income"  
                }  
              />  
            )  
          )}  

      </div>  

    </section>  

  </div>  

  <BottomNav />  

  {open && (  
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end">  

      <div className="w-full max-w-md mx-auto bg-[#0f172a] rounded-t-[34px] border-t border-white/5 shadow-[0_-20px_60px_rgba(0,0,0,.45)] p-5 max-h-[80vh] overflow-y-auto animate-slideUp">  

        <div className="w-14 h-1.5 bg-white/20 rounded-full mx-auto mb-5" />  

        <div className="flex items-center justify-between mb-5">  

          <h2 className="text-xl font-semibold">  
            Tambah Transaksi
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
            placeholder="Contoh: Makan"  
            value={title}  
            onChange={(e) =>  
              setTitle(  
                e.target.value  
              )  
            }  
            className="w-full h-14 px-4 rounded-2xl bg-white/5 border border-white/5 outline-none"  
          />  

          <input  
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

    {categoryList.map((item) => {
      const Icon = item.icon;

      const active =
        category === item.name;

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
    })}

  </div>

</div>

          <textarea  
            rows={3}  
            placeholder="Deskripsi (opsional)"  
            value={notes}  
            onChange={(e) =>  
              setNotes(  
                e.target.value  
              )  
            }  
            className="w-full p-4 rounded-2xl bg-white/5 border border-white/5 outline-none resize-none"  
          />  

          <button  
            onClick={  
              addTransaction  
            }  
            className="w-full h-14 rounded-2xl bg-blue-600 font-semibold text-lg"  
          >  
            Simpan
          </button>  

        </div>  

      </div>  

    </div>  
  )}  

</main>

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
className="h-20 rounded-2xl bg-black/10 flex flex-col items-center justify-center gap-2"  
>
{icon}
<span className="text-[11px]">
{text}
</span>
</button>
);
}

function TabBtn({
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

function MiniCard({
icon,
title,
value,
}: any) {
return (
<div className="rounded-3xl bg-white/5 border border-white/5 p-4">
<div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center mb-3">
{icon}
</div>

<p className="text-xs text-slate-400">  
    {title}  
  </p>  

  <h4 className="text-xl font-semibold mt-1">  
    {value}  
  </h4>  
</div>

);
}

function CategoryRow({
icon,
title,
amount,
}: any) {
return (
<div className="rounded-3xl bg-white/5 border border-white/5 p-4 flex items-center justify-between">

<div className="flex items-center gap-3">  
    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">  
      {icon}  
    </div>  

    <p className="text-sm font-medium">  
      {title}  
    </p>  
  </div>  

  <p className="text-sm font-medium">  
    {amount}  
  </p>  
</div>

);
}

function Tx({
title,
date,
amount,
positive,
}: any) {
return (
<div className="rounded-3xl bg-white/5 border border-white/5 p-4 flex justify-between items-center">

<div>  
    <p className="text-sm font-medium">  
      {title}  
    </p>  

    <p className="text-xs text-slate-400 mt-1">  
      {date}  
    </p>  
  </div>  

  <p  
    className={  
      positive  
        ? "text-green-400 text-sm font-semibold"  
        : "text-red-400 text-sm font-semibold"  
    }  
  >  
    {amount}  
  </p>  
</div>

);
}