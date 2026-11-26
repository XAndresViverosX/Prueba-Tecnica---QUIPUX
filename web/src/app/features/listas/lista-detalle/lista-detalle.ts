import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { Component, OnInit, inject, input, signal, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { ListasService } from '../../../core/api/listas.service';
import { AuthService } from '../../../core/auth/auth.service';
import { AvisosService } from '../../../core/avisos/avisos.service';
import { ListaReproduccion } from '../../../core/models/lista.model';
import { ConfirmarDialogo } from '../../../shared/confirmar-dialogo/confirmar-dialogo';
import { mensajeDeError, yaManejadoGlobalmente } from '../../../shared/errores-api';

@Component({
  selector: 'app-lista-detalle',
  imports: [RouterLink, ConfirmarDialogo],
  templateUrl: './lista-detalle.html',
  styleUrl: './lista-detalle.scss',
})
export class ListaDetalle implements OnInit {
  private readonly listasService = inject(ListasService);
  private readonly avisos = inject(AvisosService);
  private readonly router = inject(Router);
  protected readonly auth = inject(AuthService);

  /** Parámetro :nombre de la ruta (withComponentInputBinding). */
  readonly nombre = input.required<string>();

  private readonly confirmar = viewChild.required(ConfirmarDialogo);

  protected readonly lista = signal<ListaReproduccion | null>(null);
  protected readonly cargando = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly borrando = signal(false);

  ngOnInit(): void {
    this.listasService.obtener(this.nombre()).subscribe({
      next: (lista) => {
        this.lista.set(lista);
        this.cargando.set(false);
      },
      error: (error: unknown) => {
        this.cargando.set(false);
        if (error instanceof HttpErrorResponse && error.status === HttpStatusCode.NotFound) {
          this.error.set(`La lista "${this.nombre()}" no existe.`);
        } else if (!yaManejadoGlobalmente(error)) {
          this.error.set(mensajeDeError(error));
        }
      },
    });
  }

  protected async borrar(): Promise<void> {
    const nombre = this.nombre();
    const confirmado = await this.confirmar().preguntar(
      `¿Borrar la lista "${nombre}"? Esta acción no se puede deshacer.`,
    );
    if (!confirmado) {
      return;
    }

    this.borrando.set(true);
    this.listasService.eliminar(nombre).subscribe({
      next: () => {
        this.avisos.mostrar('exito', `Se borró la lista "${nombre}".`);
        this.router.navigate(['/listas']);
      },
      error: (error: unknown) => {
        this.borrando.set(false);
        if (!yaManejadoGlobalmente(error)) {
          this.avisos.mostrar('error', mensajeDeError(error));
        }
      },
    });
  }
}
