const STORAGE_QUOTA_WARNING_THRESHOLD = 0.8; // 80%

export interface StorageInfo {
  available: boolean;
  used: number;
  total: number;
  percentUsed: number;
  warning: boolean;
}

export function checkLocalStorageAvailability(): boolean {
  try {
    const testKey = "__storage_test__";
    localStorage.setItem(testKey, testKey);
    localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

export function getStorageInfo(): StorageInfo {
  if (!checkLocalStorageAvailability()) {
    return {
      available: false,
      used: 0,
      total: 0,
      percentUsed: 0,
      warning: false,
    };
  }

  let used = 0;
  for (const key in localStorage) {
    if (Object.prototype.hasOwnProperty.call(localStorage, key)) {
      used += localStorage[key].length + key.length;
    }
  }

  // Estimate total (5MB typical limit)
  const total = 5 * 1024 * 1024;
  const percentUsed = used / total;

  return {
    available: true,
    used,
    total,
    percentUsed,
    warning: percentUsed > STORAGE_QUOTA_WARNING_THRESHOLD,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

export function safeSetItem(key: string, value: string): { success: boolean; error?: string } {
  try {
    localStorage.setItem(key, value);
    return { success: true };
  } catch (error) {
    if (error instanceof DOMException && error.name === "QuotaExceededError") {
      return { success: false, error: "Storage quota exceeded. Please clear some data." };
    }
    return { success: false, error: error instanceof Error ? error.message : "Storage error" };
  }
}

export function safeGetItem(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeRemoveItem(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore errors
  }
}