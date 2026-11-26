import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { Avisos } from './core/avisos/avisos';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Avisos],
  templateUrl: './app.html',
})
export class App {}
