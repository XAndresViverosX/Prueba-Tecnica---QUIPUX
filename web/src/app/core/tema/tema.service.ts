import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';

export type Tema = 'oscuro' | 'claro';

const CLAVE = 'tema';
const DURACION_MS = 600;

/**
 * Tema claro/oscuro. El valor inicial lo pone un script en index.html (antes de
 * que cargue Angular) a partir de localStorage o de la preferencia del sistema.
 */
@Injectable({ providedIn: 'root' })
export class TemaService {
  private readonly documento = inject(DOCUMENT);
  private readonly raiz = this.documento.documentElement;

  private readonly temaActual = signal<Tema>(this.raiz.getAttribute('data-tema') === 'claro' ? 'claro' : 'oscuro');
  readonly tema = this.temaActual.asReadonly();

  /**
   * Cambia de tema con un círculo que se expande desde el punto del clic
   * (View Transitions API). Sin soporte, o con "reducir movimiento", hace un
   * fundido de colores.
   */
  alternar(evento?: MouseEvent): void {
    const nuevo: Tema = this.temaActual() === 'oscuro' ? 'claro' : 'oscuro';
    const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const conTransicion = 'startViewTransition' in this.documento && !sinMovimiento;

    if (!conTransicion) {
      this.raiz.classList.add('tema-en-transicion');
      this.aplicar(nuevo);
      setTimeout(() => this.raiz.classList.remove('tema-en-transicion'), DURACION_MS);
      return;
    }

    // Centro del círculo: el clic, o el centro de la pantalla si se usó el teclado
    const x = evento && evento.clientX > 0 ? evento.clientX : innerWidth / 2;
    const y = evento && evento.clientY > 0 ? evento.clientY : innerHeight / 2;
    const radio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    const transicion = this.documento.startViewTransition(() => this.aplicar(nuevo));
    transicion.ready.then(() => {
      this.raiz.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radio}px at ${x}px ${y}px)`] },
        { duration: DURACION_MS, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
      );
    });
  }

  private aplicar(tema: Tema): void {
    this.temaActual.set(tema);
    this.raiz.setAttribute('data-tema', tema);
    this.documento
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', tema === 'oscuro' ? '#121212' : '#f2f2f2');
    try {
      localStorage.setItem(CLAVE, tema);
    } catch {
      // Sin almacenamiento (modo privado estricto): el tema solo dura esta visita
    }
  }
}
