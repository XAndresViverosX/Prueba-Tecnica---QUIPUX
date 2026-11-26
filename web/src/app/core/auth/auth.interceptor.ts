import { HttpErrorResponse, HttpInterceptorFn, HttpStatusCode } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { AvisosService } from '../avisos/avisos.service';
import { AuthService, LOGIN_URL } from './auth.service';

/**
 * - Agrega el token a cada petición, excepto al login: si viaja un token vencido ahí,
 *   la API responde 401 antes de llegar al endpoint y el usuario no podría volver a entrar.
 * - 401 en cualquier otra petición: la sesión ya no sirve, se cierra y se vuelve al login.
 * - 403: se avisa que el usuario no tiene permisos.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const avisos = inject(AvisosService);

  const esLogin = req.url === LOGIN_URL;
  const token = auth.token();

  const peticion = !esLogin && token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(peticion).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && !esLogin) {
        if (error.status === HttpStatusCode.Unauthorized) {
          auth.logout();
          avisos.mostrar('info', 'Tu sesión expiró o no es válida. Inicia sesión de nuevo.');
          router.navigate(['/login']);
        } else if (error.status === HttpStatusCode.Forbidden) {
          avisos.mostrar('error', 'No tienes permisos para realizar esta operación.');
        }
      }
      return throwError(() => error);
    }),
  );
};
