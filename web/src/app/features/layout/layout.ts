import { Component, ElementRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationStart, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';

import { AuthService } from '../../core/auth/auth.service';
import { TemaService } from '../../core/tema/tema.service';
import { BotonTema } from '../../shared/boton-tema/boton-tema';
import { Logo } from '../../shared/logo/logo';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Logo, BotonTema],
  templateUrl: './layout.html',
  styleUrl: './layout.scss',
  host: {
    '(document:click)': 'alClicEnDocumento($event)',
    '(document:keydown.escape)': 'cerrarMenu(true)',
  },
})
export class Layout {
  protected readonly auth = inject(AuthService);
  protected readonly tema = inject(TemaService);
  private readonly router = inject(Router);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly menuAbierto = signal(false);
  protected readonly inicial = computed(() => (this.auth.usuario() ?? '?').charAt(0).toUpperCase());
  protected readonly rol = computed(() => (this.auth.esAdmin() ? 'Administrador' : 'Solo lectura'));

  constructor() {
    // Al navegar, el menú se cierra
    this.router.events
      .pipe(filter((e) => e instanceof NavigationStart), takeUntilDestroyed())
      .subscribe(() => this.menuAbierto.set(false));
  }

  protected alternarMenu(): void {
    this.menuAbierto.update((abierto) => !abierto);
    if (this.menuAbierto()) {
      // Foco en la primera opción, cuando el menú ya está en el DOM
      setTimeout(() => this.opciones()[0]?.focus());
    }
  }

  /** Cierra el menú; con devolverFoco, el foco vuelve al botón del avatar (Escape). */
  protected cerrarMenu(devolverFoco = false): void {
    if (!this.menuAbierto()) {
      return;
    }
    this.menuAbierto.set(false);
    if (devolverFoco) {
      this.host.nativeElement.querySelector<HTMLElement>('.boton-avatar')?.focus();
    }
  }

  protected alClicEnDocumento(evento: MouseEvent): void {
    const usuario = this.host.nativeElement.querySelector('.usuario');
    if (usuario && !usuario.contains(evento.target as Node)) {
      this.cerrarMenu();
    }
  }

  /** Flechas arriba/abajo recorren las opciones del menú. */
  protected moverFoco(evento: KeyboardEvent): void {
    if (evento.key !== 'ArrowDown' && evento.key !== 'ArrowUp') {
      return;
    }
    evento.preventDefault();
    const opciones = this.opciones();
    const actual = opciones.indexOf(document.activeElement as HTMLElement);
    const paso = evento.key === 'ArrowDown' ? 1 : -1;
    opciones[(actual + paso + opciones.length) % opciones.length]?.focus();
  }

  protected cambiarTema(evento: MouseEvent): void {
    this.tema.alternar(evento);
  }

  protected cerrarSesion(): void {
    this.menuAbierto.set(false);
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  private opciones(): HTMLElement[] {
    return Array.from(this.host.nativeElement.querySelectorAll<HTMLElement>('[role="menuitem"]'));
  }
}
