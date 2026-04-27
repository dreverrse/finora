export function formatRupiah(
  amount: number
) {
  return new Intl.NumberFormat(
    "id-ID",
    {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }
  ).format(amount);
}

export function formatShortRupiah(
  amount: number
) {
  const abs =
    Math.abs(amount);

  if (
    abs >=
    1000000000
  ) {
    return (
      "Rp " +
      (
        amount /
        1000000000
      )
        .toFixed(1)
        .replace(
          ".0",
          ""
        ) +
      " M"
    );
  }

  if (
    abs >=
    1000000
  ) {
    return (
      "Rp " +
      (
        amount /
        1000000
      )
        .toFixed(1)
        .replace(
          ".0",
          ""
        ) +
      " jt"
    );
  }

  if (
    abs >=
    1000
  ) {
    return (
      "Rp " +
      (
        amount /
        1000
      )
        .toFixed(0) +
      " rb"
    );
  }

  return (
    "Rp " +
    amount
  );
}