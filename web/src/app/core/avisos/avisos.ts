import { Component, inject } from '@angular/core';

import { AvisosService } from './avisos.service';

@Component({
  selector: 'app-avisos',
  template: `
    @if (avisos.aviso(); as aviso) {
      <div class="aviso mensaje" [class]="'mensaje-' + aviso.tipo" role="status" aria-live="polite">
        <span>{{ aviso.texto }}</span>
        <button type="button" class="cerrar" (click)="avisos.cerrar()" aria-label="Cerrar aviso">×</button>
      </div>
    }
  `,
  styles: `
    .aviso {
      position: fixed;
      top: 1rem;
      left: 50%;
      transform: translateX(-50%);
      z-index: 10;
      display: flex;
      align-items: center;
      gap: 1rem;
      min-width: min(420px, calc(100vw - 2rem));
      margin: 0;
    }

    .cerrar {
      margin-left: auto;
      border: none;
      background: none;
      font-size: 1.25rem;
      line-height: 1;
      cursor: pointer;
      color: var(--color-texto-suave);
    }

    .cerrar:hover {
      color: var(--color-texto);
    }
  `,
})
export class Avisos {
  protected readonly avisos = inject(AvisosService);
}
