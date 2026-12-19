import { home } from "@/site.config";

/** "22 Nov 2026" in the home city's time zone */
export const formatDate = (date: Date) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: home.timeZone,
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
