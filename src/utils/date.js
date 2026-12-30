export function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTomorrowDateString() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return getLocalDateString(d);
}

export function formatDisplayDate(dateStr) {
  if (!dateStr) return "";
  const parts = String(dateStr).split("-");
  if (parts.length !== 3) return dateStr;
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-IN", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function parseTimeToMinutes(timeStr) {
  if (!timeStr) return 0;
  const match = String(timeStr)
    .trim()
    .match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!match) return 0;
  let hours = parseInt(match[1], 10);
  const mins = parseInt(match[2], 10);
  const period = (match[3] || "").toUpperCase();
  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;
  return hours * 60 + mins;
}

export function computeDurationLabel(departStr, arriveStr) {
  if (!departStr || !arriveStr) return "Direct";
  const start = parseTimeToMinutes(departStr);
  const end = parseTimeToMinutes(arriveStr);
  if (start === 0 && end === 0) return "Direct";
  let diff = end - start;
  if (diff <= 0) diff += 24 * 60;
  const h = Math.floor(diff / 60);
  const m = diff % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export function formatCurrency(amount) {
  const num = Number(amount || 0);
  return num.toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

export function hasTicketJourneyStarted(ticket, now = new Date()) {
  if (!ticket) return false;
  if (String(ticket.status || "").toLowerCase() === "cancelled") return false;

  const rawDate = ticket.travel_date || ticket.date;
  const departTime =
    ticket.departure_time || ticket.depart || ticket.busdepartTime;
  if (!rawDate || !departTime) return false;

  const dateStr = String(rawDate).slice(0, 10);
  if (dateStr !== getLocalDateString(now)) return false;

  const validTime = /^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i.test(
    String(departTime).trim()
  );
  if (!validTime) return false;

  const departMinutes = parseTimeToMinutes(departTime);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  return nowMinutes >= departMinutes;
}
