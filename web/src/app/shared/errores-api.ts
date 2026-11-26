import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';

import { ProblemDetail } from '../core/models/problem-detail.model';

/** Mapa campo → mensaje del JSON de error de la API ("errores"), o vacío si no viene. */
export function erroresDeCampo(error: unknown): Record<string, string> {
  return problema(error)?.errores ?? {};
}

/** 401 y 403 ya los maneja el interceptor; la pantalla no debe repetir el mensaje. */
export function yaManejadoGlobalmente(error: unknown): boolean {
  return (
    error instanceof HttpErrorResponse &&
    (error.status === HttpStatusCode.Unauthorized || error.status === HttpStatusCode.Forbidden)
  );
}

/** Mensaje legible para mostrar en pantalla a partir de cualquier error HTTP. */
export function mensajeDeError(error: unknown): string {
  if (error instanceof HttpErrorResponse && error.status === 0) {
    return 'No se pudo conectar con la API. Revisa que esté corriendo.';
  }
  return problema(error)?.detail ?? 'Ocurrió un error inesperado. Intenta de nuevo.';
}

function problema(error: unknown): ProblemDetail | null {
  if (error instanceof HttpErrorResponse && error.error && typeof error.error === 'object') {
    return error.error as ProblemDetail;
  }
  return null;
}
