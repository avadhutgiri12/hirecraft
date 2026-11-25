export type DateFormat = "MMM YYYY" | "MM/YYYY" | "YYYY-MM" | "MMMM YYYY";

const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function formatDate(dateStr: string, format: DateFormat = "MMM YYYY"): string {
  if (!dateStr) return "";

  // Handle "Present" case
  if (dateStr.toLowerCase() === "present") return "Present";

  // Try parsing YYYY-MM or YYYY-MM-DD
  const parts = dateStr.split("-");
  if (parts.length >= 2) {
    const year = parts[0];
    const month = parseInt(parts[1], 10);

    if (month >= 1 && month <= 12) {
      switch (format) {
        case "MMM YYYY":
          return `${MONTHS_SHORT[month - 1]} ${year}`;
        case "MMMM YYYY":
          return `${MONTHS_LONG[month - 1]} ${year}`;
        case "MM/YYYY":
          return `${month.toString().padStart(2, "0")}/${year}`;
        case "YYYY-MM":
          return `${year}-${month.toString().padStart(2, "0")}`;
      }
    }
  }

  // If parsing fails, return original
  return dateStr;
}

export function parseDateInput(value: string): { year: string; month: string } | null {
  // Try YYYY-MM format
  const match = value.match(/^(\d{4})-(\d{2})$/);
  if (match) {
    return { year: match[1], month: match[2] };
  }
  return null;
}

export function formatDateForInput(dateStr: string): string {
  // Convert various formats to YYYY-MM for input fields
  const parts = dateStr.split("-");
  if (parts.length >= 2) {
    return `${parts[0]}-${parts[1]}`;
  }
  return "";
}

export function isPresent(value: string): boolean {
  return value.toLowerCase() === "present";
}

export function getDateRange(
  startDate: string,
  endDate: string,
  isPresent: boolean,
  format: DateFormat = "MMM YYYY"
): string {
  const start = formatDate(startDate, format);
  const end = isPresent ? "Present" : formatDate(endDate, format);
  return `${start} – ${end}`;
}