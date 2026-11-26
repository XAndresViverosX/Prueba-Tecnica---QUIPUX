import { Component, input } from '@angular/core';

/**
 * Logo de Pulso: las tres barras del favicon y la palabra "pulso" como texto,
 * para que se vea nítido a cualquier tamaño y cambie de color con el tema.
 */
@Component({
  selector: 'app-logo',
  template: `
    <span class="logo" [style.font-size.px]="tamano()">
      <svg class="marca" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M3 48 15 19h14L17 48Z" />
        <path d="M18 53 36 10h14L32 53Z" />
        <path d="M38 48 46 30h15l-9 18Z" />
      </svg>
      @if (conTexto()) {
        <span class="texto">pulso</span>
      }
    </span>
  `,
  styles: `
    .logo {
      display: inline-flex;
      align-items: center;
      gap: 0.3em;
      line-height: 1;
      color: var(--color-texto);
    }

    .marca {
      width: 1.35em;
      height: 1.35em;
      fill: var(--color-acento);
    }

    .texto {
      font-weight: 800;
      letter-spacing: -0.045em;
    }
  `,
})
export class Logo {
  /** Tamaño de la letra en px; la marca se escala con él. */
  readonly tamano = input(20);
  readonly conTexto = input(true);
}
