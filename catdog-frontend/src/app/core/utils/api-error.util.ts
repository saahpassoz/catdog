import { HttpErrorResponse } from '@angular/common/http';

interface ProblemDetailsBody {
  title?: string;
  detail?: string;
  errors?: Record<string, string[]>;
}

export function extractApiErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) {
      return 'Não foi possível conectar ao servidor. Verifique se a API está ativa e tente novamente.';
    }

    const body = err.error as ProblemDetailsBody | string | null;
    if (typeof body === 'string' && body.trim().length > 0) {
      return body.trim();
    }

    if (body && typeof body === 'object') {
      if (body.detail && body.detail.trim().length > 0) {
        return body.detail.trim();
      }
      if (body.errors && typeof body.errors === 'object') {
        const firstKey = Object.keys(body.errors)[0];
        const firstMsg = firstKey ? body.errors[firstKey]?.[0] : undefined;
        if (firstMsg) {
          return firstMsg;
        }
      }
      if (body.title && body.title.trim().length > 0) {
        return body.title.trim();
      }
    }
  }

  return fallback;
}
