import { Injectable } from '@angular/core';

/** Lo que la pantalla de carga sabe hacer; la implementa el componente PantallaCarga. */
export interface PantallaDeCarga {
  /** Muestra la pantalla y resuelve cuando termina su animación (1,25 s). */
  entrar(): Promise<void>;
  /** Oculta la pantalla con su animación de salida. */
  salir(): Promise<void>;
  /** La quita de inmediato (por ejemplo, si el login falló). */
  cancelar(): void;
}

/**
 * Pantalla de carga de Pulso. Envuelve un trabajo (como el login) y garantiza
 * que la pantalla se vea su animación completa aunque el trabajo termine antes.
 */
@Injectable({ providedIn: 'root' })
export class CargaService {
  private pantalla?: PantallaDeCarga;

  registrar(pantalla: PantallaDeCarga): void {
    this.pantalla = pantalla;
  }

  /**
   * Muestra la pantalla mientras corre el trabajo. Resuelve con su resultado
   * cuando han pasado ambas cosas: el trabajo terminó y la animación llegó al
   * final. La salida de la pantalla sigue después, sobre la vista nueva.
   * Si el trabajo falla, la pantalla se quita al instante y se propaga el error.
   */
  async ejecutar<T>(trabajo: Promise<T>): Promise<T> {
    if (!this.pantalla) {
      return trabajo;
    }
    const pantalla = this.pantalla;
    try {
      const [resultado] = await Promise.all([trabajo, pantalla.entrar()]);
      // La salida se anima sobre la vista que el llamador muestre a continuación
      setTimeout(() => pantalla.salir());
      return resultado;
    } catch (error) {
      pantalla.cancelar();
      throw error;
    }
  }
}
