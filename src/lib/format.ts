export function formatRupiah(amount: number | null | undefined): string {
  const safe = Number(amount ?? 0);
  return "Rp " + safe.toLocaleString("id-ID");
}

export function formatPhoneDisplay(phone: string): string {
  const clean = phone.replace(/[^\d]/g, "");
  return clean.startsWith("62") ? `+${clean}` : phone;
}

export function formatTelHref(phone: string): string {
  const clean = phone.replace(/[^\d]/g, "");
  return `tel:+${clean}`;
}

export function formatWhatsAppHref(phone: string, message: string): string {
  const clean = phone.replace(/[^\d]/g, "");
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

export function formatGoogleMapsHref(
  lat: number | null,
  lng: number | null,
  fallbackAddress?: string | null
): string {
  if (lat !== null && lng !== null) {
    return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  }
  const query = encodeURIComponent(fallbackAddress ?? "");
  return `https://www.google.com/maps/dir/?api=1&destination=${query}`;
}

export function formatTimeWib(isoString: string | null): string {
  if (!isoString) return "-";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "-";
  return (
    new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Jakarta",
    }).format(date) + " WIB"
  );
}

export function formatDateId(dateString: string | null): string {
  if (!dateString) return "-";
  const normalized = dateString.includes("T")
    ? dateString
    : `${dateString}T00:00:00+07:00`;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

export function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return "0d";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs}d`;
  return `${mins}m ${secs}d`;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDaysIsoDate(days: number): string {
  const now = new Date();
  now.setDate(now.getDate() + days);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
