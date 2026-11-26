import Link from "next/link";
import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col items-center justify-center px-4 text-center">
      <div className="max-w-md space-y-5 bg-white p-8 border border-neutral-200 rounded-lg shadow-sm">
        <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mx-auto">
          <FileText className="h-6 w-6 text-blue-600" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-mono uppercase tracking-wider text-blue-600">404</p>
          <h1 className="text-2xl font-bold text-neutral-900">Page not found</h1>
          <p className="text-sm text-neutral-600">
            The page or resume route you requested does not exist.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link href="/dashboard">
            <Button className="w-full sm:w-auto">Go to Dashboard</Button>
          </Link>
          <Link href="/">
            <Button variant="outline" className="w-full sm:w-auto">
              Return Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
