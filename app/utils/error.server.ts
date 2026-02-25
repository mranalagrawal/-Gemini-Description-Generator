export class AppError extends Error {
  status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
  }
}

export function handleError(error: any) {
  if (error.response?.status === 429) {
    return new AppError("Gemini API rate limit exceeded.", 429);
  }

  if (error.message?.includes("timeout")) {
    return new AppError("AI service timeout. Please retry.", 504);
  }

  return new AppError(error.message || "Unexpected server error", 500);
}