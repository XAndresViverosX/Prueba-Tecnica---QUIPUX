import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '../../core/auth/auth.service';
import { CargaService } from '../../core/carga/carga.service';
import { BotonTema } from '../../shared/boton-tema/boton-tema';
import { erroresDeCampo, mensajeDeError } from '../../shared/errores-api';
import { Logo } from '../../shared/logo/logo';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, Logo, BotonTema],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly carga = inject(CargaService);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    usuario: ['', Validators.required],
    contrasena: ['', Validators.required],
  });

  protected readonly enviando = signal(false);
  protected readonly errorGeneral = signal<string | null>(null);
  protected readonly erroresServidor = signal<Record<string, string>>({});

  protected ingresar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.enviando.set(true);
    this.errorGeneral.set(null);
    this.erroresServidor.set({});

    // La pantalla de carga cubre la validación y dura al menos 1,25 s;
    // si el login falla, se quita al instante y se muestra el error aquí.
    this.carga
      .ejecutar(firstValueFrom(this.auth.login(this.form.getRawValue())))
      .then(() => this.router.navigate(['/listas']))
      .catch((error: unknown) => {
        this.enviando.set(false);
        this.erroresServidor.set(erroresDeCampo(error));
        const esValidacion = error instanceof HttpErrorResponse && error.status === HttpStatusCode.BadRequest;
        if (!esValidacion) {
          this.errorGeneral.set(mensajeDeError(error));
        }
      });
  }

  /** Error a mostrar junto al campo: primero el de la API, si no, el de la validación local. */
  protected errorDe(campo: 'usuario' | 'contrasena'): string | null {
    const servidor = this.erroresServidor()[campo];
    if (servidor) {
      return servidor;
    }
    const control = this.form.controls[campo];
    if (control.touched && control.hasError('required')) {
      return campo === 'usuario' ? 'El usuario es obligatorio' : 'La contraseña es obligatoria';
    }
    return null;
  }
}
