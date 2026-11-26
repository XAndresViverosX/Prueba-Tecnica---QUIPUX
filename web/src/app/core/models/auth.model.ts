export type Rol = 'USER' | 'ADMIN';

export interface LoginRequest {
  usuario: string;
  contrasena: string;
}

export interface TokenResponse {
  token: string;
  tipo: string;
  expiraEn: number;
}

/** Datos que se leen del payload del JWT (solo para la interfaz; la API es quien valida). */
export interface Sesion {
  usuario: string;
  roles: Rol[];
  /** Expiración en milisegundos desde epoch. */
  expira: number;
}
