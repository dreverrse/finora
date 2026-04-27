import { NextResponse } from "next/server";

const models = [
  "openai/gpt-4o-mini",
  "deepseek/deepseek-chat",
  "mistralai/mistral-small",
];

async function askAI(prompt: string) {
  for (const model of models) {
    try {
      const res = await fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model,
            messages: [
              {
                role: "user",
                content: prompt,
              },
            ],
          }),
        }
      );

      const data = await res.json();

      const text =
        data?.choices?.[0]?.message
          ?.content;

      if (text) return text;
    } catch {}
  }

  return "Pengeluaran terbesar Anda cukup tinggi. Fokus pada kategori paling besar dan sisihkan minimal 20% income untuk tabungan.";
}

export async function POST(req: Request) {
  const body = await req.json();

  const prompt = `
Anda adalah AI finance coach aplikasi Finora.

Tugas:
Berikan insight keuangan SUPER SINGKAT dan premium.

Aturan wajib:
- Bahasa Indonesia
- Maksimal 2 kalimat
- Maksimal 35 kata
- Tanpa angka list
- Tanpa markdown
- Langsung ke inti
- Fokus aksi yang berguna
- Nada profesional modern

Data user:
Income: ${body.income}
Expense: ${body.expense}
Balance: ${body.balance}
Top Category: ${body.category}

Contoh output bagus:
Pengeluaran food cukup tinggi bulan ini. Kurangi 15% agar tabungan bertambah stabil.

Saldo Anda sehat. Pertahankan ritme menabung dan batasi shopping mingguan.
`;

  const result = await askAI(prompt);

  return NextResponse.json({
    text: result,
  });
}