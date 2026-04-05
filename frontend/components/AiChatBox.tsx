"use client";

import { AlertCircle, Brain, Copy, Sparkles, Wand2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { callClaudeStream } from "@/lib/claude";
import { useSession } from "next-auth/react";

interface AiChatBoxProps {
  question: string;
  subject: string;
  year: number;
  exam: string;
  paperId: string;
}

export default function AiChatBox({
  question,
  subject,
  year,
  exam,
  paperId,
}: AiChatBoxProps) {
  const { data: session } = useSession();
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSolve = async () => {
    if (!session?.user) {
      setError("Please login to use AI solver");
      return;
    }

    setLoading(true);
    setError(null);
    setResponse("");

    try {
      // callClaudeStream uses fetch and Reader to stream SSE from the backend
      await callClaudeStream(
        { question, subject, year, exam, paperId },
        (chunk) => {
          setResponse((prev) => prev + chunk);
        },
        (session as any).accessToken || "" // Assume accessToken is mapped in session
      );
    } catch (err: any) {
      if (err.message === "LIMIT_EXCEEDED") {
        setError("LIMIT_EXCEEDED");
      } else {
        setError(err.message || "Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(response);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isLimitExceeded = error === "LIMIT_EXCEEDED";

  return (
    <div className="mt-4 w-full">
      {!response && !loading && !error && (
        <Button
          onClick={handleSolve}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium shadow-md transition-all hover:scale-[1.02] flex items-center gap-2"
        >
          <Wand2 className="w-4 h-4" />
          Solve with AI
        </Button>
      )}

      {(response || loading || error) && (
        <Card className="border-indigo-100 dark:border-indigo-900 overflow-hidden bg-white dark:bg-gray-800 shadow-xl">
          <CardContent className="p-0">
            <div className="flex items-center justify-between px-4 py-3 bg-indigo-50 dark:bg-indigo-950/30 border-b border-indigo-100 dark:border-indigo-900/50">
              <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-400 font-bold text-sm">
                <Brain className="w-4 h-4" />
                AI EXPLANATION
              </div>
              {response && !loading && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopy}
                  className="h-8 px-2 text-indigo-600 hover:bg-white dark:hover:bg-indigo-900/40"
                >
                  {copied ? "Copied!" : <Copy className="w-4 h-4" />}
                </Button>
              )}
            </div>

            <div className="p-5 font-sans leading-relaxed text-gray-800 dark:text-gray-200">
              {error && (
                <div className="mb-4">
                  {isLimitExceeded ? (
                    <Alert variant="destructive" className="bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-900/20 dark:border-amber-900 dark:text-amber-400">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription className="font-medium">
                        You've used your 3 free AI solutions today.
                        <Button
                          variant="link"
                          asChild
                          className="p-1 h-auto font-bold text-amber-900 underline dark:text-amber-300"
                        >
                          <a href="/subscription">Upgrade to Pro</a>
                        </Button>
                      </AlertDescription>
                    </Alert>
                  ) : (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        {error}
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              )}

              {response && (
                <div className="prose dark:prose-invert max-w-none whitespace-pre-wrap text-sm sm:text-base">
                  {response}
                  {loading && (
                    <span className="inline-block w-1.5 h-4 ml-1 bg-indigo-600 animate-pulse align-middle" />
                  )}
                </div>
              )}

              {loading && !response && (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-2 text-gray-500 italic animate-pulse">
                    <Sparkles className="w-4 h-4 text-indigo-500" />
                    Analyzing question...
                  </div>
                  <div className="space-y-2">
                    <div className="h-4 w-full bg-gray-100 dark:bg-gray-700 rounded animate-pulse" />
                    <div className="h-4 w-3/4 bg-gray-100 dark:bg-gray-700 rounded animate-pulse" />
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
