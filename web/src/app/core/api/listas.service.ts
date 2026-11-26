import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { ListaReproduccion } from '../models/lista.model';

const BASE = '/lists';

@Injectable({ providedIn: 'root' })
export class ListasService {
  private readonly http = inject(HttpClient);

  listar(): Observable<ListaReproduccion[]> {
    return this.http.get<ListaReproduccion[]>(BASE);
  }

  obtener(nombre: string): Observable<ListaReproduccion> {
    return this.http.get<ListaReproduccion>(url(nombre));
  }

  crear(lista: ListaReproduccion): Observable<ListaReproduccion> {
    return this.http.post<ListaReproduccion>(BASE, lista);
  }

  eliminar(nombre: string): Observable<void> {
    return this.http.delete<void>(url(nombre));
  }
}

/** El nombre puede tener espacios, tildes, &, etc.: se codifica para la URL. */
function url(nombre: string): string {
  return `${BASE}/${encodeURIComponent(nombre)}`;
}
