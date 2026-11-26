import { Routes } from '@angular/router';

import { adminGuard } from './core/auth/admin.guard';
import { authGuard, invitadoGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [invitadoGuard],
    title: 'Iniciar sesión · Pulso',
    loadComponent: () => import('./features/login/login').then((m) => m.Login),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./features/layout/layout').then((m) => m.Layout),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'listas' },
      {
        path: 'listas',
        title: 'Listas · Pulso',
        loadComponent: () => import('./features/listas/listas-tabla/listas-tabla').then((m) => m.ListasTabla),
      },
      {
        // Fuera de /listas/... para que una lista llamada "nueva" no choque con esta ruta
        path: 'nueva-lista',
        canActivate: [adminGuard],
        title: 'Nueva lista · Pulso',
        loadComponent: () => import('./features/listas/lista-form/lista-form').then((m) => m.ListaForm),
      },
      {
        path: 'listas/:nombre',
        title: 'Detalle de la lista · Pulso',
        loadComponent: () => import('./features/listas/lista-detalle/lista-detalle').then((m) => m.ListaDetalle),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
