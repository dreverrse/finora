import { supabase } from "@/lib/supabase";

export const createNotification =
async ({
  userId,
  title,
  message,
  type = "default",
}: any) => {
  if (!userId) return;

  await supabase
    .from("notifications")
    .insert({
      user_id: userId,
      title,
      message,
      type,
      is_read: false,
    });
};

export const unreadCount =
async (userId: string) => {
  if (!userId) return 0;

  const { data } =
    await supabase
      .from("notifications")
      .select("id")
      .eq("user_id", userId)
      .eq("is_read", false);

  return (
    data?.length || 0
  );
};

export const markAllRead =
async (userId: string) => {
  if (!userId) return;

  await supabase
    .from("notifications")
    .update({
      is_read: true,
    })
    .eq("user_id", userId);
};

export const deleteAllNotifications =
async (userId: string) => {
  if (!userId) return;

  await supabase
    .from("notifications")
    .delete()
    .eq("user_id", userId);
};

export const notifyTransaction =
async ({
  userId,
  title,
  amount,
  type,
}: any) => {
  await createNotification({
    userId,
    title:
      type === "income"
        ? "Income Received"
        : "Transaction Added",
    message: `${title} ${
      type === "income"
        ? "+"
        : "-"
    } Rp ${Number(
      amount
    ).toLocaleString("id-ID")}`,
    type,
  });
};

export const notifyBudgetWarning =
async ({
  userId,
  expense,
  limit = 2000000,
}: any) => {
  if (
    Number(expense) <
    Number(limit)
  )
    return;

  const today =
    new Date()
      .toISOString()
      .split("T")[0];

  const { data } =
    await supabase
      .from("notifications")
      .select("id")
      .eq("user_id", userId)
      .eq("type", "warning")
      .gte(
        "created_at",
        `${today} 00:00:00`
      );

  if (
    data &&
    data.length > 0
  )
    return;

  await createNotification({
    userId,
    title:
      "Budget Warning",
    message: `Pengeluaran melewati Rp ${Number(
      limit
    ).toLocaleString(
      "id-ID"
    )}`,
    type: "warning",
  });
};

export const notifyMonthlyBill =
async (
  userId: string
) => {
  const day =
    new Date().getDate();

  if (day !== 25)
    return;

  const monthKey =
    new Date()
      .toISOString()
      .slice(0, 7);

  const { data } =
    await supabase
      .from("notifications")
      .select("id")
      .eq("user_id", userId)
      .eq("type", "bill")
      .gte(
        "created_at",
        `${monthKey}-01`
      );

  if (
    data &&
    data.length > 0
  )
    return;

  await createNotification({
    userId,
    title:
      "Bill Reminder",
    message:
      "Tagihan bulanan jatuh tempo minggu ini",
    type: "bill",
  });
};

export const cleanupOldNotifications =
async (
  userId: string
) => {
  const limitDate =
    new Date(
      Date.now() -
        30 *
          24 *
          60 *
          60 *
          1000
    )
      .toISOString();

  await supabase
    .from("notifications")
    .delete()
    .eq("user_id", userId)
    .lt(
      "created_at",
      limitDate
    );
};