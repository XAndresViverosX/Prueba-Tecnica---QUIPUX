import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { Component, OnInit, inject, signal, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { ListasService } from '../../../core/api/listas.service';
import { AuthService } from '../../../core/auth/auth.service';
import { AvisosService } from '../../../core/avisos/avisos.service';
import { ListaReproduccion } from '../../../core/models/lista.model';
import { ConfirmarDialogo } from '../../../shared/confirmar-dialogo/confirmar-dialogo';
import { mensajeDeError, yaManejadoGlobalmente } from '../../../shared/errores-api';

@Component({
  selector: 'app-listas-tabla',
  imports: [RouterLink, ConfirmarDialogo],
  templateUrl: './listas-tabla.html',
  styleUrl: './listas-tabla.scss',
})
export class ListasTabla implements OnInit {
  private readonly listasService = inject(ListasService);
  private readonly avisos = inject(AvisosService);
  private readonly router = inject(Router);
  protected readonly auth = inject(AuthService);

  private readonly confirmar = viewChild.required(ConfirmarDialogo);

  protected readonly listas = signal<ListaReproduccion[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly borrando = signal<string | null>(null);

  ngOnInit(): void {
    this.cargar();
  }

  protected cargar(): void {
    this.cargando.set(true);
    this.error.set(null);
    this.listasService.listar().subscribe({
      next: (listas) => {
        this.listas.set(listas);
        this.cargando.set(false);
      },
      error: (error: unknown) => {
        this.cargando.set(false);
        if (!yaManejadoGlobalmente(error)) {
          this.error.set(mensajeDeError(error));
        }
      },
    });
  }

  protected verDetalle(lista: ListaReproduccion): void {
    this.router.navigate(['/listas', lista.nombre]);
  }

  protected async borrar(lista: ListaReproduccion, evento: Event): Promise<void> {
    evento.stopPropagation(); // que el clic no abra también el detalle
    const confirmado = await this.confirmar().preguntar(
      `¿Borrar la lista "${lista.nombre}"? Esta acción no se puede deshacer.`,
    );
    if (!confirmado) {
      return;
    }

    this.borrando.set(lista.nombre);
    this.listasService.eliminar(lista.nombre).subscribe({
      next: () => {
        this.quitarDeLaTabla(lista.nombre);
        this.avisos.mostrar('exito', `Se borró la lista "${lista.nombre}".`);
      },
      error: (error: unknown) => {
        this.borrando.set(null);
        if (error instanceof HttpErrorResponse && error.status === HttpStatusCode.NotFound) {
          // Alguien más ya la borró: se refleja en la tabla
          this.quitarDeLaTabla(lista.nombre);
          this.avisos.mostrar('info', `La lista "${lista.nombre}" ya no existía.`);
        } else if (!yaManejadoGlobalmente(error)) {
          this.avisos.mostrar('error', mensajeDeError(error));
        }
      },
    });
  }

  private quitarDeLaTabla(nombre: string): void {
    this.listas.update((listas) => listas.filter((l) => l.nombre !== nombre));
    this.borrando.set(null);
  }
}
