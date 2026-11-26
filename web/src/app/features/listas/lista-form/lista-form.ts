import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { ListasService } from '../../../core/api/listas.service';
import { AvisosService } from '../../../core/avisos/avisos.service';
import { ListaReproduccion } from '../../../core/models/lista.model';
import { erroresDeCampo, mensajeDeError, yaManejadoGlobalmente } from '../../../shared/errores-api';

/** Mismas reglas que la API: no vacío y sin / ni \ (el nombre viaja en la URL). */
function nombreValido(control: AbstractControl<string>): ValidationErrors | null {
  const valor = control.value ?? '';
  if (valor.trim() === '') {
    return { obligatorio: true };
  }
  if (/[/\\]/.test(valor)) {
    return { barras: true };
  }
  return null;
}

function grupoCancion(fb: NonNullableFormBuilder) {
  return fb.group({ titulo: [''], artista: [''], album: [''], anno: [''], genero: [''] });
}

type GrupoCancion = ReturnType<typeof grupoCancion>;

export const CAMPOS_CANCION = [
  { clave: 'titulo', etiqueta: 'Título' },
  { clave: 'artista', etiqueta: 'Artista' },
  { clave: 'album', etiqueta: 'Álbum' },
  { clave: 'anno', etiqueta: 'Año' },
  { clave: 'genero', etiqueta: 'Género' },
] as const;

@Component({
  selector: 'app-lista-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './lista-form.html',
  styleUrl: './lista-form.scss',
})
export class ListaForm {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly listasService = inject(ListasService);
  private readonly avisos = inject(AvisosService);
  private readonly router = inject(Router);

  protected readonly camposCancion = CAMPOS_CANCION;

  protected readonly form = this.fb.group({
    nombre: ['', nombreValido],
    descripcion: [''],
    canciones: this.fb.array<GrupoCancion>([]),
  });

  protected readonly enviando = signal(false);
  protected readonly errorGeneral = signal<string | null>(null);
  /** Errores por campo que devolvió la API, con la clave tal como viene ("nombre", "canciones[0].titulo"...). */
  protected readonly erroresServidor = signal<Record<string, string>>({});

  protected get canciones() {
    return this.form.controls.canciones;
  }

  protected agregarCancion(): void {
    this.canciones.push(grupoCancion(this.fb));
  }

  protected quitarCancion(indice: number): void {
    this.canciones.removeAt(indice);
    // Los índices cambian: los errores de canciones que vinieran de la API ya no aplican
    this.erroresServidor.update((errores) =>
      Object.fromEntries(Object.entries(errores).filter(([clave]) => !clave.startsWith('canciones'))),
    );
  }

  protected guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.enviando.set(true);
    this.errorGeneral.set(null);
    this.erroresServidor.set({});

    const valor = this.form.getRawValue();
    const lista: ListaReproduccion = { ...valor, nombre: valor.nombre.trim() };

    this.listasService.crear(lista).subscribe({
      next: (creada) => {
        this.avisos.mostrar('exito', `Se creó la lista "${creada.nombre}".`);
        this.router.navigate(['/listas', creada.nombre]);
      },
      error: (error: unknown) => this.manejarError(error),
    });
  }

  /** Mensaje para el campo: primero el de la API; si no hay, el de la validación local. */
  protected errorDe(clave: string, control: AbstractControl): string | null {
    const servidor = this.erroresServidor()[clave];
    if (servidor) {
      return servidor;
    }
    if (!control.touched || !control.errors) {
      return null;
    }
    if (control.hasError('obligatorio')) {
      return 'El nombre de la lista es obligatorio';
    }
    if (control.hasError('barras')) {
      return 'El nombre de la lista no puede contener / ni \\';
    }
    return null;
  }

  private manejarError(error: unknown): void {
    this.enviando.set(false);
    if (yaManejadoGlobalmente(error)) {
      return;
    }
    const status = error instanceof HttpErrorResponse ? error.status : null;

    if (status === HttpStatusCode.Conflict) {
      // Nombre repetido: el mensaje va junto al campo nombre
      this.erroresServidor.set({ nombre: mensajeDeError(error) });
      return;
    }

    const errores = erroresDeCampo(error);
    this.erroresServidor.set(errores);
    if (status !== HttpStatusCode.BadRequest || Object.keys(errores).length === 0) {
      this.errorGeneral.set(mensajeDeError(error));
    }
  }
}
