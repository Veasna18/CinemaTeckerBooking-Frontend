const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export function parseShowtime(value) {
  const text = String(value || "").trim();
  const match = text.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:[T\s]+(\d{2}):(\d{2})(?::(\d{2}))?)/
  );

  if (!match) return null;

  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
    hour: Number(match[4]),
    minute: Number(match[5]),
  };
}

export function formatShowtime(value) {
  const parts = parseShowtime(value);
  if (!parts) return String(value || "").replace("T", " ").slice(0, 16);

  const month = MONTHS[parts.month - 1] || "";
  const hour = String(parts.hour).padStart(2, "0");
  const minute = String(parts.minute).padStart(2, "0");
  return `${String(parts.day).padStart(2, "0")} ${month} ${parts.year}, ${hour}:${minute}`;
}

export function toDatetimeLocal(value) {
  const text = String(value || "").trim();
  const match = text.match(/^(\d{4}-\d{2}-\d{2})[T\s]+(\d{2}:\d{2})/);
  return match ? `${match[1]}T${match[2]}` : "";
}
