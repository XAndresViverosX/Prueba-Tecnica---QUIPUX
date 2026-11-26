import { Component, afterNextRender, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { AuthService } from './core/auth/auth.service';
import { Avisos } from './core/avisos/avisos';
import { CargaService } from './core/carga/carga.service';
import { PantallaCarga } from './core/carga/pantalla-carga';
import { FondoAnimado } from './core/fondo-animado/fondo-animado';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Avisos, FondoAnimado, PantallaCarga],
  templateUrl: './app.html',
})
export class App {
  constructor() {
    const auth = inject(AuthService);
    const carga = inject(CargaService);

    // Al abrir la app con una sesión guardada, la pantalla de carga acompaña su restauración
    afterNextRender(() => {
      if (typeof window.matchMedia === 'function' && auth.haySesionVigente()) {
        carga.ejecutar(Promise.resolve());
      }
    });
  }
}
