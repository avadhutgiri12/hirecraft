"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AlertTriangle, FileText, Menu, X } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { getStorageInfo, formatBytes } from "@/lib/utils/storage";
import { cn } from "@/lib/utils/cn";

function subscribeStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getStorageSnapshot(): string | null {
  const info = getStorageInfo();
  if (!info.available) {
    return "Browser localStorage is unavailable (private mode or blocked). Your changes cannot be saved automatically.";
  }
  if (info.warning) {
    return `Browser storage is ${Math.round(info.percentUsed * 100)}% full (${formatBytes(info.used)} used). Consider deleting unused resumes.`;
  }
  return null;
}

function getServerStorageSnapshot(): string | null {
  return null;
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const storageWarning = useSyncExternalStore(
    subscribeStorage,
    getStorageSnapshot,
    getServerStorageSnapshot
  );

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-neutral-50 flex flex-col">
        <header className="border-b border-neutral-200 bg-white sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <Link href="/" className="flex items-center gap-2 font-bold text-xl text-neutral-900">
                <FileText className="h-6 w-6 text-blue-600" />
                <span>HireCraft</span>
              </Link>

              <nav className="hidden md:flex items-center gap-6" aria-label="Main navigation">
                <Link
                  href="/dashboard"
                  className={cn(
                    "text-sm font-medium transition-colors",
                    pathname === "/dashboard"
                      ? "text-blue-600"
                      : "text-neutral-600 hover:text-neutral-900"
                  )}
                >
                  Dashboard
                </Link>
                <Link
                  href="/settings"
                  className={cn(
                    "text-sm font-medium transition-colors",
                    pathname === "/settings"
                      ? "text-blue-600"
                      : "text-neutral-600 hover:text-neutral-900"
                  )}
                >
                  Settings
                </Link>
              </nav>

              <button
                type="button"
                className="md:hidden p-2 rounded-lg hover:bg-neutral-100 transition-colors"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>

            {mobileMenuOpen && (
              <div className="md:hidden py-4 border-t border-neutral-200">
                <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-4 py-2 text-sm font-medium text-neutral-700 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors"
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/settings"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-4 py-2 text-sm font-medium text-neutral-700 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors"
                  >
                    Settings
                  </Link>
                </nav>
              </div>
            )}
          </div>
        </header>

        {storageWarning && (
          <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4">
            <Alert className="border-amber-300 bg-amber-50 text-amber-900">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <AlertDescription>{storageWarning}</AlertDescription>
            </Alert>
          </div>
        )}

        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>

        <footer className="border-t border-neutral-200 bg-white py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-neutral-500">
            Your resumes and API keys stay in your browser. No server storage.
            <Link href="/settings" className="text-blue-600 hover:underline ml-2">
              Manage Data &amp; Privacy
            </Link>
          </div>
        </footer>
      </div>
    </TooltipProvider>
  );
}
