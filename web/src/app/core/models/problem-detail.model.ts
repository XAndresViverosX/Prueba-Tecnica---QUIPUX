/** Cuerpo de error que devuelve la API (RFC 9457) más el mapa de errores por campo. */
export interface ProblemDetail {
  title?: string;
  status?: number;
  detail?: string;
  errores?: Record<string, string>;
}
