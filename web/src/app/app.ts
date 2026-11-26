import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { Avisos } from './core/avisos/avisos';
import { FondoAnimado } from './core/fondo-animado/fondo-animado';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Avisos, FondoAnimado],
  templateUrl: './app.html',
})
export class App {}
