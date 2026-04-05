import Link from "next/link";
import { ArrowLeft, Search, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center p-4 text-center">
      <div className="relative mb-8">
        <div className="text-9xl font-black text-gray-100 dark:text-gray-900 select-none">404</div>
        <div className="absolute inset-0 flex items-center justify-center">
          <Search className="w-20 h-20 text-indigo-600 animate-bounce" />
        </div>
      </div>
      
      <h1 className="text-3xl font-black text-gray-900 dark:text-white mb-2 tracking-tight">
        QUESTION NOT FOUND
      </h1>
      <p className="text-gray-500 max-w-sm mb-10 font-medium leading-relaxed">
        We searched our entire database of 50,000+ papers but couldn't find the page you're looking for.
      </p>

      <div className="flex flex-col sm:flex-row gap-4">
        <Link href="/">
          <Button variant="outline" className="h-12 px-8 font-bold border-gray-200 dark:border-gray-800">
            <Home className="w-4 h-4 mr-2" />
            Go Home
          </Button>
        </Link>
        <Link href="/papers">
          <Button className="h-12 px-8 font-bold bg-indigo-600 hover:bg-indigo-700 shadow-lg">
            <Search className="w-4 h-4 mr-2" />
            Browse Papers
          </Button>
        </Link>
      </div>

      <div className="mt-20 p-6 rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 flex items-center gap-4 text-left max-w-md">
         <div className="w-10 h-10 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center text-indigo-600 border border-indigo-100 dark:border-indigo-900 shadow-sm">
            <ArrowLeft className="w-5 h-5" />
         </div>
         <div>
            <div className="text-xs font-black text-gray-400 uppercase tracking-widest">PRO TIP</div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 leading-snug">
              If an official paper was recently released, it usually takes 2-3 days for our scrapers to verify and upload it.
            </p>
         </div>
      </div>
    </div>
  );
}
