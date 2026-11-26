import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AvisosService } from '../avisos/avisos.service';
import { AuthService } from './auth.service';

/**
 * Pantallas solo para ADMIN (crear lista). Es solo para no ofrecer lo que no se
 * puede hacer: la API igual bloquea la operación con 403.
 */
export const adminGuard: CanActivateFn = () => {
  if (inject(AuthService).esAdmin()) {
    return true;
  }
  inject(AvisosService).mostrar('error', 'No tienes permisos para crear listas.');
  return inject(Router).createUrlTree(['/listas']);
};
