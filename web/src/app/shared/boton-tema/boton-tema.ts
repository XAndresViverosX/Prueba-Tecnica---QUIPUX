import { Component, computed, inject } from '@angular/core';

import { TemaService } from '../../core/tema/tema.service';

/** Botón con icono de sol/luna que alterna el tema con la transición circular. */
@Component({
  selector: 'app-boton-tema',
  template: `
    <button type="button" class="btn btn-icono" (click)="tema.alternar($event)"
            [attr.aria-label]="etiqueta()" [title]="etiqueta()">
      @if (tema.tema() === 'oscuro') {
        <!-- Sol: pasar a claro -->
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
      } @else {
        <!-- Luna: pasar a oscuro -->
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
      }
    </button>
  `,
})
export class BotonTema {
  protected readonly tema = inject(TemaService);
  protected readonly etiqueta = computed(() =>
    this.tema.tema() === 'oscuro' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro',
  );
}
