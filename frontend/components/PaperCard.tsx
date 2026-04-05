"use client";

import Link from "next/link";
import { CheckCircle, FileText, HelpCircle, Layers } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface PaperCardProps {
  id: string;
  title: string;
  year: number;
  subject: string;
  exam: {
    name: string;
    slug: string;
    logoUrl?: string;
  };
  questionCount?: number;
  isVerified?: boolean;
}

export default function PaperCard({
  id,
  title,
  year,
  subject,
  exam,
  questionCount,
  isVerified,
}: PaperCardProps) {
  return (
    <Card className="group relative overflow-hidden transition-all hover:shadow-lg dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:-translate-y-1">
      <CardContent className="p-5">
        <div className="flex gap-4">
          {/* Left Icon Section */}
          <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
            {exam.logoUrl ? (
              <img src={exam.logoUrl} alt={exam.name} className="w-8 h-8 object-contain" />
            ) : (
              <FileText className="w-6 h-6" />
            )}
          </div>

          {/* Main Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-tighter">
                {exam.name}
              </span>
              {isVerified && (
                <Badge variant="outline" className="h-4 px-1 text-[10px] bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800">
                  <CheckCircle className="w-2.5 h-2.5 mr-0.5" />
                  Verified
                </Badge>
              )}
            </div>
            
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 truncate mb-1">
              {title}
            </h3>
            
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-gray-500 dark:text-gray-400">
              <span className="flex items-center">
                <Layers className="w-3.5 h-3.5 mr-1" />
                {subject}
              </span>
              <span className="flex items-center font-semibold text-gray-700 dark:text-gray-300">
                {year}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Details */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100 dark:border-gray-700/50">
          <div className="flex gap-2">
            {questionCount && (
              <Badge variant="secondary" className="font-normal text-xs bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                <HelpCircle className="w-3 h-3 mr-1" />
                {questionCount} Questions
              </Badge>
            )}
          </div>
          
          <Link href={`/papers/${id}`} className="block">
            <Button size="sm" variant="outline" className="text-xs h-8 border-indigo-200 text-indigo-600 hover:bg-indigo-600 hover:text-white transition-all">
              View Paper
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * Skeleton loader for PaperCard
 */
export function PaperCardSkeleton() {
  return (
    <Card className="overflow-hidden border-gray-200 dark:border-gray-700 dark:bg-gray-800">
      <CardContent className="p-5">
        <div className="flex gap-4">
          <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-700 animate-pulse" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-20 bg-gray-100 dark:bg-gray-700 rounded animate-pulse" />
            <div className="h-5 w-full bg-gray-200 dark:bg-gray-600 rounded animate-pulse" />
            <div className="h-3 w-2/3 bg-gray-100 dark:bg-gray-700 rounded animate-pulse" />
          </div>
        </div>
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100 dark:border-gray-700/50">
          <div className="h-5 w-24 bg-gray-100 dark:bg-gray-700 rounded animate-pulse" />
          <div className="h-8 w-24 bg-gray-100 dark:bg-gray-700 rounded animate-pulse" />
        </div>
      </CardContent>
    </Card>
  );
}
