export default function GetAvatarText(name: string): string {
  if (!name || typeof name !== "string") return "U";

  const words = name.trim().split(/\s+/); // Tách các từ bằng khoảng trắng
  if (words.length === 0) return "U";

  const first = words[0][0] || "U";
  const last = words[words.length - 1][0] || "U";

  return (first + last).toUpperCase();
}
