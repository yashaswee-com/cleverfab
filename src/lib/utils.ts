import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  // First use clsx to merge the inputs
  const merged = clsx(inputs);
  // Split by spaces, remove duplicates, then join back
  const uniqueClasses = [...new Set(merged.split(" "))].join(" ");
  return twMerge(uniqueClasses);
}

export function formatTime(date: Date | string): string {
  const dateObject = typeof date === "string" ? new Date(date) : date;
  return dateObject.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function formatDate(date: Date | string): string {
  const dateObject = typeof date === "string" ? new Date(date) : date;
  return dateObject.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function isToday(date: Date | string): boolean {
  const dateObject = typeof date === "string" ? new Date(date) : date;
  const today = new Date();
  return dateObject.toDateString() === today.toDateString();
}

export function isYesterday(date: Date | string): boolean {
  const dateObject = typeof date === "string" ? new Date(date) : date;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return dateObject.toDateString() === yesterday.toDateString();
}

export function getRelativeTime(date: Date | string): string {
  const dateObject = typeof date === "string" ? new Date(date) : date;
  if (isToday(dateObject)) {
    return formatTime(dateObject);
  } else if (isYesterday(dateObject)) {
    return "Yesterday";
  } else {
    return formatDate(dateObject);
  }
}

export function debounce<T extends (...arguments_: any[]) => any>(
  function_: T,
  wait: number
): (...arguments_: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...arguments_: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => function_(...arguments_), wait);
  };
}

export function throttle<T extends (...arguments_: any[]) => any>(
  function_: T,
  limit: number
): (...arguments_: Parameters<T>) => void {
  let inThrottle: boolean;
  return (...arguments_: Parameters<T>) => {
    if (!inThrottle) {
      function_(...arguments_);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

export function generateId(): string {
  return Math.random().toString(36).slice(2, 11);
}

export function isValidApiKey(key: string): boolean {
  return !!(key && key.length > 0 && key.trim() !== "");
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + "...";
}

export function sanitizeInput(input: string): string {
  return input.trim().replaceAll(/[<>]/g, "");
}
