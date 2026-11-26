import { Component, ElementRef, signal, viewChild } from '@angular/core';

/**
 * Diálogo de confirmación con <dialog> nativo (foco atrapado y Escape para cerrar).
 * Uso: const ok = await dialogo.preguntar('¿Borrar la lista X?');
 */
@Component({
  selector: 'app-confirmar-dialogo',
  template: `
    <dialog #dialogo (close)="alCerrar()" aria-labelledby="titulo-confirmar">
      <h2 id="titulo-confirmar">Confirmar</h2>
      <p>{{ mensaje() }}</p>
      <div class="acciones-form">
        <button type="button" class="btn btn-secundario" (click)="responder(false)">Cancelar</button>
        <button type="button" class="btn btn-peligro" (click)="responder(true)">{{ textoConfirmar() }}</button>
      </div>
    </dialog>
  `,
  styles: `
    dialog {
      border: none;
      border-radius: var(--radio);
      padding: var(--spacing-24);
      width: min(420px, calc(100vw - 2rem));
      background: var(--color-superficie);
      color: var(--color-texto);
    }

    dialog::backdrop {
      background: rgba(0, 0, 0, 0.7);
    }

    h2 {
      font-size: var(--text-subheading);
    }

    p {
      margin: 0 0 var(--spacing-24);
      color: var(--color-texto-medio);
    }
  `,
})
export class ConfirmarDialogo {
  private readonly dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');

  protected readonly mensaje = signal('');
  protected readonly textoConfirmar = signal('Confirmar');

  private resolver?: (respuesta: boolean) => void;

  preguntar(mensaje: string, textoConfirmar = 'Borrar'): Promise<boolean> {
    this.mensaje.set(mensaje);
    this.textoConfirmar.set(textoConfirmar);
    this.dialogo().nativeElement.showModal();
    return new Promise((resolve) => (this.resolver = resolve));
  }

  protected responder(respuesta: boolean): void {
    this.resolver?.(respuesta);
    this.resolver = undefined;
    this.dialogo().nativeElement.close();
  }

  /** Cerrado con Escape: cuenta como cancelar. */
  protected alCerrar(): void {
    this.resolver?.(false);
    this.resolver = undefined;
  }
}
