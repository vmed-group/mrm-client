export default function formatVNMoney(value: unknown): string {
  if (typeof value === "number")
    return value.toLocaleString("vi-VN", {
      style: "currency",
      currency: "VND",
    });

  return "-";
}
