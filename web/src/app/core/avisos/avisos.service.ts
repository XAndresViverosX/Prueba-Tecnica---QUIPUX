import { Injectable, signal } from '@angular/core';

export type TipoAviso = 'exito' | 'error' | 'info';

export interface Aviso {
  tipo: TipoAviso;
  texto: string;
}

const DURACION_MS = 5000;

/** Mensajes globales que se muestran arriba de la pantalla (403, sesión expirada, éxito al guardar...). */
@Injectable({ providedIn: 'root' })
export class AvisosService {
  private readonly avisoActual = signal<Aviso | null>(null);
  private temporizador?: ReturnType<typeof setTimeout>;

  readonly aviso = this.avisoActual.asReadonly();

  mostrar(tipo: TipoAviso, texto: string): void {
    clearTimeout(this.temporizador);
    this.avisoActual.set({ tipo, texto });
    this.temporizador = setTimeout(() => this.cerrar(), DURACION_MS);
  }

  cerrar(): void {
    clearTimeout(this.temporizador);
    this.avisoActual.set(null);
  }
}
