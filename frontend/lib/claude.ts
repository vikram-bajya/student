/**
 * Fetch and stream AI solutions from the backend
 */
export async function callClaudeStream(
  props: {
    question: string;
    paperId?: string;
    subject: string;
    year: number;
    exam: string;
  },
  onChunk: (text: string) => void,
  token: string
): Promise<void> {
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
  
  try {
    const response = await fetch(`${API_BASE}/ai/solve`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify(props),
    });

    if (response.status === 403) {
      throw new Error("LIMIT_EXCEEDED");
    }

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || "AI service failed");
    }

    if (!response.body) {
      throw new Error("No response body from server");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let isFinished = false;

    while (!isFinished) {
      const { value, done } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split("\n\n");

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const content = line.replace("data: ", "");
          
          if (content === "[DONE]") {
            isFinished = true;
            break;
          }
          
          if (content === "[ERROR]") {
            throw new Error("Stream error occurred");
          }

          try {
            const parsed = JSON.parse(content);
            if (parsed.chunk) {
              onChunk(parsed.chunk);
            }
          } catch (e) {
            // Might be a partial JSON/line, ignore
          }
        }
      }
    }
  } catch (error) {
    console.error("[AI Streaming Error]", error);
    throw error;
  }
}

/**
 * Builds a structured question prompt summary (for internal tracking if needed)
 */
export function buildQuestionPrompt(
  question: string,
  subject: string,
  year: number,
  exam: string
): string {
  return `Exam: ${exam} Year: ${year} Subject: ${subject}\nQuestion: ${question}`;
}
