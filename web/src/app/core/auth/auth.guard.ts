import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from './auth.service';

/** Rutas privadas: sin sesión vigente, al login. */
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  if (auth.haySesionVigente()) {
    return true;
  }
  auth.logout(); // limpia un token vencido que hubiera quedado guardado
  return inject(Router).createUrlTree(['/login']);
};

/** Pantalla de login: si ya hay sesión vigente, directo a las listas. */
export const invitadoGuard: CanActivateFn = () =>
  inject(AuthService).haySesionVigente() ? inject(Router).createUrlTree(['/listas']) : true;
