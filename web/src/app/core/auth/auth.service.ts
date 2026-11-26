import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { LoginRequest, Rol, Sesion, TokenResponse } from '../models/auth.model';

export const LOGIN_URL = '/auth/login';
const CLAVE_TOKEN = 'token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  private readonly tokenActual = signal<string | null>(leerTokenGuardado());

  readonly token = this.tokenActual.asReadonly();
  readonly sesion = computed(() => decodificar(this.tokenActual()));
  readonly usuario = computed(() => this.sesion()?.usuario ?? null);
  readonly esAdmin = computed(() => this.sesion()?.roles.includes('ADMIN') ?? false);

  login(credenciales: LoginRequest): Observable<TokenResponse> {
    return this.http
      .post<TokenResponse>(LOGIN_URL, credenciales)
      .pipe(tap((respuesta) => this.guardar(respuesta.token)));
  }

  logout(): void {
    sessionStorage.removeItem(CLAVE_TOKEN);
    this.tokenActual.set(null);
  }

  /** Hay token y, según su payload, todavía no expiró. */
  haySesionVigente(): boolean {
    const sesion = this.sesion();
    return sesion !== null && sesion.expira > Date.now();
  }

  private guardar(token: string): void {
    sessionStorage.setItem(CLAVE_TOKEN, token);
    this.tokenActual.set(token);
  }
}

function leerTokenGuardado(): string | null {
  try {
    return sessionStorage.getItem(CLAVE_TOKEN);
  } catch {
    return null;
  }
}

/**
 * Lee el payload del JWT para saber usuario, roles y expiración.
 * No verifica la firma: eso lo hace la API. Aquí solo se usa para decidir qué mostrar.
 */
function decodificar(token: string | null): Sesion | null {
  if (!token) {
    return null;
  }
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = new TextDecoder().decode(Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)));
    const payload = JSON.parse(json) as { sub: string; roles?: Rol[]; exp: number };
    return { usuario: payload.sub, roles: payload.roles ?? [], expira: payload.exp * 1000 };
  } catch {
    return null;
  }
}
